// moodle-blocks/science-teaching-studio.js
// EXPERIMENTAL PROTOTYPE — "Science Teaching Studio" for EDSE358 T2 2026 (Contemporary Atelier).
// Isolated, opt-in; not approved for student-facing use. Nothing here replaces blocks.js.
//
//   <div id="lxdune-science-studio"></div>
//   <script type="module">
//     import { renderScienceTeachingStudio }
//       from "https://thatswhatsnext.github.io/LXDUNE/moodle-blocks/science-teaching-studio.js";
//     renderScienceTeachingStudio({ forUnit: "EDSE358" });
//   </script>
//
// Data, in source-hierarchy order:
//   config/learning-journey/<UNIT>.json   schedule dates and deadlines (checked against the study schedule)
//   config/units/<UNIT>.json              existing activities and links, via buildJourney() (no URL is invented)
//   <unit>-unit-map.json                  verified activity titles (mandatory Part A forum)
//   config/science-teaching-studio/<UNIT>-<TRIMESTER>.json   DRAFT overlay: studio framing and fictional cases
// State is private browser-local storage only: no network writes, analytics, identity or Moodle completion.

import { artwork, CSS_TEXT, studioIcon } from './science-teaching-atelier.js?v=atelier-wide-2';
import { buildJourney, safeUrl } from './learning-journey.js?v=weekly-1';

const BASE = new URL('..', import.meta.url).href;
const DAY = 86400000;
const MAX_TEXT = 20000;

export const WORKSPACES = [
  { id: 'learn', label: 'Learn' },
  { id: 'reason', label: 'Reason' },
  { id: 'assess', label: 'Assess' },
  { id: 'plan', label: 'Plan' },
];
export const STAGES = [
  { id: 'activate', n: '01', label: 'Activate', title: 'Examine the evidence' },
  { id: 'investigate', n: '02', label: 'Investigate', title: 'Look further' },
  { id: 'reconsider', n: '03', label: 'Reconsider', title: 'Review your judgement' },
];
export const INTENTIONS = [
  { id: 'understanding', label: 'Develop understanding' },
  { id: 'reasoning', label: 'Develop professional reasoning' },
  { id: 'assessment', label: 'Work on assessment' },
  { id: 'reconnect', label: 'Reconnect with learning' },
];
export const TIMES = [
  { id: '15', label: '15 min', max: 1 },
  { id: '30', label: '30 min', max: 2 },
  { id: '60', label: '60+ min', max: 3 },
  { id: 'flexible', label: 'Flexible', max: 3 },
];
// Suggested starting actions, in order, with stable deep-link destinations.
// Labels are built in context (studio, artefact, assessment). Scope guidance only, not time estimates.
export const ACTIONS = {
  understanding: [
    { id: 'u-brief', dest: { ws: 'learn', anchor: 'h-learn' } },
    { id: 'u-resource', dest: { ws: 'learn', anchor: 'st-explore' } },
    { id: 'u-implications', dest: { ws: 'learn', anchor: 'h-take' } },
  ],
  reasoning: [
    { id: 'r-evidence', dest: { ws: 'reason', stage: 'activate' } },
    { id: 'r-connect', dest: { ws: 'reason', stage: 'investigate', reveal: true } },
    { id: 'r-reflect', dest: { ws: 'reason', stage: 'reconsider' } },
  ],
  assessment: [
    { id: 'a-instructions', dest: { ws: 'assess', anchor: 'h-toolkit', assess: 'next' } },
    { id: 'a-revisit', dest: { ws: 'learn', anchor: 'st-explore' } },
    { id: 'a-implications', dest: { ws: 'learn', anchor: 'st-apply' } },
  ],
  reconnect: [
    { id: 'c-journey', dest: { journey: true } },
    { id: 'c-locate', dest: { ws: 'learn', anchor: 'st-explore' } },
    { id: 'c-deadlines', dest: { ws: 'assess', anchor: 'h-assess' } },
  ],
};
const ALL_ACTIONS = Object.values(ACTIONS).flat();
export const RESPONSES = [
  { id: 'unchanged', label: 'My initial judgement is unchanged and defensible' },
  { id: 'nuanced', label: 'My judgement is more nuanced' },
  { id: 'different', label: 'I would take a different approach' },
  { id: 'more-evidence', label: 'I need further evidence' },
];
const DISCLAIMER = 'Personal reflections — not an assessment submission or evidence of certified competence.';
const PRIVACY = 'Saved only in this browser. Others using this browser could see it. Please do not record identifiable school, staff or student information.';

