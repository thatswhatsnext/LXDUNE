import assert from 'node:assert/strict';
import vm from 'node:vm';
import {moodleLaunch,moodleSidebar} from '../studio-shell.js';
import art from '../../moodle-blocks/studio-journey/illustrations.js';
const url='https://mylearn.une.edu.au/mod/scorm/view.php?id=123';
for(const entry of ['calendar',1,2,3,4,5,6,7,8]){
 const link=moodleLaunch(url,entry), sidebar=moodleSidebar(url,entry);
 const anchor={href:url,addEventListener:(event,fn)=>anchor.click=fn},week={add(){}},progress={},profile={};
 const root={dataset:{},querySelector:q=>({'select':week,a:anchor,'[data-progress]':progress,'[data-profile]':profile})[q]};
 const window={M:{cfg:{userid:42}},addEventListener(){}};
 let hint,follow,saved;
 const context={art,window,Option:class{},document:{addEventListener:(type,fn)=>{if(type==='click')follow=fn},body:{className:'course-9'},currentScript:{previousElementSibling:anchor},getElementById:()=>root},localStorage:{setItem:(k,v)=>{assert.equal(k,'journey:9:EDSE358:T2-2026:trail:v1:42:week:sidebar-week');saved=v},getItem:k=>k.endsWith('guide')?'scholar':k.endsWith('sidebar-week')?null:'1'},sessionStorage:{setItem:(k,v)=>{assert.equal(k,'studio-entry:9:42:123');hint=JSON.parse(v).week}}};
 for(const output of [link,sidebar]){
  assert.ok(output.includes('href="/mod/scorm/view.php?id=123"'));
  vm.runInNewContext(output.split(/<script[^>]*>/)[1].split('</script>')[0].replace(/^import art .*$/m,''),context);
 }
 anchor.click();assert.equal(hint,entry==='calendar'?0:entry);
 anchor.onclick();assert.equal(hint,entry==='calendar'?1:entry);
 const click=(textContent,href=url,mods={})=>follow({target:{closest:()=>({href,textContent})},...mods});
 for(const n of [8,1,5,3,7,2,4,6]){
   const label=moodleLaunch(url,n).split('>')[1].split('<')[0];
   click(label);
   assert.equal(saved,String(n));
   assert.equal(week.value,String(n));
   assert.equal(anchor.textContent,'Open Week '+n+' ↗');
   anchor.onclick();assert.equal(hint,n);
 }
 click('Open Full Studio');
 click('Open Weekly Studio · Week 8',url+'4');
 click('Open Weekly Studio · Week 7',url,{metaKey:true});
 click('Open Weekly Studio · Week 9');
 assert.equal(saved,'6');
 assert.match(profile.innerHTML,/scholar/);assert.match(progress.innerHTML,/4\/4 lights/);assert.match(progress.innerHTML,/4\/4 stones/);
}
assert.throws(()=>moodleSidebar('https://example.org/mod/scorm/view.php?id=1'));
console.log('Full and eight weekly launches and companion blocks passed');
