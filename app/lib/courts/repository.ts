import type { D1Database } from '@cloudflare/workers-types';
import { courtValues, type CourtInput } from './validation';

export class CourtError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

/** A single INSERT serializes name checks with writes. UUID retries never create duplicates. */
export async function createCourt(db: D1Database, venue: string, court: CourtInput) {
  const values = courtValues(court);
  await db.prepare(`INSERT INTO courts (id,venue,name,sport,unit,minimum,step,price,open,close,active)
    SELECT ?,?,?,?,?,?,?,?,?,?,?
    WHERE NOT EXISTS (SELECT 1 FROM courts WHERE venue=? AND lower(trim(name))=lower(trim(?)))
    ON CONFLICT(id) DO NOTHING`).bind(court.id, venue, ...values, venue, court.name).run();
  const saved = await db.prepare('SELECT * FROM courts WHERE id=? AND venue=?').bind(court.id, venue).first<CourtInput>();
  if (!saved) throw new CourtError('Nama lapangan sudah digunakan atau permintaan tidak tersedia. Gunakan nama lain.', 409);
  if (JSON.stringify(courtValues(saved)) !== JSON.stringify(values)) {
    throw new CourtError('Permintaan ini sudah tersimpan dengan data berbeda. Muat ulang daftar lapangan.', 409);
  }
  return saved;
}

export async function updateCourt(db: D1Database, venue: string, court: CourtInput) {
  const existing = await db.prepare('SELECT id FROM courts WHERE id=? AND venue=?').bind(court.id, venue).first();
  if (!existing) throw new CourtError('Lapangan tidak ditemukan.', 404);
  const result = await db.prepare(`UPDATE courts SET name=?,sport=?,unit=?,minimum=?,step=?,price=?,open=?,close=?,active=?
    WHERE id=? AND venue=? AND NOT EXISTS
    (SELECT 1 FROM courts WHERE venue=? AND id!=? AND lower(trim(name))=lower(trim(?)))`)
    .bind(...courtValues(court), court.id, venue, venue, court.id, court.name).run();
  if (!result.meta.changes) throw new CourtError('Nama lapangan sudah digunakan. Gunakan nama lain.', 409);
}
