// Four optional games, one inside each of four places. Every word comes from config/town/EDSE358-games.json.
// Pure rules (newGame, play, orderCheck) and HTML text (gameHtml). Nothing here is saved or sent to Moodle.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
const START = 'sepwsepswepsspewpsweespwp'.slice(0, 24).split(''); // seven s, and the other ideas spread around the room
const HALVES = 8;
const PERIOD = 45;

export function newGame(game) {
  if (game.kind === 'class') return { left: HALVES, mind: [...START], seen: {}, last: '', heard: '', done: false };
  if (game.kind === 'inbox') return { sent: {}, tuesday: false };
  if (game.kind === 'evidence') return { pick: [], found: [], heard: '' };
  return { weeks: [['', ''], ['', ''], ['', ''], ['', ''], ['', '']], card: '', drawn: 0 };
}

export const minutes = (game, sent) => game.messages.reduce((n, m) => n + (sent[m.id] === undefined ? 0 : m.replies[sent[m.id]].minutes), 0);
const pair = pick => [...pick].sort().join('');

// Which cards miss something from earlier, and what the last card still needs.
export function orderCheck(game, st) {
  const have = new Set();
  const missing = {};
  st.weeks.forEach((week, w) => week.forEach(id => {
    const card = game.cards.find(c => c.id === id);
    if (!card) return;
    const needs = [...card.needs, ...(card.graph && st.drawn > 2 ? ['graph reading'] : [])].filter(x => !have.has(x));
    if (needs.length) missing[id] = needs;
    else if (card.lab && st.drawn > 1 && (w === 1 || w === 2)) missing[id] = 'lab';
    else card.gives.forEach(x => have.add(x));
  }));
  const last = game.last.needs.filter(x => !have.has(x));
  return { missing, last, holds: !last.length && !Object.keys(missing).length };
}

function teach(game, st, id) {
  const m = game.moves.find(x => x.id === id);
  if (!m || st.done || m.cost > st.left) return st;
  const n = { ...st, left: st.left - m.cost, mind: [...st.mind], seen: { ...st.seen }, last: id, heard: m.after };
  if (id === 'bench') {
    const row = [0, 1, 2, 3].find(r => [0, 1, 2, 3, 4, 5].some(j => !n.seen[r * 6 + j])) ?? 0;
    for (let j = 0; j < 6; j++) n.seen[row * 6 + j] = n.mind[row * 6 + j];
  }
  if (id === 'draw') n.mind.forEach((x, i) => { n.seen[i] = x; });
  for (const [idea, most] of Object.entries(m.shifts || {})) {
    let c = 0;
    n.mind = n.mind.map(x => (x === idea && c < most ? (c++, 's') : x));
  }
  if (id === 'small') {
    let c = 0;
    n.mind = n.mind.map((x, i) => (x !== 's' && n.seen[i] === x && c < 8 ? (c++, n.seen[i] = 's', 's') : x));
    if (!c) n.heard = m.none;
  }
  return n;
}

function weigh(game, st, id) {
  const pick = st.pick.length === 2 ? [] : st.pick;
  const next = pick.includes(id) ? pick.filter(x => x !== id) : [...pick, id];
  let heard = '';
  if (next.length === 2) {
    const k = pair(next);
    heard = st.found.includes(k) ? game.already : game.breaks[k] ? game.ask : game.holds[k] || game.other;
  }
  return { ...st, pick: next, heard };
}

function put(st, w, s) {
  if (w === 4 && s === 1) return st;
  if (w === 2 && s === 1 && st.drawn) return st;
  const weeks = st.weeks.map(x => [...x]);
  const was = weeks[w][s];
  weeks[w][s] = st.card;
  return { ...st, weeks, card: was };
}

