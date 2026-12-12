'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { manage } from '@/lib/manage-client';
import { pluginCodes, subscriptionStatus } from '@/lib/plugins';
import type { Data } from '@/lib/domain';
const names: Record<string, string> = { member: 'Member & Jadwal Rutin', online: 'Booking Online', pos: 'Kasir & Stok', whatsapp: 'Pengingat WhatsApp' };
export function SubscriptionManager({ data, reload }: {
    data: Data;
    reload: () => Promise<void>;
}) { const [notes, setNotes] = useState<Record<string, string>>({}), [code, setCode] = useState('member'), [end, setEnd] = useState(''), [reason, setReason] = useState(''), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [operation, setOperation] = useState(() => crypto.randomUUID()), [starts] = useState(() => new Date().toISOString()); useEffect(() => { fetch('/api/manage').then(async (r) => { const d = await r.json() as {
    error?: string;
    settings: {
        code: string;
        note: string;
    }[];
}; if (!r.ok)
    throw Error(d.error); setNotes(Object.fromEntries(d.settings.map((s: {
    code: string;
    note: string;
}) => [s.code, s.note]))); }).catch(e => setMessage(e.message)); }, []); async function save(payload: unknown) { setBusy(true); try {
    await manage(payload);
    await reload();
    setOperation(crypto.randomUUID());
    setMessage('Perubahan tersimpan.');
}
catch (e) {
    setMessage((e as Error).message);
}
finally {
    setBusy(false);
} } return <section className="space-y-4 mt-6"><h2>Langganan plugin</h2><p className="meta">Fondasi aktivasi dan masa akses. Modul operasional Member, Booking Online, Kasir, dan WhatsApp masih dalam pengembangan. Belum ada penagihan otomatis.</p><div className="plugin-grid">{pluginCodes.map(code => { const s = data.subscriptions.find(s => s.code === code), status = s ? subscriptionStatus(s) : 'INACTIVE'; return <article className="panel plugin-card" key={code}><h3>{names[code]}</h3><strong>{({ ACTIVE: 'Aktif', EXPIRED: 'Kedaluwarsa', SCHEDULED: 'Terjadwal', INACTIVE: 'Belum aktif' })[status]}</strong>{s && <p className="meta">{new Date(s.starts).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} – {new Date(s.ends).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB</p>}<label className="field">Catatan konfigurasi<Input maxLength={500} readOnly={status !== 'ACTIVE'} value={notes[code] || ''} onChange={e => setNotes({ ...notes, [code]: e.target.value })}/></label><Button disabled={busy || status !== 'ACTIVE'} onClick={() => void save({ action: 'plugin_note', code, note: notes[code] || '' })}>Simpan catatan</Button>{status !== 'ACTIVE' && <p className="meta">Hanya baca. Hubungi operator Ralia untuk aktivasi atau perpanjangan.</p>}</article>; })}</div>{data.operator && <form className="panel profile-form space-y-3" onSubmit={e => { e.preventDefault(); const old = data.subscriptions.find(s => s.code === code); void save({ action: 'subscribe', id: operation, code, starts: old?.starts || starts, ends: new Date(end + ':00+07:00').toISOString(), expectedVersion: old?.version || 0, reason }); }}><h3>Operator Ralia · Aktivasi / perpanjangan</h3><label className="field">Plugin<select value={code} onChange={e => { setCode(e.target.value); setOperation(crypto.randomUUID()); }}>{pluginCodes.map(c => <option value={c} key={c}>{names[c]}</option>)}</select></label><label className="field">Berlaku sampai (WIB, batas akhir eksklusif)<Input type="datetime-local" required value={end} onChange={e => { setEnd(e.target.value); setOperation(crypto.randomUUID()); }}/></label><label className="field">Alasan / referensi<Input required minLength={3} maxLength={250} value={reason} onChange={e => { setReason(e.target.value); setOperation(crypto.randomUUID()); }}/></label><Button disabled={busy}>Simpan masa langganan</Button></form>}{message && <p role="status">{message}</p>}</section>; }
