'use client';
import { manage } from '@/lib/manage-client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
type Account = {
    user_id: string;
    email: string;
    role: string;
    active: number;
};
export function AccessManager() { const [accounts, setAccounts] = useState<Account[]>([]), [configured, setConfigured] = useState(false), [email, setEmail] = useState(''), [message, setMessage] = useState(''), [busy, setBusy] = useState(false); async function load() { const r = await fetch('/api/manage'); const d = await r.json() as {
    error?: string;
    accounts: Account[];
    emailConfigured: boolean;
}; if (!r.ok)
    throw Error(d.error); setAccounts(d.accounts); setConfigured(d.emailConfigured); } useEffect(() => { load().catch(e => setMessage(e.message)); }, []); async function save(payload: unknown) { setBusy(true); try {
    await manage(payload);
    await load();
    setMessage('Akses berhasil diperbarui.');
    setEmail('');
}
catch (e) {
    setMessage((e as Error).message);
}
finally {
    setBusy(false);
} } return <section className="panel profile-form space-y-5"><h2>Pengguna & akses</h2><p className="meta">Pemilik mengatur venue dan keuangan. Petugas mengurus booking, perubahan jadwal, penyelesaian, dan penerimaan pembayaran.</p>{!configured && <p className="notice">Mode evaluasi pemilik. Undangan petugas tersedia setelah layanan akun email dikonfigurasi.</p>}<form className="space-y-3" onSubmit={e => { e.preventDefault(); void save({ action: 'invite', email }); }}><label className="field">Email petugas<Input type="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)}/></label><Button disabled={busy || !configured}>Undang petugas</Button></form><div className="space-y-3">{accounts.map(a => <div key={a.user_id} className="flex flex-wrap items-center justify-between gap-3 border-t pt-3"><div>{a.email || 'Akun pemilik'}<div className="meta">{a.role === 'OWNER' ? 'Pemilik' : 'Petugas'} · {a.active ? 'Aktif' : 'Nonaktif'}</div></div>{a.role === 'STAFF' && <Button variant="outline" disabled={busy} onClick={() => void save({ action: 'account', id: a.user_id, active: !a.active })}>{a.active ? 'Nonaktifkan' : 'Aktifkan'}</Button>}</div>)}</div>{message && <p role="status">{message}</p>}</section>; }