// verb:argument, as written in each button's data-play
export function play(game, st, action) {
  const [verb, a, b] = action.split(':');
  if (verb === 'again') return newGame(game);
  if (game.kind === 'class') return verb === 'go' ? { ...st, done: true, last: '', heard: '' } : teach(game, st, a);
  if (game.kind === 'inbox') {
    if (st.tuesday) return st;
    if (verb === 'finish') return { ...st, tuesday: true };
    const sent = { ...st.sent };
    if (sent[a] === Number(b)) delete sent[a]; else sent[a] = Number(b);
    return minutes(game, sent) > PERIOD ? st : { ...st, sent };
  }
  if (game.kind === 'evidence') {
    if (verb === 'pick') return weigh(game, st, a);
    const k = pair(st.pick);
    const br = game.breaks[k];
    if (!br || st.found.includes(k)) return st;
    if (br.kind !== a) return { ...st, heard: `${game.again} ${game.kinds[a]}` };
    return { ...st, found: [...st.found, k], heard: `${br.kind}. ${br.text}` };
  }
  if (verb === 'card') return { ...st, card: st.card === a ? '' : a };
  if (verb === 'put') return put(st, Number(a), Number(b));
  if (verb === 'draw' && st.drawn < 3) {
    const weeks = st.weeks.map(x => [...x]);
    if (!st.drawn) weeks[2][1] = '';
    return { ...st, drawn: st.drawn + 1, weeks };
  }
  return st;
}

// What a screen reader hears after an action.
export function heard(game, st) {
  if (game.kind === 'class') return st.done ? classResult(game, st) : st.heard;
  if (game.kind === 'inbox') return st.tuesday ? game.tuesday : '';
  if (game.kind === 'evidence') return st.heard;
  return orderSay(game, st);
}

// ---- pictures and HTML ------------------------------------------------------------------------------

const GLYPH = {
  s: '<path d="M-5 0l4 4 7-8"/>', p: '<path d="M-5-3H5M-5 3H5"/>',
  e: '<path d="M-4-4H4V4H-4Z" fill="currentColor"/>', w: '<path d="M-6-3H5l-3-3M6 3H-5l3 3"/>',
};
const badge = (k, r) => `<g class="tw-g-${k || 'no'}"><circle r="${r}"/><g fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${GLYPH[k] || '<path d="M-3-2a3 3 0 1 1 3 3v1.5M0 6v.2" stroke-width="2"/>'}</g></g>`;
function face(i, idea, desk = true) {
  const skin = `var(--town-skin${[2, 0, 1, 4, 3, 5][(i * 7 + (i >> 2)) % 6]})`;
  const hair = `var(--town-hair${(i * 3 + 1 + (i >> 2)) % 4})`;
  const top = `var(--town-${['gold', 'sky', 'rust', 'moss', 'plum', 'teal'][(i * 7) % 6]})`;
  const style = [
    `<path d="M16 32c0-20 28-20 28 0-4-8-20-10-28 0" fill="${hair}"/>`,
    `<path d="M16 34c-1-22 29-22 28 0-3-9-10-10-14-10s-11 1-14 10" fill="${hair}"/>`,
    `<g fill="${hair}"><circle cx="20" cy="23" r="6"/><circle cx="28" cy="19" r="7"/><circle cx="37" cy="20" r="7"/><circle cx="42" cy="26" r="5"/></g>`,
    `<path d="M17 28c0-15 26-15 26 0z" fill="${hair}"/><circle cx="30" cy="14" r="6" fill="${hair}"/>`,
  ][i % 4];
  return `<svg viewBox="${desk ? '0 0 60 70' : '10 8 40 40'}" aria-hidden="true"><path d="M10 66c0-14 8-20 20-20s20 6 20 20z" fill="${top}"/>
    ${i % 4 === 1 ? `<path d="M16 30c-2 14 0 22 3 24h22c3-2 5-10 3-24z" fill="${hair}"/>` : ''}<rect x="26" y="40" width="8" height="10" fill="${skin}"/>
    <circle cx="30" cy="32" r="13" fill="${skin}"/>${style}<g fill="#1f2a30"><circle cx="25.5" cy="33" r="1.7"/><circle cx="34.5" cy="33" r="1.7"/></g>
    <path d="M26 39q4 3 8 0" stroke="#1f2a30" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${desk ? `<path d="M2 60h56v8H2z" fill="var(--town-wood)"/><g transform="translate(46 13)">${badge(idea, 11.5)}</g>` : ''}</svg>`;
}

