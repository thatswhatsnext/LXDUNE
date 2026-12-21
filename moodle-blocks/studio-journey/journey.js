import art from './illustrations.js?v=learn-lights-1';

const $ = (id) => document.getElementById(id),
  titles = [
    'The Senior Science Syllabus',
    'The Nature of Science Teaching',
    'Learning Models and Constructivist Teaching',
    'Programs and Lesson Plans',
    'Assessment for Learning',
    'Designing Assessment Instruments',
    'Designing Differentiated Assessment',
    'Rubrics and Feedback',
  ],
  ids = ['1', '2', '3A', '3B', '4A', '4B', '4C', '4D'],
  stages = ['Explore', 'Discuss', 'Connect', 'Apply'],
  resources = ['Readings', 'Forum', 'Live Hub', 'Suggested application'],
  icons = [
    '<circle cx="12" cy="12" r="10"/><path d="M16 8l-3 6-6 3 3-6z"/>',
    '<path d="M3 4h13v10H8l-5 4zM9 15v3h7l5 3V8h-4M7 9h5"/>',
    '<circle cx="5" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="M8 11l8-5M8 13l8 5"/>',
    '<path d="M3 21l2-6L17 3l4 4L9 19zM14 6l4 4M12 21h9"/>',
  ];
const frame = window.frameElement;
let active = parent.document.getElementById(frame.dataset.studio);
let w = Number(active?.dataset.journeyWeek || 1) - 1,
  store = {};
const colors = {
  X: '#18213b',
  D: '#344970',
  T: '#41a9bc',
  B: '#6ce4ef',
  W: '#f6fcff',
  G: '#c7fa70',
  Y: '#ffce68',
  P: '#f16c84',
  V: '#744692',
  L: '#bf8ee3',
  K: '#382339',
  H: '#794031',
  A: '#ac6444',
  S: '#e9a575',
  F: '#ffcf99',
  O: '#ed6b2d',
  R: '#b94128',
  C: '#fff2ce',
  M: '#277369',
  N: '#102c30',
  Z: '#60c493',
};
const sprites = [
  [
    '..........GGG..........',
    '.........GWGGG.........',
    '..........GGG..........',
    '...........T...........',
    '.....XXXXXXXXXXXXX.....',
    '...XXWWWWWWWWWWWWBXX...',
    '..XWWWWWWWWWWWWWWBBBX..',
    '..XWWXXXXXXXXXXXXXBBX..',
    '.TXWXDDXXXXXXXXXXXXBX T.',
    'BTXWXDDXXBBXXXBBXXXBXTB',
    'BTXWXHXXXBBXXXBBXXXBXTB',
    'BTXWXHXXXGGXXXGGXXXBXTB',
    '.TXBXXPPXXXXXXXPPXXBX T.',
    '..XBBX XXXGGGXXXX XBBX..',
    '...XXBBBBBBBBBBBBBXX...',
    '.....XXXXXXXXXXXXX.....',
    '...XX..XWWWWWWBX..XX...',
    '..XWBXXWBTGGGTBBXXBWX..',
    '..XBBXXWBTGGGTBBXXBBX..',
    '...XX.XBBBBBBBBBX.XX...',
    '......XXXXXXXXXXX......',
    '......XDDX...XDDX......',
    '.....XWWBX...XBWWX.....',
    '.....XXXXX...XXXXX.....',
  ].map((r) => r.replaceAll(' ', '').replaceAll('H', 'D')),
  [
    '.......KKKKK.............',
    '......KHHAAHK............',
    '......KHAHHHK............',
    '.....KKHHHHHKKK..........',
    '...KKHAAAAHHHHHKK........',
    '..KHHHAAHHHHHAHHHK.......',
    '..KHAHHHSSSSHHHHHK.......',
    '.KHHHHSSFFFFSSHHHHK......',
    '.KHHKKKKKKKKKKKKHHK......',
    '.KHKWBBBBKKBWBBBKHK......',
    '.KKKWBBXBKKBWBXBKKK......',
    '.KSKBBBXBKKBBBXBKSK......',
    '..KSKKKKKFFKKKKKSK...V...',
    '..KHSSSFFFFFFSSSHK.V...L.',
    '...KHHSSFSSSFSSHK....V...',
    '....KKKSSFFFSSKK...KKKKK.',
    '...KWWKKKSSSKKWWK...KWK..',
    '..KWWWKWTKKKTWKWWK..KWK..',
    '.KWWBWKWBTGTBWKWBKKKWBWK.',
    '.KWBWWKWWBTBWWKWWKKLVVLK.',
    '.KSSKKWWWWKWWWWKSKVVVLVK.',
    '..KKKWWWWWKWWWWKKKKKKKKK.',
    '....KWWWWWKWWWWK.........',
    '....KKKKKKKKKKKK.........',
  ],
  [
    '..NN...........NN.........',
    '..NON.........NON.........',
    '..NRON.......NORNN........',
    '..NRCONNNNNNNOCNRN........',
    '..NRCOOOOOOOOOCORN........',
    '..NROOOYYOOOOOOORN........',
    '.NROOOOOOOOOOOOOORN.......',
    '.NOOONNOOOOOONNOOON.......',
    'NCOOONWOOOOOOWNOOOCN......',
    'NCCOONNOOYOOONNOOCCN...NN.',
    '.NCCCOOOCCCOOOOCCCN...NCN.',
    '..NCCCCCNNNCCCCCCN...NCCN.',
    '...NCCCCCNCCCCCCN...NCCCN.',
    '....NNCCCCCCCCNN...NOOCON.',
    '......NMMMMMMMN...NOOOOON.',
    '.....NZZMMZZZMMN.NOOOOORN.',
    '.....NRNZCCCCNORNNYOOOORN.',
    '....NROZMNCCCOOORNROOORN..',
    '....NOOZMNOCOOOORNROORN...',
    '....NROONOOCOONORNRRRN....',
    '.....NRONRRCRRNRRNNNN.....',
    '.....NNNNNNNNNNNN.........',
  ],
];
function pix(i) {
  let s = sprites[i],
    w = Math.max(...s.map((r) => r.length));
  return (
    '<svg class=avatar role=img aria-label="' +
    avatars[i] +
    ', ' +
    labels[i] +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    s.length +
    '">' +
    s
      .map((r, y) =>
        [...r]
          .map((v, x) =>
            colors[v]
              ? '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + colors[v] + '"/>'
              : '',
          )
          .join(''),
      )
      .join('') +
    '</svg>'
  );
}
const lookup = {
  3502059: [3, 0],
  3502060: [3, 0],
  3502061: [3, 0],
  3520940: [5, 0],
  3538579: [0, 0],
  3538583: [0, 0],
  3538586: [0, 1],
  3538591: [1, 0],
  3538592: [1, 0],
  3538593: [1, 0],
  3538594: [1, 0],
  3538597: [1, 0],
  3538598: [1, 1],
  3538608: [2, 0],
  3538609: [2, 1],
  3538611: [2, 0],
  3538613: [3, 0],
  3538614: [3, 1],
  3538617: [3, 0],
  3538624: [4, 0],
  3538626: [4, 1],
  3538628: [5, 0],
  3538629: [5, 1],
  3538631: [6, 0],
  3538633: [6, 1],
  3538635: [7, 0],
  3538636: [7, 1],
  3563037: [7, 2],
  3563038: [6, 2],
  3563039: [5, 2],
  3563041: [4, 2],
  3563045: [2, 2],
  3563074: [0, 2],
};
const labels = ['Lab robot', 'Field scientist', 'Woodland fox'];
const names = stages,
  avatars = ['Orbit', 'Pip', 'Fern'],
  iconCache = [],
  rest = false;
