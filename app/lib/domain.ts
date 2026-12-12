import {z} from 'zod';
import {courtSchema} from './courts/validation';
export {courtSchema} from './courts/validation';
export const dateSchema=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v,'Tanggal tidak valid');
const minute=z.number().int().min(0).max(1439);
export const actionSchema=z.discriminatedUnion('action',[
z.object({action:z.literal('block'),id:z.string().uuid(),court:z.string().min(1),day:dateSchema,start:minute,end:z.number().int().min(1).max(1440),reason:z.string().trim().min(3).max(250)}),
z.object({action:z.literal('release_block'),id:z.string().uuid(),reason:z.string().trim().min(3).max(250)}),
z.object({action:z.literal('book'),id:z.string().uuid(),court:z.string(),day:dateSchema,start:minute,duration:z.number().int().positive().max(1440),name:z.string().trim().min(2).max(80),phone:z.string().trim().max(30)}),
z.object({action:z.literal('payment'),purpose:z.enum(['DP','PAYMENT','SETTLEMENT']).default('PAYMENT'),version:z.number().int().nonnegative().optional(),id:z.string().uuid(),booking:z.string(),kind:z.enum(['PAYMENT','REFUND']),amount:z.number().int().positive().max(100000000),method:z.enum(['Tunai','Transfer','QRIS']),note:z.string().trim().max(250)}),
z.object({action:z.literal('complete'),booking:z.string()}),
z.object({action:z.literal('complete_order'),booking:z.string()}),
z.object({action:z.literal('cancel'),booking:z.string(),reason:z.string().trim().min(3).max(250)}),
z.object({action:z.literal('reschedule'),booking:z.string(),day:dateSchema,start:minute,reason:z.string().trim().min(3).max(250)}),
z.object({action:z.literal('court'),court:courtSchema}),
z.object({action:z.literal('create_court'),court:courtSchema}),
z.object({action:z.literal('profile'),name:z.string().trim().min(2).max(80),address:z.string().trim().max(200),phone:z.string().trim().max(30)}),
z.object({action:z.literal('plugin'),code:z.enum(['member','online','pos','whatsapp'])})]);
export type Court={id:string;venue:string;name:string;sport:string;unit:number;minimum:number;step:number;price:number;open:number;close:number;active:number;upcoming_count?:number};
export type Booking={order_id:string;order_status:string;slot_count:number;slot_total:number;court_total:number;extras:number;bill_state:'OPEN'|'CLOSED';bill_version:number;id:string;venue:string;court:string;name:string;phone:string;day:string;start:number;end:number;starts_at:string;ends_at:string;sport:string;unit:number;rate:number;total:number;status:string;reason:string;created:string;paid:number};
export type Payment={purpose?:'DP'|'PAYMENT'|'SETTLEMENT';id:string;booking:string;kind:string;amount:number;method:string;note:string;created:string};
export type ScheduleBlock={id:string;court:string;day:string;start:number;end:number;reason:string;status:'ACTIVE'|'RELEASED';release_reason:string};
export type Data={venue:{id:string;name:string;address:string;phone:string;timezone:string};courts:Court[];blocks:ScheduleBlock[];bookings:Booking[];payments:Payment[];requests:{code:string;created:string}[];role:'OWNER'|'STAFF';operator:boolean;subscriptions:Subscription[];user:string;authMode?:'email'|'platform'};
export function validateSlot(c:Court,start:number,duration:number){if(!c.active)throw Error('Lapangan sedang nonaktif.');if(start<c.open||start+duration>c.close||duration<c.minimum||duration%c.unit!==0||(start-c.open)%c.step!==0)throw Error('Jam atau durasi tidak sesuai aturan lapangan.');return duration/c.unit*c.price}
export const time=(n:number)=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
export const amount=(n:number)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
export const localDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function instant(day:string,mins:number){return new Date(Date.parse(day+'T00:00:00+07:00')+mins*60000).toISOString()}
export function csvCell(v:unknown){let s=String(v??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}



export type Subscription={id:string;code:string;starts:string;ends:string;version:number;status:'ACTIVE'|'EXPIRED'|'SCHEDULED'};
export type HistoryEntry={court_label?:string;actor_label?:string;id:number;action:string;created:string;detail:string};

