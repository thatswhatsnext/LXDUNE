'use strict';
const el=id=>document.getElementById(id), pets=['scout','scholar','tinker'], lights=['Explore','Discuss','Connect','Apply'], cairns=['Learn','Reason','Assess','Plan'];
const empty=()=>({v:1,pet:'scout',weeks:Array(8).fill(0)});
let unitId, entry=0;
function keys(uid){
 const prefix='journey:'+unitId+':EDSE358:T2-2026:', suffix=':v1:'+uid+':week:';
 const trail=prefix+'trail'+suffix;
 return {pet:trail+'guide',flag:(w,k)=>k>3?trail+'activity:'+w+':'+(k-4):k===3?prefix+'apply'+suffix+(w+1):prefix+'learn'+suffix+(w+1)+':'+lights[k].toLowerCase()};
}
function device(keys,write){
 const data=empty();
 if(write)localStorage.setItem(keys.pet,write.pet);
 const pet=localStorage.getItem(keys.pet);
 if(pets.includes(pet))data.pet=pet;
 for(let w=0;w<8;w++)for(let k=0;k<8;k++){
  const name=keys.flag(w,k);
  if(write && write.weeks[w]&(1<<k))localStorage.setItem(name,'1');
  if(localStorage.getItem(name)==='1')data.weeks[w]|=1<<k;
 }
 return data;
}
const say=(s,err=false)=>{el('status').textContent=s;el('status').dataset.alert=err?'yes':'no'};
const count=m=>[1,2,4,8].filter(bit=>m&bit).length;
function draw(data){
 if(!el('weeks'))return;
 const w=Number(el('studio').querySelector('[data-journey-week]:not([hidden])')?.dataset.journeyWeek);
 el('weeks').innerHTML='<div class=row><b>Week</b><span>Lights</span><span>Stones</span></div>'+data.weeks.map((m,i)=>
 '<div class="row '+(w===i+1?'active':'')+'"><b>W'+(i+1)+'</b><span data-label="Lights">'+count(m)+'/4</span><span data-label="Stones">'+count(m>>4)+'/4</span></div>').join('');
}
async function launch(uid){
 window.M={cfg:{userid:uid,courseId:Number(unitId)}};
 document.body.classList.add('course-'+unitId);
 const base='https://thatswhatsnext.github.io/LXDUNE/';
 const {studioModule,studioOptions}=await import(base+'generate/studio-shell.js?v=learn-lights-1');
 const {renderScienceTeachingStudio}=await import(base+studioModule);
 const studio=el('studio');studio.replaceChildren();
 const controls=[el('full'),...Array.from({length:8},(_,n)=>{
  const button=document.createElement('button');button.textContent='Week '+(n+1);
  el('choices').append(button);return button;
 })];
 async function choose(i){
  controls.forEach((b,k)=>{b.disabled=true;b.setAttribute('aria-pressed',String(k===i))});
  const opts=studioOptions(i||'calendar');
  for(const item of studio.children)item.hidden=item.id!==opts.containerId;
  try{
   let h=el(opts.containerId);
   if(!h){
    h=document.createElement('div');h.id=opts.containerId;studio.append(h);
    await renderScienceTeachingStudio({...opts,storage:'studio:sync:'+unitId+':EDSE358:T2-2026:'+uid});
   }
   if(!h.dataset.journeyReady)throw Error();
   h.dispatchEvent(new Event('lxdune:studio-week',{bubbles:true}));
  }catch{say('Studio unavailable · reopen the activity',true)}
  finally{controls.forEach(b=>b.disabled=false)}
 }
 controls.forEach((b,k)=>b.onclick=()=>choose(k));
 await choose(entry);
}
async function start(){
 let reason='Open this activity in your Moodle Unit.';
 try{
 let host=parent;
 for(let i=0;i<6&&!host.API&&host!==host.parent;i++)host=host.parent;
 const api=host.API,doc=host.document,cfg=host.M?.cfg;
 unitId=doc.body.className.match(/(?:^|\s)course-([1-9]\d*)(?:\s|$)/)?.[1];
 if(!unitId||!api||!doc.body.classList.contains('course-'+unitId))throw Error();
 reason='Moodle could not start this attempt. Exit and reopen in Normal mode.';
 if(api.LMSInitialize('')!=='true')throw Error();
 let ended=false;
 reason='Moodle could not confirm the signed-in account. No browser data was loaded.';
 const identity=()=>String(cfg?.userid||cfg?.userId||doc.querySelector('#nav-notification-popover-container[data-userid]')?.dataset.userid||doc.querySelector('[data-region="message-drawer"][data-user-id]')?.dataset.userId||doc.querySelector('[data-region="message-drawer"][data-userid]')?.dataset.userid||'');
 const uid=identity();
 if(!/^[1-9]\d*$/.test(uid)||cfg?.isguestuser)throw Error();
 const key=keys(uid);
 const activity=doc.body.className.match(/(?:^|\s)cmid-(\d+)(?:\s|$)/)?.[1];
 try{
  const name='studio-entry:'+unitId+':'+uid+':'+activity;
  const hint=JSON.parse(sessionStorage.getItem(name));
  sessionStorage.removeItem(name);
  if(activity && hint?.until>Date.now() && Number.isInteger(hint.week) && hint.week>=1 && hint.week<=8)entry=hint.week;
 }catch{}
 reason='Unable to read your Moodle trail. Reopen in Normal mode.';
 if(api.LMSGetValue('cmi.core.lesson_mode')!=='normal')throw Error();
 const read=field=>{
  const value=api.LMSGetValue(field);
  if(String(api.LMSGetLastError())!=='0')throw Error(field);
  return value;
 };
 const set=(field,value)=>{if(api.LMSSetValue(field,value)!=='true')throw Error(field)};
 const field=(n,name)=>'cmi.objectives.'+n+'.'+name;
 const label=n=>n<64?'W'+(1+(n>>3))+'_'+[...lights,...cairns][n%8]:'Choice_'+(1+Math.floor((n-64)/3))+'_'+pets[(n-64)%3];
 const size=Number(read('cmi.objectives._count'));
 if(!Number.isInteger(size)||size<0||size>900)throw Error();
 // Each index represents a single fact. Never write an empty status.
 const recorded=new Set(), remote=empty();
 let revision=0,choices=[];
 for(let n=0;n<size;n++){
  if(![label(n),label(n)+'_R'].includes(read(field(n,'id'))))throw Error();
  const status=read(field(n,'status'));
  if(!status)continue;
  if(!['completed','browsed'].includes(status))throw Error();
  recorded.add(n);
  if(n<64)remote.weeks[n>>3]|=1<<(n%8);
  else{
   const rev=1+Math.floor((n-64)/3);
   if(rev>revision){revision=rev;choices=[]}
   choices.push(pets[(n-64)%3]);
  }
 }
 reason='Browser storage unavailable. Reopen with storage enabled.';
 const out=key.pet+':sync2:'+(activity||new URL(host.location.href).searchParams.get('a'));
 const before=device(key);
 const pending=JSON.parse(localStorage.getItem(out)||'null');
 let conflict=choices.length>1;
 let selected=choices[0]||before.pet;
 let next=null;
 function propose(pet){
  next={pet,rev:revision+1};
  localStorage.setItem(out,JSON.stringify(next));
  selected=pet;
 }
 if(pending&&pets.includes(pending.pet)&&Number.isInteger(pending.rev)&&pending.rev>revision&&pending.rev<280){next=pending;selected=pending.pet}
 else if(!revision)propose(before.pet);
 else if(pending&&pending.rev<=revision)localStorage.removeItem(out);
 if(conflict)selected=before.pet;
 device(key,{...remote,pet:selected});
 el('origin').textContent=revision?'Moodle on entry · '+choices.join(' / ')+' · revision '+revision:'First entry · local trail';
 if(el('receipt'))el('receipt').textContent='Moodle on entry · '+remote.weeks.map((m,i)=>'W'+(i+1)+' '+count(m)+' lights / '+count(m>>4)+' stones').join(' · ');
 const watched=new Set([key.pet]);
 for(let n=0;n<64;n++)watched.add(key.flag(n>>3,n%8));
 let timer,delay=2000,failed=false,sent=false,lastAttempt=[],retryCount=0;
 const check=()=>{
  if(ended||identity()!==uid||!doc.body.classList.contains('course-'+unitId))throw Error();
  const data=device(key);draw(data);return data;
 };
 function queue(ms){clearTimeout(timer);timer=setTimeout(flush,ms)}
 function retry(){
  say(navigator.onLine?'Save pending · retry in '+delay/1000+'s':'Offline · saved here · retrying automatically',true);
  queue(delay);delay=Math.min(60000,delay*2);
 }
 function flush(){
  clearTimeout(timer);timer=null;
  let data;
  try{data=check()}catch{say('Sync paused · reopen the activity',true);return}
  const todo=[];
  for(let n=0;n<64;n++)if(data.weeks[n>>3]&(1<<(n%8))&&!recorded.has(n))todo.push(n);
  if(next)todo.push(64+3*(next.rev-1)+pets.indexOf(next.pet));
  if(!navigator.onLine){retry();return}
  if(todo.length||failed){
   const limit=Math.max(size,67,Math.max(...todo)+1,...lastAttempt.map(n=>n+1));
   if(limit>900){say('Pilot storage limit reached · saved locally',true);return}
   try{
    say('Saving to Moodle…');
    set('cmi.core.lesson_status','incomplete');set('cmi.core.exit','suspend');
    // Moodle caches submitted values even on a failed request. Alternate
    // equivalent positive markers on retry so it includes the fields again.
    for(let n=size;n<limit;n++)set(field(n,'id'),label(n)+(retryCount%2?'_R':''));
    lastAttempt=[...new Set([...lastAttempt,...todo])];
    for(const n of lastAttempt)set(field(n,'status'),retryCount%2?'browsed':'completed');
    if(api.LMSCommit('')!=='true')throw Error();
   }catch{failed=true;retryCount++;retry();return}
   for(const n of lastAttempt)recorded.add(n);
   lastAttempt=[];failed=false;retryCount=0;delay=2000;sent=true;
   if(next){revision=next.rev;next=null}
  }
  say(conflict?'Two companion choices · choose below':sent?'Sent to Moodle · reopen to verify':'Verified on entry · reopen for newer changes',conflict);
 }
 function choose(pet){
  if(!pets.includes(pet))return;
  check();
  if(failed&&next&&next.pet!==pet)revision=next.rev;
  propose(pet);localStorage.setItem(key.pet,pet);
  conflict=false;el('resolve').hidden=true;
  say('Saved locally · pending Moodle');queue(250);
 }
 if(conflict){
  el('resolve').hidden=false;
  for(const pet of pets){
   const b=document.createElement('button');b.textContent=pet;
   b.onclick=()=>{choose(pet);flush();launch(uid)};el('resolve').append(b);
  }
 }
 addEventListener('storage',e=>{
  if(!watched.has(e.key))return;
  try{
   const data=check();
   if(e.key===key.pet&&data.pet!==selected&&data.pet===e.newValue)choose(data.pet);
   else queue(250);
  }catch{say('Sync paused · reopen the activity',true)}
 });
 document.addEventListener('lxdune:studio-week',()=>{try{check()}catch{}});
 addEventListener('online',flush);addEventListener('offline',flush);
 document.addEventListener('visibilitychange',flush);
 addEventListener('pagehide',()=>{if(!ended){flush();clearTimeout(timer);ended=true;api.LMSFinish('')}},{once:true});
 flush();
 reason='Studio could not load. Check the network and reopen.';
 await launch(uid);
 }catch{say(reason,true);el('studio').textContent='Your existing Studio remains available on the Unit page.'}
}
start();