const embedded = true;
let pet = 0,
  flags = [],
  recent = [],
  local = [],
  statusText = 'Checking Moodle…',
  full = false;
function inUnit() {
  return !!frame?.isConnected;
}
// Independent keys avoid lost updates between tabs. Keep the original Apply key.
const savedLights = Array.from({ length: 8 }, () => new Set());
let lightScope = '';
function scopeForStudent() {
  if (!inUnit()) return '';
  const doc = parent.document,
    cfg = parent.M?.cfg;
  const uid =
    cfg?.userid ||
    cfg?.userId ||
    doc.querySelector('#nav-notification-popover-container[data-userid]')?.dataset.userid ||
    doc.querySelector('[data-region="message-drawer"][data-user-id]')?.dataset.userId ||
    doc.querySelector('[data-region="message-drawer"][data-userid]')?.dataset.userid;
  if (cfg?.isguestuser || !/^([1-9]\d*)$/.test(String(uid))) return '';
  const course = doc.body.className.match(/(?:^|\s)course-(\d+)(?:\s|$)/)?.[1] || cfg?.courseId;
  if (!/^[1-9]\d*$/.test(String(course))) return '';
  return 'journey:' + course + ':EDSE358:T2-2026:apply:v1:' + uid + ':week:';
}
function lightKey(week, index) {
  const prefix = index === 3 ? lightScope : lightScope.replace(':apply:v1:', ':learn:v1:');
  return prefix + (week + 1) + (index === 3 ? '' : ':' + stages[index].toLowerCase());
}
function restoreLights() {
  if (!lightScope || scopeForStudent() !== lightScope) return;
  try {
    savedLights.forEach((lights, week) => {
      stages.forEach((_, index) => {
        if (localStorage.getItem(lightKey(week, index)) === '1') lights.add(index);
      });
    });
  } catch {
    temporary = true;
  }
}
function rememberLight(week, index) {
  if (!lightScope || scopeForStudent() !== lightScope || savedLights[week].has(index)) return;
  try {
    localStorage.setItem(lightKey(week, index), '1');
    savedLights[week].add(index);
  } catch {
    temporary = true;
  }
}
function cursorIcon() {
  return (iconCache[pet] ??=
    '<g transform="translate(-19,-38) scale(1.5)">' +
    pix(pet).split('>').slice(1, -1).join('>').replace('</svg', '') +
    '</g>');
}
function state() {
  return (store[w] ??= { note: '', hidden: false, choice: null, marks: [], events: [] });
}
function update() {
  for (let i = 0; i < 8; i++) {
    const s = (store[i] ??= { note: '', hidden: false, choice: null, marks: [] });
    const now = local.filter((x) => x.week === i);
    const seen = recent.filter((x) => x.week === i);
    s.events = [];
    stages.forEach((_, k) => {
      const evidence = [];
      if (seen.some((x) => x.index === k)) evidence.push('Moodle · recent access');
      if (now.some((x) => x.index === k)) evidence.push('Studio link selected');
      if (savedLights[i].has(k)) evidence.push('Saved on this browser');
      if (evidence.length) s.events.push([k, evidence.join(' + ')]);
    });
  }
  draw();
  refreshGame();
}
function moduleId(url) {
  try {
    const u = new URL(url, parent.location.origin);
    if (u.origin === parent.location.origin && /^\/mod\/\w+\/view\.php$/.test(u.pathname))
      return Number(u.searchParams.get('id'));
  } catch {}
}
function mapRecent(rows) {
  const result = [];
  for (const row of rows.slice().reverse()) {
    const id = Number(row.cmid) || moduleId(row.viewurl || row.url);
    const match = lookup[id];
    if (!match || result.some((v) => v.id === id)) continue;
    result.push({ week: match[0], index: match[1], id, label: 'Moodle · recent access' });
  }
  return result;
}
async function recentItems() {
  if (!parent.require) {
    statusText = 'Studio links on this page';
    update();
    return;
  }
  try {
    const rows = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error()), 12000);
      parent.require(
        ['core/ajax'],
        (ajax) => {
          try {
            ajax
              .call([{ methodname: 'block_recentlyaccesseditems_get_recent_items', args: { limit: 50 } }])[0]
              .then((r) => {
                clearTimeout(timer);
                resolve(r);
              }, reject);
          } catch (e) {
            reject(e);
          }
        },
        reject,
      );
    });
    if (
      !Array.isArray(rows) ||
      (rows.length && !rows.some((r) => Number(r.cmid) || moduleId(r.viewurl || r.url)))
    )
      throw Error();
    recent = mapRecent(rows);
    for (const item of recent) {
      rememberLight(item.week, item.index);
      if (item.index === 0) record(item.week, 0);
    }
    statusText =
      'Moodle · ' + recent.length + ' recent Studio ' + (recent.length === 1 ? 'match' : 'matches');
  } catch {
    statusText = 'Recent Moodle activity unavailable';
  }
  if (local.length) statusText += ' · Studio clicks included';
  update();
}
function openView(show) {
  if (!inUnit() || show === full) return;
  full = show;
  document.body.classList.toggle('block', !full);
  if (show) {
    frame.dataset.initial = frame.style.cssText;
    if (frame.showPopover) {
      frame.setAttribute('popover', 'manual');
      frame.showPopover();
    }
    frame.style.cssText =
      'display:block;position:fixed;inset:3vh 3vw;width:94vw;height:94vh;max-width:none;z-index:1050;border:0;box-shadow:0 0 0 100vmax #12292280;background:white';
  } else {
    if (frame.hidePopover && frame.hasAttribute('popover')) {
      frame.hidePopover();
      frame.removeAttribute('popover');
    }
    frame.style.cssText = frame.dataset.initial;
    gamePlayer?.pause();
    switchTab(false);
  }
  syncCard();
  window.scrollTo(0, 0);
}
function observed(e) {
  if (!e.isTrusted || e.defaultPrevented || !inUnit() || (e.type === 'auxclick' && e.button !== 1)) return;
  const path = e.composedPath(),
    a = path.find((x) => x.tagName === 'A');
  if (!a) return;
  const root = a.getRootNode(),
    host = root.host;
  if (!host?.id.startsWith('lxdune-studio-edse358-t2-2026-')) return;
  const week = Number(root.host.dataset.journeyWeek) - 1;
  const index = a.closest('.reading-link')
    ? 0
    : [...root.querySelectorAll('.resource-index .stage-row')].indexOf(a.closest('.stage-row'));
  if (!(week >= 0 && week < 8 && index >= 0 && index < 4)) return;
  // A shared portal carries no week information. Only a click in this Studio's Apply row supplies it.
  const u = new URL(a.href);
  const section =
    u.origin === parent.location.origin &&
    u.pathname === '/course/section.php' &&
    /^\d+$/.test(u.searchParams.get('id'));
  if (index === 3 && section && u.searchParams.get('id') !== '493801') return;
  // The Studio also supplies direct Zoom, Echo360 and Moodle file links.
  if (!section && !moduleId(a.href) && !(index !== 3 && u.protocol === 'https:' &&
      (u.origin === parent.location.origin || ['une-au.zoom.us', 'echo360.net.au'].includes(u.hostname)))) return;
  rememberLight(week, index);
  active = host;
  w = week;
  local.push({ week, index, label: 'Studio link selected', time: Date.now() });
  if (!statusText.includes('clicks')) statusText += ' · Studio clicks included';
  update();
}
function init() {
  lightScope = scopeForStudent();
  restoreLights();
  restoreTrail();
  monitor();
  document.body.classList.toggle('block', !full);
  if (inUnit()) {
    parent.document.addEventListener('click', observed, true);
    parent.document.addEventListener('auxclick', observed, true);

    parent.document.addEventListener('visibilitychange', resume);
    parent.document.addEventListener('keydown', escapeView);
    window.addEventListener(
      'pagehide',
      () => {
        parent.document.removeEventListener('click', observed, true);
        parent.document.removeEventListener('auxclick', observed, true);
        parent.document.removeEventListener('visibilitychange', resume);
        parent.document.removeEventListener('keydown', escapeView);
      },
      { once: true },
    );
  }
  function escapeView(e) {
    if (e.key === 'Escape') openView(false);
  }
  function resume() {
    if (parent.document.hidden) return;
    recentItems();
  }
  update();
  recentItems();
}

