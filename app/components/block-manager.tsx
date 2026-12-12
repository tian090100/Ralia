'use client';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {time,type Court,type ScheduleBlock} from '@/lib/domain';

export function BlockManager({courts,blocks,day,save}:{courts:Court[];blocks:ScheduleBlock[];day:string;save:(payload:unknown)=>Promise<unknown>}){
 const [draft,setDraft]=useState<{id:string;court:string;day:string;start:string;end:string;reason:string}|null>(null);
 const [release,setRelease]=useState<ScheduleBlock|null>(null),[reason,setReason]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(payload:unknown){if(busy)return;setBusy(true);setError('');try{await save(payload);setDraft(null);setRelease(null)}catch(e){setError(e instanceof Error?e.message:'Perubahan gagal.')}finally{setBusy(false)}}
 const minutes=(s:string)=>{const [h,m]=s.split(':').map(Number);return h*60+m};
 return <section className="panel p-5 mt-6" data-testid="schedule-blocks">
 <div className="flex justify-between items-center gap-3"><div><h2>Blok jadwal</h2><p className="meta">Penutupan pada {day} · seluruh lapangan</p></div><Button variant="outline" disabled={!courts.length} data-testid="block-create" onClick={()=>{setError('');setDraft({id:crypto.randomUUID(),court:courts[0].id,day,start:time(courts[0].open),end:courts[0].close===1440?'00:00':time(courts[0].close),reason:''})}}>Blok jadwal</Button></div>
 {!blocks.length?<p className="meta mt-4">Belum ada blok jadwal pada tanggal ini.</p>:<ul className="space-y-3 mt-4">{blocks.map(b=><li key={b.id} className="border rounded-md p-3" data-testid={`block-${b.id}`}><strong>{courts.find(c=>c.id===b.court)?.name} · {time(b.start)}–{time(b.end)}</strong><p className="text-sm break-words">{b.reason}</p><div className="flex items-center justify-between gap-3 mt-2"><span className="meta">{b.status==='ACTIVE'?'Diblokir':'Dibuka kembali: '+b.release_reason}</span>{b.status==='ACTIVE'&&<Button size="sm" variant="outline" aria-label={`Buka blok ${courts.find(c=>c.id===b.court)?.name} ${time(b.start)}`} onClick={()=>{setError('');setReason('');setRelease(b)}}>Buka blok</Button>}</div></li>)}</ul>}
 <Dialog open={!!draft||!!release} onOpenChange={v=>{if(!v&&!busy){setDraft(null);setRelease(null)}}}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{draft?'Blok jadwal':'Buka blok jadwal'}</DialogTitle><DialogDescription>{draft?'Tutup waktu bermain untuk maintenance atau acara khusus. Booking yang sudah ada tidak akan dibatalkan.':'Slot kembali tersedia jika sesuai jam operasional dan tidak terisi booking.'}</DialogDescription></DialogHeader>
 <form className="space-y-4" onSubmit={e=>{e.preventDefault();if(draft){const start=minutes(draft.start),end=draft.end==='00:00'?1440:minutes(draft.end);if(end<=start){setError('Jam selesai harus setelah jam mulai.');return}void submit({action:'block',...draft,start,end})}else if(release)void submit({action:'release_block',id:release.id,reason})}}>
 <fieldset disabled={busy} className="space-y-4">{draft?<>
 <label className="field">Lapangan<select className="h-10 border rounded-md px-3" value={draft.court} onChange={e=>setDraft({...draft,court:e.target.value})}>{courts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <label className="field">Tanggal blok<Input type="date" required value={draft.day} onChange={e=>setDraft({...draft,day:e.target.value})}/></label>
 <div className="form-grid">{(['start','end'] as const).map(k=><label className="field" key={k}>{k==='start'?'Jam mulai (24 jam)':'Jam selesai (24 jam)'}<Input type="text" inputMode="text" placeholder="HH:mm" pattern="([01][0-9]|2[0-3]):[0-5][0-9]" required value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/></label>)}</div><p className="meta">Gunakan format 24 jam: 12:00 = siang, 00:00 pada jam selesai = akhir hari. Untuk satu hari penuh, isi 00:00–00:00.</p>
 <label className="field">Alasan penutupan<Input required minLength={3} maxLength={250} value={draft.reason} onChange={e=>setDraft({...draft,reason:e.target.value})}/></label>
 </>:<label className="field">Alasan membuka blok<Input required minLength={3} maxLength={250} value={reason} onChange={e=>setReason(e.target.value)}/></label>}
 {error&&<p role="alert" className="form-error">{error}</p>}<Button type="submit" data-testid="block-save">{busy?'Menyimpan…':draft?'Simpan blok':'Konfirmasi buka blok'}</Button></fieldset></form>
 </DialogContent></Dialog></section>
}
