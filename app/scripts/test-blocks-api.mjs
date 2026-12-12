import assert from 'node:assert/strict';
const base='http://localhost:5173';const login=await fetch(base+'/signin-with-chatgpt?return_to=/',{redirect:'manual'});const cookie=login.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');
const day='2098-11-02';
const get=async()=>{const r=await fetch(base+'/api/workspace?day='+day,{headers:{cookie}});assert.equal(r.status,200);return r.json()};
const post=async body=>{const r=await fetch(base+'/api/workspace',{method:'POST',headers:{cookie,origin:base,'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,body:await r.json()}};
const c=(await get()).courts.find(c=>c.active&&c.close-c.open>=c.minimum);assert.ok(c);
const block={action:'block',id:crypto.randomUUID(),court:c.id,day,start:c.open,end:c.open+c.minimum,reason:'API maintenance test'};
const book={action:'book',id:crypto.randomUUID(),court:c.id,day,start:c.open,duration:c.minimum,name:'API block race',phone:''};
const pair=await Promise.all([post(block),post(book)]);assert.deepEqual(pair.map(r=>r.status).sort(),[200,409]);
if(pair[1].status===200){assert.equal((await post({action:'cancel',booking:book.id,reason:'Test cleanup'})).status,200);assert.equal((await post(block)).status,200)}
assert.equal((await post(block)).status,200);assert.equal((await post({...block,reason:'Different payload'})).status,409);assert.equal((await post({...book,id:crypto.randomUUID()})).status,409);
assert.equal((await post({...block,id:crypto.randomUUID(),court:'unknown'})).status,404);
assert.equal((await get()).blocks.filter(b=>b.id===block.id).length,1);
const release={action:'release_block',id:block.id,reason:'Test completed'};assert.equal((await post(release)).status,200);assert.equal((await post(release)).status,200);
const after={...book,id:crypto.randomUUID()};assert.equal((await post(after)).status,200);assert.equal((await post({action:'cancel',booking:after.id,reason:'Test cleanup'})).status,200);
console.log('PASS: concurrent block/booking, idempotency, readback, blocked booking, unknown court, release retry, booking after release.');
