// Starts the town inside its SCORM 1.2 activity. Contracts sections 6 to 8.
// The build sets FILES: the live site for the normal package, './' for the sandpit, which carries every file.
const FILES = '__FILES__';
const base = new URL(FILES, import.meta.url).href;
const at = path => new URL(path, base).href;

// The Moodle page around the player, if this page may reach it (as generate/studio-sync/sync.js does).
function findMoodle() {
  try {
    let host = window.parent;
    for (let i = 0; i < 6 && !host.API && host !== host.parent; i++) host = host.parent;
    if (!host.API) return null;
    const doc = host.document, cfg = host.M?.cfg;
    const courseId = doc.body.className.match(/(?:^|\s)course-([1-9]\d*)(?:\s|$)/)?.[1];
    const userId = String(cfg?.userid || cfg?.userId ||
      doc.querySelector('#nav-notification-popover-container[data-userid]')?.dataset.userid ||
      doc.querySelector('[data-region="message-drawer"][data-user-id]')?.dataset.userId || '');
    const cmid = doc.body.className.match(/(?:^|\s)cmid-(\d+)(?:\s|$)/)?.[1] ?? '';
    const known = courseId && /^[1-9]\d*$/.test(userId) && !cfg?.isguestuser;
    return { api: host.API, courseId: known ? courseId : null, userId: known ? userId : null, cmid };
  } catch { return null; }
}

// Keep the attempt open: otherwise Moodle 4.5 records it completed on exit and the next visit opens in review.
// Sends nothing else: no objectives, no reading of progress.
function keepAttemptOpen(api) {
  try {
    if (!api) return;
    api.LMSInitialize(''); // the store may have initialised already; carry on either way
    if (!['review', 'browse'].includes(api.LMSGetValue('cmi.core.lesson_mode'))) {
      api.LMSSetValue('cmi.core.lesson_status', 'incomplete');
      api.LMSSetValue('cmi.core.exit', 'suspend');
      api.LMSCommit('');
    }
  } catch { /* no player, or it refused: the message still shows */ }
}

// The week a launch link asked for (generate/town-shell.js), used once and only if recent.
function askedWeek({ courseId, userId, cmid }) {
  try {
    const name = `town-entry:${courseId}:${userId}:${cmid}`;
    const hint = JSON.parse(sessionStorage.getItem(name));
    sessionStorage.removeItem(name);
    return hint?.until > Date.now() && Number.isInteger(hint.week) ? hint.week : undefined;
  } catch { return undefined; }
}

