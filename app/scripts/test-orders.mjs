import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync,mkdirSync} from 'node:fs';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
mkdirSync('.sites-runtime/order-tests',{recursive:true});
await build({entryPoints:{billing:'app/api/billing/route.ts',workspace:'app/api/workspace/route.ts',manage:'app/api/manage/route.ts',plugins:'lib/plugins.ts'},outdir:'.sites-runtime/order-tests',bundle:true,platform:'node',format:'esm',plugins:[{name:'identity',setup(b){b.onResolve({filter:/auth\/server$/},()=>({path:'auth',namespace:'mock'}));b.onResolve({filter:/^cloudflare:workers$/},()=>({path:'env',namespace:'mock'}));b.onLoad({filter:/.*/,namespace:'mock'},a=>({contents:a.path==='auth'?`export const currentUser=async()=>globalThis.actor;export const authConfig=()=>({});export const isOperator=id=>id==='operator';export const inviteStaff=async()=>{globalThis.invites++;return Response.json({id:'invited'})}`:`export const env=globalThis.testEnv;`}));}}]});
const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
const db={prepare(q){return {bind(...args){const st=sql.prepare(q);return {run:async()=>st.columns().length?({results:st.all(...args),meta:{changes:0}}):({meta:{changes:st.run(...args).changes}}),first:async()=>st.get(...args)||null,all:async()=>({results:st.all(...args)})}}}},async batch(stmts){sql.exec('BEGIN');try{const results=[];for(const st of stmts)results.push(await st.run());sql.exec('COMMIT');return results}catch(e){sql.exec('ROLLBACK');throw e}}};
globalThis.testEnv={DB:db};globalThis.invites=0;globalThis.actor={userId:'owner',actorId:'staff',role:'STAFF',displayName:'Staff'};
sql.exec("INSERT INTO venues VALUES('v','owner','Venue','','','Asia/Jakarta'),('other','other-owner','Other','','','Asia/Jakarta');INSERT INTO courts VALUES('c','v','Court','Padel',30,60,30,50000,480,1320,1);INSERT INTO auth_memberships(user_id,venue,role,active,email) VALUES('owner','v','OWNER',1,'owner@example.test'),('staff','v','STAFF',1,'staff@example.test'),('outsider','other','STAFF',1,'other@example.test')");
const w=await import('../.sites-runtime/order-tests/workspace.js'),billing=await import('../.sites-runtime/order-tests/billing.js'),manage=await import('../.sites-runtime/order-tests/manage.js');
const req=body=>new Request('https://ralia.test/api/workspace',{method:'POST',headers:{origin:'https://ralia.test','Content-Type':'application/json'},body:JSON.stringify(body)});
const read=async id=>{const r=await billing.GET(new Request('https://ralia.test/api/billing'+(id?'?booking='+encodeURIComponent(id):'')));assert.equal(r.status,200);return r.json()};
sql.exec("INSERT INTO courts VALUES('bad1','v','Badminton 1','Badminton',60,60,30,80000,480,1440,1),('bad2','v','Badminton 2','Badminton',60,60,30,80000,480,1440,1),('other-court','other','Other court','Badminton',60,60,30,80000,480,1440,1)");
const order={action:'book_order',id:crypto.randomUUID(),name:'Dua Lapangan',phone:'',slots:[{court:'bad1',day:'2098-12-24',start:480,duration:120},{court:'bad2',day:'2098-12-24',start:480,duration:120}]};
assert.equal((await w.POST(req(order))).status,200);assert.equal((await w.POST(req(order))).status,200);
assert.equal(sql.prepare('SELECT COUNT(*) n FROM bookings WHERE order_id=?').get(order.id).n,2);
assert.equal(sql.prepare('SELECT COUNT(*) n FROM booking_bills WHERE booking=?').get(order.id).n,1);
let bill=await read(order.id+':1');assert.equal(bill.booking.order_id,order.id);assert.equal(bill.booking.total,320000);assert.equal(bill.allocations.length,2);
assert.equal((await w.POST(req({...order,name:'Different'}))).status,409);
// One free slot then one occupied slot: header, first slot, bill and audit all roll back.
const conflicting={...order,id:crypto.randomUUID(),slots:[{...order.slots[0],start:720},order.slots[1]]};assert.equal((await w.POST(req(conflicting))).status,409);
assert.equal(sql.prepare('SELECT COUNT(*) n FROM bookings WHERE order_id=?').get(conflicting.id).n,0);assert.equal(sql.prepare('SELECT COUNT(*) n FROM booking_orders WHERE id=?').get(conflicting.id).n,0);assert.equal(sql.prepare('SELECT COUNT(*) n FROM audit WHERE entity=?').get(conflicting.id).n,0);
assert.equal((await w.POST(req({...conflicting,id:crypto.randomUUID(),slots:[{...order.slots[0],court:'other-court'}]}))).status,404);
const duplicate={...order,id:crypto.randomUUID(),slots:[{...order.slots[0],start:720},{...order.slots[0],start:720}]};assert.equal((await w.POST(req(duplicate))).status,409);assert.equal(sql.prepare('SELECT COUNT(*) n FROM bookings WHERE order_id=?').get(duplicate.id).n,0);
const blocked={...order,id:crypto.randomUUID(),slots:[{...order.slots[0],start:720},{...order.slots[1],start:720}]};
sql.prepare("INSERT INTO schedule_blocks(id,venue,court,day,start,end,reason,status,release_reason,created) VALUES('blocked','v','bad2','2098-12-24',720,840,'Maintenance','ACTIVE','','2026-01-01T00:00:00Z')").run();assert.equal((await w.POST(req(blocked))).status,409);assert.equal(sql.prepare('SELECT COUNT(*) n FROM bookings WHERE order_id=?').get(blocked.id).n,0);
const dp={action:'payment',id:crypto.randomUUID(),booking:order.id+':1',kind:'PAYMENT',purpose:'DP',amount:100000,method:'Transfer',note:'DP bersama',version:bill.booking.bill_version};assert.equal((await w.POST(req(dp))).status,200);assert.equal((await w.POST(req({...dp,booking:order.id}))).status,200);
bill=await read(order.id);assert.equal(bill.booking.paid,100000);assert.equal(bill.payments.length,1);assert.equal(bill.booking.total-bill.booking.paid,220000);
assert.equal((await billing.POST(req({action:'add_item',booking:order.id+':1',id:crypto.randomUUID(),version:bill.booking.bill_version,name:'Minuman',quantity:4,price:5000}))).status,200);
const summary=await read();assert.equal(summary.bookings.filter(b=>b.order_id===order.id).length,1);
bill=await read(order.id);assert.equal(bill.booking.total,340000);
const data=await(await w.GET(new Request('https://ralia.test/api/workspace?day=2098-12-24'))).json();assert.equal(data.bookings.length,2);assert.ok(data.bookings.every(b=>b.total===340000&&b.paid===100000&&b.slot_total===160000));
assert.equal((await w.POST(req({action:'complete_order',booking:order.id}))).status,409);assert.ok(sql.prepare('SELECT status FROM bookings WHERE order_id=?').all(order.id).every(b=>b.status==='CONFIRMED'));
// Partial cancellation keeps the bill reachable through the now-cancelled primary slot.
actor={...actor,role:'OWNER',actorId:'owner'};assert.equal((await w.POST(req({action:'cancel',booking:order.id,reason:'Satu lapangan tidak jadi'}))).status,200);
bill=await read(order.id+':1');assert.equal(bill.booking.total,180000);assert.equal(bill.booking.paid,100000);assert.equal(bill.booking.order_status,'CONFIRMED');
assert.equal((await w.POST(req({...dp,id:crypto.randomUUID(),booking:order.id,purpose:'SETTLEMENT',amount:80000,version:bill.booking.bill_version}))).status,200);
bill=await read(order.id);assert.equal(bill.booking.paid,180000);
assert.equal((await billing.POST(req({action:'close',booking:order.id+':1',version:bill.booking.bill_version}))).status,409);
sql.prepare("UPDATE bookings SET day='2000-01-01',starts_at='2000-01-01T01:00:00Z',ends_at='2000-01-01T03:00:00Z' WHERE id=?").run(order.id+':1');
assert.equal((await w.POST(req({action:'complete_order',booking:order.id+':1'}))).status,200);bill=await read(order.id);assert.equal(bill.booking.order_status,'COMPLETED');assert.equal((await billing.POST(req({action:'close',booking:order.id,version:bill.booking.bill_version}))).status,200);
const history=await(await manage.GET(new Request('https://ralia.test/api/manage?booking='+encodeURIComponent(order.id+':1')))).json();assert.equal(history.history.filter(h=>h.action==='BOOKING_CREATED').length,2);assert.equal(history.history.filter(h=>h.action==='PAYMENT').length,2);
assert.equal((await read()).bookings.filter(b=>b.order_id===order.id).length,0);
// Overpaid partial cancellation requires actual refund before reducing the rental charge.
const second={...order,id:crypto.randomUUID(),slots:order.slots.map(s=>({...s,day:'2098-12-26'}))};assert.equal((await w.POST(req(second))).status,200);let b2=await read(second.id);assert.equal((await w.POST(req({...dp,id:crypto.randomUUID(),booking:second.id,amount:300000,version:b2.booking.bill_version}))).status,200);assert.equal((await w.POST(req({action:'cancel',booking:second.id+':1',reason:'Batal satu'}))).status,409);assert.equal((await read(second.id)).booking.total,320000);
// Orders and payments remain isolated by venue.
actor={...actor,userId:'other-owner',actorId:'outsider'};assert.equal((await billing.GET(new Request('https://ralia.test/api/billing?booking='+order.id))).status,404);assert.equal((await w.POST(req({...dp,id:crypto.randomUUID()}))).status,409);assert.equal((await w.POST(req(order))).status,409);
console.log('PASS: atomic multi-court order/retry/rollback, slot conflicts and blocks, one canonical bill/DP/payment through either court, deduplicated receivables, partial cancellation, completion/closure, combined audit and tenant isolation.');
