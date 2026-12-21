// Run with node resilience.cjs. Each launch reads a snapshot from a mock SCORM 1.2 LMS.
// Only the Studio UI is stubbed. No traffic or real Moodle credentials.
const vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(__dirname+'/sync.js','utf8').replace(/async function launch[\s\S]*?async function start/,'async function launch(){}\nasync function start');
const fresh=()=>({v:1,pet:'tinker',weeks:[0,16,17,247,255,255,8,0]});

const assert=require('node:assert/strict'),db=new Map();
const defaultDb=db;
function open(store=new Map(),uid=1,db=defaultDb){
 const cache=new Map(db),data=new Map(db),events={},els={},buttons=[];
 let timer,ok=true;
 const ctx=vm.createContext({URL,navigator:{onLine:true},setTimeout:f=>(timer=f,1),clearTimeout:()=>timer=null,
 document:{createElement:()=>({}),getElementById:id=>els[id]??={dataset:{},append(button){buttons.push(button)},querySelector:()=>null},addEventListener(){}},
 parent:{location:{href:'https://example.org/player.php?a=1'},document:{body:{className:'course-12 cmid-456',classList:{contains:()=>true}}},M:{cfg:{userid:uid}},API:{
 LMSInitialize:()=>'true',LMSGetValue:k=>k==='cmi.core.lesson_mode'?'normal':k==='cmi.objectives._count'?String([...data.keys()].filter(x=>x.endsWith('.id')).length):data.get(k),LMSGetLastError:()=>0,
 LMSSetValue:(k,v)=>{data.set(k,v);return 'true'},
 LMSCommit:()=>{for(const [k,v] of data)if(cache.get(k)!==v){cache.set(k,v);if(ok)db.set(k,v)}return String(ok)},LMSFinish(){} }},
 localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
 addEventListener:(k,f)=>events[k]=f});
 vm.runInContext(code,ctx);
 const keys=vm.runInContext('keys('+uid+')',ctx);
 return {store,resolve(pet){buttons.find(b=>b.textContent===pet).onclick()},offline(){ctx.navigator.onLine=false;events.offline()},network(v){ok=v},retry(){timer()},
 edit(pet,w,k){if(pet){store.set(keys.pet,pet);events.storage({key:keys.pet,newValue:pet})}
 if(w){const key=keys.flag(w-1,k);store.set(key,'1');events.storage({key})}timer?.()},
 close(){events.pagehide()},status:()=>els.status.textContent,state:()=>JSON.parse(vm.runInContext('JSON.stringify(device(keys('+uid+')))',ctx))};
}
open().edit('tinker');
let a=open(),b=open();
a.edit('scholar',6,3);b.edit(null,1,6);b.close();
let x=open().state();assert.equal(x.pet,'scholar');assert.equal(x.weeks[5],8);assert.equal(x.weeks[0],64);
console.log('PASS stale exit, companion and independent progress');
a.network(false);a.edit('scout',7,2);assert.match(a.status(),/pending/);a.network(true);a.retry();assert.match(a.status(),/Sent/);x=open().state();assert.equal(x.pet,'scout');assert.equal(x.weeks[6],4);
console.log('PASS failed commit with cached fields, timer alone, fresh read');
a.offline();a.edit('tinker',3,5);assert.match(a.status(),/Offline/);a.close();open(a.store);assert.equal(open().state().pet,'tinker');assert.equal(open().state().weeks[2],32);
console.log('PASS offline close and reopen');
a=open();b=open();a.edit('scout');b.edit('scholar');assert.match(open().status(),/Two companion/);
console.log('PASS concurrent explicit choices flagged');
for(let w=1;w<=8;w++)for(let k=0;k<8;k++)(k%2?a:b).edit(null,w,k);
assert.deepEqual(open().state().weeks,Array(8).fill(255));
console.log('PASS all 64 flags');
db.clear();a=open();b=open();a.offline();a.edit('tinker',4,3);b.edit('scholar',4,0);b.edit('scout',4,4);a.close();
open(a.store);x=open().state();assert.equal(x.pet,'scout');assert.equal(x.weeks[3],25);
console.log('PASS stale offline replay preserves newer companion and unions same-week flags');
db.clear();a=open();a.network(false);a.edit('scholar',5,3);a.retry();a.retry();a.network(true);a.retry();
x=open().state();assert.equal(x.pet,'scholar');assert.equal(x.weeks[4],8);
console.log('PASS repeated failed saves and recovery without online event');
db.clear();a=open();a.network(false);a.edit('scholar',1,0);a.edit('tinker',1,1);a.network(true);a.retry();
x=open().state();assert.equal(x.pet,'tinker');assert.equal(x.weeks[0],3);
console.log('PASS revised choice during a failed send');

for(const first of ['scout','tinker']){
 db.clear();
 const seed=open();seed.edit('tinker');seed.edit('scholar',6,3);
 const left=open(),right=open();
 left.edit(first,1,0);right.edit(first==='scout'?'tinker':'scout',7,6);
 const prompt=open();assert.match(prompt.status(),/Two companion/);
 prompt.resolve('scholar');assert.match(prompt.status(),/Sent/);
 left.edit(null,2,1);right.close();
 const verified=open();assert.match(verified.status(),/Verified/);
 assert.equal(verified.state().pet,'scholar');
 assert.deepEqual(verified.state().weeks,[1,2,0,0,0,8,64,0]);
}
console.log('PASS both save orders, explicit Scholar resolution and late progress');
const shared=new Map(),one=new Map(),two=new Map();
const learnerA=open(shared,101,one);
learnerA.edit('scholar',6,3);learnerA.offline();learnerA.edit('tinker',6,7);learnerA.close();
const learnerB=open(shared,202,two);
assert.equal(learnerB.state().pet,'scout');assert.deepEqual(learnerB.state().weeks,Array(8).fill(0));
learnerB.edit('scholar',2,1);learnerB.close();
const restored=open(shared,101,one);
assert.equal(restored.state().pet,'tinker');assert.deepEqual(restored.state().weeks,[0,0,0,0,0,136,0,0]);
assert.deepEqual(open(new Map(),101,one).state(),restored.state());
assert.deepEqual(open(new Map(),202,two).state(),learnerB.state());
console.log('PASS simulated A → B → A with shared storage, separate attempts and offline queue');
