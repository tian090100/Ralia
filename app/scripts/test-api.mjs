import assert from 'node:assert/strict';
const base='http://localhost:5173';
const login=await fetch(base+'/signin-with-chatgpt?return_to=/',{redirect:'manual'});
const cookie=login.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');
assert.ok(cookie,'Local sign-in cookie');
async function get(){const r=await fetch(base+'/api/workspace?day=2098-10-01',{headers:{cookie}});assert.equal(r.status,200);return r.json()}
async function post(body,origin=base){const r=await fetch(base+'/api/workspace',{method:'POST',headers:{cookie,origin,'Content-Type':'application/json'},body:JSON.stringify(body)});const raw=await r.text();let result;try{result=JSON.parse(raw)}catch{result=raw}return {status:r.status,body:result}}
assert.equal((await fetch(base+'/api/workspace?day=2098-10-01')).status,401);
assert.equal((await post({action:'plugin',code:'member'},'https://untrusted.example')).status,403);
const d=await get(),c=d.courts[0];
const create={action:'book',id:crypto.randomUUID(),court:c.id,day:'2098-10-01',start:480,duration:60,name:'API test '+Date.now(),phone:''};
const pair=await Promise.all([post(create),post({...create,id:crypto.randomUUID()})]);
assert.deepEqual(pair.map(p=>p.status).sort(),[200,409]);
let current=await get();const booking=current.bookings.find(b=>b.status==='CONFIRMED'&&b.name===create.name);assert.ok(booking);
const replay=await post({...create,id:booking.id});assert.equal(replay.status,200);
const p={action:'payment',id:crypto.randomUUID(),booking:booking.id,kind:'PAYMENT',amount:20000,method:'Transfer',note:'Local API test'};
assert.equal((await post(p)).status,200);assert.equal((await post(p)).status,200);
current=await get();assert.equal(current.bookings.find(b=>b.id===booking.id).paid,20000);
assert.equal((await post({...p,id:crypto.randomUUID(),amount:booking.total})).status,409);
assert.equal((await post({...p,id:crypto.randomUUID(),booking:'foreign-or-missing'})).status,409);
assert.equal((await post({action:'cancel',booking:booking.id,reason:'Selesai pengujian lokal'})).status,200);
assert.equal((await post({...p,id:crypto.randomUUID(),kind:'REFUND'})).status,200);
current=await get();assert.equal(current.bookings.find(b=>b.id===booking.id).status,'CANCELLED');assert.equal(current.bookings.find(b=>b.id===booking.id).paid,0);
console.log('PASS: unauthorized access, origin check, concurrent booking, durable reload, idempotency, payment cap, invalid booking, cancel/refund.');


