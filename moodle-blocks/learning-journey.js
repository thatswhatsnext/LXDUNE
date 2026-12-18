// moodle-blocks/learning-journey.js
// PROTOTYPE — EDSE358 T2 2026 "Learning Journey" (integrated timeline + weekly brief).
// For usability testing only; not an approved replacement for the unit pages.
//
//   <div id="lxdune-learning-journey"></div>
//   <script type="module">
//     import { renderLearningJourney }
//       from "https://thatswhatsnext.github.io/LXDUNE/moodle-blocks/learning-journey.js";
//     renderLearningJourney({ forUnit: "EDSE358" });
//   </script>
//
// Data: dates, milestones and new prototype copy come from
// config/learning-journey/<UNIT>.json. Learning activities and links are derived
// from the existing config/units/<UNIT>.json (moodleTitles, links, resources...)
// — nothing is duplicated and no URL is invented: a link that is missing,
// malformed or listed in unverifiedLinks is shown as its title only.
// No completion tick boxes, no storage, no network writes. CSS scoped to .lxd-lj.

const BASE = new URL('..', import.meta.url).href;
const DAY = 86400000;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// ── utilities ───────────────────────────────────────────────────────────────
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// All dates are whole days in UTC so the Moodle viewer's timezone never shifts a week.
function utc(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}
const fmt = (ms, o) => new Date(ms).toLocaleDateString('en-AU', { timeZone: 'UTC', ...o });
const shortDate = ms => fmt(ms, { day: 'numeric', month: 'short' });
const longDate = ms => fmt(ms, { weekday: 'long', day: 'numeric', month: 'long' });

