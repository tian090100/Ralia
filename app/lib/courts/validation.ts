import { z } from 'zod';

export const SPORTS = ['Badminton', 'Futsal', 'Padel', 'Minisoccer', 'Basket', 'Tenis', 'Voli'] as const;

export const courtSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, 'Nama lapangan minimal 2 karakter.').max(60),
  sport: z.enum(SPORTS),
  unit: z.number().int().min(15).max(120),
  minimum: z.number().int().min(15).max(360),
  step: z.number().int().min(15).max(120),
  price: z.number().int().min(1000, 'Tarif minimal Rp1.000.').max(10000000),
  open: z.number().int().min(0).max(1439),
  close: z.number().int().min(1).max(1440),
  active: z.number().int().min(0).max(1),
}).superRefine((court, ctx) => {
  const issue = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });
  if (court.close <= court.open) issue('close', 'Jam tutup harus setelah jam buka pada hari yang sama.');
  if (court.minimum % court.unit !== 0) issue('minimum', 'Durasi minimum harus kelipatan unit durasi.');
  if (court.minimum > court.close - court.open) issue('minimum', 'Durasi minimum melebihi jam operasional.');
});

export type CourtInput = z.infer<typeof courtSchema>;

export function newCourt(id: string): CourtInput {
  return { id, name: '', sport: 'Badminton', unit: 60, minimum: 60, step: 30, price: 80000, open: 480, close: 1320, active: 1 };
}

export function courtValues(court: CourtInput) {
  return [court.name, court.sport, court.unit, court.minimum, court.step, court.price, court.open, court.close, court.active];
}
