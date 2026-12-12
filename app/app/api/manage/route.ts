import { z } from 'zod';
import { workspaceContext } from '@/lib/workspace-context';
import { authConfig, isOperator, inviteStaff } from '@/lib/auth/server';
import { pluginCodes } from '@/lib/plugins';
const json = (v: unknown, status = 200) => Response.json(v, { status, headers: { 'Cache-Control': 'no-store' } });
const schema = z.discriminatedUnion('action', [
    z.object({ action: z.literal('invite'), email: z.string().email().max(254).transform(s => s.toLowerCase()) }),
    z.object({ action: z.literal('account'), id: z.string(), active: z.boolean() }),
    z.object({ action: z.literal('subscribe'), id: z.string().uuid(), code: z.enum(pluginCodes), starts: z.string().datetime(), ends: z.string().datetime(), expectedVersion: z.number().int().min(0), reason: z.string().trim().min(3).max(250) }),
    z.object({ action: z.literal('plugin_note'), code: z.enum(pluginCodes), note: z.string().trim().max(500) })
]);
export async function GET(req: Request) { try {
    const c = await workspaceContext();
    if (!c)
        return json({ error: 'Silakan masuk.' }, 401);
    const booking = new URL(req.url).searchParams.get('booking');
    if (booking) {
        const b = await c.db.prepare('SELECT order_id FROM bookings WHERE id=? AND venue=?').bind(booking, c.venue.id).first<{order_id:string}>();
        if (!b)
            return json({ error: 'Booking tidak ditemukan.' }, 404);
        const h = await c.db.prepare("SELECT a.*,(SELECT c.name FROM bookings b JOIN courts c ON c.id=b.court AND c.venue=b.venue WHERE b.id=a.entity AND b.venue=a.venue AND a.action IN ('BOOKING_CREATED','BOOKING_UPDATED')) AS court_label,COALESCE(NULLIF(m.email,''),CASE WHEN json_extract(a.detail,'$.actor')=v.owner THEN 'Pemilik (evaluasi)' ELSE 'Akun sebelumnya' END) AS actor_label FROM audit a JOIN venues v ON v.id=a.venue LEFT JOIN auth_memberships m ON m.user_id=json_extract(a.detail,'$.actor') AND m.venue=a.venue WHERE a.venue=? AND a.action IN ('BOOKING_CREATED','BOOKING_UPDATED','PAYMENT','REFUND','BILL_ITEM_ADDED','BILL_ITEM_VOIDED','BILL_CLOSED','BILL_REOPENED') AND (a.entity IN (SELECT id FROM bookings WHERE order_id=? AND venue=?) OR a.entity IN (SELECT id FROM payments WHERE booking=? AND venue=?)) ORDER BY a.created,a.id").bind(c.venue.id, b.order_id, c.venue.id, b.order_id, c.venue.id).all();
        return json({ history: h.results });
    }
    if (c.user.role !== 'OWNER')
        return json({ error: 'Akses pemilik diperlukan.' }, 403);
    const [accounts, settings] = await Promise.all([c.db.prepare('SELECT user_id,email,role,active FROM auth_memberships WHERE venue=?').bind(c.venue.id).all(), c.db.prepare('SELECT code,note FROM plugin_settings WHERE venue=?').bind(c.venue.id).all()]);
    return json({ accounts: accounts.results, settings: settings.results, emailConfigured: !!authConfig() });
}
catch {
    return json({ error: 'Data belum dapat dimuat.' }, 503);
} }
export async function POST(req: Request) {
    try {
        if (req.headers.get('origin') !== new URL(req.url).origin)
            return json({ error: 'Permintaan ditolak.' }, 403);
        const c = await workspaceContext();
        if (!c)
            return json({ error: 'Silakan masuk.' }, 401);
        const parsed = schema.safeParse(await req.json());
        if (!parsed.success)
            return json({ error: 'Data tidak valid.' }, 400);
        const a = parsed.data;
        if (a.action === 'subscribe' ? !isOperator(c.user.actorId) : c.user.role !== 'OWNER')
            return json({ error: 'Anda tidak memiliki izin tindakan ini.' }, 403);
        if (a.action === 'invite') {
            const existing = await c.db.prepare('SELECT user_id FROM auth_memberships WHERE lower(email)=?').bind(a.email).first();
            if (existing)
                return json({ error: 'Email sudah terdaftar. Hubungi operator untuk pemindahan akun.' }, 409);
            const response = await inviteStaff(a.email);
            if (!response.ok)
                return json({ error: 'Undangan belum dikirim. Periksa konfigurasi email atau hubungi operator.' }, 502);
            const invited = await response.json() as {
                id?: string;
            };
            if (!invited.id)
                throw Error('INVALID_PROVIDER');
            await c.db.prepare("INSERT INTO auth_memberships(user_id,venue,role,active,email,actor) VALUES(?,?,'STAFF',1,?,?)").bind(invited.id, c.venue.id, a.email, c.user.actorId).run();
            return json({ ok: true });
        }
        if (a.action === 'account') {
            const r = await c.db.prepare("UPDATE auth_memberships SET active=?,actor=? WHERE user_id=? AND venue=? AND role='STAFF' AND user_id!=?").bind(a.active ? 1 : 0, c.user.actorId, a.id, c.venue.id, c.user.actorId).run();
            return r.meta.changes ? json({ ok: true }) : json({ error: 'Akun petugas tidak ditemukan.' }, 404);
        }
        if (a.action === 'subscribe') {
            if (Date.parse(a.ends) <= Date.parse(a.starts) || Date.parse(a.ends) <= Date.now())
                return json({ error: 'Akhir langganan harus setelah mulai dan waktu sekarang.' }, 400);
            const payload = JSON.stringify({ starts: a.starts, ends: a.ends, expectedVersion: a.expectedVersion, reason: a.reason, actor: c.user.actorId });
            const retry = async () => { const old = await c.db.prepare('SELECT * FROM subscription_operations WHERE id=?').bind(a.id).first<{
                venue: string;
                code: string;
                payload: string;
            }>(); return old ? json(old.venue === c.venue.id && old.code === a.code && old.payload === payload ? { ok: true } : { error: 'Kunci operasi sudah digunakan.' }, old.venue === c.venue.id && old.code === a.code && old.payload === payload ? 200 : 409) : null; };
            const old = await retry();
            if (old)
                return old;
            try {
                await c.db.prepare('INSERT INTO subscription_operations(id,venue,code,payload,created) VALUES(?,?,?,?,?)').bind(a.id, c.venue.id, a.code, payload, new Date().toISOString()).run();
            }
            catch (e) {
                const retried = await retry();
                if (retried)
                    return retried;
                throw e;
            }
            return json({ ok: true });
        }
        if (a.action === 'plugin_note') {
            await c.db.prepare('INSERT INTO plugin_settings(id,venue,code,note,actor,updated) VALUES(?,?,?,?,?,?) ON CONFLICT(venue,code) DO UPDATE SET note=excluded.note,actor=excluded.actor,updated=excluded.updated').bind(c.venue.id + ':' + a.code, c.venue.id, a.code, a.note, c.user.actorId, new Date().toISOString()).run();
            return json({ ok: true });
        }
    }
    catch (e) {
        const m = e instanceof Error ? e.message : '';
        if (m.includes('INVITES_NOT_CONFIGURED'))
            return json({ error: 'Layanan undangan email belum dikonfigurasi operator.' }, 503);
        if (m.includes('PLUGIN_EXPIRED'))
            return json({ error: 'Langganan belum aktif atau telah kedaluwarsa. Data tetap tersedia untuk dibaca.' }, 403);
        if (m.includes('SUBSCRIPTION'))
            return json({ error: 'Langganan berubah atau periode tidak valid. Muat ulang; perpanjangan harus menambah tanggal akhir.' }, 409);
        return json({ error: 'Perubahan belum tersimpan. Coba lagi atau hubungi operator.' }, 503);
    }
}
