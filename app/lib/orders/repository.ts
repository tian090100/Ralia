import {isFutureStart} from '@/lib/booking-time';
import {instant,validateSlot,type Court} from '@/lib/domain';
import type {OrderInput} from './validation';
export class OrderError extends Error{constructor(message:string,public status=409){super(message)}}
export async function createOrder(db:D1Database,venue:string,actor:string,input:OrderInput){
 const payload=JSON.stringify({name:input.name,phone:input.phone,slots:input.slots});
 async function retry(){const old=await db.prepare('SELECT venue,payload FROM booking_orders WHERE id=?').bind(input.id).first<{venue:string;payload:string}>();if(!old)return false;if(old.venue!==venue||old.payload!==payload)throw new OrderError('Identitas pesanan telah digunakan untuk data lain.');return true}
 if(await retry())return input.id;
 const rows=[];
 for(let i=0;i<input.slots.length;i++){
  const slot=input.slots[i];const court=await db.prepare('SELECT * FROM courts WHERE id=? AND venue=?').bind(slot.court,venue).first<Court>();
  if(!court)throw new OrderError('Lapangan tidak ditemukan.',404);
  if(!isFutureStart(slot.day,slot.start))throw new OrderError('Semua jadwal harus dimulai setelah waktu sekarang (WIB).',400);
  let total:number;try{total=validateSlot(court,slot.start,slot.duration)}catch(e){throw new OrderError(court.name+': '+(e as Error).message,400)}
  rows.push({slot,court,total,id:i===0?input.id:input.id+':'+i});
 }
 const now=new Date().toISOString();
 const statements=[db.prepare('INSERT INTO booking_orders(id,venue,name,phone,slot_count,payload,created,actor) VALUES(?,?,?,?,?,?,?,?)').bind(input.id,venue,input.name,input.phone,input.slots.length,payload,now,actor),...rows.map(({slot,court,total,id})=>db.prepare("INSERT INTO bookings(id,order_id,venue,court,name,phone,day,start,end,starts_at,ends_at,sport,unit,rate,total,status,reason,created,actor) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'CONFIRMED','',?,?)").bind(id,input.id,venue,court.id,input.name,input.phone,slot.day,slot.start,slot.start+slot.duration,instant(slot.day,slot.start),instant(slot.day,slot.start+slot.duration),court.sport,court.unit,court.price,total,now,actor))];
 try{await db.batch(statements)}catch(e){if(await retry())return input.id;throw e}
 return input.id;
}
export async function resolveOrder(db:D1Database,venue:string,booking:string){return (await db.prepare('SELECT order_id FROM bookings WHERE id=? AND venue=?').bind(booking,venue).first<{order_id:string}>())?.order_id||null}
