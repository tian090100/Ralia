'use client';
import { useEffect, useState } from 'react';
import { amount, time, type HistoryEntry } from '@/lib/domain';
export function BookingHistory({ id }: {
    id: string;
}) { const [items, setItems] = useState<HistoryEntry[]>([]), [error, setError] = useState(''), [loading, setLoading] = useState(true); useEffect(() => { const controller = new AbortController(); setLoading(true); setError(''); fetch('/api/manage?booking=' + encodeURIComponent(id), { signal: controller.signal }).then(async (r) => { const d = await r.json() as {
    error?: string;
    history: HistoryEntry[];
}; if (!r.ok)
    throw Error(d.error); setItems(d.history); }).catch(e => { if (!controller.signal.aborted)
    setError(e.message); }).finally(() => { if (!controller.signal.aborted)
    setLoading(false); }); return () => controller.abort(); }, [id]); return <section className="space-y-3 border-t pt-4" aria-label="Riwayat booking"><h3 className="font-semibold">Riwayat perubahan</h3>{loading ? <p className="meta">Memuat riwayat…</p> : error ? <p role="alert">{error}</p> : items.map(item => { let d: Record<string, string | number> = {}; try {
    d = JSON.parse(item.detail);
}
catch { } return <div key={item.id} className="rounded-lg bg-muted p-3 text-sm">{item.court_label&&<div className="meta">{item.court_label}</div>}<strong>{item.action === 'BILL_ITEM_ADDED' ? 'Item ditambahkan' : item.action === 'BILL_ITEM_VOIDED' ? 'Item dibatalkan' : item.action === 'BILL_CLOSED' ? 'Tagihan ditutup' : item.action === 'BILL_REOPENED' ? 'Koreksi tagihan dibuka' : item.action === 'BOOKING_CREATED' ? 'Booking dibuat' : item.action === 'PAYMENT' ? (d.purpose==='DP'?'DP dicatat':d.purpose==='SETTLEMENT'?'Pelunasan dicatat':'Pembayaran dicatat') : item.action === 'REFUND' ? 'Refund dicatat' : d.new_status === 'COMPLETED' ? 'Booking selesai' : d.new_status === 'CANCELLED' ? 'Booking dibatalkan' : 'Jadwal diperbarui'}</strong><div>{item.action.startsWith('BILL_ITEM_') ? d.name+' · '+amount(Number(d.amount)) : item.action === 'PAYMENT' || item.action === 'REFUND' ? amount(Number(d.amount)) + ' · ' + d.method : item.action === 'BOOKING_UPDATED' && d.old_day ? d.old_day + ' ' + time(Number(d.old_start)) + ' → ' + d.new_day + ' ' + time(Number(d.new_start)) : d.day ? d.day + ' ' + time(Number(d.start)) + '–' + time(Number(d.end)) : ''}</div>{(d.reason || d.note) && <p>{d.reason || d.note}</p>}<div className="meta break-all">{new Date(item.created).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB · {d.actor && d.actor !== 'legacy' ? (item.actor_label || 'Akun sebelumnya') : 'Data lama (pelaku belum dicatat)'}</div></div>; })}</section>; }