function tools(data, id) {
  const btn = (action, label, o = {}) => `<button type="button" data-k="play:${esc(action)}" data-play="${esc(action)}"${o.cls ? ` class="${o.cls}"` : ''}${
    o.on === undefined ? '' : ` aria-pressed="${o.on ? 'true' : 'false'}"`}${o.off ? ' disabled' : ''}>${label}</button>`;
  return { ui: data.ui, game: data.games[id], btn };
}
const line = text => (text ? `<p class="tw-say">${esc(text)}</p>` : '');

function classResult(g, st) {
  const ok = st.mind.filter(x => x === 's').length;
  const known = st.mind.filter((x, i) => st.seen[i] === x).length;
  return `${fill(g.result, { ok, known })} ${known < 12 ? g.low : g.high}`;
}

function classHtml({ ui, game: g, btn }, st) {
  const show = st.done ? st.mind : st.mind.map((x, i) => st.seen[i]);
  const count = {};
  show.forEach(x => { if (x) count[x] = (count[x] || 0) + 1; });
  const seen = Object.keys(st.seen).length;
  const tally = Object.keys(g.ideas).filter(k => count[k]).map(k => `<li><svg viewBox="-13 -13 26 26" aria-hidden="true">${badge(k, 12)}</svg><span><b>${count[k]}</b> ${esc(g.ideas[k])}</span></li>`).join('');
  return `<div class="tw-room">${show.map((x, i) => face(i, x)).join('')}</div>
    <div><b>${esc(fill(ui.seen, { n: st.done ? 24 : seen }))}</b>${tally ? `<ul class="tw-tally">${tally}</ul>` : `<p>${esc(ui.unseen)}</p>`}</div>
    ${st.done ? line(classResult(g, st)) : `<p><b>${esc(st.left === 1 ? ui.left1 : fill(ui.left, { n: st.left }))}</b>${st.last ? '' : `<br>${esc(g.first)}`}</p>
    <div class="tw-list">${g.moves.map(m => btn(`do:${m.id}`, `<b>${esc(m.label)}</b><span class="tw-cost">${esc(m.cost ? (m.cost === 1 ? ui.cost1 : fill(ui.cost, { n: m.cost })) : ui.free)}</span><small>${esc(m.what)}</small>`,
      { cls: 'tw-move', off: m.cost > st.left }) + (st.last === m.id ? line(st.heard) : '')).join('')}</div>
    ${btn('go', esc(g.go), { cls: 'tw-go' })}`}`;
}

function inboxHtml({ ui, game: g, btn }, st, own) {
  const used = minutes(g, st.sent);
  const dest = own.dest?.trim();
  return `<p><b>${esc(st.tuesday ? g.tuesday : fill(ui.minutesLeft, { n: PERIOD - used }))}</b></p>
    <div class="tw-list">${g.messages.map((m, i) => {
      const got = st.sent[m.id];
      const head = `<div class="tw-from"><span>${face(i * 5 + 2, '', false)}</span><div><b>${esc(m.from)}</b><br><span class="tw-small">${esc(m.role)}</span></div></div>`;
      if (st.tuesday) return `<div class="tw-card">${head}<p>${esc(got === undefined ? m.silence : m.replies[got].after)}</p><p class="tw-small">${esc(got === undefined ? ui.unsent : fill(ui.sent, { text: m.replies[got].text }))}</p></div>`;
      const free = PERIOD - used + (got === undefined ? 0 : m.replies[got].minutes);
      return `<div class="tw-card">${head}<p>${esc(m.text)}</p>${m.id === 'ros' && dest ? `<p class="tw-small"><b>${esc(ui.dest)}:</b> ${esc(dest)}</p>` : ''}
        <div class="tw-opts">${m.replies.map((r, j) => btn(`send:${m.id}:${j}`, `<span>${esc(r.text)}</span><span class="tw-cost">${esc(fill(ui.minutes, { n: r.minutes }))}</span>`,
          { cls: 'tw-reply', on: got === j, off: got !== j && r.minutes > free })).join('')}</div></div>`;
    }).join('')}</div>${st.tuesday ? line(g.end) : btn('finish', esc(g.finish), { cls: 'tw-go' })}`;
}

