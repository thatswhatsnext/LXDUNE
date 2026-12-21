// One companion per course page. The generated sidebar slot takes precedence.
export function mountJourney(host) {
  // Concurrent shells can finish in any order. Prefer Full Studio, then
  // the first weekly shell in document order, until the student navigates.
  host.dataset.journeyReady = 'true';
  const first = document.getElementById('lxdune-studio-edse358-t2-2026-full');
  const preferred = first?.dataset.journeyReady
    ? first
    : document.querySelector('[data-journey-ready="true"]');
  const existing = document.getElementById('lxdune-edse358-journey-frame');
  if (existing) {
    if (!existing.dataset.engaged && existing.dataset.studio !== preferred.id) {
      existing.dataset.studio = preferred.id;
      preferred.dispatchEvent(new Event('lxdune:studio-week', { bubbles: true }));
    }
    return;
  }
  const slot = document.getElementById('lxdune-edse358-journey-sidebar');
  const frame = document.createElement('iframe');
  frame.id = 'lxdune-edse358-journey-frame';
  frame.title = 'My Learning Journey';
  frame.dataset.studio = preferred.id;
  frame.style.cssText = 'display:block;width:100%;max-width:1080px;height:0;border:0;margin:0 auto';
  // srcdoc keeps Moodle's origin for the signed-in Recent items service and
  // account-scoped browser storage. Only static application assets go here.
  const asset = (name) => new URL(name + '?v=cairns-1', import.meta.url).href;
  frame.srcdoc = `<!doctype html><html lang="en-AU"><meta charset="utf-8">
  <title>My Learning Journey</title><link rel="stylesheet" href="${asset('journey.css')}">
  <body class="block"><main><div id=compact></div><div id=large>
<header><strong>My Learning <i>Journey</i></strong><small>EDSE358 · T2 2026</small><button id=backCourse class=cta>Back to course</button></header>
<nav><div><button id=myWeek aria-pressed=true>My trail</button><button id=myArcade aria-pressed=false>Arcade</button></div><label>Companion <select id=pet><option>Scholar</option><option selected>Scout</option><option>Tinker</option></select></label></nav>
<div id=weekView></div><div id=game hidden></div></div><p id=feedback role=status></p></main>
<script type="module" src="${asset('journey.js')}"></script></body></html>`;
  if (slot) slot.replaceChildren(frame);
  else (first ?? document.querySelector('[id^="lxdune-studio-edse358-t2-2026-"]') ?? host).before(frame);
}
