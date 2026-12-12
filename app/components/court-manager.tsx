'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {NumberInput} from '@/components/number-input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { courtSchema, newCourt, SPORTS, type CourtInput } from '@/lib/courts/validation';
import { amount, time, type Court } from '@/lib/domain';

export function CourtManager({ courts, save }: { courts: Court[]; save: (action: 'court' | 'create_court', court: CourtInput) => Promise<unknown> }) {
  const [draft, setDraft] = useState<CourtInput | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  function open(court?: Court) {
    setCreating(!court);
    setDraft(court ? courtSchema.parse(court) : newCourt(crypto.randomUUID()));
    setError(''); setErrors({});
  }
  function fieldError(key: string) {
    return errors[key] ? <span id={`court-${key}-error`} className="form-error">{errors[key]}</span> : null;
  }
  const accessibility = (key: string) => ({ 'aria-invalid': !!errors[key], 'aria-describedby': errors[key] ? `court-${key}-error` : undefined });
  const upcoming = courts.find(c => c.id === draft?.id)?.upcoming_count || 0;
  return <>
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <p className="meta">{courts.length} lapangan · {courts.filter(c => c.active).length} aktif</p>
      <Button data-testid="court-create" onClick={() => open()}>Tambah lapangan</Button>
    </div>
    <div className="court-grid">{courts.map(c => <article className="panel court-card" data-sport={c.sport} key={c.id} data-testid={`court-card-${c.id}`}>
      <div className="card-info"><h2>{c.name}</h2><span className={'status ' + (!c.active ? 'cancelled' : '')}>{c.active ? 'Aktif' : 'Nonaktif'}</span></div>
      <p className="meta">{c.sport}</p>
      <div><span className="court-price">{amount(c.price)}</span><span className="meta"> / {c.unit} menit</span></div>
      <p className="meta">{time(c.open)}–{time(c.close)} · Minimum {c.minimum} menit<br/>Mulai setiap {c.step} menit</p>
      <Button variant="outline" aria-label={`Atur lapangan ${c.name}`} onClick={() => open(c)}>Atur lapangan</Button>
    </article>)}</div>
    <Dialog open={!!draft} onOpenChange={value => { if (!value && !busy) setDraft(null); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto" data-testid="court-dialog">
        <DialogHeader><DialogTitle>{creating ? 'Tambah lapangan' : 'Pengaturan lapangan'}</DialogTitle><DialogDescription>Atur tarif dan waktu bermain untuk lapangan ini.</DialogDescription></DialogHeader>
        {draft && <form data-testid="court-form" className="space-y-4" onSubmit={async event => {
          event.preventDefault(); if (busy) return;
          const parsed = courtSchema.safeParse(draft);
          if (!parsed.success) { setErrors(Object.fromEntries(parsed.error.issues.map(issue => [String(issue.path[0]), issue.message]))); return; }
          setErrors({}); setError(''); setBusy(true);
          try { await save(creating ? 'create_court' : 'court', parsed.data); setDraft(null); }
          catch (reason) { setError(reason instanceof Error ? reason.message : 'Lapangan belum tersimpan. Coba lagi.'); }
          finally { setBusy(false); }
        }}>
          <fieldset disabled={busy} className="space-y-4">
            <div className="form-grid">
              <label className="field">Nama lapangan<Input required minLength={2} maxLength={60} value={draft.name} {...accessibility('name')} onChange={e => setDraft({ ...draft, name: e.target.value })}/>{fieldError('name')}</label>
              <label className="field">Olahraga<select className="h-10 rounded-md border px-3 bg-white" value={draft.sport} onChange={e => setDraft({ ...draft, sport: e.target.value as CourtInput['sport'] })}>{SPORTS.map(s => <option key={s}>{s}</option>)}</select></label>
              {([{ key: 'price', label: 'Tarif per unit (Rp)', min: 1000, max: 10000000 }, { key: 'unit', label: 'Unit durasi (menit)', min: 15, max: 120 }, { key: 'minimum', label: 'Durasi minimum (menit)', min: 15, max: 360 }, { key: 'step', label: 'Interval mulai (menit)', min: 15, max: 120 }] as const).map(f => <label className="field" key={f.key}>{f.label}<NumberInput required min={f.min} max={f.max} value={draft[f.key]} {...accessibility(f.key)} onValueChange={value => setDraft({ ...draft, [f.key]: value })}/>{fieldError(f.key)}</label>)}
              {(['open', 'close'] as const).map(key => <label className="field" key={key}>{key === 'open' ? 'Jam buka' : 'Jam tutup'}<Input type="time" required value={draft[key] === 1440 ? '00:00' : time(draft[key])} {...accessibility(key)} onChange={e => {
                const [h, m] = e.target.value.split(':').map(Number); const minutes = h * 60 + m;
                setDraft({ ...draft, [key]: key === 'close' && minutes === 0 ? 1440 : minutes });
              }}/>{fieldError(key)}</label>)}
            </div>
            <p className="meta">Jam tutup 00:00 berarti akhir hari. Durasi booking dapat beberapa unit, misalnya 120 menit untuk dua jam.</p>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!draft.active} onChange={e => setDraft({ ...draft, active: e.target.checked ? 1 : 0 })}/>Terima booking baru</label>
            {!creating && <p className="notice">{upcoming} booking aktif yang belum selesai. Perubahan tidak membatalkan booking atau mengubah jadwal dan harga yang sudah tersimpan. Periksa booking tersebut jika jam operasional berubah.</p>}
            {error && <p role="alert" className="form-error">{error}</p>}
            <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setDraft(null)}>Batal</Button><Button type="submit" data-testid="court-save">{busy ? 'Menyimpan…' : 'Simpan lapangan'}</Button></div>
          </fieldset>
        </form>}
      </DialogContent>
    </Dialog>
  </>;
}