// Only well-formed https URLs become links (catches e.g. "https:/https://…").
export function safeUrl(u) {
  return typeof u === 'string' && /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(?=[/?#]|$)/i.test(u) ? u : null;
}

// "Book: READINGS - Module 1: …" → { type: "Book", label: "READINGS - Module 1: …" }
function splitTitle(t) {
  const m = /^([^:]{2,24}):\s*(.+)$/.exec(t);
  return m ? { type: m[1], label: m[2] } : { type: null, label: t };
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function injectStyles(id, css) {
  if (document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}

// ── adapter: existing unit config → four-stage weekly rhythm ────────────────
export function buildJourney(unitCfg, jCfg) {
  const issues = [];
  const week1 = utc(jCfg.weeks[0].start);
  const weekOf = ms => Math.floor((ms - week1) / (7 * DAY)) + 1;
  const portal = safeUrl(unitCfg.assessmentPortalUrl);
  const zoom = safeUrl(unitCfg.trimesterConfig?.[jCfg.trimester]?.zoom?.url);
  const liveOffset = Math.max(0, DAYS.indexOf(unitCfg.liveDay));
  const unverified = new Map((jCfg.unverifiedLinks ?? []).map(u => [`${u.week}.${u.field}`, u.reason]));

  const milestones = jCfg.milestones.map(m => {
    const dueMs = utc(m.due);
    const week = weekOf(dueMs);
    const endOfWeek = dueMs === week1 + ((week - 1) * 7 + 6) * DAY;
    return { ...m, dueMs, week, when: `${endOfWeek ? 'End of ' : ''}Week ${week}` };
  });

  const weeks = jCfg.weeks.map(j => {
    const w = unitCfg.weeks?.[String(j.week)] ?? {};
    const links = w.links ?? {};
    const titles = w.moodleTitles ?? {};
    const startMs = utc(j.start);

    // A Moodle activity named in config: linked only if its URL is present, well formed and not flagged.
    const activity = (field, fallback) => {
      const raw = links[field];
      if (!raw && !titles[field]) return null;
      const reason = unverified.get(`${j.week}.${field}`);
      const url = reason ? null : safeUrl(raw);
      if (raw && !url) issues.push(`Week ${j.week} links.${field}: ${reason ?? 'malformed URL'} — ${raw}`);
      const t = titles[field] ? splitTitle(titles[field]) : { type: null, label: fallback };
      return { ...t, field, url, kind: 'existing', note: url ? null : raw ? 'Link to be confirmed' : 'Link not yet available' };
    };
    const linkItem = (label, raw, type) => {
      const url = safeUrl(raw);
      if (raw && !url) issues.push(`Week ${j.week} "${label}": malformed URL — ${raw}`);
      return { label, type, url, kind: 'existing', note: url ? null : 'Link not yet available' };
    };

    const explore = [
      activity('materials', 'Module readings'),
      activity('lecture', 'Lecture'),
      activity('slides', 'Lecture slides'),
      ...(w.additionalLectures ?? []).flatMap(a => [
        linkItem(a.label, a.recording, 'Recording'),
        ...(a.slides ? [linkItem(`${a.label} — slides`, a.slides, 'Slides')] : []),
      ]),
      ...(w.materialLinks ?? []).filter(m => m.url !== links.materials).map(m => linkItem(m.label, m.url, null)),
    ].filter(Boolean);
    const further = (w.resources ?? []).map(r => linkItem(r.label, r.url, r.type === 'download' ? 'Download' : null));

    const liveMs = startMs + liveOffset * DAY;
    const liveName = (w.live ?? '').replace(/^[^\p{L}\p{N}]+/u, '');
    const sessionTime = `${longDate(liveMs)}, ${unitCfg.liveTime ?? ''}`.trim();
    const connect = [
      activity('liveHub', `Live Hub — Module ${j.module}`),
      {
        label: `Live session · ${sessionTime}`, sessionTime, focus: w.liveSessionFocus,
        type: 'Zoom', url: zoom, kind: 'scheduled', desc: [liveName, w.liveSessionFocus].filter(Boolean).join(' — '),
        note: zoom ? null : 'Link not yet available',
      },
      ...(w.liveSessionRecording ? [linkItem('Live session recording', w.liveSessionRecording, 'Recording')] : []),
    ].filter(Boolean);

    const next = milestones.find(m => m.dueMs >= startMs) ?? null;
    const apply = [
      ...(j.scheduleActions ?? []).map(label => ({ label, kind: 'scheduled', note: 'From the study schedule' })),
      ...(next && portal ? [{ label: `${next.label} — ${next.detail}`, type: 'Assessment Portal', url: portal, kind: 'existing' }] : []),
      ...(j.brief?.applyPrompt ? [{ label: j.brief.applyPrompt, kind: 'suggested' }] : []),
    ];

    return {
      week: j.week, module: j.module, title: j.title, startMs, brief: j.brief ?? {},
      stages: { explore, further, discuss: [activity('forum', 'Module forum')].filter(Boolean), connect, apply },
      next, dueThisWeek: milestones.filter(m => m.week === j.week),
    };
  });

  return { weeks, milestones, portal, issues, phases: jCfg.phases, pe: jCfg.professionalExperience, ap: jCfg.assessmentPeriod };
}

// 'current' → calendar-relative teaching week (clamped to 1–8); a number → that week.
export function pickWeek(choice, weeks, todayMs = Date.now()) {
  if (choice !== 'current') return weeks.some(w => w.week === Number(choice)) ? Number(choice) : weeks[0].week;
  const started = weeks.filter(w => w.startMs <= todayMs);
  return (started.at(-1) ?? weeks[0]).week;
}

// ── markup ──────────────────────────────────────────────────────────────────
const ICONS = {
  explore: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z M13 4h5.5c.8 0 1.5.7 1.5 1.5v13c0 .8-.7 1.5-1.5 1.5H13z"/>',
  discuss: '<path d="M4 5h16v10H9l-4 4v-4H4z"/>',
  connect: '<path d="M3 7h12v10H3z M15 10l6-3v10l-6-3z"/>',
  apply: '<path d="M5 4h14v16H5z M8 9l2 2 4-4 M8 15h8"/>',
};
const STAGES = [
  { key: 'explore', n: '01', title: 'Explore', desc: 'Build your understanding' },
  { key: 'discuss', n: '02', title: 'Discuss', desc: 'Share and challenge thinking' },
  { key: 'connect', n: '03', title: 'Connect', desc: 'Participate and seek clarification' },
  { key: 'apply', n: '04', title: 'Apply', desc: 'Connect learning to practice' },
];
const icon = k => `<svg class="lj-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${ICONS[k]}</g></svg>`;
const NEW_TAB = '<span class="lj-sr"> (opens in a new tab)</span>';
const flag = '<span aria-hidden="true">⚑</span>';

function itemHtml(it) {
  if (it.kind === 'suggested') {
    return `<li class="lj-item lj-suggested"><span class="lj-tag">Suggested prompt · not a Moodle task</span><span class="lj-text">${esc(it.label)}</span></li>`;
  }
  const main = it.url
    ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.label)}${NEW_TAB}</a>`
    : `<span class="lj-text">${esc(it.label)}</span>`;
  const meta = [it.type, it.note].filter(Boolean).map(esc).join(' · ');
  return `<li class="lj-item">${main}${meta ? `<span class="lj-meta">${meta}</span>` : ''}${it.desc ? `<span class="lj-desc">${esc(it.desc)}</span>` : ''}</li>`;
}

const listHtml = items => items.length
  ? `<ul class="lj-items">${items.map(itemHtml).join('')}</ul>`
  : '<p class="lj-empty">No activities listed for this stage.</p>';

function milestoneLine(m) {
  return `${esc(m.label)} — ${esc(m.detail)} · due ${esc(longDate(m.dueMs))} (${esc(m.when.toLowerCase())}) · ${m.weight}%`;
}

function briefHtml(w, portal) {
  const b = w.brief;
  const assess = w.dueThisWeek.length
    ? w.dueThisWeek.map(m => `<p class="lj-due-now">${flag} <strong>Due this week:</strong> ${milestoneLine(m)}</p>`).join('')
    : w.next ? `<p><strong>Next:</strong> ${milestoneLine(w.next)}</p>` : '<p>No further assessment deadlines.</p>';
  const stage = s => `
    <section class="lj-stage lj-stage-${s.key}" aria-labelledby="lj-st-${s.key}">
      <div class="lj-stage-head">${icon(s.key)}<div><h5 id="lj-st-${s.key}"><span class="lj-n">${s.n}</span> ${s.title}</h5><p>${s.desc}</p></div></div>
      ${listHtml(w.stages[s.key])}
      ${s.key === 'explore' && w.stages.further.length ? `<details class="lj-more"><summary>Further resources (${w.stages.further.length})</summary>${listHtml(w.stages.further)}</details>` : ''}
    </section>`;
  return `
    <div class="lj-brief-head">
      <p class="lj-eyebrow">Week ${w.week} · Module ${esc(w.module)} · Commencing ${esc(longDate(w.startMs))}</p>
      <h3 id="lj-brief-title">${esc(w.title)}</h3>
      ${b.guidingQuestion ? `<p class="lj-q"><span class="lj-q-label">Guiding question</span>${esc(b.guidingQuestion)}</p>` : ''}
    </div>
    <div class="lj-brief-body">
      <div class="lj-row">
        <div class="lj-panel"><h4>This week's focus</h4><p>${esc(b.focus ?? '')}</p></div>
        <div class="lj-panel lj-assess"><h4>Upcoming assessment</h4>${assess}${portal ? `<p><a href="${esc(portal)}" target="_blank" rel="noopener">Assessment Portal${NEW_TAB}</a></p>` : ''}</div>
      </div>
      <h4 class="lj-rhythm-h">Your weekly learning rhythm</h4>
      <p class="lj-hint">The same four stages every week. They are a way to organise your week, not a required order.</p>
      <div class="lj-stages">${STAGES.map(stage).join('')}</div>
      ${b.relevance ? `<div class="lj-why"><h4>Why this matters for your teaching</h4><p>${esc(b.relevance)}</p></div>` : ''}
      <p class="lj-proto">Prototype for testing: the guiding question, focus, Apply prompt and “why this matters” text are new interface copy, not Moodle content. Activities and links come from the unit's existing Moodle pages.</p>
    </div>`;
}

function shellHtml(unitCfg, d, uid) {
  const weekBtn = w => {
    const due = w.dueThisWeek.length ? `, assessment due ${w.dueThisWeek.map(m => `${m.label} ${shortDate(m.dueMs)}`).join(', ')}` : '';
    return `<button type="button" class="lj-wk" data-week="${w.week}" aria-pressed="false"
        aria-label="Week ${w.week} — Module ${esc(w.module)} — ${esc(w.title)}, commencing ${esc(longDate(w.startMs))}${esc(due)}">
      <span class="lj-wk-n">W${w.week}</span><span class="lj-wk-d">${esc(shortDate(w.startMs))}</span><span class="lj-wk-m">M${esc(w.module)}</span>
      ${w.dueThisWeek.length ? `<span class="lj-wk-due">${flag} Due ${esc(shortDate(w.dueThisWeek[0].dueMs))}</span>` : ''}
      <span class="lj-wk-sel" aria-hidden="true">Viewing</span>
    </button>`;
  };
  const byWeek = new Map(d.weeks.map(w => [w.week, w]));
  const peDue = d.milestones.filter(m => m.week > 8 && m.week < (d.ap?.week ?? 14));
  return `
    <header class="lj-head">
      <p class="lj-unit">${esc(unitCfg.code)} · ${esc(d.trimesterLabel)}</p>
      <h2 id="${uid}-title">Your learning journey</h2>
      <p class="lj-unit-name">${esc(unitCfg.name)}</p>
      <p class="lj-orient">Select a week to see its learning activities. Each week follows the same four stages: Explore, Discuss, Connect and Apply.</p>
    </header>
    <section class="lj-ms" aria-labelledby="${uid}-ms">
      <h3 id="${uid}-ms">Assessment milestones</h3>
      <ol class="lj-ms-list">${d.milestones.map(m => `
        <li><span class="lj-ms-date">${esc(shortDate(m.dueMs))}</span><span class="lj-ms-label">${esc(m.label)}</span>
          <span class="lj-ms-detail">${esc(m.detail)}</span><span class="lj-ms-meta"><strong>${m.weight}%</strong> · ${esc(m.when)}</span></li>`).join('')}
      </ol>
      ${d.portal ? `<p class="lj-ms-link"><a href="${esc(d.portal)}" target="_blank" rel="noopener">Go to the Assessment Portal${NEW_TAB}</a></p>` : ''}
    </section>
    <section class="lj-tl" aria-labelledby="${uid}-tl">
      <h3 id="${uid}-tl">Choose your week</h3>
      ${d.phases.map(p => `
        <div class="lj-phase" role="group" aria-label="${esc(p.label)}">
          <p class="lj-phase-label">${esc(p.label)}</p>
          <div class="lj-weeks">${p.weeks.map(n => byWeek.get(n)).filter(Boolean).map(weekBtn).join('')}</div>
        </div>`).join('')}
      ${d.pe ? `<div class="lj-band lj-pe"><span class="lj-band-wk">Weeks ${esc(d.pe.weeks)}</span><span class="lj-band-d">${esc(shortDate(utc(d.pe.start)))} – ${esc(shortDate(utc(d.pe.end)))}</span>
        <strong>${esc(d.pe.label)}</strong>${peDue.map(m => `<span class="lj-band-due">${flag} ${esc(m.label)} due ${esc(shortDate(m.dueMs))} (Week ${m.week})</span>`).join('')}</div>` : ''}
      ${d.ap ? `<div class="lj-band"><span class="lj-band-wk">Week ${d.ap.week}</span><span class="lj-band-d">${esc(shortDate(utc(d.ap.start)))}</span><strong>${esc(d.ap.label)}</strong></div>` : ''}
    </section>
    <article class="lj-brief" aria-labelledby="lj-brief-title"></article>
    <p class="lj-sr" aria-live="polite" data-lj-status></p>`;
}

// ── public renderer ─────────────────────────────────────────────────────────
export async function renderLearningJourney({ forUnit = 'EDSE358', initialWeek, forDate, containerId = 'lxdune-learning-journey' } = {}) {
  const mount = document.getElementById(containerId);
  if (!mount) { console.warn(`[learning-journey] No element with id="${containerId}"`); return; }
  injectStyles('lxd-lj-styles', CSS);
  mount.classList.add('lxd-lj');

  let unitCfg, jCfg, d;
  try {
    [unitCfg, jCfg] = await Promise.all([
      fetchJson(`${BASE}config/units/${encodeURIComponent(forUnit)}.json`),
      fetchJson(`${BASE}config/learning-journey/${encodeURIComponent(forUnit)}.json`),
    ]);
    d = buildJourney(unitCfg, jCfg);
  } catch (e) {
    mount.innerHTML = `<p class="lj-error">Learning journey unavailable — please refresh the page. (${esc(e.message)})</p>`;
    return;
  }
  if (d.issues.length) console.warn('[learning-journey] Source-data issues (shown unlinked):', d.issues);
  d.trimesterLabel = jCfg.trimester.replace('-', ' ');

  mount.innerHTML = shellHtml(unitCfg, d, `lj-${containerId}`);
  const brief = mount.querySelector('.lj-brief');
  const status = mount.querySelector('[data-lj-status]');
  const buttons = [...mount.querySelectorAll('.lj-wk')];

  const show = (n, announce) => {
    const w = d.weeks.find(x => x.week === n);
    brief.innerHTML = briefHtml(w, d.portal);
    buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.week) === n)));
    if (announce) status.textContent = `Showing Week ${w.week}: Module ${w.module}, ${w.title}.`;
  };
  mount.querySelector('.lj-tl').addEventListener('click', e => {
    const b = e.target.closest('.lj-wk');
    if (b) show(Number(b.dataset.week), true);
  });
  show(pickWeek(initialWeek ?? jCfg.initialWeek ?? 1, d.weeks, forDate ? utc(forDate) : Date.now()), false);
}

// ── styles (scoped to .lxd-lj; no :root, no bare element selectors) ─────────
const CSS = `
.lxd-lj{--lj-navy:#1B2A4A;--lj-purple:#7C5DB6;--lj-purple-ink:#563A8C;--lj-purple-soft:#EDE8FB;--lj-teal:#4FA9B5;--lj-teal-ink:#1D6670;--lj-teal-soft:#E4F3F5;--lj-ink:#1F2A33;--lj-muted:#55616B;--lj-line:#D9DEE5;--lj-surface:#fff;--lj-bg:#F7F7FB;
  container-type:inline-size;color:#1F2A33;color:var(--lj-ink);background:#F7F7FB;background:var(--lj-bg);border:1px solid #D9DEE5;border-radius:12px;padding:20px;line-height:1.5;font-size:1rem;max-width:100%;box-sizing:border-box}
.lxd-lj *,.lxd-lj *::before,.lxd-lj *::after{box-sizing:border-box}
.lxd-lj h2,.lxd-lj h3,.lxd-lj h4,.lxd-lj h5,.lxd-lj p,.lxd-lj ol,.lxd-lj ul{margin:0;padding:0}
.lxd-lj a{color:#563A8C;color:var(--lj-purple-ink);text-decoration:underline;text-underline-offset:2px;font-weight:600}
.lxd-lj a:hover{color:#1B2A4A}
.lxd-lj :focus-visible{outline:3px solid #1B2A4A;outline-offset:2px}
.lxd-lj .lj-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.lxd-lj .lj-head{margin-bottom:16px}
.lxd-lj .lj-unit{font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#563A8C}
.lxd-lj .lj-head h2{font-size:1.6rem;line-height:1.2;margin:2px 0;color:#1B2A4A}
.lxd-lj .lj-unit-name{font-weight:600;color:#55616B}
.lxd-lj .lj-orient{margin-top:8px;max-width:60ch}
.lxd-lj h3{font-size:.85rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#1B2A4A;margin-bottom:10px}
.lxd-lj .lj-ms,.lxd-lj .lj-tl{background:#fff;border:1px solid #D9DEE5;border-radius:10px;padding:16px;margin-bottom:16px}
.lxd-lj .lj-ms-list{list-style:none;display:grid;gap:10px;grid-template-columns:1fr}
.lxd-lj .lj-ms-list li{border-left:4px solid #7C5DB6;padding:4px 0 4px 12px;display:flex;flex-direction:column}
.lxd-lj .lj-ms-date{font-size:1.25rem;font-weight:800;color:#563A8C;text-transform:uppercase}
.lxd-lj .lj-ms-label{font-weight:700}
.lxd-lj .lj-ms-detail,.lxd-lj .lj-ms-meta{font-size:.9rem;color:#55616B}
.lxd-lj .lj-ms-meta strong{color:#1F2A33}
.lxd-lj .lj-ms-link{margin-top:12px;font-size:.95rem}
.lxd-lj .lj-phase+.lj-phase{margin-top:12px}
.lxd-lj .lj-phase-label{font-weight:700;font-size:.9rem;margin-bottom:6px;padding-left:8px;border-left:4px solid #4FA9B5}
.lxd-lj .lj-weeks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.lxd-lj .lj-wk{font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:44px;padding:8px 10px;text-align:left;
  background:#fff;color:#1F2A33;border:1px solid #B9C1CC;border-radius:8px;transition:background-color .15s,border-color .15s;box-shadow:none;width:100%}
.lxd-lj .lj-wk:hover{border-color:#7C5DB6;background:#EDE8FB}
.lxd-lj .lj-wk-n{font-weight:800;font-size:1.05rem}
.lxd-lj .lj-wk-d,.lxd-lj .lj-wk-m{font-size:.8rem;color:#55616B}
.lxd-lj .lj-wk-due{margin-top:3px;font-size:.75rem;font-weight:700;color:#8A3B12;background:#FCEBDD;border-radius:4px;padding:0 5px}
.lxd-lj .lj-wk-sel{display:none;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin-top:2px}
.lxd-lj .lj-wk[aria-pressed="true"]{background:#7C5DB6;border:3px solid #1B2A4A;color:#fff;padding:6px 8px}
.lxd-lj .lj-wk[aria-pressed="true"] .lj-wk-d,.lxd-lj .lj-wk[aria-pressed="true"] .lj-wk-m{color:#fff}
.lxd-lj .lj-wk[aria-pressed="true"] .lj-wk-sel{display:block}
.lxd-lj .lj-band{margin-top:10px;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;padding:8px 12px;border:1px dashed #8C96A3;border-radius:8px;background:#F2F4F7;font-size:.9rem}
.lxd-lj .lj-pe{background:#E4F3F5;border-color:#4FA9B5}
.lxd-lj .lj-band-wk{font-weight:800}
.lxd-lj .lj-band-d{color:#55616B}
.lxd-lj .lj-band-due{font-weight:700;color:#8A3B12}
.lxd-lj .lj-brief{background:#fff;border:1px solid #D9DEE5;border-radius:10px;overflow:hidden;box-shadow:0 1px 3px rgba(27,42,74,.08)}
.lxd-lj .lj-brief-head{background:#1B2A4A;color:#fff;padding:18px 20px}
.lxd-lj .lj-brief-head :focus-visible{outline-color:#fff}
.lxd-lj .lj-eyebrow{font-size:.8rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#D6CCF2}
.lxd-lj .lj-brief-head h3{font-size:1.45rem;letter-spacing:0;text-transform:none;color:#fff;margin:4px 0 10px}
.lxd-lj .lj-q{font-size:1.08rem;font-style:italic;border-left:4px solid #4FA9B5;padding-left:12px}
.lxd-lj .lj-q-label{display:block;font-style:normal;font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#BFE3E8}
.lxd-lj .lj-brief-body{padding:18px 20px}
.lxd-lj h4{font-size:1rem;color:#1B2A4A;margin-bottom:6px}
.lxd-lj .lj-row{display:grid;gap:12px;grid-template-columns:1fr;margin-bottom:18px}
.lxd-lj .lj-panel{border:1px solid #D9DEE5;border-radius:8px;padding:12px 14px}
.lxd-lj .lj-assess{border-left:4px solid #7C5DB6}
.lxd-lj .lj-assess p+p{margin-top:6px}
.lxd-lj .lj-due-now{background:#FCEBDD;border-radius:6px;padding:6px 8px;color:#5C2508}
.lxd-lj .lj-rhythm-h{margin-bottom:2px}
.lxd-lj .lj-hint{font-size:.9rem;color:#55616B;margin-bottom:10px}
.lxd-lj .lj-stages{display:grid;gap:12px;grid-template-columns:1fr}
.lxd-lj .lj-stage{border:1px solid #D9DEE5;border-top:4px solid #7C5DB6;border-radius:8px;padding:12px 14px;background:#fff}
.lxd-lj .lj-stage-connect,.lxd-lj .lj-stage-discuss{border-top-color:#4FA9B5}
.lxd-lj .lj-stage-head{display:flex;gap:10px;align-items:flex-start;margin-bottom:8px}
.lxd-lj .lj-icon{width:28px;height:28px;flex:none;color:#563A8C;background:#EDE8FB;border-radius:6px;padding:3px}
.lxd-lj .lj-stage-discuss .lj-icon,.lxd-lj .lj-stage-connect .lj-icon{color:#1D6670;background:#E4F3F5}
.lxd-lj .lj-stage h5{font-size:1rem;margin:0;color:#1B2A4A}
.lxd-lj .lj-n{color:#55616B;font-weight:700;margin-right:2px}
.lxd-lj .lj-stage-head p{font-size:.85rem;color:#55616B}
.lxd-lj .lj-items{list-style:none;display:flex;flex-direction:column;gap:8px}
.lxd-lj .lj-item{display:flex;flex-direction:column;padding-left:10px;border-left:2px solid #D9DEE5}
.lxd-lj .lj-meta{font-size:.8rem;color:#55616B}
.lxd-lj .lj-desc{font-size:.85rem;color:#1F2A33;margin-top:2px}
.lxd-lj .lj-suggested{border-left:2px dashed #8C96A3;background:#F7F7FB;padding:6px 8px;border-radius:0 6px 6px 0}
.lxd-lj .lj-tag{font-size:.72rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#55616B}
.lxd-lj .lj-empty{font-size:.9rem;color:#55616B}
.lxd-lj .lj-more{margin-top:10px}
.lxd-lj .lj-more summary{cursor:pointer;font-weight:600;color:#563A8C;min-height:32px}
.lxd-lj .lj-more .lj-items{margin-top:6px}
.lxd-lj .lj-why{margin-top:18px;background:#E4F3F5;border-radius:8px;padding:12px 14px}
.lxd-lj .lj-proto{margin-top:14px;font-size:.8rem;color:#55616B}
.lxd-lj .lj-error{color:#A12A1C;font-weight:600}
@container (min-width:560px){
  .lxd-lj .lj-ms-list{grid-template-columns:repeat(3,minmax(0,1fr))}
  .lxd-lj .lj-row{grid-template-columns:1fr 1fr}
}
@container (min-width:640px){.lxd-lj .lj-stages{grid-template-columns:1fr 1fr}}
@container (max-width:400px){
  .lxd-lj .lj-weeks{grid-template-columns:repeat(2,minmax(0,1fr))}
  .lxd-lj .lj-brief-head,.lxd-lj .lj-brief-body{padding:14px}
}
@media (prefers-reduced-motion:reduce){.lxd-lj .lj-wk{transition:none}}
`;
