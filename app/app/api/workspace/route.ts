import {orderSchema} from '@/lib/orders/validation';
import {createOrder,resolveOrder,OrderError} from '@/lib/orders/repository';
import {bookingWithBill,billedBooking,billingError} from '@/lib/billing/domain';
import { workspaceContext as context } from '@/lib/workspace-context';
import { canMutate } from '@/lib/auth/permissions';
import { isOperator } from '@/lib/auth/server';
import { subscriptionStatus } from '@/lib/plugins';
import { isFutureStart } from '@/lib/booking-time';
import { currentUser, authConfig } from '@/lib/auth/server';
import { database } from '@/lib/storage';
import { createCourt, updateCourt, CourtError } from '@/lib/courts/repository';
import { actionSchema, dateSchema, validateSlot, instant, type Court, type Booking, type ScheduleBlock } from '@/lib/domain';
export const dynamic = 'force-dynamic';
const json = (value: unknown, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
export async function GET(req: Request) {
    try {
        const ctx = await context();
        if (!ctx)
            return json({ error: 'Masuk untuk membuka venue Anda.' }, 401);
        const day = dateSchema.parse(new URL(req.url).searchParams.get('day'));
        const { db, venue, user } = ctx;
        const [courts, bookings, payments, requests, blocks] = await Promise.all([
            db.prepare("SELECT c.*,(SELECT COUNT(*) FROM bookings b WHERE b.court=c.id AND b.venue=c.venue AND b.status='CONFIRMED' AND b.ends_at>?) AS upcoming_count FROM courts c WHERE c.venue=? ORDER BY c.rowid").bind(new Date().toISOString(), venue.id).all(),
            db.prepare(bookingWithBill+' WHERE b.venue=? AND b.day=? ORDER BY b.start').bind(venue.id,day).all<Booking&{invoice_total:number}>(),
            db.prepare("SELECT * FROM payments WHERE venue=? AND substr(datetime(created,'+7 hours'),1,10)=? ORDER BY created DESC").bind(venue.id, day).all(),
            db.prepare('SELECT code,created FROM plugin_requests WHERE venue=?').bind(venue.id).all(),
            db.prepare('SELECT * FROM schedule_blocks WHERE venue=? AND day=? ORDER BY start').bind(venue.id, day).all()
        ]);
        const subscriptions = await db.prepare('SELECT * FROM plugin_subscriptions WHERE venue=?').bind(venue.id).all<{
            id: string;
            code: string;
            starts: string;
            ends: string;
            version: number;
        }>();
        return json({ role: user.role, operator: isOperator(user.actorId), subscriptions: subscriptions.results.map(s => ({ ...s, status: subscriptionStatus(s) })), venue, courts: courts.results, blocks: blocks.results, bookings: bookings.results.map(billedBooking), payments: user.role === 'OWNER' ? payments.results : [], requests: requests.results, user: user.displayName, authMode: authConfig() ? 'email' : 'platform' });
    }
    catch (e) {
        console.error('workspace-read', e instanceof Error ? e.name : 'error');
        return json({ error: 'Data belum dapat dimuat. Silakan coba kembali.' }, 503);
    }
}
export async function POST(req: Request) {
    try {
        const origin = req.headers.get('origin');
        if (!origin || origin !== new URL(req.url).origin)
            return json({ error: 'Permintaan tidak diizinkan.' }, 403);
        const ctx = await context();
        if (!ctx)
            return json({ error: 'Sesi berakhir. Silakan masuk kembali.' }, 401);
        const body=await req.json() as {action?:string};
        if(body.action==='book_order'){const parsedOrder=orderSchema.safeParse(body);if(!parsedOrder.success)return json({error:'Isi pelanggan dan 1–20 jadwal yang valid.'},400);if(!canMutate(ctx.user.role,'book'))return json({error:'Akses ditolak.'},403);const id=await createOrder(ctx.db,ctx.venue.id,ctx.user.actorId,parsedOrder.data);return json({ok:true,id});}
        const parsed = actionSchema.safeParse(body);
        if (!parsed.success)
            return json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' }, 400);
        const a = parsed.data, { db, venue } = ctx, now = new Date().toISOString();
        if (!canMutate(ctx.user.role, a.action, a.action === 'payment' ? a.kind : undefined))
            return json({ error: 'Tindakan ini hanya tersedia untuk pemilik.' }, 403);
        if(a.action==='complete_order'){
            const order=await resolveOrder(db,venue.id,a.booking);if(!order)return json({error:'Pesanan tidak ditemukan.'},404);
            const pending=await db.prepare("SELECT id FROM bookings WHERE order_id=? AND venue=? AND status='CONFIRMED' AND ends_at>?").bind(order,venue.id,now).first();if(pending)return json({error:'Masih ada sesi yang belum berakhir.'},409);
            await db.prepare("UPDATE bookings SET status='COMPLETED',actor=? WHERE order_id=? AND venue=? AND status='CONFIRMED'").bind(ctx.user.actorId,order,venue.id).run();return json({ok:true});
        }
        if (a.action === 'complete') {
            const b = await db.prepare('SELECT * FROM bookings WHERE id=? AND venue=?').bind(a.booking, venue.id).first<Booking>();
            if (!b)
                return json({ error: 'Booking tidak ditemukan.' }, 404);
            if (b.status === 'COMPLETED')
                return json({ ok: true });
            if (b.status !== 'CONFIRMED' || Date.parse(b.ends_at) > Date.now())
                return json({ error: 'Booking hanya bisa diselesaikan setelah jam bermain berakhir.' }, 409);
            const result = await db.prepare("UPDATE bookings SET status='COMPLETED',actor=? WHERE id=? AND venue=? AND status='CONFIRMED'").bind(ctx.user.actorId, b.id, venue.id).run();
            return result.meta.changes ? json({ ok: true }) : json({ error: 'Booking berubah. Muat ulang data.' }, 409);
        }
        if (a.action === 'block') {
            if (a.end <= a.start)
                return json({ error: 'Jam selesai harus setelah jam mulai pada hari yang sama.' }, 400);
            const old = await db.prepare('SELECT * FROM schedule_blocks WHERE id=? AND venue=?').bind(a.id, venue.id).first<ScheduleBlock>();
            if (old) {
                if (old.court !== a.court || old.day !== a.day || old.start !== a.start || old.end !== a.end || old.reason !== a.reason)
                    return json({ error: 'Kunci operasi telah dipakai untuk blok lain.' }, 409);
                return json({ ok: true, id: old.id });
            }
            const court = await db.prepare('SELECT id FROM courts WHERE id=? AND venue=?').bind(a.court, venue.id).first();
            if (!court)
                return json({ error: 'Lapangan tidak ditemukan.' }, 404);
            await db.prepare("INSERT INTO schedule_blocks(id,venue,court,day,start,end,reason,status,release_reason,created) VALUES(?,?,?,?,?,?,?,'ACTIVE','',?)").bind(a.id, venue.id, a.court, a.day, a.start, a.end, a.reason, now).run();
            return json({ ok: true, id: a.id });
        }
        if (a.action === 'release_block') {
            const block = await db.prepare('SELECT * FROM schedule_blocks WHERE id=? AND venue=?').bind(a.id, venue.id).first<ScheduleBlock>();
            if (!block)
                return json({ error: 'Blok jadwal tidak ditemukan.' }, 404);
            if (block.status === 'RELEASED') {
                if (block.release_reason !== a.reason)
                    return json({ error: 'Blok sudah dibuka dengan alasan berbeda. Muat ulang data.' }, 409);
                return json({ ok: true });
            }
            await db.prepare("UPDATE schedule_blocks SET status='RELEASED',release_reason=? WHERE id=? AND venue=? AND status='ACTIVE'").bind(a.reason, a.id, venue.id).run();
            return json({ ok: true });
        }
        if (a.action === 'book') {
            const existing = await db.prepare('SELECT * FROM bookings WHERE id=? AND venue=?').bind(a.id, venue.id).first<Booking>();
            if (existing) {
                if (existing.court !== a.court || existing.day !== a.day || existing.start !== a.start || existing.end !== a.start + a.duration || existing.name !== a.name || existing.phone !== a.phone)
                    return json({ error: 'Kunci operasi sudah digunakan untuk booking lain.' }, 409);
                return json({ ok: true, id: existing.id });
            }
            const c = await db.prepare('SELECT * FROM courts WHERE id=? AND venue=?').bind(a.court, venue.id).first<Court>();
            if (!c)
                return json({ error: 'Lapangan tidak ditemukan.' }, 404);
            if (!isFutureStart(a.day, a.start))
                return json({ error: 'Waktu mulai sudah lewat. Pilih jadwal setelah waktu sekarang (WIB).' }, 400);
            const total = validateSlot(c, a.start, a.duration);
            await db.prepare("INSERT INTO bookings(id,venue,court,name,phone,day,start,end,starts_at,ends_at,sport,unit,rate,total,status,reason,created,actor) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,'CONFIRMED','',?,?)").bind(a.id, venue.id, c.id, a.name, a.phone, a.day, a.start, a.start + a.duration, instant(a.day, a.start), instant(a.day, a.start + a.duration), c.sport, c.unit, c.price, total, now, ctx.user.actorId).run();
            return json({ ok: true, id: a.id });
        }
        if (a.action === 'payment') {
            const order=await resolveOrder(db,venue.id,a.booking);if(!order)return json({error:'Booking tidak ditemukan.'},409);a.booking=order;
            const old = await db.prepare('SELECT * FROM payments WHERE id=? AND venue=?').bind(a.id, venue.id).first<Record<string, unknown>>();
            if (old) {
                if (old.booking !== a.booking || old.kind !== a.kind || old.amount !== a.amount || old.method !== a.method || old.note !== a.note || old.purpose !== a.purpose)
                    return json({ error: 'Kunci transaksi sudah digunakan.' }, 409);
                return json({ ok: true });
            }
            const result=await db.prepare('INSERT INTO payments(id,venue,booking,kind,amount,method,note,created,actor,purpose) SELECT ?,?,?,?,?,?,?,?,?,? WHERE ? IS NULL OR EXISTS(SELECT 1 FROM booking_bills WHERE booking=? AND venue=? AND version=?)').bind(a.id,venue.id,a.booking,a.kind,a.amount,a.method,a.note,now,ctx.user.actorId,a.purpose,a.version??null,a.booking,venue.id,a.version??null).run();
            if(!result.meta.changes)return json({error:'Tagihan berubah. Muat ulang sebelum mencatat pembayaran.'},409);
            return json({ ok: true });
        }
        if (a.action === 'cancel' || a.action === 'reschedule') {
            const b = await db.prepare('SELECT * FROM bookings WHERE id=? AND venue=?').bind(a.booking, venue.id).first<Booking>();
            if (!b)
                return json({ error: 'Booking tidak ditemukan.' }, 404);
            if (b.status === 'CANCELLED' && a.action === 'cancel')
                return json({ ok: true });
            if (b.status !== 'CONFIRMED')
                return json({ error: 'Booking tidak dapat diubah.' }, 409);
            if (a.action === 'cancel') {
                const result = await db.prepare("UPDATE bookings SET status='CANCELLED',reason=?,actor=? WHERE id=? AND venue=? AND status='CONFIRMED'").bind(a.reason, ctx.user.actorId, a.booking, venue.id).run();
                if (!result.meta.changes)
                    return json({ error: 'Booking berubah. Muat ulang data.' }, 409);
            }
            else {
                if (!isFutureStart(a.day, a.start))
                    return json({ error: 'Jadwal baru harus setelah waktu sekarang (WIB).' }, 400);
                if (Date.parse(b.ends_at) < Date.now())
                    return json({ error: 'Jadwal yang sudah berlalu tidak dapat dipindahkan.' }, 409);
                const c = await db.prepare('SELECT * FROM courts WHERE id=? AND venue=?').bind(b.court, venue.id).first<Court>();
                if (!c)
                    throw Error('Lapangan tidak ditemukan.');
                validateSlot(c, a.start, b.end - b.start);
                const updated = await db.prepare("UPDATE bookings SET day=?,start=?,end=?,starts_at=?,ends_at=?,reason=?,actor=? WHERE id=? AND venue=? AND status='CONFIRMED' AND day=? AND start=? AND end=?").bind(a.day, a.start, a.start + b.end - b.start, instant(a.day, a.start), instant(a.day, a.start + b.end - b.start), a.reason, ctx.user.actorId, b.id, venue.id, b.day, b.start, b.end).run();
                if (!updated.meta.changes)
                    return json({ error: 'Booking berubah. Muat ulang sebelum mencoba lagi.' }, 409);
            }
            return json({ ok: true });
        }
        if (a.action === 'create_court') {
            if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(a.court.id))
                return json({ error: 'ID lapangan baru tidak valid.' }, 400);
            await createCourt(db, venue.id, a.court);
            return json({ ok: true, id: a.court.id });
        }
        if (a.action === 'court') {
            await updateCourt(db, venue.id, a.court);
            return json({ ok: true, id: a.court.id });
        }
        if (a.action === 'profile') {
            await db.prepare('UPDATE venues SET name=?,address=?,phone=? WHERE id=?').bind(a.name, a.address, a.phone, venue.id).run();
            return json({ ok: true });
        }
        if (a.action === 'plugin') {
            await db.prepare('INSERT OR IGNORE INTO plugin_requests(id,venue,code,created) VALUES(?,?,?,?)').bind(crypto.randomUUID(), venue.id, a.code, now).run();
            return json({ ok: true });
        }
        return json({ error: 'Tindakan tidak tersedia.' }, 400);
    }
    catch (e) {
        if (e instanceof OrderError)return json({error:e.message},e.status);
        if (e instanceof CourtError)
            return json({ error: e.message }, e.status);
        const msg = e instanceof Error ? e.message : '';
        const billError=billingError(msg);if(billError)return json({error:billError},409);
        if (msg.includes('BLOCK_CONFLICT'))
            return json({ error: 'Waktu ini diblokir. Pilih jadwal lain atau buka blok terlebih dahulu.' }, 409);
        if (msg.includes('INVALID_BLOCK'))
            return json({ error: 'Data blok jadwal tidak valid.' }, 400);
        if (msg.includes('SLOT_CONFLICT'))
            return json({ error: 'Jadwal bentrok. Pilih waktu atau lapangan lain.' }, 409);
        if (msg.includes('PAYMENT_LIMIT'))
            return json({ error: 'Nominal melebihi saldo atau jumlah yang dapat dikembalikan.' }, 409);
        if (msg.includes('INVALID_BOOKING'))
            return json({ error: 'Booking tidak ditemukan atau sudah dibatalkan.' }, 409);
        if (msg.includes('aturan lapangan') || msg.includes('nonaktif'))
            return json({ error: msg }, 400);
        console.error('workspace-write', e instanceof Error ? e.name : 'error');
        return json({ error: 'Perubahan belum tersimpan. Coba lagi dengan data yang sama.' }, 503);
    }
}
