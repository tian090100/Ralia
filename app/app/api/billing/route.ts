import {resolveOrder} from '@/lib/orders/repository';
import {workspaceContext} from '@/lib/workspace-context';
import {billingActionSchema,bookingWithBill,billedBooking,billingError} from '@/lib/billing/domain';
import type {Booking} from '@/lib/domain';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request){try{
 const c=await workspaceContext();if(!c)return json({error:'Silakan masuk.'},401);
 const params=new URL(req.url).searchParams,requested=params.get('booking');
 const booking=requested?await resolveOrder(c.db,c.venue.id,requested):null;if(requested&&!booking)return json({error:'Booking tidak ditemukan.'},404);
 if(!booking){const rows=await c.db.prepare(bookingWithBill+" WHERE b.venue=? AND b.id=b.order_id AND t.order_status!='CANCELLED' AND t.total>t.paid ORDER BY b.day,b.start,b.id").bind(c.venue.id).all<Booking&{invoice_total:number}>();return json({bookings:rows.results.map(billedBooking)});}

 const [bookingRows,items,payments,allocations]=await c.db.batch([
 c.db.prepare(bookingWithBill+' WHERE b.id=? AND b.venue=?').bind(booking,c.venue.id),
 c.db.prepare('SELECT * FROM booking_items WHERE booking=? AND venue=? ORDER BY created,id').bind(booking,c.venue.id),
 c.db.prepare('SELECT * FROM payments WHERE booking=? AND venue=? ORDER BY created,id').bind(booking,c.venue.id),
 c.db.prepare(bookingWithBill.replace('SELECT b.*,','SELECT b.*,(SELECT name FROM courts WHERE id=b.court AND venue=b.venue) AS court_name,')+' WHERE b.order_id=? AND b.venue=? ORDER BY b.day,b.start,b.id').bind(booking,c.venue.id)
 ]);
 const b=bookingRows.results[0] as unknown as Booking&{invoice_total:number};if(!b)return json({error:'Booking tidak ditemukan.'},404);
 return json({booking:billedBooking(b),items:items.results,payments:payments.results,venue:c.venue,allocations:(allocations.results as unknown as (Booking&{invoice_total:number})[]).map(billedBooking),court:''});
 }catch{return json({error:'Tagihan belum dapat dimuat.'},503)}}
export async function POST(req:Request){try{
 if(req.headers.get('origin')!==new URL(req.url).origin)return json({error:'Permintaan ditolak.'},403);
 const c=await workspaceContext();if(!c)return json({error:'Silakan masuk.'},401);
 const parsed=billingActionSchema.safeParse(await req.json());if(!parsed.success)return json({error:parsed.error.issues[0]?.message||'Data tidak valid.'},400);
 const a=parsed.data;const order=await resolveOrder(c.db,c.venue.id,a.booking);if(!order)return json({error:'Booking tidak ditemukan.'},404);a.booking=order;if((a.action==='void_item'||a.action==='reopen')&&c.user.role!=='OWNER')return json({error:'Koreksi hanya dapat dilakukan pemilik.'},403);
 const bill=await c.db.prepare('SELECT * FROM booking_bills WHERE booking=? AND venue=?').bind(a.booking,c.venue.id).first<{version:number;state:string}>();if(!bill)return json({error:'Booking tidak ditemukan.'},404);
 if(a.action==='add_item'){
 if(a.quantity*a.price>100000000)return json({error:'Subtotal item maksimal Rp100.000.000.'},400);
 const old=await c.db.prepare('SELECT * FROM booking_items WHERE id=? AND venue=?').bind(a.id,c.venue.id).first<{booking:string;name:string;quantity:number;price:number}>();
 if(old)return old.booking===a.booking&&old.name===a.name&&old.quantity===a.quantity&&old.price===a.price?json({ok:true}):json({error:'Kunci item sudah digunakan.'},409);
 const result=await c.db.prepare("INSERT INTO booking_items(id,booking,venue,name,quantity,price,actor,created) SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM booking_bills WHERE booking=? AND venue=? AND version=?)").bind(a.id,a.booking,c.venue.id,a.name,a.quantity,a.price,c.user.actorId,new Date().toISOString(),a.booking,c.venue.id,a.version).run();if(!result.meta.changes)return json({error:'Tagihan berubah. Muat ulang.'},409);
 }else if(a.action==='void_item'){
 const old=await c.db.prepare('SELECT status,reason FROM booking_items WHERE id=? AND booking=? AND venue=?').bind(a.id,a.booking,c.venue.id).first<{status:string;reason:string}>();if(!old)return json({error:'Item tidak ditemukan.'},404);if(old.status==='VOID')return old.reason===a.reason?json({ok:true}):json({error:'Item sudah dibatalkan dengan alasan berbeda.'},409);
 const result=await c.db.prepare("UPDATE booking_items SET status='VOID',reason=?,actor=? WHERE id=? AND booking=? AND venue=? AND status='ACTIVE' AND EXISTS(SELECT 1 FROM booking_bills WHERE booking=? AND version=?)").bind(a.reason,c.user.actorId,a.id,a.booking,c.venue.id,a.booking,a.version).run();if(!result.meta.changes)return json({error:'Tagihan berubah. Muat ulang.'},409);
 }else{
 if(a.action==='reopen'&&a.reason.length<3)return json({error:'Isi alasan koreksi minimal 3 karakter.'},400);
 const target=a.action==='close'?'CLOSED':'OPEN';
 const result=await c.db.prepare('UPDATE booking_bills SET state=?,version=version+1,actor=?,reason=? WHERE booking=? AND venue=? AND version=? AND state!=?').bind(target,c.user.actorId,a.reason,a.booking,c.venue.id,a.version,target).run();if(!result.meta.changes)return json({error:'Status tagihan berubah. Muat ulang.'},409);
 }
 return json({ok:true});
 }catch(e){const message=billingError(e instanceof Error?e.message:'');return json({error:message||'Perubahan belum tersimpan. Muat ulang lalu coba kembali.'},message?409:503)}}

