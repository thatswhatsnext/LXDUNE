// Only this offering has a Studio overlay and a checked teaching schedule.
export const studioUnit = 'EDSE358';
export const studioTerm = 'T2-2026';
export const studioModule = 'moodle-blocks/science-teaching-studio.js?v=learn-lights-1';

export function studioOptions(entry) {
  if (entry !== 'calendar' && !(Number.isInteger(entry) && entry >= 1 && entry <= 8)) {
    throw new RangeError('Choose a teaching week from 1 to 8.');
  }
  const suffix = entry === 'calendar' ? 'full' : `week-${entry}`;
  return {
    forUnit: studioUnit, trimester: studioTerm, initialWeek: entry, companion: true,
    containerId: `lxdune-studio-edse358-t2-2026-${suffix}`,
  };
}

export function studioSnippet(base, entry) {
  const options = studioOptions(entry);
  return `<div id="${options.containerId}">Loading Science Teaching Studio…</div>
<script type="module">
  import { renderScienceTeachingStudio }
    from "${base}/${studioModule}";
  await renderScienceTeachingStudio(${JSON.stringify(options, null, 2).replaceAll('\n', '\n  ')});
</script>`;
}

// The learner opens one shared SCORM activity. A same-tab hint selects the
// requested entry when Moodle preserves the script and exposes both IDs.
export function moodleLaunch(raw, entry) {
  const target = new URL(raw);
  const id = target.searchParams.get('id');
  if (target.origin !== 'https://mylearn.une.edu.au' || target.username || target.password ||
      target.pathname !== '/mod/scorm/view.php' || !/^[1-9]\d*$/.test(id)) {
    throw new Error('Enter the UNE Moodle SCORM activity link for this Unit.');
  }
  studioOptions(entry);
  const week = entry === 'calendar' ? 0 : entry;
  const label = week ? 'Open Weekly Studio · Week '+week : 'Open Full Studio';
  return `<a href="/mod/scorm/view.php?id=${id}">${label}</a>
<script>
document.currentScript.previousElementSibling.addEventListener('click', function () {
  try {
    const unit = document.body.className.match(/(?:^|\\s)course-(\\d+)(?:\\s|$)/)?.[1];
    const uid = window.M?.cfg?.userid || window.M?.cfg?.userId ||
      document.querySelector('#nav-notification-popover-container[data-userid]')?.dataset.userid ||
      document.querySelector('[data-region="message-drawer"][data-user-id]')?.dataset.userId ||
      document.querySelector('[data-region="message-drawer"][data-userid]')?.dataset.userid;
    if (unit && uid) sessionStorage.setItem('studio-entry:'+unit+':'+uid+':${id}',
      JSON.stringify({week:${week}, until:Date.now()+120000}));
  } catch {}
});
</script>`;
}

// Runs in the Moodle Text block. Only the shared SCORM activity writes to Moodle.
function renderDrawer(art, activity, initial) {
  const root = document.getElementById('studio-journey-drawer');
  if (!root || root.dataset.ready) return;
  const unit = document.body.className.match(/(?:^|\s)course-(\d+)(?:\s|$)/)?.[1];
  const uid = window.M?.cfg?.userid || window.M?.cfg?.userId ||
    document.querySelector('#nav-notification-popover-container[data-userid]')?.dataset.userid ||
    document.querySelector('[data-region="message-drawer"][data-user-id]')?.dataset.userId ||
    document.querySelector('[data-region="message-drawer"][data-userid]')?.dataset.userid;
  if (!unit || !/^[1-9]\d*$/.test(uid) || window.M?.cfg?.isguestuser) return;
  root.dataset.ready = '1';
  const key = kind => 'journey:'+unit+':EDSE358:T2-2026:'+kind+':v1:'+uid+':week:';
  const trail = key('trail'), last = trail+'sidebar-week';
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const week = root.querySelector('select'), link = root.querySelector('a');
  for(let i=1;i<=8;i++) week.add(new Option('Week '+i,i));
  week.value = /^[1-8]$/.test(read(last)) ? read(last) : String(initial);
  function paint() {
    const w=Number(week.value), pet=read(trail+'guide');
    const names=['Explore','Discuss','Connect','Apply'];
    const lights=names.map((n,i)=>read(i===3?key('apply')+w:key('learn')+w+':'+n.toLowerCase())==='1');
    const stones=['Learn','Reason','Assess','Plan'].filter((_,i)=>read(trail+'activity:'+(w-1)+':'+i)==='1');
    root.querySelector('[data-profile]').innerHTML=['scout','tinker','scholar'].includes(pet)?
      '<div style="display:flex;align-items:center"><div style="width:41%">'+art[pet+'wave']+'</div><strong style="font:italic 23px Georgia;color:#683a92;text-transform:capitalize">'+pet+'</strong></div>':'Open Studio to restore your companion.';
    root.querySelector('[data-progress]').innerHTML=pet?
      '<div style="display:flex;align-items:center"><div style="width:32%">'+art[stones.length]+'</div><div><b>'+stones.length+'/4 stones</b><br><small>'+stones.join(' · ')+'</small></div></div>'+
      '<b>Learn · '+lights.filter(Boolean).length+'/4 lights</b><div style="display:flex;gap:4px;margin:7px 0">'+lights.map(on=>'<span style="flex:1;height:10px;background:'+(on?'#683a92':'#dddcd1')+'"></span>').join('')+'</div><small>'+names.map((n,i)=>(lights[i]?'✓ ':'○ ')+n).join(' &nbsp; ')+'</small>':'';
    link.textContent='Open Week '+w+' ↗';
  }
  week.onchange=()=>{try {localStorage.setItem(last,week.value)} catch {} paint()};
  link.onclick=()=>{try {sessionStorage.setItem('studio-entry:'+unit+':'+uid+':'+activity,JSON.stringify({week:Number(week.value),until:Date.now()+120000}))} catch {}};
  // Follow same-tab weekly links for this activity, including existing Moodle snippets.
  document.addEventListener('click', event => {
    const a = event.target.closest('a');
    if (!a || a.href !== link.href || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const match = a.textContent.trim().match(/^Open Weekly Studio · Week ([1-8])$/);
    if (match) {
      week.value = match[1];
      week.onchange();
    }
  }, true);
  window.addEventListener('storage',paint);
  window.addEventListener('pageshow',paint);
  paint();
}

export function moodleSidebar(raw, entry='calendar') {
  moodleLaunch(raw,entry);
  const id=new URL(raw).searchParams.get('id');
  return `<div id="studio-journey-drawer" style="background:#f8f8ef;color:#18312a;padding:14px;border-radius:9px">
<div data-profile="1"></div>
<label>Teaching week <select aria-label="Teaching week"></select></label>
<div data-progress="1" aria-live="polite"></div>
<a style="display:block;background:#18312a;color:white;padding:10px;text-align:center;font-weight:bold;margin:12px 0" href="/mod/scorm/view.php?id=${id}">Open Studio ↗</a>
<small>This browser’s progress. Open Studio to sync with Moodle.</small></div>
<script type="module">
import art from 'https://thatswhatsnext.github.io/LXDUNE/moodle-blocks/studio-journey/illustrations.js?v=learn-lights-1';
(${renderDrawer.toString()})(art,'${id}',${entry==='calendar'?1:entry});
</script>`;
}
