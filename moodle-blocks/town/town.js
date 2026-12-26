// The town's screens (contracts section 6). Every word a student reads comes from the content file.
import { reduce, view as viewOf, drafts as draftsOf, postText } from './engine.js';
import { drawTown, drawCompanion } from './art.js';
import { gameHtml, newGame, play, heard as gameHeard } from './games.js';

const PALS = ['scholar', 'scout', 'tinker'];
const STATUS = { saving: 'UI-STAT-1', saved: 'UI-STAT-2', offline: 'UI-STAT-3', paused: 'UI-STAT-4', 'browser-only': 'UI-STAT-5' };
const STATE = { empty: 'UI-STATE-1', started: 'UI-STATE-2', finished: 'UI-STATE-3' };
const REPAIRS = ['sig', 'ass', 'gat', 'lan'];
const TABS = [['town', 'UI-TAB-1'], ['drafts', 'UI-TAB-2'], ['align', 'UI-TAB-3']];
const WIDE = '(min-width: 940px)';
// The map's state marks: an empty ring, a half-filled ring, a filled ring with a tick.
const MARK = Object.fromEntries(Object.entries({
  empty: '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  started: '<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 1.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor"/>',
  finished: '<circle cx="7" cy="7" r="6.5" fill="currentColor"/><path d="M4 7.2l2.2 2.4l3.9-4.6" fill="none" style="stroke: var(--tw-card)" stroke-width="1.9"/>',
}).map(([k, d]) => [k, `<svg class="tw-mark" viewBox="0 0 14 14" aria-hidden="true">${d}</svg>`]));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fill = (s, v = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
const hasText = s => typeof s === 'string' && s.trim() !== '';
const words = s => (String(s).trim().match(/\S+/g) || []).length;
const msg = (m, n) => (n === 1 && m.one ? m.one : fill(m.text, { n }));

function loadCss(file) {
  const href = new URL(file, import.meta.url).href;
  if ([...document.querySelectorAll('link[rel="stylesheet"]')].some(l => l.href === href)) return;
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
  document.head.append(link);
}

export function mountTown(element, { content, links = {}, store, week, reveal, games } = {}) {
  const ui = content.interface;
  const t = (id, v) => fill(v && v.n === 1 && ui[`${id}-ONE`] ? ui[`${id}-ONE`] : ui[id], v);
  const places = content.places;
  const byId = Object.fromEntries(places.map(p => [p.id, p]));
  const weekLabel = p => t(/[–-]/.test(p.week) ? 'UI-WEEK-2' : 'UI-WEEK-1', { n: p.week });

  let state = null;
  let tab = 'town';
  let firstScreen = true;
  let walkGroup = 0;
  const open = {}; // games open in this visit, by place: never saved, never sent
  let status = '';
  let dead = false;

  loadCss('./town.css');
  if (games) loadCss('./games.css');
  element.classList.add('tw');
  // The announcer sits outside what render() replaces, so screen readers hear every change to it.
  // The recovery notice and the announcer sit outside what render() replaces, so each is spoken only when it changes.
  element.innerHTML = '<p class="tw-rec" role="alert" hidden></p><div class="tw-body"></div>'
    + '<p class="tw-sr" role="status" aria-live="polite" data-show="say"></p>';
  const $ = sel => element.querySelector(sel);

  // ---- state ------------------------------------------------------------------------------------

  function act(action) {
    const next = reduce(content, state, action);
    if (next === state) return false;
    state = next;
    try { Promise.resolve(store.save(state)).catch(() => {}); } catch { /* the store shows its own status */ }
    return true;
  }
  const current = () => viewOf(content, state).places.find(p => p.current)?.id || 'arc';

  // ---- pieces of screen -------------------------------------------------------------------------

  const btn = (k, attrs, label, extra = '') => `<button type="button" data-k="${esc(k)}" ${attrs}${extra}>${label}</button>`;
  const pressed = on => ` aria-pressed="${on ? 'true' : 'false'}"`;

  function strip(v) {
    return v.places.map(p => {
      const label = ui[`UI-STRIP-${p.id.toUpperCase()}`];
      // UI-MAP-2's slots filled in the order the button shows them: "Week 1, Archive, finished".
      const name = t('UI-MAP-2', { place: weekLabel(p), week: label, state: ui[STATE[p.state]] });
      return btn(`go:${p.id}`, `data-go="${p.id}" class="${p.state === 'finished' ? 'done' : ''}" aria-label="${esc(name)}"`,
        `<b>${MARK[p.state]}${esc(weekLabel(p))}</b>${esc(label)}`, p.current ? ' aria-current="location"' : '');
    }).join('');
  }

  function step(n, title, body) {
    return `<div class="tw-step"><h3>${esc(t('UI-STEP-1', { n, step: title }))}</h3>${body}</div>`;
  }

  function feeds(codes) {
    return `<div class="tw-feeds">${codes.map(c => {
      const cr = content.criteria[c];
      return `<span>${esc(t('UI-FEED-1', { code: `${cr.task} ${cr.part}`, name: cr.name, n: cr.marks }))}</span>`;
    }).join('')}</div>`;
  }

  function answer(given, right, response) {
    if (given === undefined) return '';
    return `<p class="tw-say">${esc(given === right ? response : `${ui['UI-JOIN-1']} ${response}`)}</p>`;
  }

  function tesNote(v) {
    const open = v.places.filter(p => REPAIRS.includes(p.id) && p.state !== 'finished').map(p => p.name);
    return open.length ? t('UI-TES-1', { places: open.join(', ') }) : byId.tes.finishedMessage.text;
  }

  function postNote() {
    const text = postText(content, state);
    return { text: text || ui['UI-POST-4'], count: t('UI-POST-7', { n: words(text) }) };
  }

  function panel(v) {
    const id = current();
    const p = byId[id];
    const pr = state.progress;
    const w = state.writing;
    const at = places.indexOf(p);
    const who = pr.companion;
    let n = 0;
    let h = `<section class="tw-panel" aria-labelledby="tw-place">
      <div class="tw-intro"><div class="tw-meta"><span class="tw-chip tw-c${p.thread}">${esc(content.threads[p.thread])}</span>
      <span class="tw-small">${esc(t('UI-PLACE-1', { week: weekLabel(p), module: p.module }))}</span></div>
      <h2 id="tw-place" tabindex="-1">${esc(p.name)}</h2><p class="tw-ask">${esc(p.ask.text)}</p><p>${esc(p.event.text)}</p></div>
      <div class="tw-advice"><div class="tw-pals" role="group" aria-label="${esc(ui['UI-PAL-1'])}">${PALS.map(x =>
        btn(`pal:${x}`, `data-pal="${x}" aria-label="${esc(t('UI-PAL-2', { companion: ui[`UI-PAL-${x.toUpperCase()}`] }))}"`,
          drawCompanion(x, x === who ? 'beckon' : 'walk'), pressed(x === who))).join('')}</div>
      <p><b>${esc(ui[`UI-PAL-${who.toUpperCase()}`])}</b><br>${esc(p.companions[who].text)}</p></div>`;

    if (p.choices) {
      const chosen = p.choices.find(c => c.id === pr.choices[id]);
      h += step(++n, ui['UI-CHO-0'], `<div class="tw-opts">${p.choices.map(c =>
        btn(`choose:${c.id}`, `data-choose="${esc(c.id)}"`, esc(c.label), pressed(c === chosen))).join('')}</div>
        <p class="tw-say">${esc(chosen ? chosen.response : ui['UI-CHO-1'])}</p>`);
    }
    if (p.floorHints) {
      h += step(++n, ui['UI-FLO-0'], `<p class="tw-small">${esc(ui['UI-FLO-1'])}</p><div class="tw-list">${[4, 3, 2, 1, 0].map(i =>
        `<div class="tw-floor"><span class="tw-n" aria-hidden="true">${i + 1}</span><input type="text" data-k="floor:${i}" data-floor="${i}"
          aria-label="${esc(t('UI-FLO-2', { n: i + 1 }))}" placeholder="${esc(p.floorHints[i].text)}" value="${esc(w.floors[i])}"></div>`).join('')}</div>`);
    }
    if (p.hourMessages) {
      const m = Object.values(p.hourMessages).find(x => x.id === v.hours.message.id);
      h += step(++n, ui['UI-HRS-0'], `<div class="tw-list">${[4, 3, 2, 1, 0].map(i => {
        const hrs = pr.hours[i];
        const name = hasText(w.floors[i]) ? t('UI-STEP-1', { n: i + 1, step: w.floors[i] }) : t('UI-FLO-2', { n: i + 1 });
        return `<div><div class="tw-small">${esc(name)}</div><div class="tw-hr">
          ${btn(`hours:${i}:-1`, `data-hours="${i}" data-by="-1" aria-label="${esc(t('UI-HRS-1', { n: i + 1 }))}"`, '<span aria-hidden="true">−</span>')}
          <span class="tw-hrn">${esc(t('UI-HRS-3', { n: hrs }))}</span>
          ${btn(`hours:${i}:1`, `data-hours="${i}" data-by="1" aria-label="${esc(t('UI-HRS-2', { n: i + 1 }))}"`, '<span aria-hidden="true">+</span>')}
          <span class="tw-win" aria-hidden="true">${'<i></i>'.repeat(hrs)}</span></div></div>`;
      }).join('')}</div><p class="tw-say">${esc(msg(m, v.hours.message.n))}</p>`);
    }
    if (p.walk) {
      const g = p.walk[walkGroup];
      const m = v.walk.changes ? msg(p.walkMessages.some, v.walk.changes) : p.walkMessages.none.text;
      h += step(++n, ui['UI-WLK-0'], `<div class="tw-opts">${p.walk.map((x, i) =>
        btn(`group:${i}`, `data-group="${i}"`, esc(x.group), pressed(i === walkGroup))).join('')}</div>
        <div class="tw-list">${[0, 1, 2, 3, 4].map(i => {
          const hrs = pr.hours[i];
          return `<div class="tw-card"><div><b>${esc(t('UI-WLK-1', { n: i + 1 }))}</b> ${hasText(w.floors[i]) ? esc(w.floors[i]) : `<span class="tw-gap">${esc(ui['UI-WLK-2'])}</span>`}
            ${hrs ? `<span class="tw-small">${esc(t('UI-WLK-3', { n: hrs }))}</span>` : ''}</div>
            <p>${esc(g.questions[i].text)}</p><div class="tw-two">
            ${btn(`walk:${i}:works`, `data-walk="${i}" data-mark="works"`, esc(ui['UI-WLK-4']), pressed(pr.walk[i] === 'works'))}
            ${btn(`walk:${i}:change`, `data-walk="${i}" data-mark="change"`, esc(ui['UI-WLK-5']), pressed(pr.walk[i] === 'change'))}</div></div>`;
        }).join('')}</div><p class="tw-say">${esc(m)}</p>`);
    }
    if (p.joins) {
      h += step(++n, ui['UI-JOIN-0'], `<div class="tw-list">${p.joins.map(j => `<div class="tw-card"><div><b>${esc(j.label)}</b><br>${esc(j.claim)}</div>
        <div class="tw-two">${btn(`join:${j.id}:0`, `data-join="${esc(j.id)}" data-v="0"`, esc(ui['UI-JOIN-2']), pressed(pr.joins[j.id] === false))}
        ${btn(`join:${j.id}:1`, `data-join="${esc(j.id)}" data-v="1"`, esc(ui['UI-JOIN-3']), pressed(pr.joins[j.id] === true))}</div>
        ${answer(pr.joins[j.id], j.cracked, j.response)}</div>`).join('')}</div>`);
    }
    if (p.sort) {
      h += step(++n, ui['UI-SORT-0'], `<div class="tw-list">${p.sort.map(s => `<div class="tw-card"><b>${esc(s.label)}</b>
        <div class="tw-two">${btn(`sort:${s.id}:1`, `data-sort="${esc(s.id)}" data-v="1"`, esc(ui['UI-SORT-1']), pressed(pr.sort[s.id] === true))}
        ${btn(`sort:${s.id}:0`, `data-sort="${esc(s.id)}" data-v="0"`, esc(ui['UI-SORT-2']), pressed(pr.sort[s.id] === false))}</div>
        ${answer(pr.sort[s.id], s.opens, s.response)}</div>`).join('')}</div>`);
    }
    if (games?.games[id]) h += gameHtml(games, id, open[id], { dest: w.pieces['ARC-P1'], floors: w.floors });
    h += step(++n, ui[p.pieces.length > 1 ? 'UI-PIECE-2' : 'UI-PIECE-1'], p.pieces.map(x => `<div class="tw-piece">
        <label for="tw-${x.id}">${esc(x.label)}</label>
        <textarea id="tw-${x.id}" data-k="piece:${x.id}" data-piece="${x.id}" placeholder="${esc(x.frame)}"
          ${v.pieces[x.id].where === 'elsewhere' ? `aria-describedby="tw-else-${x.id}"` : ''}>${esc(w.pieces[x.id])}</textarea>
        ${v.pieces[x.id].where === 'elsewhere' ? `<p class="tw-else" id="tw-else-${x.id}">${esc(ui['UI-ELSE-1'])}</p>` : ''}
        ${feeds(x.criteria)}</div>`).join('') +
      `<div class="tw-src"><label for="tw-src-${id}">${esc(ui['UI-SRC-1'])}</label>
        <input type="text" id="tw-src-${id}" data-k="source:${id}" data-source="${id}" placeholder="${esc(ui['UI-SRC-2'])}" value="${esc(w.sources[id])}"></div>`);
    if (p.post) {
      const note = postNote();
      h += step(++n, ui['UI-POST-0'], `<p class="tw-small">${esc(ui['UI-POST-1'])}</p><div class="tw-two">
        <div><label for="tw-post-course">${esc(ui['UI-POST-2'])}</label><input type="text" id="tw-post-course" data-k="post:course" data-post="course" value="${esc(w.post.course)}"></div>
        <div><label for="tw-post-groups">${esc(ui['UI-POST-3'])}</label><input type="text" id="tw-post-groups" data-k="post:groups" data-post="groups" value="${esc(w.post.groups)}"></div></div>
        <p class="tw-say" data-show="post">${esc(note.text)}</p>
        <div class="tw-nav"><span class="tw-small" data-show="count">${esc(note.count)}</span>${btn('copy:post', 'data-copy="post"', esc(ui['UI-POST-8']))}</div>`);
    }
    if (id === 'tes') h += `<p class="tw-say" data-show="tes">${esc(tesNote(v))}</p>`;

    const mine = (links[id] || []).filter(l => l && /^https:\/\//.test(l.url) && hasText(l.label));
    if (mine.length) {
      h += `<div class="tw-links"><h3>${esc(ui['UI-LINK-0'])}</h3><ul>${mine.map(l =>
        `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul></div>`;
    }
    const prev = places[at - 1];
    const next = places[at + 1];
    return `${h}<div class="tw-nav">${prev ? btn(`go:${prev.id}`, `data-go="${prev.id}"`, esc(t('UI-NAV-3', { place: prev.name }))) : '<span></span>'}
      ${next ? btn(`go:${next.id}`, `data-go="${next.id}" class="tw-go"`, esc(t('UI-NAV-1', { place: next.name })))
    : btn('tab:drafts', 'data-tab="drafts" class="tw-go"', esc(ui['UI-NAV-2']))}</div></section>`;
  }

  function townView(v) {
    const save = firstScreen ? `<div class="tw-first">${['UI-SAVE-1', 'UI-SAVE-2', 'UI-SAVE-3'].map(id => `<p>${esc(ui[id])}</p>`).join('')}</div>` : '';
    return `${save}<div class="tw-weeks">${strip(v)}</div><div class="tw-town"><div class="tw-left">
      <div class="tw-mapbox">${drawTown(content, v)}</div></div>${panel(v)}</div>`;
  }

  function draftsView() {
    const v = viewOf(content, state);
    return `<p class="tw-lead">${esc(content.pages.drafts.text)}</p><div class="tw-drafts">${draftsOf(content, state).map((d, di) =>
      `<section class="tw-panel"><div><h2>${esc(t('UI-DRA-1', { task: d.task, building: d.building }))}</h2><p class="tw-small">${esc(d.line)}</p></div>
      ${d.parts.map((pt, pi) => `<div class="tw-part"><h3><span>${esc(t('UI-DRA-2', { part: pt.part, name: pt.name }))}</span>
        <span>${esc(t('UI-DRA-3', { n: pt.marks }))}</span></h3>${pt.items.map(it => {
          const where = byId[it.place];
          const label = it.key === 'sources' ? ui['UI-DRA-10'] : where?.name;
          if (hasText(it.text)) return `<div><div class="tw-small">${esc(label)}</div><blockquote>${esc(it.text)}</blockquote></div>`;
          const elsewhere = v.pieces[it.key]?.where === 'elsewhere' ? `<p class="tw-else">${esc(ui['UI-ELSE-1'])}</p>` : '';
          const go = it.key === 'sources' ? ui['UI-DRA-5'] : t('UI-DRA-4', { place: where?.name });
          return `<div>${elsewhere}${btn(`go:${it.key}`, `data-go="${it.place}" class="tw-gap"`, esc(go))}</div>`;
        }).join('')}<div>${btn(`copy:${di}:${pi}`, `data-copy="${di}:${pi}"`, esc(t('UI-DRA-6', { part: pt.part })))}</div></div>`).join('')}
      </section>`).join('')}</div>`;
  }

  function alignView() {
    const rows = Object.entries(content.criteria).map(([code, cr]) => {
      const at = [];
      places.forEach(p => p.pieces.forEach(x => { if (x.criteria.includes(code)) at.push([p.name, x.label, p.module]); }));
      for (const extra of content.alsoFedBy[code] || []) {
        if (extra === 'floors') at.push([byId.que.name, ui['UI-ALI-9'], byId.que.module]);
        if (extra === 'sources') at.push([ui['UI-ALI-7'], ui['UI-SRC-1'], ui['UI-ALI-8']]);
      }
      return `<tr><td><b>${esc(`${cr.task} ${cr.part}`)}</b> ${esc(cr.name)}</td><td>${esc(t('UI-ALI-10', { n: cr.marks }))}</td>
        <td>${at.map(a => `${esc(a[0])}: ${esc(a[1])}`).join('<br>')}</td><td>${esc([...new Set(at.map(a => a[2]))].join(', '))}</td></tr>`;
    }).join('');
    return `<section class="tw-panel"><div class="tw-intro"><h2>${esc(ui['UI-ALI-0'])}</h2><p>${esc(content.pages.alignment.text)}</p>
      <p class="tw-small">${esc(ui['UI-ALI-2'])}</p></div><table class="tw-table"><thead><tr><th>${esc(ui['UI-ALI-3'])}</th><th>${esc(ui['UI-ALI-4'])}</th>
      <th>${esc(ui['UI-ALI-5'])}</th><th>${esc(ui['UI-ALI-6'])}</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }

  // ---- drawing ----------------------------------------------------------------------------------

  function render() {
    const v = viewOf(content, state);
    const body = tab === 'drafts' ? draftsView() : tab === 'align' ? alignView() : townView(v);
    const keep = $('.tw-weeks')?.scrollLeft || 0;
    $('.tw-body').innerHTML = `<header class="tw-top"><h1>${esc(ui['UI-TITLE'])}</h1><div class="tw-tabs" role="tablist">${TABS.map(([k, id]) =>
      `<button type="button" role="tab" id="tw-tab-${k}" data-k="tab:${k}" data-tab="${k}" aria-selected="${tab === k}" tabindex="${tab === k ? 0 : -1}" aria-controls="tw-main">${esc(ui[id])}</button>`).join('')}</div></header>
      <p class="tw-status">${esc(ui[STATUS[status]] || '')}</p>
      <div id="tw-main" role="tabpanel" aria-labelledby="tw-tab-${tab}">${body}</div>`;
    const weeks = $('.tw-weeks');
    if (weeks) weeks.scrollLeft = keep;
  }

  // Updates only what typing changes, so the field being typed in is never replaced.
  function paint() {
    const v = viewOf(content, state);
    const map = $('.tw-mapbox');
    if (map) {
      const focused = document.activeElement?.closest?.('.tw-map [data-place]')?.getAttribute('data-place');
      map.innerHTML = drawTown(content, v);
      if (focused) map.querySelector(`[data-place="${focused}"]`)?.focus({ preventScroll: true });
      const weeks = $('.tw-weeks');
      const k = document.activeElement?.closest?.('.tw-weeks button')?.dataset.k;
      weeks.innerHTML = strip(v);
      if (k) weeks.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
    }
    const note = postNote();
    const show = (k, text) => { const el = $(`[data-show="${k}"]`); if (el) el.textContent = text; };
    show('post', note.text);
    show('count', note.count);
    show('tes', tesNote(v));
    for (const [id, pc] of Object.entries(v.pieces)) {
      if (pc.where !== 'elsewhere') { $(`#tw-else-${id}`)?.remove(); $(`#tw-${id}`)?.removeAttribute('aria-describedby'); }
    }
  }

  function say(text) {
    const el = $('[data-show="say"]');
    if (!el) return;
    el.textContent = '';
    setTimeout(() => { if (!dead) el.textContent = text; }, 50); // a fresh change is announced even if the words repeat
  }

  function refocus(k) {
    if (k) element.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
  }

  function go(id) {
    act({ type: 'visit', place: id });
    tab = 'town';
    firstScreen = false;
    render();
    const panelEl = $('.tw-panel');
    $('#tw-place')?.focus({ preventScroll: true });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!matchMedia(WIDE).matches) {
      // Chromium ignores scroll-margin when the scroll crosses into Moodle's page (contracts 7)
      if (reveal && panelEl) reveal(panelEl, { smooth: !reduced });
      else panelEl?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    } else if (element.getBoundingClientRect().top < 0) element.scrollIntoView({ block: 'start' });
    const cur = $('.tw-weeks [aria-current]');
    const weeks = $('.tw-weeks');
    if (cur && weeks) weeks.scrollLeft = cur.offsetLeft - weeks.offsetLeft - weeks.clientWidth / 2 + cur.offsetWidth / 2;
  }

  async function copy(text, button) {
    let done = false;
    try { await navigator.clipboard.writeText(text); done = true; } catch { /* shown below */ }
    if (dead) return;
    button.textContent = ui[done ? 'UI-COPY-1' : 'UI-COPY-2'];
    say(button.textContent);
  }

  // ---- events -----------------------------------------------------------------------------------

  function onClick(e) {
    const place = e.target.closest('.tw-map [data-place]');
    if (place) return go(place.getAttribute('data-place'));
    const el = e.target.closest('button[data-k]');
    if (!el || !state) return;
    const d = el.dataset;
    if (d.go) return go(d.go);
    if (d.tab) {
      tab = d.tab;
      firstScreen = false;
      render();
      return refocus(`tab:${tab}`);
    }
    if (d.copy) {
      if (d.copy === 'post') return copy(postText(content, state), el);
      const [di, pi] = d.copy.split(':').map(Number);
      return copy(draftsOf(content, state)[di].parts[pi].items.map(it => it.text).filter(hasText).join('\n\n'), el);
    }
    const p = byId[current()];
    let heard = '';
    if (d.play) {
      const game = games.games[p.id];
      if (d.play === 'use') return element.querySelector(`#tw-${p.pieces[0].id}`)?.focus();
      if (d.play === 'close') delete open[p.id];
      else open[p.id] = d.play === 'open' ? newGame(game) : play(game, open[p.id], d.play);
      render();
      // A button that has gone (open, close, a card just placed) hands focus to the game itself.
      if (element.querySelector(`[data-k="${CSS.escape(d.k)}"]:not(:disabled)`)) refocus(d.k);
      else element.querySelector('.tw-game button:not(:disabled)')?.focus({ preventScroll: true });
      if (open[p.id]) { const text = gameHeard(game, open[p.id]); if (text) say(text); }
      return undefined;
    }
    if (d.pal) act({ type: 'companion', who: d.pal });
    else if (d.group) walkGroup = Number(d.group);
    else if (d.choose) {
      act({ type: 'choose', id: d.choose });
      heard = p.choices.find(c => c.id === state.progress.choices[p.id])?.response || ui['UI-CHO-1'];
    } else if (d.hours) {
      act({ type: 'hours', floor: Number(d.hours), by: Number(d.by) });
      const m = viewOf(content, state).hours.message;
      const f = Number(d.hours);
      // Existing lines joined by punctuation only: "Floor 2, 1 hour. 9 hours still to place. …"
      heard = `${t('UI-FLO-2', { n: f + 1 })}, ${t('UI-HRS-3', { n: state.progress.hours[f] })}. ${msg(Object.values(p.hourMessages).find(x => x.id === m.id), m.n)}`;
    } else if (d.walk) {
      act({ type: 'walk', floor: Number(d.walk), mark: d.mark });
      const wv = viewOf(content, state).walk;
      heard = wv.changes ? msg(p.walkMessages.some, wv.changes) : p.walkMessages.none.text;
    } else if (d.join || d.sort) {
      const isJoin = Boolean(d.join);
      const id = d.join || d.sort;
      act(isJoin ? { type: 'join', id, cracked: d.v === '1' } : { type: 'sort', id, opens: d.v === '1' });
      const item = isJoin ? p.joins.find(j => j.id === id) : p.sort.find(s => s.id === id);
      const given = state.progress[isJoin ? 'joins' : 'sort'][id];
      if (given !== undefined) heard = given === (isJoin ? item.cracked : item.opens) ? item.response : `${ui['UI-JOIN-1']} ${item.response}`;
    } else return;
    render();
    refocus(d.k);
    if (heard) say(heard);
  }

  function onKey(e) {
    if (e.target.matches?.('[role="tab"]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const i = TABS.findIndex(([k]) => k === tab);
      const n = TABS.length;
      tab = TABS[{ ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[e.key]][0];
      firstScreen = false;
      render();
      return refocus(`tab:${tab}`);
    }
    const place = e.target.closest?.('.tw-map [data-place]');
    if (place && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      go(place.getAttribute('data-place'));
    }
  }

  function onInput(e) {
    const d = e.target.dataset;
    const text = e.target.value;
    let changed;
    if (d.piece) changed = act({ type: 'write', piece: d.piece, text });
    else if (d.floor) changed = act({ type: 'floor', floor: Number(d.floor), text });
    else if (d.source) changed = act({ type: 'source', place: d.source, text });
    else if (d.post) changed = act({ type: 'post', field: d.post, text });
    if (changed) paint();
  }

  element.addEventListener('click', onClick);
  element.addEventListener('keydown', onKey);
  element.addEventListener('input', onInput);

  // ---- start ------------------------------------------------------------------------------------

  (async () => {
    const loaded = await store.load();
    if (dead) return;
    state = loaded.state;
    if (loaded.recovered === true) Object.assign($('.tw-rec'), { hidden: false, textContent: ui['UI-REC-1'] });
    status = store.status();
    store.onStatus(s => {
      if (dead) return;
      // Only losing Moodle is spoken, once per change; saving and saved change every keystroke.
      if (s !== status && (s === 'offline' || s === 'paused')) say(ui[STATUS[s]]);
      status = s;
      const el = $('.tw-status');
      if (el) el.textContent = ui[STATUS[s]] || '';
    });
    const byWeek = places.find(p => p.weekKeys.includes(String(week))); // anything outside 1 to 11 matches no place
    const saved = viewOf(content, state).places.find(p => p.current);
    act({ type: 'visit', place: byWeek ? byWeek.id : saved ? saved.id : 'arc' });
    render();
  })();

  return {
    destroy() {
      dead = true;
      element.removeEventListener('click', onClick);
      element.removeEventListener('keydown', onKey);
      element.removeEventListener('input', onInput);
      element.innerHTML = '';
      element.classList.remove('tw');
    },
  };
}