function mountReplay(host, journeys) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  root.innerHTML =
    '<style>\n*{box-sizing:border-box}:host{margin:0;background:var(--bg);color:var(--ink);font:15px/1.4 Arial,sans-serif;--bg:#eeece3;--paper:#fcf9ef;--ink:#193934;--muted:#50625c;--edge:#c9ccba;--m:#266955;--a:#a84c25;--u:#734e9c;--hi:#eae2f2;--accent:#254b40;--inv:#fff}\n.arcade{--bg:#080f21;--paper:#101c34;--ink:#edf6ff;--muted:#b0c0dc;--edge:#34486b;--m:#68f0c1;--a:#ffb45d;--u:#92c5ff;--hi:#243955;--accent:#cafa71;--inv:#14233a;font-family:Menlo,monospace}\nmain{max-width:1080px;margin:auto;background:var(--paper);min-height:0}header,nav,.status,.bar,.row,footer{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between}header,nav,.status,.bar,.notes,footer{padding:13px 3%}header{border-bottom:1px solid var(--edge)}h1,h2,p{margin:0}h1{font:normal 35px/1 Georgia;letter-spacing:-.045em}h1 i{color:var(--u)}.arcade h1{font:bold 28px Menlo,monospace;letter-spacing:-.05em;text-transform:uppercase}.arcade h1 i{color:var(--accent);font-style:normal}small,summary{font-size:11px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase}button,select,input,summary{font:inherit;cursor:pointer}button,select{border:1px solid var(--edge);border-radius:5px;background:var(--paper);color:var(--ink);padding:7px 11px;font-size:14px;font-weight:bold}.arcade button,.arcade select{border-radius:1px}button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--u);outline-offset:2px}button:hover{border-color:var(--ink)}button[aria-pressed=true],#play{background:var(--accent);color:var(--inv);border-color:var(--accent)}button:disabled{opacity:.5;cursor:default}.status{background:var(--hi);min-height:78px}.status h2{font-size:20px;letter-spacing:-.025em;overflow-wrap:anywhere}#when{text-align:right;font-size:13px}.status>div{max-width:78%}.bar{flex-wrap:nowrap;border-block:1px solid var(--edge)}input[type=range]{min-width:60px;flex:1;accent-color:var(--accent)}#play{min-width:92px}#count{font-size:13px}label{font-weight:bold;cursor:pointer;display:flex;align-items:center;gap:5px;color:var(--clr);font-size:14px}input[type=checkbox]{margin:0;accent-color:var(--clr);width:16px;height:16px}.row{justify-content:flex-start;gap:10px 18px}#board{display:block;width:100%}#pan{overflow:auto}#board{min-width:740px}svg text{user-select:none}g[data-point]{cursor:pointer}g[data-point]:hover,g[data-point]:focus-visible{filter:drop-shadow(0 0 4px var(--u))}.notes,footer{color:var(--muted);font-size:13px}.notes{padding-top:0}footer{border-top:1px solid var(--edge)}details{padding:9px 0}summary{font-weight:bold;color:var(--ink)}details p{margin:6px 0}#files{max-width:100%}#events{max-height:270px;overflow:auto}#events button{display:block;text-align:left;width:100%;font-size:13px}#events .on{background:var(--hi)}#result{max-width:60ch}#person{max-width:100%}#tip{display:none}\n@media(max-width:750px){#tip{display:block}.bar{flex-wrap:wrap;gap:4px}.bar input{order:-1;flex-basis:100%}.bar button,.bar select{padding:6px}#play{min-width:74px}.status>div{max-width:100%}.status{gap:3px}.status h2{font-size:17px}.row{gap:10px}h1{font-size:30px}.arcade h1{font-size:23px}#when{text-align:left}}\nmain{color:var(--ink)}</style><main class="arcade"><header><div><small>EDSE358\u3000 /\u3000 My Learning Journey \u00b7 Studio links this session</small><h1 id=title></h1></div></header>\n<nav><div class=row><label style="--clr:var(--m)"><input id=m type=checkbox checked>Modules</label><label style="--clr:var(--a)"><input id=a type=checkbox checked>Assessment</label><label style="--clr:var(--u)"><input id=u type=checkbox checked>Unit information</label></div></nav>\n<div class=status><div><small id=where></small><h2 id=what></h2></div><span id=when></span></div>\n<div id=pan><svg id=board viewBox="0 0 1000 480" role=group aria-label="Interactive map of learning activities"></svg></div>\n<div class=bar><button id=play>\u25b6 Play</button><button id=reset aria-label="First step">\u21ba</button><button id=back aria-label="Previous step">\u25c0</button><button id=next aria-label="Next step">\u25b6</button><input type=range id=slider aria-label="Position in selected journey" min=0 value=0><span id=count></span><select id=rate aria-label="Speed"><option value=".5">0.5\u00d7</option><option selected value="1">1\u00d7</option><option value="2">2\u00d7</option><option value="4">4\u00d7</option></select></div>\n<footer><span id=totals></span><span id=tip>Swipe across the map to see all destinations.</span><span>E Explore · D Discuss · C Connect · A Apply</span></footer>\n<div class=notes><p>This replay only includes links you selected in the open Studio. Moodle recent items lack a complete timeline.</p>\n<details><summary>Activity history</summary><div id=events></div></details>\n\n<details><summary>What counts as access?</summary><p>Only links selected in the four Studio stages appear here. A click does not confirm attendance, submission or reading.</p><div id=sources></div></details></div></main>\n';
  const groups = [];
  const $ = (id) => root.getElementById(id),
    ids = ['1', '2', '3A', '3B', '4A', '4B', '4C', '4D'],
    modnames = [
      'Syllabus',
      'Science teaching',
      'Learning models',
      'Lesson plans',
      'Assessment',
      'Instruments',
      'Differentiation',
      'Rubrics',
    ],
    places = [
      'AT1 support',
      'AT2 support',
      'AT1 portal',
      'AT2 portal',
      'Rules & dates',
      'Schedule',
      'Outline',
      'Guidance',
      'News & Q&A',
    ],
    types = ['Explore', 'Discuss', 'Connect', 'Apply'],
    layer = (n) => (n < 32 ? 'm' : n < 37 ? 'a' : 'u'),
    name = (n) => (n < 32 ? 'M' + ids[n >> 2] + ' · ' + types[n % 4] : places[n - 32]),
    color = (n) => 'var(--' + layer(n) + ')',
    active = (n) => $(layer(n)).checked;
  let style = 'arcade',
    playing = false,
    pos = 0,
    clock = 0,
    raf,
    last,
    points = [],
    steps = [],
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let anchor = null,
    raw = journeys[0];
  $('sources').innerHTML = groups
    .map((g, i) => '<p><b>' + places[i] + '</b> · ' + g.join(' · ') + '</p>')
    .join('');
  function filter(time) {
    const out = [];
    for (const r of raw.filter((r) => active(r.n))) {
      let prev = out.at(-1);
      if (prev && prev.time === r.time) prev.rows.push(r);
      else out.push({ time: r.time, rows: [r] });
    }
    steps = out;
    pos = time == null ? 0 : out.findLastIndex((v) => v.time <= time);
    pos = Math.max(0, pos);
    $('events').replaceChildren(
      ...steps.map((v, i) => {
        let b = document.createElement('button');
        b.textContent = i + 1 + ' · ' + date(v) + ' · ' + v.rows.map((r) => r.desc).join(' + ');
        b.onclick = () => seek(i);
        return b;
      }),
    );
    paint();
    clock = 0;
    draw();
  }
  const date = (v) =>
    new Date(v.time).toLocaleString('en-AU', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  const txt = (x, y, s, fill = 'var(--ink)', size = 14, anchor = 'middle') =>
      `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="600" fill="${fill}">${s}</text>`,
    line = (d, s, w = 1, extras = '') =>
      `<path d="${d}" stroke="${s}" stroke-width="${w}" fill="none" ${extras}/>`,
    rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`,
    circ = (x, y, r, c, stroke = 'none', w = 1) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
  function island(x, y, w, c) {
    let s =
      rect(x + 10, y + 10, w - 20, 32, '#293564') +
      rect(x + 24, y + 38, w - 48, 12, '#22294e') +
      rect(x + 44, y + 49, w - 94, 7, '#1f2444') +
      rect(x, y, w, 10, c) +
      rect(x + 5, y + 10, w - 10, 6, '#225268');
    for (let j = 0; j < w - 33; j += 17)
      s += rect(x + 13 + j, y + 18 + (j % 11), 12, 6, j % 3 ? '#434780' : '#577098');
    return s;
  }
  function paint() {
    let game = style === 'arcade',
      s = '';
    points = [];
    $('title').innerHTML = game ? 'Pathway <i>Arcade</i>' : 'The <i>learning atlas</i>';

    if (game) {
      s =
        '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#09142d"/><stop offset="1" stop-color="#342f66"/></linearGradient></defs>' +
        rect(0, 0, 1000, 480, 'url(#sky)');
      for (let j = 0; j < 175; j++) {
        let x = (j * 173) % 997,
          y = (j * j * 39) % 460;
        s += rect(x, y, 2, 2, '#7788b9');
        if (j % 11 === 0) s += rect(x - 3, y, 8, 2, '#b2d4ff') + rect(x, y - 3, 2, 8, '#b2d4ff');
      }
      for (let j = 0; j < 100; j++)
        s += rect(
          j * 10,
          440 - 10 * Math.floor(6 + 4 * Math.sin(j / 3) + 3 * Math.cos(j / 5)),
          10,
          180,
          '#191f43',
        );
    } else {
      s = rect(0, 0, 1000, 480, '#f5f2e6');
      for (let j = 0; j < 19; j++) s += line('M0 ' + j * 27 + 'h1000', '#e7e4d7');
      for (let j = 0; j < 38; j++) s += line('M' + j * 27 + ' 0v480', '#e7e4d7');
      for (let r of [68, 106, 147, 201, 225]) s += circ(320, 240, r, 'none', '#bfcabb', 1);
      s +=
        line('M320 10V470M30 240H610', '#b6c3b7') +
        circ(320, 240, 65, '#1d4439') +
        txt(320, 231, 'EDSE358', '#e8f8ad', 15) +
        '<text x="320" y="259" text-anchor="middle" fill="#faf9ef" font-family="Georgia" font-size="21" font-style="italic">Field notes</text>';
    }
    s += '<g opacity="' + (active(0) ? 1 : 0.15) + '">';
    for (let i = 0; i < 8; i++) {
      let col = i < 4 ? i : 7 - i,
        x = 125 + col * 250,
        y = 102 + Math.floor(i / 4) * 140;
      if (game) {
        s +=
          txt(x, y - 77, 'M' + ids[i] + ' · ' + modnames[i], '#c3f4e9', 15) +
          island(x - 99, y, 198, '#60dfbd');
        for (let k = 0; k < 4; k++) points.push([x + (k - 1.5) * 47 * (i < 4 ? 1 : -1), y - 20]);
      } else {
        let a = ((-157.5 + i * 45) * Math.PI) / 180;
        let X = 320 + 230 * Math.cos(a),
          Y = 240 + 164 * Math.sin(a);
        s +=
          rect(X - 74, Y - 40, 148, 74, '#fcf9ef') +
          line('M' + (X - 74) + ' ' + (Y - 40) + 'h148', '#438675', 2) +
          txt(X, Y - 21, 'MODULE ' + ids[i], '#30735c', 11) +
          txt(X, Y - 4, modnames[i], '#17332d', 14);
        for (let k = 0; k < 4; k++) points.push([X + (k - 1.5) * 34, Y + 16]);
      }
    }
    s += '</g>';
    for (let i = 0; i < 9; i++) {
      let n = i + 32,
        c = color(n);
      s += '<g opacity="' + (active(n) ? 1 : 0.14) + '">';
      if (game) {
        let x = 60 + i * 110,
          y = 373;
        s += island(x - 48, y, 96, c) + txt(x, y + 75, places[i], c, 13);
        if (i === 0 || i === 5)
          s += txt(i === 0 ? 280 : 775, 310, i === 0 ? '◆  ASSESSMENT  ◆' : '◆  UNIT INFORMATION  ◆', c, 15);
        points.push([x, y - 23]);
      } else {
        let x = i < 5 ? 692 : 887,
          y = 107 + 78 * (i < 5 ? i : i - 5);
        if (i === 0 || i === 5)
          s +=
            txt(x, 44, i === 0 ? 'Assessment' : 'Unit information', c, 18) +
            line('M' + (x - 77) + ' 60h154', c);
        s += txt(x, y + 29, places[i], c, 15);
        points.push([x, y - 7]);
      }
      s += '</g>';
    }
    $('board').innerHTML =
      s + '<g id="trail" opacity="0.83"></g><g id="nodes"></g><g id="cursor" pointer-events="none"></g>';
  }
  function curve(a, b) {
    const [x, y] = points[a],
      [X, Y] = points[b],
      dx = X - x;
    if (a === b) return 'M' + x + ' ' + y + ' c-44 -60 44 -60 0 0';
    const h = style === 'arcade' ? Math.min(78, 30 + Math.abs(dx) * 0.09) : Math.min(52, Math.abs(dx) * 0.15);
    return (
      'M' +
      x +
      ' ' +
      y +
      ' C' +
      (x + dx * 0.28) +
      ' ' +
      (y - h) +
      ' ' +
      (X - dx * 0.2) +
      ' ' +
      (Y - h) +
      ' ' +
      X +
      ' ' +
      Y
    );
  }
  function between(i) {
    let a = steps[i]?.rows,
      b = steps[i + 1]?.rows;
    return a?.length === 1 && b?.length === 1 ? curve(a[0].n, b[0].n) : '';
  }
  function render(hits, v) {
    let game = style === 'arcade',
      s = '';
    for (let i = Math.max(0, pos - 4); i < pos; i++)
      s += line(
        between(i),
        game ? '#e4ff85' : '#ae643f',
        game ? 4 : 3,
        'opacity="' + (1 - (pos - i - 1) * 0.22) + '" stroke-dasharray="' + (game ? '6 5' : 'none') + '"',
      );
    $('trail').innerHTML =
      s + line(between(pos), game ? '#f3ffab' : '#aa4b28', 4, 'id="moving" visibility="hidden"');
    $('nodes').innerHTML = points
      .map(([x, y], n) => {
        let c = color(n),
          k = n < 32 ? 'EDCA'[n % 4] : n < 37 ? '◆' : 'i',
          hit = hits.get(n) || 0,
          here = v?.rows.some((r) => r.n === n),
          jump = steps.some((v) => v.rows.some((r) => r.n === n));
        if (n === 7 && !journeys.some((j) => j.some((r) => r.n === 7))) k = '–';
        let node = game
          ? rect(-16, -16, 32, 32, '#070e21') +
            rect(-14, -14, 28, 28, c) +
            rect(-12, -12, 24, 24, hit ? c : '#141b37') +
            rect(-12, -12, 24, 3, hit ? '#ffffff86' : '#344769')
          : circ(0, 0, 13, hit ? c : '#fffdf4', c, 1.5);
        return (
          '<g transform="translate(' +
          x +
          ' ' +
          y +
          ')" opacity="' +
          (active(n) ? (n === 7 && !journeys.some((j) => j.some((r) => r.n === 7)) ? 0.35 : 1) : 0.12) +
          '" ' +
          (jump ? 'data-point="' + n + '" tabindex="0" role="button" aria-label="' + name(n) + '"' : '') +
          '><title>' +
          name(n) +
          ' · ' +
          hit +
          ' visits</title>' +
          node +
          txt(0, 5, k, hit ? 'var(--paper)' : c, game ? 16 : 14) +
          (here ? circ(0, 0, game ? 22 : 17, 'none', game ? '#ecff80' : '#c36637', 3) : '') +
          (hit > 1
            ? circ(13, game ? -14 : 12, 9, 'var(--ink)') + txt(13, game ? -10 : 12, hit, 'var(--paper)', 10)
            : '') +
          '</g>'
        );
      })
      .join('');
    move(0);
    if (v && $('pan').scrollWidth > $('pan').clientWidth) {
      let center = (points[v.rows[0].n][0] * $('board').clientWidth) / 1000;
      $('pan').scrollLeft = center - $('pan').clientWidth / 2;
    }
  }
  function move(f) {
    let v = steps[pos];
    if (!v || v.rows.length !== 1) {
      $('cursor').innerHTML = '';
      return;
    }
    let [x, y] = points[v.rows[0].n],
      p = $('moving'),
      game = style === 'arcade';
    if (f && p.getAttribute('d')) {
      let len = p.getTotalLength(),
        d = len * f * f * (3 - 2 * f),
        point = p.getPointAtLength(d);
      x = point.x;
      y = point.y;
      p.setAttribute('visibility', 'visible');
      p.setAttribute('stroke-dasharray', d + ' ' + (len + 2));
    }
    let sprite = '';
    if (game) {
      sprite = cursorIcon();
    } else if (false) {
      const pal = { X: '#091027', Y: '#e3fd76', W: '#ffffff', B: '#6cd4ff', P: '#ff708c' };
      [
        '...XXXXX...',
        '..XYYYYYX..',
        '.XYYXXXXYX.',
        '.XYXWBBBX..',
        '.XYXBXBBX..',
        '.XYYXXXXYX.',
        '..XPPPPPX..',
        '.XXYYYYYXX.',
        'XWXYYYYYXWX',
        '.XXYXXXYXX.',
        '..XX...XX..',
      ].forEach((r, j) =>
        [...r].forEach((v, i) => {
          if (pal[v]) sprite += rect((i - 5) * 3, (j - 11) * 3, 3, 3, pal[v]);
        }),
      );
    } else if (f === 0) sprite = circ(0, 0, 20, 'none', '#183c30', 2) + circ(0, -20, 4, '#183c30');
    else
      sprite =
        '<path d="M0 0C-5 -9 -13 -12 -13 -22a13 13 0 1 1 26 0C13 -12 5 -9 0 0Z" fill="#1c4137" stroke="#fffdf4" stroke-width="2"/>' +
        circ(0, -21, 5, '#dfef93');
    $('cursor').innerHTML =
      '<g transform="translate(' + x + ' ' + (y - (game ? 20 : f === 0 ? 0 : 15)) + ')">' + sprite + '</g>';
  }

  function draw() {
    let v = steps[pos],
      hits = new Map();
    for (let i = 0; v && i <= pos; i++) for (let { n } of steps[i].rows) hits.set(n, 1 + (hits.get(n) || 0));
    $('where').textContent = v ? [...new Set(v.rows.map((r) => name(r.n)))].join(' + ') : 'No visible steps';
    $('where').style.color = v ? color(v.rows[0].n) : '';
    $('what').textContent = v
      ? v.rows.map((r) => r.desc).join(' + ')
      : 'Select a link in the Studio to begin.';
    $('when').textContent = v ? date(v) + (v.rows.length > 1 ? ' · simultaneous' : '') : '';
    $('count').textContent = (v ? pos + 1 : 0) + ' / ' + steps.length;
    $('slider').max = Math.max(0, steps.length - 1);
    $('slider').value = pos;
    $('back').disabled = !pos;
    $('next').disabled = pos + 1 >= steps.length;
    for (let k of ['play', 'reset', 'slider']) $(k).disabled = steps.length < 2;
    $('play').textContent = playing ? 'Ⅱ Pause' : v && pos === steps.length - 1 ? '↻ Replay' : '▶ Play';
    $('events').querySelector('.on')?.classList.remove('on');
    $('events').children[pos]?.classList.add('on');
    $('totals').textContent = ['Modules', 'Assessment', 'Unit info']
      .map((s, i) => s + ' ' + [...hits].reduce((a, [n, c]) => a + (layer(n) === 'mau'[i] ? c : 0), 0))
      .join('　·　');
    render(hits, v);
  }
  function seek(i) {
    anchor = null;
    playing = false;
    cancelAnimationFrame(raf);
    pos = Math.max(0, Math.min(steps.length - 1, i));
    clock = 0;
    draw();
  }
  function tick(now) {
    if (!playing) return;
    clock += Math.min(100, now - last) * +$('rate').value;
    last = now;
    if (clock >= 1600) {
      anchor = null;
      clock = 0;
      pos++;
      if (pos === steps.length - 1) {
        seek(pos);
        return;
      }
      draw();
    }
    if (!reduced) move(Math.max(0, (clock - 700) / 900));
    raf = requestAnimationFrame(tick);
  }
  function toggle() {
    if (playing) {
      playing = false;
      cancelAnimationFrame(raf);
      $('play').textContent = '▶ Play';
      return;
    }
    if (steps.length < 2) return;
    if (pos === steps.length - 1) seek(0);
    playing = true;
    last = performance.now();
    $('play').textContent = 'Ⅱ Pause';
    raf = requestAnimationFrame(tick);
  }
  $('play').onclick = toggle;
  $('reset').onclick = () => seek(0);
  $('back').onclick = () => seek(pos - 1);
  $('next').onclick = () => seek(pos + 1);
  $('slider').oninput = (e) => seek(+e.target.value);
  for (let k of ['m', 'a', 'u'])
    $(k).onchange = () => {
      anchor ??= steps[pos]?.time;
      let resume = playing;
      if (playing) toggle();
      filter(anchor);
      if (resume && pos < steps.length - 1) toggle();
    };
  function jump(e) {
    let b = e.target.closest('[data-point]');
    if (!b) return;
    let n = +b.dataset.point,
      idx = steps.findIndex((v, i) => i > pos && v.rows.some((r) => r.n === n));
    if (idx < 0) idx = steps.findIndex((v) => v.rows.some((r) => r.n === n));
    if (idx >= 0) seek(idx);
    if (e.type === 'keydown')
      $('board')
        .querySelector('[data-point="' + n + '"]')
        ?.focus();
  }
  $('board').onclick = jump;
  $('board').onkeydown = (e) => {
    if ([' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      jump(e);
    }
  };

  function pause() {
    if (playing) toggle();
  }
  filter();
  return {
    pause,
    repaint() {
      draw();
    },
    dispose() {
      pause();
      root.replaceChildren();
    },
  };
}

let gamePlayer = null;
function refreshGame() {
  gamePlayer?.dispose();
  gamePlayer = null;
  if (!$('game').hidden) switchTab(true);
}
function switchTab(game) {
  $('myWeek').setAttribute('aria-pressed', !game);
  $('myArcade').setAttribute('aria-pressed', game);
  $('weekView').hidden = game;
  $('game').hidden = !game;
  if (!game) {
    gamePlayer?.pause();
    return;
  }
  if (gamePlayer) return;
  const activity = local.map((x) => ({
    n: x.week * 4 + x.index,
    time: x.time,
    desc: names[x.index] + ' · Studio link selected',
  }));
  gamePlayer = mountReplay($('game'), [activity.sort((a, b) => a.time - b.time)]);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) gamePlayer?.pause();
});
// Each observed action has a separate key so concurrent tabs cannot erase other stones.
function record(week, index) {
  if (!Number.isInteger(week) || week < 0 || week > 7 || stones[week] & (1 << index)) return;
  stones[week] |= 1 << index;
  preference('activity:' + week + ':' + index, 1);
}
function restoreActions() {
  for (let i = 0; i < 8; i++)
    for (let k = 0; k < 4; k++) if (preference('activity:' + i + ':' + k) === '1') stones[i] |= 1 << k;
}
function workspaceClick(e) {
  if (!e.isTrusted || !inUnit() || (e.type === 'auxclick' && e.button !== 1)) return;
  const el = e.composedPath().find((x) => x.matches?.('a[href],button,input[data-plan]'));
  const root = el?.getRootNode();
  if (!/^lxdune-studio-edse358-t2-2026-/.test(root?.host?.id || '')) return;
  const current = () => Number(root.host.dataset.journeyWeek) - 1;
  const week = current();
  if (!(week >= 0 && week < 8)) return;
  const award = (k) => {
    active = root.host;
    record(week, k);
    w = week;
    syncCard();
  };
  if (el.matches('a[href]')) {
    if (!/^https?:$/.test(el.protocol)) return;
    const row = el.closest('.stage-row');
    if (el.closest('.reading-link') || (row && row === root.querySelector('.resource-index .stage-row')))
      award(0);
    else if (el.closest('.official-index .document-group:first-child')) award(2);
    return;
  }
  if (e.type !== 'click') return;
  const reason = el.matches('[data-act=stage][data-stage=reconsider]');
  const guidance = el.matches('[data-act=toggle][data-key^="guidance-"][aria-expanded=false]');
  const plan = el.matches('input[data-plan],button[data-act=plan-replace]');
  if (!reason && !guidance && !plan) return;
  const key = el.dataset.key;
  const before = root.querySelector('.session-folio [data-tick]');
  // Wait for Studio to render. A preview, cancelled replacement or old session earns nothing.
  setTimeout(() => {
    if (current() !== week || !root.host.isConnected) return;
    if (reason && root.querySelector('.reconsider-spread')) award(1);
    if (guidance && root.querySelector('[data-key="' + CSS.escape(key) + '"][aria-expanded=true]')) award(2);
    if (plan && !root.querySelector('.preview-notice')) {
      const tick = root.querySelector('.session-folio [data-tick]');
      if (
        tick &&
        tick !== before &&
        tick.closest('.session-folio').querySelector('[data-action][data-week="' + (week + 1) + '"]')
      )
        award(3);
    }
  }, 0);
}
function monitor() {
  restoreActions();
  if (!inUnit()) return;
  const doc = parent.document;
  for (const t of ['click', 'auxclick']) doc.addEventListener(t, workspaceClick, true);
  window.addEventListener(
    'pagehide',
    () => {
      for (const t of ['click', 'auxclick']) doc.removeEventListener(t, workspaceClick, true);
    },
    { once: true },
  );
  window.addEventListener('storage', (e) => {
    if (!lightScope || scopeForStudent() !== lightScope) return;
    if (e.newValue === '1' && (e.key?.startsWith(lightScope) ||
        e.key?.startsWith(lightScope.replace(':apply:v1:', ':learn:v1:')))) {
      restoreLights();
      update();
    }
    if (e.key?.startsWith(lightScope.replace(':apply:v1:', ':trail:v1:') + 'activity:')) {
      restoreActions();
      syncCard();
    }
  });
}

const count = (x) => x.toString(2).split('1').length - 1;
const btn = (v, a, t, c = '') =>
  '<button data-do="' +
  a +
  '" class="' +
  c +
  '" ' +
  (v == null ? '' : 'aria-pressed="' + v + '"') +
  '>' +
  t +
  '</button>';
const spaces = ['Learn', 'Reason', 'Assess', 'Plan'];
const tasks = [
  'Open an Explore resource or the module readings.',
  'Reach Reconsider in the optional case.',
  'Open a task document or expand Submission guidance.',
  'Choose an intention and time to save a session.',
];
const observedTasks = [
  'Explore resource selected or recently accessed.',
  'Reached Reconsider in the optional case.',
  'Selected a task document or opened submission guidance.',
  'Created a session with suggested actions.',
];
const topics = [
  'Interpret the curriculum',
  'Teach science as science',
  'Design for conceptual change',
  'Design coherent learning',
  'Make learning visible',
  'Design trustworthy evidence',
  'Design for equitable participation',
  'Make quality visible',
];
const stones = Array(8).fill(0),
  skip = Array(8).fill(false);
let quiet = false,
  who = 'scout',
  temporary = false;
function preference(key, value) {
  try {
    if (!lightScope || scopeForStudent() !== lightScope) throw Error();
    const id = lightScope.replace(':apply:v1:', ':trail:v1:') + key;
    if (value === undefined) return localStorage.getItem(id);
    localStorage.setItem(id, String(value));
  } catch {
    temporary = true;
  }
}
function restoreTrail() {
  for (let i = 0; i < 8; i++) {
    skip[i] = preference('skip' + i) === 'true';
  }
  quiet = preference('quiet') === 'true';
  const choice = preference('guide');
  if (['scout', 'scholar', 'tinker'].includes(choice)) who = choice;
  $('pet').value = who[0].toUpperCase() + who.slice(1);
}
function note() {
  if (!full && !active?.dataset.journeyWeek)
    return (
      '<aside class=note><div class=duo>' +
      art[who + 'rest'] +
      '</div><small>My Learning Journey</small><h2>Explore the trail.</h2><p>Choose a teaching week to see your cairn.</p><div class=row>' +
      btn(null, 'open', 'My journey ↗', 'cta') +
      '</div></aside>'
    );

  const n = count(stones[w]),
    next = spaces.findIndex((_, i) => !(stones[w] & (1 << i)) && !(i === 1 && skip[w]));
  const mood = quiet ? 'rest' : n === 4 ? 'wave' : next < 0 ? 'walk' : 'beckon';
  const title = quiet
    ? 'At your pace.'
    : n === 4
      ? 'Your cairn is built.'
      : next < 0
        ? 'Core steps covered.'
        : ['Start with a resource.', 'Try a second look.', 'Check the criterion.', 'Choose your next move.'][
            next
          ];
  const hint = quiet
    ? 'Prompts are paused.'
    : next < 0
      ? 'Revisit any workspace when it helps.'
      : [
          tasks[0],
          w === 5
            ? 'Would listing three hazards show that someone can evaluate risk? Reconsider the case if you like.'
            : 'Revisit your judgement in the optional case.',
          'Open a task document or submission guidance. Which criterion will shape your next decision?',
          'Choose an intention and time. If a preview appears, confirm your new session.',
        ][next];
  return (
    '<aside class=note><div class=duo>' +
    art[who + mood] +
    art[n] +
    '</div><small>Week ' +
    (w + 1) +
    '　·　' +
    n +
    ' of 4 stones</small><h2>' +
    title +
    '</h2><p>' +
    hint +
    '</p><div class=row>' +
    (!full
      ? btn(null, 'open', 'My journey ↗', 'cta')
      : quiet || next < 0
        ? ''
        : btn(null, 'go' + next, 'Open ' + spaces[next], 'cta')) +
    (!quiet && next === 1 ? btn(null, 'skip', 'Not this week') : '') +
    btn(null, 'quiet', quiet ? 'Resume prompts' : 'Quiet mode') +
    '</div></aside>'
  );
}
function draw() {
  syncCard();
}
function syncCard() {
  flags = names.map((_, i) => state().events.some((a) => a[0] === i));
  const focus = document.activeElement?.dataset.do;
  $('compact').innerHTML = full ? '' : note();
  if (!full) {
    if (inUnit())
      frame.style.height =
        Math.ceil(document.querySelector('main').getBoundingClientRect().height + 4) + 'px';
  } else {
    const trail =
      '<div class=phases><span>AT1 · Plan teaching and learning<em>I · Designer of learning</em></span><span>AT2 · Assess and report<em>II · Interpreter of learning</em></span></div><div class=trail>' +
      topics
        .map(
          (t, i) =>
            '<button data-do="week' +
            i +
            '" aria-pressed="' +
            (w === i) +
            '" aria-label="Week ' +
            (i + 1) +
            ', ' +
            t +
            ', ' +
            count(stones[i]) +
            ' of 4 stones">' +
            art[i === w ? who + 'walk' : count(stones[i])] +
            '<b>' +
            (i + 1) +
            '</b></button>',
        )
        .join('') +
      '</div>';
    const ribbon =
      '<div class=ribbon>' +
      names
        .map(
          (name, i) =>
            '<span class="light ' +
            (flags[i] ? 'on' : '') +
            '">' +
            (flags[i] ? '✓ ' : '○ ') +
            name +
            '</span>',
        )
        .join('') +
      '</div>';
    const rows = spaces
      .map((s, i) => {
        const done = !!(stones[w] & (1 << i));
        return (
          '<div class="step ' +
          (done ? 'done' : '') +
          '"><b aria-hidden="true">' +
          (done ? '✓' : '○') +
          '</b><div><strong>' +
          s +
          '</strong><span>' +
          (done ? observedTasks[i] : tasks[i]) +
          '</span></div>' +
          btn(null, 'go' + i, 'Open ' + s + ' ↗') +
          '</div>' +
          (i === 0 ? ribbon : '')
        );
      })
      .join('');
    $('weekView').innerHTML =
      '<section><small class=tag>My trail　/　Science Teaching Studio</small><h1>One trail, <i>eight waypoints.</i></h1>' +
      trail +
      '</section><div class=strip><h2>Week ' +
      (w + 1) +
      '　' +
      topics[w] +
      '</h2><small>' +
      (w < 4 ? 'AT1 · Teaching program' : 'AT2 · Assessment design') +
      '</small></div><section class=grid><div><p style="margin-bottom:10px">Each action below adds a stone automatically. Work in any order. Reason is optional.</p>' +
      rows +
      '<p class=muted>' +
      (temporary
        ? 'Changes last only on this page.'
        : 'Your trail and illustrated companion are saved for this account in this browser.') +
      ' Moodle completion is separate.</p><details><summary>Learn activity · ' +
      flags.filter(Boolean).length +
      '/4 lights</summary><p>' +
      statusText +
      '</p>' +
      names
        .map(
          (s, i) => '<p>' + s + ' · ' + (state().events.find((x) => x[0] === i)?.[1] || 'No signal') + '</p>',
        )
        .join('') +
      '<p>Lights show Moodle access or a Studio link selection. Saved lights stay on this browser after recent items disappear. Only Explore adds a Learn stone. Apply never adds an Assess stone.</p>' +
      btn(null, 'refresh', 'Refresh activity') +
      '</details></div>' +
      note() +
      '</section><footer><strong>III　Connect learning with professional practice</strong><p>What would you change in your next lesson?</p></footer>';
  }
  if (focus) document.querySelector('[data-do="' + focus + '"]')?.focus({ preventScroll: true });
}
function openSpace(i) {
  const root = active?.shadowRoot;
  if (!root) {
    $('feedback').textContent = 'Open Week ' + (w + 1) + ' in the Studio on the Unit page.';
    return;
  }
  if (Number(active.dataset.journeyWeek) !== w + 1)
    root.querySelector('[data-act=week][data-week="' + (w + 1) + '"]')?.click();
  const tab = root.querySelector('.workspace-nav [data-ws="' + spaces[i].toLowerCase() + '"]');
  if (!tab || Number(active.dataset.journeyWeek) !== w + 1) {
    $('feedback').textContent = 'Choose Week ' + (w + 1) + ' in the Studio first.';
    return;
  }
  tab.click();
  openView(false);
  root.querySelector('.workspace-nav')?.scrollIntoView({ block: 'center' });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-do]')?.dataset.do;

  if (!a) return;
  frame.dataset.engaged = 'true';
  $('feedback').textContent = '';
  const i = +a.slice(-1);
  if (a === 'open') {
    openView(true);
    $('backUnit').focus();
    return;
  }
  if (a === 'refresh') return recentItems();

  if (a.startsWith('go')) return openSpace(i);
  if (a.startsWith('week')) w = i;
  if (a === 'quiet') {
    quiet = !quiet;
    preference('quiet', quiet);
  }
  if (a === 'skip') {
    skip[w] = true;
    preference('skip' + w, true);
  }
  syncCard();
});
$('pet').onchange = (e) => {
  who = e.target.value.toLowerCase();
  preference('guide', who);
  syncCard();
};
$('backUnit').onclick = () => openView(false);
$('myWeek').onclick = () => switchTab(false);
$('myArcade').onclick = () => switchTab(true);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && full) openView(false);
});
if (embedded)
  new ResizeObserver(() => {
    if (!full && inUnit())
      frame.style.height =
        Math.ceil(document.querySelector('main').getBoundingClientRect().height + 4) + 'px';
  }).observe(document.querySelector('main'));
// Follow the last Studio used on pages containing more than one shell.
function follow(e) {
  if (!e.target.id?.startsWith('lxdune-studio-edse358-t2-2026-')) return;
  if (e.type === 'lxdune:studio-week' && e.target.id !== frame.dataset.studio) frame.dataset.engaged = 'true';
  active = e.target;
  const n = Number(active.dataset.journeyWeek);
  if (n >= 1 && n <= 8) w = n - 1;
  if (!full) syncCard();
}
parent.document.addEventListener('lxdune:studio-week', follow);
window.addEventListener('pagehide', () => parent.document.removeEventListener('lxdune:studio-week', follow), {
  once: true,
});
init();
