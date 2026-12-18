import { currentUser } from '@/lib/auth/server';
import { database } from '@/lib/storage';
export async function workspaceContext() {
    const user = await currentUser();
    if (!user)
        return null;
    const db = database();
    let venue = await db.prepare('SELECT * FROM venues WHERE owner=?').bind(user.userId).first<Record<string, string>>();
    if (!venue) {
        await db.prepare('INSERT OR IGNORE INTO venues (id,owner,name,address,phone,timezone) VALUES (?,?,?,?,?,?)').bind(crypto.randomUUID(), user.userId, 'Venue Saya', '', '', 'Asia/Jakarta').run();
        venue = await db.prepare('SELECT * FROM venues WHERE owner=?').bind(user.userId).first<Record<string, string>>();
    }
    if (!venue)
        throw Error('Venue belum tersedia');
    const existing = await db.prepare('SELECT COUNT(*) AS total FROM courts WHERE venue=?').bind(venue.id).first<{ total: number }>();
    if (existing && existing.total > 0)
        return { db, user, venue };
    const defaults = [['badminton', 'Badminton 01', 'Badminton', 60, 60, 30, 80000], ['futsal', 'Futsal 01', 'Futsal', 60, 60, 30, 250000], ['padel', 'Padel 01', 'Padel', 30, 90, 30, 150000], ['minisoccer', 'Minisoccer 01', 'Minisoccer', 60, 120, 30, 400000]] as const;
    await db.batch(defaults.map(c => db.prepare('INSERT OR IGNORE INTO courts (id,venue,name,sport,unit,minimum,step,price,open,close,active) VALUES (?,?,?,?,?,?,?,?,480,1320,1)').bind(venue!.id + '-' + c[0], venue!.id, c[1], c[2], c[3], c[4], c[5], c[6])));
    return { db, user, venue };
}