// ── pure helpers (exported for scripts/validate-science-teaching-studio.js) ─────
export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// Whole calendar days as UTC so no timezone shifts a date.
export const utc = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const fmt = (ms, o) => new Date(ms).toLocaleDateString('en-AU', { timeZone: 'UTC', ...o });
const shortDate = ms => fmt(ms, { day: 'numeric', month: 'short' });
const dayMonth = ms => fmt(ms, { day: 'numeric', month: 'long' });
const longDate = ms => fmt(ms, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const pad2 = n => String(n).padStart(2, '0');
// "13–19 July", or "27 July – 2 August" across a month boundary.
export function weekRange(startMs) {
  const end = startMs + 6 * DAY;
  const sameMonth = new Date(startMs).getUTCMonth() === new Date(end).getUTCMonth();
  return sameMonth ? `${fmt(startMs, { day: 'numeric' })}–${dayMonth(end)}` : `${dayMonth(startMs)} – ${dayMonth(end)}`;
}

// Today's calendar date in Australia/Sydney, as YYYY-MM-DD.
export function sydneyToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

// Calendar entry: a teaching week, or an orientation period with no module invented.
export function calendarEntry(isoToday, weeks, pe, ap) {
  const t = utc(isoToday);
  if (t < weeks[0].startMs) return { week: weeks[0].week, period: 'before' };
  const w = weeks.findLast(x => x.startMs <= t);
  if (t < w.startMs + 7 * DAY) return { week: w.week, period: null };
  if (t >= utc(pe.start) && t <= utc(pe.end)) return { week: null, period: 'pe' };
  if (t >= utc(ap.start) && t < utc(ap.start) + 7 * DAY) return { week: null, period: 'intensive' };
  return { week: null, period: 'ended' };
}

// Next milestone from the selected historical week (W1–2 → AT1A, W3–5 → AT1 B–D, W6–8 → AT2).
export const nextMilestone = (milestones, week) => (week == null ? null : milestones.find(m => m.week >= week) ?? null);

export function suggestActions(goal, time) {
  const max = TIMES.find(t => t.id === time)?.max ?? 0;
  return (ACTIONS[goal] ?? []).slice(0, max).map(a => a.id);
}

export const blankState = () => ({ version: 1, lastWeek: null, lastWorkspace: null, episodes: {}, plan: null });

// Validate whatever came out of storage; anything malformed or unknown is dropped.
// Iteration 2 adds an optional per-episode `stage`; iteration 1 records (no stage) read as 'activate'.
export function validateState(raw, episodeIds, weekIds) {
  const s = blankState();
  if (!raw || typeof raw !== 'object' || raw.version !== 1) return s;
  const str = v => (typeof v === 'string' ? v.slice(0, MAX_TEXT) : '');
  if (weekIds.includes(raw.lastWeek)) s.lastWeek = raw.lastWeek;
  if (WORKSPACES.some(w => w.id === raw.lastWorkspace)) s.lastWorkspace = raw.lastWorkspace;
  for (const id of episodeIds) {
    const e = raw.episodes?.[id];
    if (!e || typeof e !== 'object') continue;
    s.episodes[id] = {
      choice: str(e.choice).slice(0, 64),
      initial: str(e.initial),
      reconsider: RESPONSES.some(r => r.id === e.reconsider) ? e.reconsider : '',
      reflection: str(e.reflection),
      revealed: e.revealed === true,
      docOpen: e.docOpen === true,
      stage: STAGES.some(x => x.id === e.stage) ? e.stage : 'activate',
    };
  }
  const p = raw.plan;
  if (p && weekIds.includes(p.weekId) && ACTIONS[p.goal] && TIMES.some(t => t.id === p.time) && Array.isArray(p.actionIds)) {
    const actionIds = p.actionIds.filter(id => ALL_ACTIONS.some(a => a.id === id));
    s.plan = {
      weekId: p.weekId, goal: p.goal, time: p.time, actionIds,
      selectedActionIds: Array.isArray(p.selectedActionIds) ? p.selectedActionIds.filter(id => actionIds.includes(id)) : [],
    };
  }
  return s;
}

// Markdown text escaping: inline syntax everywhere, block syntax at line starts; line breaks kept.
export function mdEscape(text) {
  return String(text ?? '').replace(/\r\n?/g, '\n').split('\n')
    .map(line => line.replace(/[\\`*_[\]<>|~#]/g, '\\$&').replace(/^(\s*)([-+=]|\d+\.)/, '$1\\$2'))
    .join('  \n');
}

const has = e => !!e && !!(e.choice || e.initial.trim() || e.reconsider || e.reflection.trim());

export function toMarkdown(state, studios, meta, exportedIso) {
  const out = [
    `# ${meta.product} — personal notebook`, '',
    `${mdEscape(meta.unit)} · ${mdEscape(meta.trimesterLabel)}  `, `Exported ${exportedIso}`, '',
    `> ${DISCLAIMER}`, '',
    '> Case material is fictional draft prototype content, not official unit material.', '',
  ];
  const recorded = studios.filter(s => has(state.episodes[s.case.id]));
  if (!recorded.length) out.push('_No reflections recorded yet._', '');
  for (const s of recorded) {
    const e = state.episodes[s.case.id];
    const c = s.case;
    const field = (label, v) => out.push(`**${label}:**  `, v ? mdEscape(v) : '_Not recorded_', '');
    out.push(`## Studio ${pad2(s.week)} — ${mdEscape(s.studioTitle)} (Week ${s.week})`, '');
    out.push(`**Case:** ${mdEscape(c.title)} (${mdEscape(c.discipline)}, fictional)`, '');
    field('Judgement question', c.initialQuestion);
    field('Initial starting point', c.choices.find(x => x.id === e.choice)?.label);
    field('Initial reasoning', e.initial.trim());
    field('Reconsideration question', c.reconsiderQuestion);
    field('Response', RESPONSES.find(r => r.id === e.reconsider)?.label);
    field('Written reflection', e.reflection.trim());
  }
  return out.join('\n');
}

// ── data loading ────────────────────────────────────────────────────────────────
// Concurrent weekly shells use the same JSON. Share in-flight requests only.
const pendingData = new Map();
function fetchJson(path) {
  if (!pendingData.has(path)) {
    const request = fetch(new URL(path, BASE)).then(res => {
      if (!res.ok) throw new Error(`${res.status} ${path}`);
      return res.json();
    }).finally(() => pendingData.delete(path));
    pendingData.set(path, request);
  }
  return pendingData.get(path);
}

// Multiple Moodle sections can be mounted on the same page. Keep their plan
// and notebook in sync so saving one week cannot overwrite a different week.
const pageStates = new Map();

function makeStore(key) {
  let s = null;
  let ok = true;
  try {
    s = window.localStorage;
    s.setItem(`${key}:probe`, '1');
    s.removeItem(`${key}:probe`);
  } catch { ok = false; }
  return {
    key,
    get ok() { return ok; },
    load() {
      if (!ok) return null;
      try { const r = s.getItem(key); return r ? JSON.parse(r) : null; } catch { return null; }
    },
    save(v) {
      if (!ok) return;
      try { s.setItem(key, JSON.stringify(v)); } catch { ok = false; }
    },
    clear() { try { s?.removeItem(key); } catch { /* nothing to clear */ } },
  };
}

// ── entry point ────────────────────────────────────────────────────────────────
// initialWeek: undefined → configured historical week (4); 'calendar' → Australia/Sydney date; a number → that week.
// forDate: 'YYYY-MM-DD' to preview calendar mode on another date.
export async function renderScienceTeachingStudio({
  forUnit = 'EDSE358', trimester = 'T2-2026', initialWeek, forDate, companion = false, containerId = 'lxdune-science-studio', storage,
} = {}) {
  const host = document.getElementById(containerId);
  if (!host) { console.warn(`[science-teaching-studio] No element with id="${containerId}"`); return; }
  // Keep Moodle selectors (including !important link and heading rules) outside
  // the Studio. One open root per embed preserves native page scrolling.
  const mount = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  host.replaceChildren();
  mount.innerHTML = '<p>Loading Science Teaching Studio…</p>';
  let overlay, jCfg, unitCfg, unitMap;
  try {
    overlay = await fetchJson(`config/science-teaching-studio/${forUnit}-${trimester}.json?v=weekly-1`);
    [jCfg, unitCfg, unitMap] = await Promise.all([
      fetchJson(overlay.journeyConfig), fetchJson(`config/units/${forUnit}.json`),
      fetchJson(`${forUnit.toLowerCase()}-unit-map.json`).catch(() => null),
    ]);
  } catch (err) {
    console.error('[science-teaching-studio]', err);
    mount.innerHTML = '<p role="alert">The Science Teaching Studio prototype could not load. Unit resources remain available on the Moodle site.</p>';
    return;
  }
  expandStudioWrapper(host);
  createStudio(mount, { overlay, jCfg, unitCfg, unitMap }, {
    initialWeek, forDate, prefix: containerId,
    store: makeStore(storage ?? `lxdune:science-teaching-studio:${forUnit}:${trimester}:v1`),
  });
  if (companion && forUnit === 'EDSE358' && trimester === 'T2-2026') {
    const { mountJourney } = await import('./studio-journey/mount.js?v=learn-lights-1');
    mountJourney(host);
  }
}

function createStudio(mount, { overlay, jCfg, unitCfg, unitMap }, { initialWeek, forDate, prefix, store }) {
  const d = buildJourney(unitCfg, jCfg);
  const studios = overlay.studios;
  const weekIds = d.weeks.map(w => w.week);
  const weekById = new Map(d.weeks.map(w => [w.week, w]));
  const studioByWeek = new Map(studios.map(s => [s.week, s]));
  const episodeIds = studios.map(s => s.case.id);
  const ms = d.milestones;
  const id = s => `${prefix}-${s}`;
  const meta = { product: overlay.product, unit: overlay.unit, trimesterLabel: overlay.trimesterLabel };
  const today = calendarEntry(forDate ?? sydneyToday(), d.weeks, d.pe, d.ap);
  const todayWeek = today.period ? null : today.week;

  if (!pageStates.has(store.key)) pageStates.set(store.key, validateState(store.load(), episodeIds, weekIds));
  const state = pageStates.get(store.key);
  const resumeFrom = state.lastWeek ? { week: state.lastWeek, workspace: state.lastWorkspace ?? 'learn' } : null;

  const defaultEntry = () => {
    if (initialWeek === 'calendar') return today;
    const w = Number(initialWeek ?? overlay.historicalWeek);
    return { week: weekIds.includes(w) ? w : weekIds[0], period: null };
  };
  const freshUi = () => {
    const e = defaultEntry();
    return {
      week: e.week, period: e.period, workspace: 'learn', journeyOpen: false, focus: false, notebook: false, protoOpen: false,
      assessId: (nextMilestone(ms, e.week) ?? ms[0]).id, open: new Set(), planDraft: {}, resumeShown: !!resumeFrom, fromPlan: false,
    };
  };
  let ui = freshUi();

  mount.innerHTML = `<div class="sts" id="${id('root')}">
    <div class="sts-sr" aria-live="polite" id="${id('live')}"></div>
    <div id="${id('app')}"></div></div>`;
  const styles = document.createElement('style');
  styles.textContent = CSS_TEXT;
  mount.prepend(styles);
  const app = mount.getElementById(id('app'));
  const live = mount.getElementById(id('live'));
  const announce = msg => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 50); };

  const illustration = (kind,value,slot=kind) => artwork(kind,value,esc(id(slot)));
  const save = () => store.save(state);
  const blankEp = () => ({ choice: '', initial: '', reconsider: '', reflection: '', revealed: false, docOpen: false, stage: 'activate' });
  const ep = cid => (state.episodes[cid] ??= blankEp());
  const studioName = w => `Week ${w}: ${studioByWeek.get(w)?.studioTitle ?? ''}`;
  const wsLabel = ws => WORKSPACES.find(x => x.id === ws)?.label ?? ws;


  // ── markup pieces ──
  const newTab = '<span class="sts-sr"> (opens in a new tab)</span>';
  const link = (url, label, cls = '') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}${newTab}</a>`;
  const btn = (act, label, attrs = '', cls = 'sts-btn sts-btn-2') => `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
  const disclosureBtn = (key, label, cls = 'sts-disc') => {
    const open = ui.open.has(key);
    return `<button type="button" class="${cls}" id="${id(`d-${key}`)}" data-act="toggle" data-key="${key}" aria-expanded="${open}" aria-controls="${id(`dp-${key}`)}"><span class="sts-chev" aria-hidden="true">${open ? '▾' : '▸'}</span> ${label}</button>`;
  };
  const disclosurePanel = (key, body, cls = '') => (ui.open.has(key) ? `<div id="${id(`dp-${key}`)}" class="${cls}">${body}</div>` : `<div id="${id(`dp-${key}`)}" hidden></div>`);

  const textButton = (a, label, attrs = '', cls = '') => btn(a, label, attrs, 'text-btn '+cls);
  const jump = (key,label) => textButton('jump',label,`data-target="${key}"`,'jump');
  const moduleLabel = w => `Studio ${pad2(w.week)} / Module ${esc(w.module)}`;
  const context = (w,name) => w ? `<div class="${name}-context"><p class="micro-label">${moduleLabel(w)} · ${esc(w.title)}</p>${textButton('ws','Back to Learn','data-ws="learn"','back-learn')}</div>` : '';
  const heading = (key,title,art) => `<div class="title-art"><h1 id="${id('h-'+key)}" tabindex="-1">${title}</h1>${art}</div>`;
  // Emphasis is editorial. A changed source string always falls back to the full, escaped title.
  function accent(text,phrase,lines=false) {
    if (!phrase || !text.includes(phrase)) return esc(text);
    const [a,b] = text.split(phrase);
    const line = s => lines ? `<span>${esc(s.trim())}</span>` : esc(s.trim());
    return `${line(a)} <em>${esc(phrase)}</em> ${line(b)}`;
  }
  // Further resources sometimes have a URL but no Moodle format label.
  function linkedFormat(url) {
    const path = url.split(/[?#]/, 1)[0];
    if (/\.pdf$/i.test(path)) return 'PDF';
    if (path.endsWith('/mod/page/view.php')) return 'Page';
    if (path.endsWith('/mod/folder/view.php')) return 'Folder';
    if (path.endsWith('/mod/quiz/view.php')) return 'Quiz';
    return 'Link';
  }
  function resourceType(it, stage) {
    // Moodle uses the same text area for the module pathway and the Live Hub.
    if (it.type === 'Text and media area') {
      if (stage === 'explore') return 'Learning pathway';
      if (stage === 'connect') return 'Live Hub';
    }
    return it.type || (!it.note && it.url ? linkedFormat(it.url) : '');
  }

  function shellHtml() {
    const w = weekById.get(ui.week);
    const idx = weekIds.indexOf(ui.week);
    const current = ui.notebook ? 'notebook' : ui.workspace;
    const next = nextMilestone(ms,ui.week);
    const periods = [['pe', '9–13', d.pe.label, d.pe.start],['intensive', d.ap.week, d.ap.label, d.ap.start]];
    const step = (dir,name,off) => textButton('step',dir<0?'‹':'›',`id="${id(name)}" data-dir="${dir}" aria-label="${dir<0?'Previous':'Next'} week" ${off?'disabled':''}`);
    const resume = !ui.focus && ui.resumeShown && resumeFrom && (resumeFrom.week!==ui.week || resumeFrom.workspace!==ui.workspace);
    const rail = d.weeks.map(x=>`<li ${x===w?'aria-current="step"':''}>${textButton('week',x.week,`id="${id('wk-'+x.week)}" data-week="${x.week}" aria-pressed="${x===w}" aria-label="${esc(studioName(x.week))}"`)}</li>`).join('');
    const summary = w ? `${step(-1,'prev',idx<=0)}<b>Week ${w.week}</b> · ${weekRange(w.startMs)}${todayWeek===w.week?' · This week':''}${step(1,'next',idx===weekIds.length-1)}` : esc(ui.period==='ended'?'After teaching weeks':ui.period==='pe'?d.pe.label:d.ap.label);
    const due = wk => ms.filter(m=>m.week===wk || (wk==='9–13' && m.week>=9 && m.week<=13)).map(m=>`<small>${esc(m.label)} · ${dayMonth(m.dueMs)} / ${m.weight}%</small>`).join('');
    const journey = overlay.phases.map(p=>`<section><h3>${esc(p.id)} · ${esc(p.label)}</h3>
      ${p.weeks.length ? p.weeks.map(n=>{
        const x=weekById.get(n);
        return textButton('week',`<b>${esc(studioName(n))}</b><span>${dayMonth(x.startMs)} · Module ${esc(x.module)} · ${esc(x.title)}</span>${due(n)}`,`data-week="${n}" aria-pressed="${n===ui.week}"`);
      }).join('') : periods.map(([key,num,title,start])=>textButton('period',`<b>${num} · ${esc(title)}</b>${dayMonth(utc(start))}${due(num)}`,`data-period="${key}" aria-pressed="${ui.period===key}"`)).join('')}</section>`).join('');
    return `<header class="masthead">
      <div class="imprint"><p class="brand">Science Teaching <i>Studio</i></p>
      <p class="unit">${esc(overlay.unit)} · ${textButton('proto','Prototype',`aria-expanded="${ui.protoOpen}" id="${id('proto')}"`)}<br>${esc(overlay.trimesterLabel)}</p></div>
      ${ui.protoOpen?'<p class="notice">The teaching cases are fictional, optional, ungraded drafts awaiting academic review. Refer to Moodle for official activities and requirements.</p>':''}
      ${resume?`<p class="notice">Last visit · ${esc(studioName(resumeFrom.week))} · ${esc(wsLabel(resumeFrom.workspace))} ${textButton('resume','Resume')} ${textButton('resume-dismiss','Dismiss')}</p>`:''}
      <div class="chronology">
        ${ui.focus?'':`<div class="phase-rail sts-rail"><div class="phase-labels"><span>I · Design learning</span><span>II · Interpret learning</span><span>III · Connect</span></div>
        <ol class="weeks" aria-label="Teaching weeks">${rail}<li class="end-week" ${ui.period==='intensive'?'aria-current="step"':''}>${textButton('period',d.ap.week,'data-period="intensive" aria-label="Intensive"')}</li></ol></div>`}
        <div class="selected-week">${summary}</div>
        <div class="milestone">${textButton('milestone',next?`<span class="milestone-prefix">Next milestone · </span>${esc(next.label)} · ${dayMonth(next.dueMs)} / ${next.weight}%`:'All assessment deadlines',`data-id="${next?.id??ui.assessId}"`)}</div>
        ${ui.focus?'':textButton('journey',(ui.journeyOpen?'▾':'▸')+' Full journey',`id="${id('journey-btn')}" aria-expanded="${ui.journeyOpen}" aria-controls="${id('journey-full')}"`,'journey')}
        <nav class="atlas" id="${id('journey-full')}" ${ui.journeyOpen&&!ui.focus?'':'hidden'} aria-label="Full journey">${ui.journeyOpen?journey+`<p>${esc(overlay.phaseNote)}</p>`:''}</nav>
      </div>
      <div class="workspace-bar"><nav class="workspace-nav" aria-label="Workspaces">${WORKSPACES.map(x=>textButton('ws',studioIcon(x.label)+esc(x.label),`id="${id('ws-'+x.id)}" data-ws="${x.id}" ${current===x.id?'aria-current="page"':''}`,'sts-tab')).join('')}</nav>
      <div class="utilities">${textButton('notebook',studioIcon('Notebook')+'Notebook',`id="${id('nb')}" aria-pressed="${ui.notebook}"`,'utility')}${textButton('focus',studioIcon('Focus')+(ui.focus?'Exit focus':'Focus'),`id="${id('focus')}" aria-pressed="${ui.focus}"`,'utility focus-toggle')}</div></div>
      ${ui.fromPlan&&current!=='plan'?textButton('ws','← Back to your plan','data-ws="plan"'):''}
      ${store.ok?'':'<p class="notice" role="status">Browser storage is unavailable. Notes and plan changes last only until you leave this page.</p>'}
    </header>`;
  }

  function orientationHtml() {
    const text = {
      before: `Teaching begins ${longDate(d.weeks[0].startMs)}. Week 1 is shown below.`,
      pe: overlay.practiceFraming,
      intensive: overlay.intensiveFraming,
      ended: 'Teaching weeks for this trimester have finished. All eight studios and the assessment resources remain available.',
    }[ui.period];
    if (!text) return '';
    const head = { before: 'Before teaching starts', pe: `${d.pe.label} (Weeks ${d.pe.weeks})`, intensive: `Week ${d.ap.week}: ${d.ap.label}`, ended: 'After teaching weeks' }[ui.period];
    return `<section class="sts-orient" aria-labelledby="${id('h-orient')}"><h3 class="sts-h3" id="${id('h-orient')}" tabindex="-1">${esc(head)}</h3><p>${esc(text)}</p></section>`;
  }

  const chooser = () => `<section class="sts-choose" aria-labelledby="${id('h-choose')}"><h4 class="sts-h4" id="${id('h-choose')}">Choose a studio</h4><ol>${studios.map(s => `<li>${btn('week', `<span class="sts-choose-n">${pad2(s.week)}</span> ${esc(s.studioTitle)}`, `id="${id(`choose-${s.week}`)}" data-week="${s.week}"`, 'sts-link')}</li>`).join('')}</ol></section>`;

  const markedTitle = (title, mark) => `<span>${esc(title)}</span>${studioIcon(mark)}`;
  const pointsHtml = points => points.length
    ? `<ul class="study-points">${points.map(point => `<li>${esc(point)}</li>`).join('')}</ul>` : '';

  // Use the validated journey for destinations, timing and assessment details.
  // Short descriptions are editorial and never supply a URL or a due date.
  function resourceRow(title, icon, points, item, compact = false) {
    const heading = markedTitle(title, icon);
    const source = item?.label && item.label !== title ? item.label : '';
    const row = item?.url
      ? `<a class="resource-heading" href="${esc(item.url)}" target="_blank" rel="noopener"
          ${source ? `title="${esc(source)}"` : ''}>${heading}${source ? `<span class="sts-sr"> — ${esc(source)}</span>` : ''}${newTab}</a>`
      : `<div class="resource-heading">${heading}</div>`;
    const lines = [item?.note, ...(points ?? [])].filter(Boolean);
    return `<li class="resource-part${compact ? ' resource-extra' : ''}">${row}
      ${pointsHtml(lines)}</li>`;
  }

  function weeklyResources(w, studio, stage) {
    const notes = studio.resourceNotes ?? {};
    const activities = w.stages[stage];
    const rows = [];
    for (const it of activities) {
      if (it.kind === 'suggested' || (stage === 'apply' && it.kind === 'scheduled')) continue;
      switch (it.field ?? it.type) {
        case 'materials':
          rows.push(resourceRow('Readings', 'Book', notes.readings, it));
          break;
        case 'lecture':
          rows.push(resourceRow('Learning path', 'Learning pathway', notes.path, it));
          break;
        case 'slides':
          rows.push(resourceRow('Lecture', 'Slides', notes.lecture, it));
          break;
        case 'forum':
          rows.push(resourceRow('Forum', 'Forum', notes.forum, it));
          break;
        case 'liveHub':
          rows.push(resourceRow('Live Hub', 'Live Hub', [], it));
          break;
        case 'Zoom':
          rows.push(resourceRow('Zoom Link', 'Zoom', [it.sessionTime, it.focus], it));
          break;
        case 'Assessment Portal':
          rows.push(resourceRow('Assessment Portal', 'Assessment Portal', [
            it.label, `Due ${dayMonth(w.next.dueMs)} ${w.next.due.slice(0,4)} · ${w.next.weight}%`
          ], it));
          break;
        default:
          rows.push(resourceRow(it.label, resourceType(it, stage), [], it, stage !== 'connect'));
      }
    }
    if (stage === 'apply') {
      const schedule = activities.filter(it => it.kind === 'scheduled').map(it => it.label);
      if (schedule.length) rows.push(resourceRow('Study schedule', 'Calendar', schedule));
      rows.push(resourceRow('Suggested application', 'Apply', [
        studio.suggestedApplication, 'Optional. Moodle does not record this as a task.'
      ]));
    }
    return `<ul class="weekly-resources">${rows.join('')}</ul>`;
  }

  function learnHtml() {
    if (ui.week == null) return orientationHtml()+chooser();
    const w=weekById.get(ui.week), s=studioByWeek.get(ui.week), c=s.case, doc=c.artefact.document;
    const phrases=['responsible for','science teaching','develop and transform','more than a','recognise learning','trustworthy evidence','demonstrate','communicate quality'];
    const question=accent(s.guidingQuestion,phrases[w.week-1],true);
    const reading=w.stages.explore.find(it=>it.url && it.field==='materials');
    const rows=[['Explore','Research and evidence'],['Discuss','Perspectives and critique'],['Connect','Professional dialogue'],['Apply','Design and reflection']];
    const further=w.stages.further, fk='further-'+w.week, ck='case-'+c.id;
    const sample = w.week===4 ? ['Introduce definitions','Potato tissue investigation','Membrane processes','Review questions'] : doc.rows.slice(0,2).map(r=>r.slice(0,2).join(' · '));
    return `${orientationHtml()}<div class="learn-grid">
      <section class="question-block"><div class="module-line"><span>${moduleLabel(w)}</span><strong>${esc(w.title)}</strong></div>
      <p class="theme-title">${esc(s.studioTitle)}</p><h1 class="question" id="${id('h-learn')}" tabindex="-1">${question}</h1>
      <p class="deck">${esc(s.focus)}</p><div class="reading-link">${reading?link(reading.url,'Open the module readings'):''}${jump('h-index','Resource index ↓')}</div></section>
      <section class="resource-index"><header class="index-heading"><h2 id="${id('h-index')}" tabindex="-1">This week's learning</h2><p class="small">Your learning rhythm</p></header>
      <p class="completion-note">Work in any order. Moodle records official completion.</p>
      ${rows.map(([title,sub],i)=>{
        const key=title.toLowerCase();
        return `<section class="stage-row"><span class="stage-number">${pad2(i+1)}</span><div class="stage-name"><h3 id="${id('st-'+key)}" tabindex="-1">${title}${studioIcon(title)}</h3><p class="small">${sub}</p></div>
        <div class="stage-content">${weeklyResources(w, s, key)}
        ${key==='explore' && further.length ? `<div class="further">${disclosureBtn(fk,`Further resources (${further.length})`)}${disclosurePanel(fk,weeklyResources(w, s, 'further'))}</div>` : ''}</div></section>`;
      }).join('')}</section>
      <aside class="case-column"><section class="casefolio"><p class="case-origin">From the science department</p>
      <div class="folder"><figure class="working-paper"><div class="paper-header"><p class="small">Fictional department document</p><p class="paper-title">${w.week===4?'Membrane transport':esc(c.artefact.title)}</p>${illustration('strip',w.week)}</div>
      ${w.week===4?`<table class="record"><thead><tr><th>Lesson</th><th>Proposed activity</th></tr></thead><tbody>${sample.map((x,i)=>`<tr><th scope="row">${i+1}</th><td>${esc(x)}</td></tr>`).join('')}</tbody></table>`:sample.map(x=>`<p class="excerpt">${esc(x)}</p>`).join('')}
      <figcaption class="paper-note">${w.week===4?'Condensed excerpt.':'Excerpt · first two fields.'}</figcaption></figure></div>
      <div class="case-copy"><h2 class="case-title">${w.week===4?'Examine a draft program.':esc(c.title)}</h2><p class="case-context">Optional professional case · ungraded</p>
      ${textButton('open-reason','Investigate the case →',`id="${id('to-reason')}"`,'case-action')}
      <div class="case-consider">${disclosureBtn(ck,'Consider the case here')}${disclosurePanel(ck,`<p>${esc(c.scenario)}</p><p>${esc(c.initialQuestion)}</p>${textButton('open-reason','Immersive view','data-focus="1"')}`)}</div></div></section></aside>
      </div><aside class="carry"><h2 id="${id('h-take')}" tabindex="-1">Carry this into your practice</h2><p>${esc(s.takeaway)}</p></aside>`;
  }

  const persistNote = () => (store.ok ? `<p class="sts-fine sts-privacy">${esc(PRIVACY)}</p>`
    : '<p class="sts-warn" role="status">Browser storage is unavailable, so notes last only until you leave this page. Export them from the Notebook to keep them.</p>');

  function reasonHtml() {
    if (ui.week == null) return orientationHtml() + chooser();
    const s = studioByWeek.get(ui.week);
    const w = weekById.get(ui.week);
    const c = s.case;
    const e = state.episodes[c.id] ?? blankEp();
    const stage = e.stage;
    const si = STAGES.findIndex(x => x.id === stage);
    const choice = c.choices.find(x => x.id === e.choice);
    const radio = (name, value, label, checked, field) => `<label class="reason-choice"><input type="radio" name="${id(name)}" id="${id(`${name}-${value}`)}" value="${esc(value)}" data-ep="${c.id}" data-field="${field}" ${checked ? 'checked' : ''}> <span>${esc(label)}</span></label>`;
    const doc = c.artefact.document;
    const table=`<table class="source-record ${w.week===4?'three-field':''}"><caption>${esc(doc.caption)}</caption>
      <thead><tr>${doc.columns.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
      <tbody>${doc.rows.map(row=>`<tr>${row.map((v,i)=>{
        const tag=i?'td':'th scope="row"';
        return `<${tag}><span class="field-label" aria-hidden="true">${esc(doc.columns[i])}</span><span class="field-value">${esc(v)}</span></${i?'td':'th'}>`;
      }).join('')}</tr>`).join('')}</tbody></table>`;
    const paper=(title,content)=>`<div class="source-folio"><div class="source-heading"><div><p class="micro-label">Science department / fictional source</p><h3>${esc(title)}</h3></div><p class="source-stamp">Draft<br>Under review</p></div>${content}</div>`;
    const notes=`<aside class="notes-margin"><p class="micro-label">Your draft</p><h3 class="marked-title">${markedTitle('First thoughts','Notebook')}</h3>${pointsHtml([choice?.label??'No starting point recorded.'])}<p class="sts-pre">${esc(e.initial.trim()||'No initial reasoning recorded.')}</p>${textButton('stage','Edit in Activate','data-stage="activate"')}</aside>`;
    const write=(field,title,text)=>`<div class="writing-column"><label for="${id(c.id+'-'+field)}" class="marked-title"><span>${title} <small>(optional)</small></span>${studioIcon('Apply')}</label>
      <textarea id="${id(c.id+'-'+field)}" data-ep="${c.id}" data-field="${field}" maxlength="${MAX_TEXT}" rows="6">${esc(text)}</textarea>${persistNote()}</div>`;
    let body;
    if(stage==='activate'){
      const responses=w.week===5;
      const toggle=`<button type="button" class="sts-disc" id="${id('doc-'+c.id)}" data-act="doc" data-ep="${c.id}" aria-expanded="${e.docOpen}" aria-controls="${id('docp-'+c.id)}">${e.docOpen?'▾':'▸'} ${responses?'Read the full source document':'What the document shows'}</button>`;
      const observations=`<dl class="observation-list">${c.artefact.cards.map(k=>`<div><dt>${esc(k.title)}</dt><dd>${esc(k.text)}</dd></div>`).join('')}</dl>`;
      const summary=responses?doc.rows.map(r=>`<p class="response-line">${esc(r[0])}</p>`).join(''):table;
      body=`${pointsHtml([c.scenario, c.initialQuestion])}${paper(c.artefact.title,summary)}
      ${toggle}<div id="${id('docp-'+c.id)}" ${e.docOpen?'':'hidden'}>${responses?table:''}${observations}</div>
      <section class="judgement-workspace"><div class="working-heading"><h2>Your judgement</h2></div><div class="working-grid">
      <div><fieldset><legend>Choose a starting point <small>(optional)</small></legend>
      ${c.choices.map(x=>radio(c.id+'-choice',x.id,x.label,e.choice===x.id,'choice')).join('')}</fieldset>
      ${choice?`<p class="prompt">${esc(choice.prompt)}</p>`:''}</div>${write('initial','Initial reasoning',e.initial)}</div></section>`;
    } else if(stage==='investigate'){
      const reveal=btn('reveal',e.revealed?'Hide additional evidence':'Reveal additional evidence',`id="${id('reveal-'+c.id)}" data-ep="${c.id}" aria-expanded="${e.revealed}" aria-controls="${id('revp-'+c.id)}"`,'sts-disc');
      const record=`${reveal}<div id="${id('revp-'+c.id)}" ${e.revealed?'':'hidden'}> ${pointsHtml([c.additionalEvidence, 'How does this evidence affect your first reading of the case?'])}</div>`;
      body=`<div class="evidence-spread"><div>${paper('Additional evidence',record)}</div>${notes}</div>
        <div class="case-resource-spread">
          <div><h3 class="case-resources-title">Weekly resources</h3>${textButton('ws','Return to Learn','data-ws="learn"')}</div>
          <div>${['Explore','Discuss','Connect','Apply'].map(title=>{
            const key = title.toLowerCase();
            return `<details class="case-resources"${key==='explore'?' open':''}>
              <summary><span class="marked-title">${markedTitle(title,title)}</span></summary>
              ${weeklyResources(w, s, key)}
            </details>`;
          }).join('')}</div>
        </div>`;
    } else {
      body=`${pointsHtml([c.reconsiderQuestion, 'An unchanged, well-reasoned judgement is equally valid.'])}
        <div class="reconsider-spread">${notes}<fieldset><legend>Current judgement <small>(optional)</small></legend>
        ${RESPONSES.map(x=>radio(c.id+'-rec',x.id,x.label,e.reconsider===x.id,'reconsider')).join('')}</fieldset></div>
        ${write('reflection','Written reflection',e.reflection)}<p class="sts-fine">Which evidence most shaped your reasoning, and how?</p>`;
    }
    const end=['senior courses','force and acceleration','dynamic equilibrium','membrane transport','dynamic equilibrium','geological hazards assessment','force and motion task','rubric descriptor'][w.week-1];
    const move=(st,suffix)=>st?textButton('stage',suffix==='next'?st.label+' →':'← '+st.label,`data-stage="${st.id}"`):'<span></span>';
    return `<header class="reason-intro">${context(w,'reason')}<p class="theme-title">Department Working Paper <span class="theme-context"> · ${esc(s.studioTitle)}</span></p>
      ${heading('reason',accent(c.title,end),illustration('reason',s.week))}
      <p class="case-provenance">${esc(c.discipline)} · Fictional, optional and ungraded.</p></header>
      <nav class="reason-stages" aria-label="Reason stages">${STAGES.map(x=>textButton('stage',`<span class="stage-ordinal">${x.n}${studioIcon(x.label)}</span>${x.label}`,`id="${id('stage-'+x.id)}" data-stage="${x.id}" ${x.id===stage?'aria-current="step"':''}`)).join('')}</nav>
      <section class="reason-stage"><h2 class="marked-title stage-title" id="${id('h-stage')}" tabindex="-1">${markedTitle(['Case brief','Test your first judgement','Review your judgement'][si],STAGES[si].label)}</h2>${body}</section>
      <div class="stage-footer">${move(STAGES[si-1],'prev')}${move(STAGES[si+1],'next')}</div><div class="stage-footer">
      ${textButton('notebook',studioIcon('Notebook')+'Open notebook')}${textButton('clear-ep','Clear this episode…',`data-ep="${c.id}"`)}</div>`;
  }

  function assessHtml() {
    const m = ms.find(x => x.id === ui.assessId) ?? ms[0];
    const task = unitCfg.assessmentTasks?.find(t => t.id === m.task);
    const L = task?.links ?? {};
    const kitSpec = [
      ['instructions', 'Instructions', 'File', `Review the ${m.task} requirements`],
      ['rubric', 'Rubric', 'Documents', 'Check the marking criteria'],
      ['template', 'Template', 'Apply', 'Use the supplied document'],
      ['taskFiles', 'Task files', 'Folder', `Browse the ${m.task} files`],
      ['resourceTable', 'Resource table', 'Index', 'Find assessment resources'],
      ['forum', 'Assessment forum', 'Forum', `Discuss ${m.task} questions`],
      ['submit', 'Submission page', 'Upload', `Open the ${m.task} submission area`],
      ['portal', 'Assessment Portal', 'Assessment Portal', 'View all assessment tasks']
    ];
    const seen = new Set();
    const kit = [[],[]], unconfirmed=[];
    for(const [k,label,mark,hint] of kitSpec){
      const raw=k==='portal'?d.portal:L[k];
      if(!raw||seen.has(raw)) continue;
      seen.add(raw);
      const url=safeUrl(raw);
      if(!url){unconfirmed.push(label);continue;}
      const format=url.match(/\.(pdf|docx?)\b/i)?.[1]?.toUpperCase();
      const group=Number(['forum','submit','portal'].includes(k));
      kit[group].push(resourceRow(label, mark, [format ? `${hint} · ${format}` : hint], {url}));
    }
    const mandatory=(unitMap?.mandatory??[]).filter(x=>x.due===m.due);
    const conn=overlay.assessConnections?.[m.id]??[], gKey='guidance-'+m.task;
    const selected=nextMilestone(ms,ui.week);
    const calendar=illustration('assess',m.dueMs);
    return `<header class="assess-intro">${context(weekById.get(ui.week),'assess')}
      ${heading('assess','Assessment <em>workbench</em>',illustration('assess',m.dueMs,'compact'))}
      <div class="assess-deck"><p>Dates, assessment briefs and official documents.</p>${jump('h-toolkit','Task documents ↓')}</div></header>
      <section class="task-schedule">${calendar}<div class="schedule-heading"><h2 tabindex="-1" id="${id('schedule')}">Assessment schedule</h2><p>Select a task</p></div>
      <div class="schedule-columns"><span>Assessment</span><span>Due date</span><span>Weight</span></div>
      <nav class="schedule-rows" aria-label="Assessment tasks">${ms.map(x=>textButton('assess-select',`<span class="task-index-code"><strong>${esc(x.label)}</strong>${selected===x?'<span class="milestone-label">Next milestone</span>':''}</span><time>${shortDate(x.dueMs)}</time><span class="task-weight">${x.weight}%</span>`,`id="${id('as-'+x.id)}" data-id="${x.id}" ${x===m?'aria-current="true"':''}`,'schedule-row')).join('')}</nav></section>
      <section class="brief-folio"><div class="brief-spread"><div><p class="micro-label">Official assessment brief / ${esc(m.label)}</p>
      <h2 id="${id('h-task')}" tabindex="-1">${esc(m.detail)}</h2><p class="formal-title">${esc(task?.title)}</p></div>
      <dl class="brief-meta"><div><dt>${studioIcon('Calendar')}Due date</dt><dd>${dayMonth(m.dueMs)} ${m.due.slice(0,4)}<span>${esc(m.when)}${m.week>8?' (professional experience window)':''}</span></dd></div>
      <div><dt>${studioIcon('Weighting')}Weighting</dt><dd>${m.weight}%</dd></div></dl></div>
      ${mandatory.map(x=>`<div class="mandatory"><h3>Mandatory Moodle activity</h3><p>${esc(x.activity)}</p></div>`).join('')}</section>
      <section class="official-index"><header class="official-heading"><h3 id="${id('h-toolkit')}" tabindex="-1">Documents and actions</h3><p>Access in Moodle</p></header>
      <div class="document-spread">${kit.map((items,i)=>`<div class="document-group"><h4>${i?'Official actions':'Task documents'}</h4><ul class="official-list weekly-resources">${items.join('')}</ul></div>`).join('')}</div>
      ${unconfirmed.length?`<p>Link to be confirmed · ${esc(unconfirmed.join(', '))}</p>`:''}</section>
      <div class="support-index">${task?.submissionInstructions?.length?disclosureBtn(gKey,'Submission guidance')+disclosurePanel(gKey,`<ul>${task.submissionInstructions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`):''}
      ${disclosureBtn('connections','Suggested study connections')}${disclosurePanel('connections',conn.map(n=>textButton('week',esc(studioName(n)),`data-week="${n}"`)).join(''))}</div>
      <div class="task-footer">${jump('schedule','Back to assessment schedule ↑')}<p class="small">Official requirements and submission remain in Moodle.</p></div>`;
  }

  // Concrete, contextual description and destination for a planner action.
  function describe(aid, weekId) {
    const a = ALL_ACTIONS.find(x => x.id === aid);
    const s = studioByWeek.get(weekId);
    const w = weekById.get(weekId);
    const c = s.case;
    const m = nextMilestone(ms, weekId) ?? ms.at(-1);
    const read = w.stages.explore.find(it => it.url);
    const instr = safeUrl(unitCfg.assessmentTasks?.find(t => t.id === m.task)?.links?.instructions);
    const map = {
      'u-brief': ['Weekly brief', 'Pick one concept from the guiding question', s.guidingQuestion],
      'u-resource': ['Explore', `Review the Week ${weekId} readings and lecture`, w.title, read],
      'u-implications': ['Takeaway', s.takeaway, 'What would you change in your own teaching?'],
      'r-evidence': ['Activate', `Examine “${c.artefact.title}”`, c.initialQuestion],
      'r-connect': ['Investigate', `Review the extra evidence in “${c.title}”`, 'What challenges your first judgement?'],
      'r-reflect': ['Reconsider', c.reconsiderQuestion, 'Identify the evidence that shaped your decision'],
      'a-instructions': ['Task documents', `Review the ${m.label} instructions`, m.detail, instr ? {url:instr, label:`${m.task} instructions`} : null],
      'a-revisit': ['Explore', `Revisit the Week ${weekId} resources`, `Which ideas could inform ${m.label}?`],
      'a-implications': ['Apply', s.suggestedApplication, `How could this inform ${m.label}?`],
      'c-journey': ['Full journey', `Locate Week ${weekId} on the timeline`, s.studioTitle],
      'c-locate': ['Explore', `Find the Week ${weekId} resources`, w.title],
      'c-deadlines': ['Assessment schedule', 'Review all three assessment deadlines', `Next up · ${m.label} · ${dayMonth(m.dueMs)}`]
    };
    const [title, first, second, res] = map[aid];
    return { title, points:[first,second], res, dest: { ...a.dest, assess: a.dest.assess === 'next' ? m.id : a.dest.assess } };
  }

  function planHtml() {
    const saved = state.plan;
    if (ui.week == null && !saved) return orientationHtml() + chooser();
    const sameWeek = saved && saved.weekId === ui.week;
    const draft = { goal: ui.planDraft.goal ?? (sameWeek ? saved.goal : ''), time: ui.planDraft.time ?? (sameWeek ? saved.time : '') };
    const preview = draft.goal && draft.time && ui.week != null ? suggestActions(draft.goal, draft.time) : [];
    const previewIsSaved = sameWeek && saved.goal === draft.goal && saved.time === draft.time;
    const tile = (name, value, label, checked, cls) => `<label class="${cls}"><input type="radio" name="${id(`plan-${name}`)}" id="${id(`plan-${name}-${value}`)}" value="${value}" data-plan="${name}" ${checked ? 'checked' : ''}><span>${esc(label)}</span></label>`;
    const actionRow = (aid, weekId, i, tickable) => {
      const a = describe(aid, weekId);
      const mark = STAGES.find(st => st.id === a.dest.stage)?.label
        ?? ({'st-explore':'Explore', 'st-apply':'Apply'})[a.dest.anchor]
        ?? (a.dest.journey ? 'Journey' : wsLabel(a.dest.ws));
      const ticked = tickable && saved.selectedActionIds.includes(aid);
      return `<li class="sts-pact"><span class="action-number" aria-hidden="true">${pad2(i+1)}</span><div class="sts-pact-b">
        ${textButton('plan-go',markedTitle(a.title,mark),`id="${id(`pg-${tickable ? 's' : 'p'}-${aid}`)}" data-action="${aid}" data-week="${weekId}"`, 'resource-heading')}
        ${pointsHtml(a.points)}
        <div class="sts-actions">
          ${a.res?.url ? link(a.res.url, aid==='u-resource'?'Open readings':a.res.label) : ''}
          ${tickable ? `<label class="personal-tick"><input type="checkbox" id="${id(`pt-${aid}`)}" data-tick="${aid}" ${ticked ? 'checked' : ''}> Personal tick</label>` : ''}</div></div></li>`;
    };
    const session=(p,previewing)=>{
      const title=previewing?'Preview a different session':'Your suggested session';
      const planWeek=p.weekId;
      return `<section class="session-folio"><header class="session-head"><p class="folio-label">Personal Control Room / Week ${planWeek}</p>
        <h2 tabindex="-1" id="${id(previewing?'h-preview':'h-saved')}">${title}</h2>
        ${p.goal?`<p class="session-meta">${esc(INTENTIONS.find(x=>x.id===p.goal).label)} / ${esc(TIMES.find(x=>x.id===p.time).label)}</p>`:''}</header>
        ${p.goal?`${previewing?'<p class="preview-notice">Your saved session and ticks stay in place until you confirm a replacement.</p>':''}
        <ol class="session-sequence">${p.actionIds.map((aid,i)=>actionRow(aid,planWeek,i,!previewing)).join('')}</ol>
        <div class="session-foot"><p>Personal ticks are a planning aid. Moodle records official completion.</p>
        <div class="session-buttons">${previewing?btn('plan-replace','Replace current session')+textButton('plan-keep','Keep current session'):textButton('plan-reset','Reset session',`id="${id('plan-reset')}"`)}
        ${planWeek!==ui.week?textButton('week','Go to Week '+planWeek,`data-week="${planWeek}" data-keep-ws="1"`):''}</div></div>`:
        `<div class="session-empty"><div><h3 class="marked-title">${markedTitle('Getting started','Plan')}</h3>
          ${pointsHtml(['Choose what you want to work on', 'Select your available time to see suggested steps'])}</div></div>`}</section>`;
    };
    return `<header class="plan-intro"><p class="folio-label">${esc(studioName(ui.week??saved.weekId))}</p>
      ${heading('plan','Make your <em>next move</em>',illustration('plan',draft.time))}
      <p>Choose what you want to work on and the time you have. The suggested session is personal and optional.</p></header>
      <div class="planning-spread"><section class="plan-controls"><h2>Set your session</h2>
      ${ui.week==null?chooser():`<fieldset><legend><span>01</span> Your intention${studioIcon('Intention')}</legend>
      <div class="intention-options">${INTENTIONS.map(x=>tile('goal',x.id,x.label,draft.goal===x.id,'plan-choice')).join('')}</div></fieldset>
      <fieldset><legend><span>02</span> Time available${studioIcon('Time')}</legend><div class="time-options">${TIMES.map(x=>tile('time',x.id,x.label,draft.time===x.id,'plan-choice')).join('')}</div></fieldset>
      <p class="plan-note">Time shapes the number of starting actions. It is not an estimate of how long they take.</p>`}</section>
      <div>${preview.length&&!previewIsSaved?session({...draft,weekId:ui.week,actionIds:preview},true):''}
      ${session(saved??{weekId:ui.week},false)}</div></div>`;
  }

  function notebookHtml(){
    const s=studioByWeek.get(ui.entry??ui.week)??studios[0], c=s.case, e=state.episodes[c.id];
    const fields=has(e)?[
      ['Starting point','Activate',c.initialQuestion,c.choices.find(x=>x.id===e.choice)?.label],
      ['Reasoning','Apply','',e.initial.trim()],
      ['Judgement','Reconsider',c.reconsiderQuestion,RESPONSES.find(x=>x.id===e.reconsider)?.label],
      ['Reflection','Apply','',e.reflection.trim()]
    ]:[];
    return `<header class="journal-heading">${heading('nb','Professional learning <em>journal</em>',illustration('notebook'))}
      <p>Return to the choices, reasoning and reflections from each Case Desk episode.</p></header>
      <div class="journal-toolbar"><p>Personal reflections</p><div>${textButton('export-md',studioIcon('Download')+'Download Markdown')}${textButton('print',studioIcon('Print')+'Print version')}${textButton('print-pdf',studioIcon('PDF')+'Save as PDF')}${textButton('notebook-close',studioIcon('Close')+'Close notebook')}</div></div>
      <div class="journal-spread"><nav class="journal-index" aria-label="Studio index"><h2>Studio index${studioIcon('Index')}</h2><ol>
      ${studios.map(x=>`<li>${textButton('entry',`<span class="week-number">${pad2(x.week)}</span><span>${esc(x.studioTitle)}</span>`,`id="${id('entry-'+x.week)}" data-week="${x.week}" ${s===x?'aria-current="true"':''}`)}</li>`).join('')}</ol></nav>
      <label class="small-index"><span>Studio index${studioIcon('Index')}</span><select data-entry id="${id('entry')}">${studios.map(x=>`<option value="${x.week}" ${s===x?'selected':''}>${esc(studioName(x.week))}</option>`).join('')}</select></label>
      <article class="journal-folio"><header class="folio-heading"><p class="journal-kicker">Studio ${pad2(s.week)} / Week ${s.week}</p>
      <h2>${esc(s.studioTitle)}</h2><p class="case-name">${esc(c.title)}</p><p class="case-context">${esc(c.discipline)} · Fictional case</p></header>
      ${fields.length ? `<dl class="journal-fields">${fields.map(([title,mark,q,v])=>
        `<div class="journal-field"><dt class="marked-title">${markedTitle(title,mark)}</dt>
          <dd>${q ? pointsHtml([q]) : ''}<p class="entry-text sts-pre">${esc(v||'Not recorded')}</p></dd></div>`
      ).join('')}</dl>` : `<div class="journal-empty"><div>
        <h3 class="marked-title">${markedTitle('No notes yet','Notebook')}</h3>
        ${pointsHtml(['Open the Case Desk to record your thinking', c.initialQuestion])}
      </div></div>`}
      <div class="folio-footer">${textButton('open-reason',markedTitle(fields.length?'Revisit the Case Desk':'Open the Case Desk','Reason'),`data-week="${s.week}"`,'resource-heading')}</div></article></div>
      <p class="journal-note">${esc(DISCLAIMER)} Exports include all recorded entries.</p>${persistNote()}
      ${textButton('clear-all','Clear all Studio data in this browser…')}`;
  }

  // ── render / events ──
  function render(focusId, { record = true } = {}) {
    const active = mount.activeElement?.id;
    const view = ui.notebook ? notebookHtml() : { learn: learnHtml, reason: reasonHtml, assess: assessHtml, plan: planHtml }[ui.workspace]();
    const current = ui.notebook ? 'notebook' : ui.workspace;
    app.innerHTML = `<div class="studio learn-v02 ${current}-v01" ${ui.focus?'data-focus-mode':''}>
      ${shellHtml()}<main class="content" aria-label="${ui.notebook?'Notebook':wsLabel(current)}">${view}</main></div>`;
    mount.host.dataset.journeyWeek = ui.week ?? '';
    if (record) mount.host.dispatchEvent(new Event('lxdune:studio-week', { bubbles: true }));
    const target = (focusId ? mount.getElementById(id(focusId)) : null) ?? (active ? mount.getElementById(active) : null);
    target?.focus({ preventScroll: !focusId });
    if (record && ui.week != null) { state.lastWeek = ui.week; state.lastWorkspace = ui.workspace; save(); }
  }

  const setWeek = (w, { keepWs = false } = {}) => {
    ui.week = w; ui.period = null; ui.notebook = false; ui.planDraft = {};
    if (!keepWs) ui.workspace = 'learn';
    ui.assessId = (nextMilestone(ms, w) ?? ms[0]).id;
    announce(`${studioName(w)} selected. ${wsLabel(ui.workspace)} workspace.`);
  };
  const goWs = ws => { ui.workspace = ws; ui.notebook = false; announce(`${wsLabel(ws)} workspace`); };
  const savePlan = (weekId, goal, time) => { state.plan = { weekId, goal, time, actionIds: suggestActions(goal, time), selectedActionIds: [] }; save(); };

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function printDoc(autoPrint) {
    const body = studios.map(s => {
      const e = state.episodes[s.case.id];
      if (!has(e)) return '';
      const c = s.case;
      const v = t => (t ? `<p class="pre">${esc(t)}</p>` : '<p><em>Not recorded</em></p>');
      return `<section><h2>Studio ${pad2(s.week)} — ${esc(s.studioTitle)} (Week ${s.week})</h2><p>Case: ${esc(c.title)} (${esc(c.discipline)}, fictional)</p>
        <h3>${esc(c.initialQuestion)}</h3>${v(c.choices.find(x => x.id === e.choice)?.label)}<h3>Initial reasoning</h3>${v(e.initial.trim())}
        <h3>${esc(c.reconsiderQuestion)}</h3>${v(RESPONSES.find(r => r.id === e.reconsider)?.label)}<h3>Written reflection</h3>${v(e.reflection.trim())}</section>`;
    }).join('') || '<p><em>No reflections recorded yet.</em></p>';
    const html = `<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><title>${esc(overlay.product)} notebook — ${esc(overlay.unit)}</title>
      <style>body{font:12pt/1.5 Georgia,serif;color:#000;background:#fff;max-width:42em;margin:2em auto;padding:0 1em}h1{font:700 22pt Arial,sans-serif;color:#192f29}h2{font:italic 20pt Baskerville,Georgia,serif;color:#684291;border-top:1px solid #000;padding-top:.6em;margin-top:1.6em}
      h3{font:bold 11pt/1.4 Arial,sans-serif;margin:1em 0 .2em}.pre{white-space:pre-wrap;overflow-wrap:anywhere}.note{border:1px solid #000;padding:.5em}h2,h3{break-after:avoid}
      @media print{body{margin:0}}</style></head><body>
      <h1>${esc(overlay.product)} — personal notebook</h1><p>${esc(overlay.unit)} · ${esc(overlay.trimesterLabel)} · Printed ${esc(sydneyToday())}</p>
      <p class="note"><strong>${esc(DISCLAIMER)}</strong><br>Case material is fictional draft prototype content, not official unit material.</p>${body}</body></html>`;
    const w = window.open('', '_blank');
    if (!w) { announce('Your browser blocked the print window. Allow pop-ups for this page, or use the Markdown download.'); return; }
    w.document.open(); w.document.write(html); w.document.close();
    if (autoPrint) { w.focus(); w.print(); }
  }

  app.addEventListener('click', ev => {
    const b = ev.target.closest('[data-act]');
    if (!b || !app.contains(b) || b.disabled) return;
    const a = b.dataset.act;
    let focusId;
    if (!['plan-go', 'jump', 'focus', 'toggle', 'reveal', 'doc', 'stage', 'proto'].includes(a)) ui.fromPlan = false;
    if (a === 'jump') {
      const el = mount.getElementById(id(b.dataset.target));
      el?.focus(); el?.scrollIntoView({block:'start'}); return;
    } else if (a === 'entry') {
      ui.entry=Number(b.dataset.week); announce(studioName(ui.entry));
    } else if (a === 'plan-keep') {
      ui.planDraft={}; focusId='h-saved'; announce('Current session kept.');
    } else if (a === 'week') {
      ui.journeyOpen=false;
      // The inline chooser opens a week in the workspace that requested it.
      const keepWs = !!b.dataset.keepWs || !!b.closest('.sts-choose');
      setWeek(Number(b.dataset.week), { keepWs });
      if (!b.closest('.sts-rail')) focusId = 'h-' + ui.workspace;
    } else if (a === 'period') { focusId='h-orient'; ui.journeyOpen=false; ui.week = null; ui.period = b.dataset.period; ui.workspace = 'learn'; ui.notebook = false; announce(`${b.dataset.period === 'pe' ? d.pe.label : d.ap.label} shown`); }
    else if (a === 'step') {
      const i = weekIds.indexOf(ui.week) + Number(b.dataset.dir);
      if (weekIds[i]) setWeek(weekIds[i], { keepWs: true });
    } else if (a === 'ws') {
      goWs(b.dataset.ws);
      if (!b.classList.contains('sts-tab')) focusId = { learn: 'h-learn', plan: 'h-plan' }[b.dataset.ws];
    } else if (a === 'journey') { ui.journeyOpen = !ui.journeyOpen; }
    else if (a === 'proto') { ui.protoOpen = !ui.protoOpen; }
    else if (a === 'milestone') { ui.assessId = b.dataset.id; goWs('assess'); focusId = 'h-task'; }
    else if (a === 'assess-select') { ui.assessId = b.dataset.id; announce(`${ms.find(m => m.id === b.dataset.id).label} selected`); }
    else if (a === 'toggle') { const k = b.dataset.key; if (!ui.open.delete(k)) ui.open.add(k); }
    else if (a === 'focus') { ui.journeyOpen=false; ui.focus = !ui.focus; announce(ui.focus ? 'Focus mode on. Journey hidden.' : 'Focus mode off. Journey shown.'); }
    else if (a === 'open-reason') {
      if (b.dataset.week) setWeek(Number(b.dataset.week));
      if (b.dataset.focus) ui.focus = true;
      goWs('reason'); focusId = 'h-reason';
    } else if (a === 'stage') {
      const e = ep(studioByWeek.get(ui.week).case.id); e.stage = b.dataset.stage; save();
      focusId = 'h-stage'; announce(`${STAGES.find(x => x.id === e.stage).label} stage`);
    } else if (a === 'notebook') {
      if (ui.notebook) { ui.notebook = false; announce('Notebook closed'); } else { ui.entry=ui.week; ui.notebook = true; focusId = 'h-nb'; announce('Notebook opened'); }
    } else if (a === 'notebook-close') { ui.notebook = false; focusId = 'nb'; announce('Notebook closed'); }
    else if (a === 'doc') { const e = ep(b.dataset.ep); e.docOpen = !e.docOpen; save(); }
    else if (a === 'reveal') { const e = ep(b.dataset.ep); e.revealed = !e.revealed; save(); }
    else if (a === 'clear-ep') {
      if (!window.confirm('Clear your choices and writing for this episode? This cannot be undone.')) return;
      delete state.episodes[b.dataset.ep]; save(); focusId = 'h-reason'; announce('Episode cleared');
    } else if (a === 'clear-all') {
      if (!window.confirm('Clear all Science Teaching Studio notes and your plan from this browser? This cannot be undone.')) return;
      store.clear(); Object.assign(state, blankState()); ui = freshUi(); ui.resumeShown = false; announce('All Studio data cleared');
      render(ui.week ? 'h-learn' : 'h-orient', { record: false }); return;
    } else if (a === 'resume') { setWeek(resumeFrom.week); ui.workspace = resumeFrom.workspace; ui.resumeShown = false; focusId = `ws-${ui.workspace}`; }
    else if (a === 'resume-dismiss') { ui.resumeShown = false; focusId = `ws-${ui.workspace}`; }
    else if (a === 'plan-replace') {
      if (state.plan?.selectedActionIds.length && !window.confirm('Replace your saved plan? Its personal ticks will be lost.')) return;
      savePlan(ui.week, ui.planDraft.goal, ui.planDraft.time); ui.planDraft = {}; focusId = 'h-saved'; announce('Saved plan replaced');
    } else if (a === 'plan-reset') {
      if (state.plan?.selectedActionIds.length && !window.confirm('Reset your plan? Its personal ticks will be lost.')) return;
      state.plan = null; ui.planDraft = {}; save(); focusId = 'h-plan'; announce('Plan reset');
    } else if (a === 'plan-go') {
      const weekId = Number(b.dataset.week);
      const act = describe(b.dataset.action, weekId);
      if (ui.week !== weekId) setWeek(weekId, { keepWs: true });
      ui.fromPlan = true; ui.notebook = false;
      const dst = act.dest;
      if (dst.journey) { ui.focus = false; ui.journeyOpen = true; focusId = 'journey-btn'; announce('Full journey opened'); }
      else {
        goWs(dst.ws);
        if (dst.assess) ui.assessId = dst.assess;
        if (dst.stage) {
          const e = ep(studioByWeek.get(weekId).case.id);
          e.stage = dst.stage; if (dst.reveal) e.revealed = true; save();
          focusId = 'h-stage';
        } else focusId = dst.anchor;
      }
    } else if (a === 'export-md') {
      download(`${overlay.unit}-science-teaching-studio-notebook.md`, toMarkdown(state, studios, meta, sydneyToday()), 'text/markdown;charset=utf-8');
      announce('Markdown notebook downloaded'); return;
    } else if (a === 'print' || a === 'print-pdf') { printDoc(a === 'print-pdf'); return; }
    render(focusId);
  });

  app.addEventListener('input', ev => {
    const t = ev.target;
    if (t.matches('textarea[data-ep]')) { ep(t.dataset.ep)[t.dataset.field] = t.value.slice(0, MAX_TEXT); save(); }
  });
  app.addEventListener('change', ev => {
    const t = ev.target;
    if(t.matches('[data-entry]')) { ui.entry=Number(t.value); announce(studioName(ui.entry)); render(); }
    else if (t.matches('input[type=radio][data-ep]')) { ep(t.dataset.ep)[t.dataset.field] = t.value; save(); render(); }
    else if (t.matches('input[type=radio][data-plan]')) {
      const p = state.plan;
      const same = p?.weekId === ui.week;
      ui.planDraft = { goal: ui.planDraft.goal ?? (same ? p.goal : undefined), time: ui.planDraft.time ?? (same ? p.time : undefined), [t.dataset.plan]: t.value };
      const { goal, time } = ui.planDraft;
      // Update the saved plan directly only when nothing personal would be lost; otherwise keep it and show a preview.
      if (goal && time && (!p || (same && !p.selectedActionIds.length))) {
        savePlan(ui.week, goal, time); ui.planDraft = {};
        announce(`${state.plan.actionIds.length} suggested ${state.plan.actionIds.length === 1 ? 'action' : 'actions'} for ${studioName(ui.week)}`);
      }
      render();
    } else if (t.matches('input[type=checkbox][data-tick]') && state.plan) {
      const s = new Set(state.plan.selectedActionIds);
      if (t.checked) s.add(t.dataset.tick); else s.delete(t.dataset.tick);
      state.plan.selectedActionIds = [...s]; save();
    }
  });

  if (d.issues.length) console.info('[science-teaching-studio] source-data notes:', d.issues);
  render(undefined, { record: false });
}

// Only release a Moodle overflow wrapper dedicated to this embed. Leave
// shared course content, the page scroller and collapsed sections alone.
function expandStudioWrapper(host) {
  const wrapper = host.closest('.no-overflow');
  if (!wrapper || wrapper === host || wrapper.matches('[hidden], .collapse, .collapsing')) return;
  for (let child = host; child !== wrapper; child = child.parentElement) {
    for (const node of child.parentElement.childNodes) {
      if (node === child || node.nodeType === Node.COMMENT_NODE) continue;
      if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) continue;
      if (!node.matches?.('script, style, br')) return;
    }
  }
  wrapper.style.setProperty('max-height', 'none', 'important');
  wrapper.style.setProperty('height', 'auto', 'important');
  wrapper.style.setProperty('overflow', 'visible', 'important');
}