// Contracts section 7, "Frame height". At every width the frame and #scorm_layout grow to the town's height, so
// nothing is cut off and a swipe scrolls the Moodle page; re-fits when UNE's player script rewrites their size. Until
// #town has content it leaves Moodle's height alone, so a slow load never shrinks the frame. Also gives #town
// --tw-frame-top, the height of Moodle's fixed header, so a place scrolled to stays clear of it, and --tw-screen, the
// Moodle window's height, which caps the wide map (never the frame's height). Does nothing outside Moodle.
function fitFrame(town) {
  let frame;
  try { frame = window.frameElement; } catch { return; }
  if (!frame || !window.ResizeObserver) return; // leave Moodle's size
  const chain = [];
  for (let el = frame; el; el = el.parentElement) {
    chain.push(el);
    if (el.id === 'scormpage') break;
  }
  if (chain[chain.length - 1].id !== 'scormpage') chain.length = 1; // not Moodle's player: size the frame only
  const layout = chain.find(el => el.id === 'scorm_layout'), content = chain.find(el => el.id === 'scorm_content');
  frame.style.display = 'block';
  if (content) content.style.overflow = 'visible';
  const fit = () => {
    try {
      const height = Math.ceil(document.body.getBoundingClientRect().height);
      if (town.hasChildNodes() && height > 0) { // never 0 px: mountTown's empty shell measures 0 until the save loads
        const px = `${height}px`;
        for (const el of [frame, layout]) if (el) for (const k of ['height', 'minHeight']) if (el.style[k] !== px) el.style[k] = px; // write only on change: no loop
      }
      const doc = frame.ownerDocument, view = doc.defaultView;
      const screen = `${view.innerHeight}px`;
      if (town.style.getPropertyValue('--tw-screen') !== screen) town.style.setProperty('--tw-screen', screen);
      let top = 0;
      for (const el of doc.querySelectorAll('.fixed-top, body > *, header, nav, #page-header')) {
        const box = el.getBoundingClientRect();
        if (view.getComputedStyle(el).position === 'fixed' && box.top <= 1 && box.height > 0 && box.height < view.innerHeight / 2) top = Math.max(top, box.bottom);
      }
      const value = `${Math.round(top)}px`;
      if (town.style.getPropertyValue('--tw-frame-top') !== value) town.style.setProperty('--tw-frame-top', value);
    } catch { /* the Moodle page went away or refused: leave things as they are */ }
  };
  fit();
  new ResizeObserver(fit).observe(document.body);
  new MutationObserver(fit).observe(layout ?? frame, { attributes: true, attributeFilter: ['style'] });
  new MutationObserver(fit).observe(town, { childList: true }); // first content may not change the body's height
  frame.ownerDocument.defaultView.addEventListener('resize', fit);

  // reveal for mountTown (contracts sections 6 and 7). Choosing a place makes the town taller and scrolls at once,
  // before the ResizeObserver runs, so fit first; then scroll the Moodle page ourselves, because Chromium ignores
  // the place's scroll-margin-top once the scroll crosses into it.
  return (el, { smooth } = {}) => {
    const behavior = smooth ? 'smooth' : 'auto';
    try {
      fit();
      const doc = frame.ownerDocument, view = doc.defaultView;
      let box = frame.parentElement;
      while (box && box !== doc.body && box !== doc.documentElement &&
        !(/auto|scroll|overlay/.test(view.getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
      if (!box || box === doc.body || box === doc.documentElement) box = doc.scrollingElement;
      const header = parseFloat(town.style.getPropertyValue('--tw-frame-top')) || 0;
      const now = frame.getBoundingClientRect().top + frame.clientTop + el.getBoundingClientRect().top;
      if (now >= header && now <= view.innerHeight / 2) return; // top already in view below the header: leave the page still
      const want = header + 8;
      box.scrollBy({ top: now - want, behavior });
    } catch {
      el.scrollIntoView({ behavior, block: 'start' });
    }
  };
}

const json = async path => { const r = await fetch(at(path)); if (!r.ok) throw new Error(path); return r.json(); };
const element = document.getElementById('town');
// undefined outside Moodle. An older browser (no ResizeObserver) must not blank the town.
let reveal;
try { reveal = fitFrame(element); } catch (error) { console.error(error); reveal = undefined; }
// UI-LOAD-1, kept here because the content file may be what failed. It must equal interface.UI-LOAD-1 (contracts section 7).
const LOAD_FAILED = 'The town could not load. Anything you saved is still there. Check your connection, then close this activity and open it again.';
try {
  const [content, unit, { mountTown }, { createStore }, { townLinks }] = await Promise.all([
    json('config/town/EDSE358.json'), json('config/units/EDSE358.json'),
    import(at('moodle-blocks/town/town.js')), import(at('moodle-blocks/town/store.js')), import(at('moodle-blocks/town/links.js')),
  ]);
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = at('moodle-blocks/town/town.css');
  document.head.append(css);
  document.title = content.interface['UI-TITLE'];

  const moodle = findMoodle();
  if (moodle && !moodle.userId) {
    // In Moodle, but the signed-in account cannot be confirmed: load nothing rather than risk another person's town.
    element.textContent = content.interface['UI-STAT-4'];
    keepAttemptOpen(moodle.api);
  } else {
    const ids = moodle ?? { courseId: 'outside-moodle', userId: 'outside-moodle', api: null };
    const store = createStore({ courseId: ids.courseId, userId: ids.userId, api: ids.api });
    mountTown(element, { content, links: townLinks(unit, content), store, week: moodle ? askedWeek(moodle) : undefined, reveal });
  }
} catch (error) {
  console.error(error);
  // Plain text with inline style only, because town.css may be what failed.
  document.documentElement.style.colorScheme = 'light dark';
  element.style.cssText = 'display:block;padding:1rem;max-width:40rem;font:1rem/1.5 system-ui,sans-serif;overflow-wrap:anywhere';
  element.setAttribute('role', 'alert');
  element.textContent = LOAD_FAILED;
  keepAttemptOpen(findMoodle()?.api);
}