function evidenceHtml({ ui, game: g, btn }, st) {
  const k = pair(st.pick);
  const ask = st.pick.length === 2 && g.breaks[k] && !st.found.includes(k);
  return `<div class="tw-list">${g.evidence.map(e => btn(`pick:${e.id}`, `<b>${esc(e.label)}</b><br>${esc(e.text)}`, { on: st.pick.includes(e.id) })
    + (st.pick.length === 2 && st.pick[1] === e.id ? `<div class="tw-break">${line(st.heard)}${ask ? `<div class="tw-two">${Object.keys(g.kinds).map(x => btn(`name:${x}`, esc(x))).join('')}</div>` : ''}</div>` : '')).join('')}</div>
    <div><b>${esc(fill(ui.found, { n: st.found.length }))}</b>${st.found.length ? `<ul class="tw-found">${st.found.map(f => `<li><b>${esc(g.breaks[f].kind)}.</b> ${esc(g.breaks[f].text)}</li>`).join('')}</ul>` : ''}</div>
    ${st.found.length === 4 ? line(g.end) : ''}`;
}

function orderSay(g, st) {
  const { holds } = orderCheck(g, st);
  if (holds) return st.drawn === 3 ? g.survived : g.holds;
  return st.drawn ? g.disruptions[st.drawn - 1] : '';
}

function orderHtml({ ui, game: g, btn }, st, own) {
  const r = orderCheck(g, st);
  const need = x => (x ? `<span class="tw-need">${esc(x === 'lab' ? g.noLab : fill(ui.needs, { list: x.join(ui.and) }))}</span>` : '');
  const card = id => g.cards.find(c => c.id === id);
  const placed = new Set(st.weeks.flat());
  const mine = (own.floors || []).filter(x => x?.trim());
  return `<div class="tw-list">${st.weeks.map((week, w) => `<div class="tw-wk"><b>${esc(fill(ui.week, { n: w + 1 }))}</b>${week.map((id, s) => {
    if (w === 4 && s === 1) return `<div class="tw-fixed"><b>${esc(g.last.label)}</b>${need(r.last.length ? r.last : null)}</div>`;
    if (w === 2 && s === 1 && st.drawn) return `<div class="tw-gone">${esc(g.carnival)}</div>`;
    return btn(`put:${w}:${s}`, id ? `${esc(card(id).label)}${need(r.missing[id])}` : esc(st.card ? ui.put : ui.empty), { cls: id ? '' : 'tw-slot' });
  }).join('')}</div>`).join('')}</div>${line(orderSay(g, st))}
    <div class="tw-hand">${g.cards.filter(c => !placed.has(c.id)).map(c => btn(`card:${c.id}`, `${esc(c.label)}<small>${esc(fill(ui.gives, { list: c.gives.join(ui.and) }))}</small>`, { on: st.card === c.id })).join('')}</div>
    ${st.drawn < 3 ? btn('draw', esc(g.disrupt), { cls: 'tw-go' }) : ''}
    ${r.holds && mine.length ? `<div class="tw-card"><p><b>${esc(ui.own)}.</b> ${esc(g.ownAsk)}</p><ol class="tw-found">${own.floors.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}`;
}

const HTML = { class: classHtml, inbox: inboxHtml, evidence: evidenceHtml, order: orderHtml };

// The room inside a place. st is undefined while it is closed. own: { dest, floors } from the student's town.
export function gameHtml(data, id, st, own = {}) {
  const x = tools(data, id);
  const { ui, game: g, btn } = x;
  if (!g) return '';
  return `<div class="tw-game" data-game="${esc(id)}"><p class="tw-small">${esc(ui.tag)}</p><h3>${esc(g.name)}</h3><p>${esc(st ? g.intro : g.pitch)}</p>
    ${st ? `${HTML[g.kind](x, st, own)}<p class="tw-small">${esc(ui.note)}</p><div class="tw-two">${btn('use', esc(ui.use))}${btn('again', esc(ui.again))}${btn('close', esc(ui.close))}</div>`
    : btn('open', esc(fill(ui.open, { name: g.name })))}</div>`;
}
