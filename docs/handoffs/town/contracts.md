# Town contracts

These are the agreements between the parts. The lead finished them in stage 1 (section 10 lists what
changed from the draft). Steve checks them at gate 2, and after that they change only through the lead.

Read this with `approved-wording.json` (what students read) and `prototype.html` (how it behaves and looks).
Where they disagree: approved wording first, then this file, then the prototype.

## 1. Files and owners

| Part | Owner | Files |
|---|---|---|
| Contracts, merges | Lead | `docs/handoffs/`, `docs/ACTION-PLAN.md`, `config/town/town.schema.json` |
| Content | `town-content` | `config/town/`, except the schema |
| Rules | `town-mechanics` | `moodle-blocks/town/engine.js` |
| Pictures | `town-graphics` | `moodle-blocks/town/art.js` |
| Screens | `town-interface` | `moodle-blocks/town/town.js`, `moodle-blocks/town/town.css`, `test/town.html` |
| Moodle | `town-moodle` | `moodle-blocks/town/store.js`, `moodle-blocks/town/links.js`, `generate/town-sync/`, `generate/town-shell.js`, `generate/index.html` |
| Checks | `town-testing` | `test/town/`, `scripts/validate-town.js`, `.github/workflows/town.yml`, `package.json`, `package-lock.json` |
| Review | `town-review` | none |

`.claude/scripts/town-owners.sh <agent> <branch>` checks this before every merge.

Browser code is plain ES modules with no build step, like the rest of `moodle-blocks/`.

## 2. Content: `config/town/EDSE358.json`

The same structure as `approved-wording.json`, plus `unit` (`"EDSE358"`), `version` (integer, starting at 1),
`weekKeys` on each place and `interface`. `weekKeys` are the keys under `weeks` in
`config/units/EDSE358.json`: `["1"]` to `["8"]` by week, `["5"]` for both the Model Hall and the Signal Tower,
and `["9", "10", "11"]` for the Testing House. Schema: `config/town/town.schema.json`.

- Every line keeps its approved ID. Text matches the approved file character for character.
- `{n}` in a message is replaced with a number. Use `one` when the number is 1. `reviewedAs` records the
  example Steve approved and is not shown.
- Marks come from the content file and must equal the rubric marks in `config/units/EDSE358.json`.
- The content file holds no links and no dates.

Text on buttons, labels and notices is in `docs/handoffs/town/interface-text.md`. It was not part of the wording
review, so Steve approves it at gate 2. It then goes in the content file under `interface`, as
`{ "<UI id>": "<text>" }`. Placeholders in braces (`{n}`, `{place}`, `{part}` and so on) are filled by the code
that shows the text. An ID ending in `-ONE` is the form used when `{n}` is 1. No code holds its own copy of
any student-facing text: everything comes from the content file.

## 3. Saved state, version 1

```js
{
  v: 1,
  progress: {                      // saved to Moodle and the browser
    companion: 'scout',            // 'scholar' | 'scout' | 'tinker'
    place: 'arc',                  // last place visited
    visited: { arc: true },
    choices: { arc: 'ARC-B' },
    hours: [1, 1, 2, 3, 3],        // whole numbers, 0 or more, total 10 or less
    walk: { 0: 'works', 3: 'change' },
    joins: { 'ASS-J1': true },     // the student's answer: true means cracked
    sort: { 'GAT-S3': false },     // the student's answer: true means it opens the door
    written: { 'ARC-P1': true },   // that a piece exists, never its text
    floorsWritten: [true, true, false, false, false],
    rev: { 'choices.arc': 2 }      // how many times each fact has changed
  },
  writing: {                       // saved in this browser only
    pieces: { 'ARC-P1': '...' },
    floors: ['', '', '', '', ''],
    sources: { arc: '...' },
    post: { course: '', groups: '' }
  }
}
```

- **Facts and `rev`.** Each of these is one fact with its own count in `rev`: `companion`, `place`,
  `choices.<place>`, `hours` (the whole list, because the total of 10 spans the floors), `walk.<floor>`,
  `joins.<id>`, `sort.<id>`, `written.<piece>` and `floorsWritten.<floor>`. A missing count is 0. Every action
  that changes a fact adds 1 to its count, including clearing it. `visited` has no count: once true, it
  stays true.
- A cleared walk mark, join or sort answer is removed from its object, not stored as `null`.
- **Writing never leaves the browser.** No text a student types goes to Moodle, the address bar, a log or
  any other service.
- Browser storage keys include the Moodle course ID and user ID, so people who share a computer do not see
  each other's work.
- An unknown or damaged save opens as an empty town, and the old value is kept under another key.
- A later version adds a step that reads version 1. It never drops a student's work.

## 4. Rules: `engine.js`

Pure functions: no page access, storage, clock or random numbers. They never change what they are given.

```js
emptyState()                          // → state
reduce(content, state, action)        // → new state, or the same object if nothing changes
view(content, state)                  // → everything the pictures and screens need
drafts(content, state)                // → tasks, parts and pieces in order, for the Drafts page
postText(content, state)              // → the AT1 Part A notice
mergeProgress(content, moodle, local)   // moodle: progress or null; local: state → state
upgrade(raw)                          // → { state, recovered }
```

| Action | Effect |
|---|---|
| `{type:'visit', place}` | Sets the current place |
| `{type:'companion', who}` | Changes companion at any time |
| `{type:'choose', id}` | Sets the choice for that place. Can always change |
| `{type:'hours', floor, by}` | `by` is 1 or -1. Ignored below 0 or above a total of 10 |
| `{type:'walk', floor, mark}` | `works` or `change`. The same mark again clears it |
| `{type:'join', id, cracked}` | The same answer again clears it |
| `{type:'sort', id, opens}` | The same answer again clears it |
| `{type:'write', piece, text}` | Saves a piece, and sets `written` for it |
| `{type:'floor', floor, text}` | Saves that floor, and sets `floorsWritten` for it |
| `{type:'source', place, text}`, `{type:'post', field, text}` | Saves that text. `field` is `course` or `groups` |

An action with an unknown type, place, piece, floor or ID returns the same state object.

- **No locks, no fading, no scores, no lost progress.** Every place is open from the first visit.
- A place is `empty` with no piece written, `started` with one, and `finished` when every piece is written.
  The Workshop has two pieces and needs both.
- Clearing a piece returns the place to its earlier state. Spaces alone do not count as writing.
- Choices, joins, sorting, hours and the walk give a response. None of them is needed for `finished`.
  Floors, hours and sources are not pieces and do not change a place's state.
- `mergeProgress`: for each fact, the higher `rev` wins, with its count. If equal, the browser wins. Then
  `visited` is true if either side is true. `writing` always comes from `local`. Last, any piece or floor with
  text in this browser is marked written, adding 1 to its count if that changed it, so a clear on another
  device never hides writing that is still here.
- If Moodle says a piece is written and this browser has no text for it, its `where` is `elsewhere`.
- `drafts` returns `[{ task, building, line, parts: [{ part, name, marks, items: [{ key, place, text }] }] }]`
  in the order of `drafts` in the content file. `key` is a piece ID, `floors`, `hours` or `sources`; `place` is
  where to go to write it (`que` for floors, `wrk` for hours, `ass` for sources); `text` is `''` when there is
  nothing yet. Floors, hours and sources are built from the `UI-DRA-*` lines.
- `postText` joins, with single spaces: the course (`UI-POST-5`), `ARC-P1`, `FLD-P1` and the groups
  (`UI-POST-6`), leaving out any that are blank.

### What `view` returns

```js
{
  places: [{ id, name, week, thread, state, current }], // state: 'empty' | 'started' | 'finished'
  floors: [{ written, hours }],                 // five, first week first
  repairs: { feedback, structure, door, light, open }, // from Signal Tower, Assay Office, Open Gate, Lantern, Testing House
  roads:  [{ from, to, thread, open }],         // see below
  crossed,                                      // true once the Model Hall or a later place has started
  learners: ['arc', 'arc', ...],                // 24 place IDs: learner i is at started place i mod n
  companion,
  hours: { total, message: { id, n } },
  walk:  { changes, message: { id, n } },
  pieces: { 'ARC-P1': { where } }               // 'here' | 'elsewhere' | 'none'
}
```

The road list, the hours messages and their order come from the prototype (`ROADS` and `hourNote`):

- Roads, as `[from, to, thread]`: `arc fld 0`, `arc que 0`, `fld wrk 0`, `que wrk 0`, `que hal 0`, `wrk hal 1`,
  `hal ass 2`, `sig ass 3`, `ass gat 1`, `ass lan 2`, `gat tes 1`, `lan tes 2`. A road is open when `from` has
  started and either `to` has started or `to` is the Model Hall or the Testing House, which are being built.
- Hours, first match wins: total 0 → `WRK-H1`; last floor 5 or more → `WRK-H2`; total under 10 → `WRK-H3`
  with `n` = hours left; floors 4 and 5 together at least floors 1 and 2 together → `WRK-H4`; otherwise `WRK-H5`.
- Walk: no floor marked `change` → `HAL-M1`; otherwise `HAL-M2` with `n` = floors marked `change`.
- `learners`: started places in place order; if none has started, all 24 are at the Archive.
- `repairs`: each is true once its place has started. `crossed` is true once the Model Hall or any place
  after it in the content file has started.
- `floors[i].written` is `floorsWritten[i]`. `hours` is that floor's hours.
- "Started" includes finished.

`docs/handoffs/town/views/` has three worked examples (`empty.json`, `week-4.json`, `finished.json`), from
the prototype's three samples. Tests use them.

## 5. Pictures: `art.js`

```js
drawTown(content, view)       // → SVG text for the map
drawCompanion(who, mood)      // → SVG text; mood: 'rest' | 'walk' | 'wave' | 'beckon'
```

- Drawn from `view` alone. The same view always gives the same picture.
- Each place is a link-like target in the SVG with `data-place="<id>"`, a visible name and a spoken name
  that includes its week and state. The target is at least 44 by 44 CSS pixels on a 360 pixel phone.
- Every building has three states that can be told apart without colour.
- The look is River Commons, chosen by Steve on 29 December 2026. The approved shapes are in
  `docs/handoffs/town/art/`, one SVG for each part, with `palette.json`, `hall/windows.json` and `DECISIONS.md`.
  `art.js` holds those shapes exactly. Buildings, tiles and learners may be restyled only when Steve approves
  new art there first. The companions, the 21 hexagons and the name labels stay as they are.
- `0,0` in each part is the centre of its hexagon, or where a learner's feet or wheels meet the ground. Model
  Hall is drawn as base, then each storey with its five windows, then `hal-started` or `hal-finished`. Testing
  House is base, walls (`structure`), roof (`feedback`), windows (`light`), door (`door`), then `tes-started` or
  `tes-finished`.
- Reuse the companions already in `moodle-blocks/studio-journey/illustrations.js` by importing it. Do not
  change that file or draw new characters.
- Colours come from CSS custom properties set in `town.css`, with fallbacks, so light and dark both work.

## 6. Screens: `town.js`

```js
mountTown(element, { content, links, store, week, reveal })   // → { destroy() }
```

- `reveal` (optional, added 25 December 2026): `reveal(el, { smooth })` scrolls `el` into view on the page
  around the town. When it is given, `town.js` calls it instead of `el.scrollIntoView` wherever it scrolls to a
  place, at every width (27 December 2026), passing `smooth: false` when the student asks for less motion. When it is not given, `town.js` scrolls as
  before. `launch.js` gives it in Moodle (section 7). `reveal` may leave the page where it is when the place's top
  is already in view (section 7, 27 December 2026), so `town.js` must not scroll again after calling it.
- In the wide layout (940 px and wider) the map's height is capped at
  `max(460px, calc(var(--tw-screen, 100vh) - var(--tw-frame-top, 0px) - 100px))` (Steve, 27 December 2026).
  `--tw-screen` is the height of the window the student sees, set by `launch.js` in Moodle (section 7); outside
  Moodle the cap falls back to `100vh`. The numbers may be adjusted only so that place names stay at 13 px or larger
  on a 1366 × 768 screen. The map is never sized from the frame's height, and it is not made sticky.

- `week` (optional, 1 to 11) opens that week's place: Week 5 opens the Model Hall, Weeks 9 to 11 the Testing
  House. Any other value is ignored, and the town opens where the student left off.
- `links` is `{ [placeId]: [{ kind, label, url }] }`. A missing link is left out, never shown as broken.
- Views: Town, Drafts and Alignment, as in the prototype. No sample student and no reset to a sample.
- Every label comes from `content.interface`, listed in `interface-text.md`. The Workshop's second piece
  has no "optional" note: it is required.
- The first screen tells students where progress and writing are kept.
- Phone first, from 360 pixels wide. Everything works by touch, mouse and keyboard. Focus stays on the
  control just used. Responses are announced. Motion stops when the student asks for less.
- Student text is always escaped.

## 7. Saving: `store.js`

```js
createStore({ courseId, userId, api })  // api is the SCORM 1.2 object, or null for browser only
store.load()                            // → { state, origin: 'moodle' | 'browser' | 'new', recovered }
store.save(state)                       // browser at once, Moodle shortly after
store.status()                          // 'saved' | 'saving' | 'offline' | 'paused' | 'browser-only'
store.onStatus(fn)
```

The screens show each status by meaning: `saving` → `UI-STAT-1`, `saved` → `UI-STAT-2`, `offline` → `UI-STAT-3`,
`paused` → `UI-STAT-4`, `browser-only` → `UI-STAT-5`. Offline and paused are announced once when they start. `recovered` is true when a
save in this browser could not be read (`upgrade` said so); the screens then show `UI-REC-1`.

The town has its **own** SCORM 1.2 activity (Steve, 23 December 2026). It sends no score and never sends
`completed` or `passed`. It sets `cmi.core.lesson_status` = `incomplete` once each visit, when it opens (Steve,
gate 3, 24 December 2026): with no status, Moodle 4.5 records the attempt as completed on exit and opens the next
visit in review mode, where nothing saves.

**First, a short trial.** The existing package only adds facts and never changes one. The town's choices do
change. Compare two ways in a mock Moodle and write the result in `generate/town-sync/README.md`:

- A: one short value in `cmi.suspend_data` (SCORM 1.2 allows 4,096 characters), merged by `rev`;
- B: numbered entries in `cmi.objectives`, as the existing package does, with a new entry for each change.

The chosen way must pass these: a change on a second device appears on the first after reopening; an old
open tab does not erase newer progress; saving offline catches up later; a refused save is retried;
repeated changes over a whole trimester do not run out of room. Moodle remembers submitted values after a failed request, which
`generate/studio-sync/sync.js` already works around. Read it before starting, and do not change it.

**The way chosen: C, one fixed objective per fact** (trial run on 23 December 2026; method and numbers in
`generate/town-sync/README.md`). A and B each failed the old-tab test, and B also ran out of room.

- 49 entries in `cmi.objectives`, one per fact: the counted facts in section 3, plus `visited.<place>` for each
  place. The list is laid out in full, in a fixed order, by the first session that finds fewer than 49 entries,
  before any change is saved.
- Each entry's `id` is `<fact>~<count>~<value>`, for example `choices.arc~3~ARC-C`. Values are only IDs,
  numbers and yes or no. Student writing cannot be expressed in this format and must never be sent.
- A save sends only the facts that changed. A retry changes the value (a `~R` ending) so the player sends it,
  as `generate/studio-sync/sync.js` does.
- On opening, the facts read from Moodle go to `mergeProgress` as Moodle progress.
- Known limits: two tabs changing the same fact keep the one saved last; a change saved in the moment between
  another device opening a brand-new record and laying out its entries can be lost.
- `lesson_status` = `incomplete` (with `exit` = `suspend`) is set once per visit, in the player, as soon as the
  visit opens and is not read-only. Setting it needs no network, so it holds even if the student opened offline
  and leaves before reconnecting. The store then makes its first save at once, even if no fact changed, which
  carries the status to Moodle. If that save is refused, the status is not set again: Moodle's player never
  re-sends a value it has already tried. That is harmless: the player already holds `incomplete`, so the exit does
  not record completed, and the next visit sends it again. The checks test that outcome. It is the only status
  value the town sends. No `cmi.core.score.*`.
- Found in the sandpit (Moodle 4.5): with no `lesson_status`, the exit is recorded as completed and the second
  visit opens in review mode; no activity setting avoids this. The mock Moodle in the checks behaves the same way.

**If the town's files fail to load** (24 December 2026): the package's `launch.js` shows `UI-LOAD-1`, written into
`launch.js` itself because the content file may be what failed. Its text must equal `interface.UI-LOAD-1` in the
content file. In Moodle, and not in review or browse mode, that path still initialises the player, sets
`lesson_status` = `incomplete` and `exit` = `suspend` and commits, so the attempt is not recorded completed. The
message stays true: nothing saved is lost. The same step runs when Moodle is found but the signed-in account
cannot be confirmed (`UI-STAT-4`); that path sends nothing else.

**Frame height** (Steve, gate 3; corrected 27 December 2026 from measurements on UNE's real player page). UNE's
player script sets `height` on `#scorm_object` and `height` and `min-height` on `#scorm_layout` every 500 ms for
10 seconds, then stops; it only ever grows them. On iPhone and iPad, Moodle's CSS (`.ios #scormpage #scorm_content`)
sets `overflow: scroll`, and the inline frame leaves a gap of about 5 px. So a town that grows after those 10 seconds
is cut off, at every width, and on iOS a swipe scrolls that inner box rather than the page.

At desktop width (Steve, measured on UNE's real player, 27 December 2026): the script sets the frame and
`#scorm_layout` to the largest of `body.scrollHeight`, `body.offsetHeight`, `html.clientHeight`, `html.scrollHeight`
and `html.offsetHeight`, every 500 ms, 20 times. `#scorm_content` has no fixed height and visible overflow. The
document scrolls, not `#page`. Moodle's fixed header is 61 px. The test page (`test/town/browser/scorm-host.html`)
matches this at desktop width.

At **every width**, `launch.js` (`fitFrame`, Steve's change of 27 December 2026):
- does nothing when `window.frameElement` cannot be reached or `ResizeObserver` is missing, leaving Moodle's size;
- sets `display: block` on the frame, and `overflow: visible` on `#scorm_content` when it is in the chain;
- sets `height` and `min-height` on the frame and on `#scorm_layout` to the height of the town's `body`, writing only
  on change;
- re-fits when the `body` resizes, and when anything changes the `style` of `#scorm_layout` (or of the frame when
  there is no `#scorm_layout`), so UNE's script cannot shrink or cut it.

`launch.js` also sets `--tw-frame-top` on `#town` to the height of the Moodle page's fixed header (`0px` when there
is none or the page cannot be reached). `town.css` gives the place panel `scroll-margin-top` of
`calc(var(--tw-frame-top, 0px) + 8px)`. Chromium ignores that margin when the scroll crosses into the Moodle page, so
in Moodle `launch.js` passes `reveal` to `mountTown` (section 6), and `town.js` calls it at every width. `reveal`
first fits the frame, synchronously. Then, judged by the element's **top edge** only in the Moodle window: if that
top is already below Moodle's fixed header (at or below `--tw-frame-top`) and in the top half of the window, it does
not scroll (Steve, 27 December 2026). Otherwise it scrolls the element on the Moodle side so its top lands
`--tw-frame-top` + 8 px below the top of the screen. It scrolls whichever box scrolls the Moodle page (the window, or
the first scrollable parent of the frame). It does not replace any built-in browser function.

Because the frame is as tall as the town, `100vh` inside the town is the frame's height, not the screen's. So
`launch.js` also sets `--tw-screen` on `#town` to the Moodle window's `innerHeight` in px, and updates it when that
window resizes (Steve, 27 December 2026). The wide layout caps the map with it (section 6). The sticky map no longer
sticks, and is not to be rebuilt. Nothing may size the town from the frame's height.

**Until the town has content** (Steve, 27 December 2026), `fitFrame` leaves Moodle's height alone: it writes no
`height` or `min-height` on the frame or `#scorm_layout` while `#town` is empty, including when UNE's script changes
their style. So on a slow load the frame keeps Moodle's size and never reaches 0 px. Anything placed in `#town`
counts as content, including the `UI-LOAD-1` and `UI-STAT-4` messages; from then on it fits as above. It never
writes a height of 0 px: while the town's `body` measures 0 (for example `mountTown`'s empty shell before the saved
state loads), it leaves the height as it is.

If anything in the frame sizing fails, `launch.js` carries on without it and passes no `reveal`.

**Two packages from one build:** the normal one, which loads the town from the live site, and a sandpit
one with every file inside it. The sandpit package lets Steve test in Moodle before anything is released.

## 8. Links: `links.js`

`townLinks(unitConfig, content)` picks each place's readings, lecture, forum and Live Hub from
`config/units/EDSE358.json`. It never builds or guesses an address.

It returns `{ [placeId]: [{ kind, label, url }] }`, in the shape `mountTown` takes. `kind` is `readings`,
`lecture`, `forum` or `liveHub`; `label` is the matching `UI-LINK-*` line. It reads the weeks in the place's
`weekKeys`, and leaves out any address that is not `https://`.

Known faults: the Week 4 Live Hub may belong to the T1 2026 site, and the Week 8 lecture address is
malformed. Leave both out until Steve supplies them. All other current links belong to T2 2026.

## 9. Checks

| Command | What it proves |
|---|---|
| `node scripts/validate-town.js` | Schema, exact wording, all 121 lines used, marks match the unit, all 14 criteria covered, no links or dates in the content |
| `npm run test:town` (`node --test test/town/*.test.js`) | Rules, saving, links and the four routes |
| `npm --prefix test/town run browser` | Screens at 360, 390, 768 and 1240 pixels, light and dark, keyboard, reduced motion |
| `node scripts/validate-town.js --release` | All of the first, plus T1 2027 links and dates, no known faulty link, and recorded review of HAL-W31 to W35 |

The review of `HAL-W31` to `HAL-W35` is recorded by emptying `stillToReview` in both the approved file (lead)
and the content file (`town-content`), only after Steve confirms the review himself.

The release check is **expected to fail** until Steve supplies those things. Never make it pass by removing
a test or by marking content as reviewed.

The four routes, from how students used the unit in T2 2026:

1. **Steady:** one place each week, in order.
2. **Catching up:** stops after two places, returns near AT1, and finds nothing lost or locked.
3. **Selective:** opens only the places that feed the next assessment.
4. **Assessment first:** starts at the Model Hall or Testing House and works back.

## 10. Changes the lead made in stage 1

1. Settled the `rev` facts, and that clearing a fact also adds to its count (section 3).
2. `mergeProgress` takes the local state and returns a state. Writing in this browser marks its piece as
   written, so a clear on another device cannot hide it (section 4).
3. Roads follow the prototype, not the draft: a road into the Model Hall or Testing House opens once the other
   end has started. The draft said both ends (section 4).
4. Model Hall floors: the prototype drew floors only after three were written. Now each floor shows once it
   has a line (section 4).
5. Wrote down the hours and walk message order, the learners when nothing has started, `repairs`, `crossed`,
   and the shapes of `drafts` and `postText` (section 4).
6. `week` runs from 1 to 11 (section 6).
7. Added `interface` to the content file, with no student-facing text held in code (sections 2 and 6).
8. `townLinks` returns `mountTown`'s shape and checks addresses are `https://` (section 8).
9. The Workshop's second piece loses the prototype's "optional here" note (section 6).

## 11. Changes after gate 2

| Date | Change | Who it affects |
|---|---|---|
| 23 December 2026 | `store.load()` also returns `recovered`, so the screens know when to show `UI-REC-1` (section 7). Wiring only: the text was approved at gate 2 | `town-moodle`, `town-interface`, `town-testing` |
| 23 December 2026 | Section 9 names `npm run test:town`, because `node --test <folder>` fails on Node 22 | `town-testing` |
| 23 December 2026 | How the HAL-W31 to W35 review is recorded (section 9) | `town-content`, `town-testing` |
| 23 December 2026 | Section 7 maps statuses to `UI-STAT-*` by meaning; the draft's "in the order listed" swapped the first two. The screens already did this | none |
| 23 December 2026 | Saving uses way C, one fixed objective per fact, after the trial (section 7). The same facts are saved as before | `town-moodle`, `town-testing` |
| 24 December 2026 | Gate 3: the town sets `lesson_status` = `incomplete` once each visit, when it opens, and saves at once, still no score (Steve's decision, section 7). The mock Moodle records completed on exit when no status was sent, and opens the next visit in review mode | `town-moodle`, `town-testing` |
| 24 December 2026 | `UI-LOAD-1`, the failed-load message, approved by Steve after gate 2; shown by `launch.js`, which also sets `incomplete` on that path (section 7) | `town-content`, `town-moodle`, `town-testing` |
| 24 December 2026 | When the account cannot be confirmed, `launch.js` also keeps the attempt open (`incomplete`), sending nothing else (section 7) | `town-moodle`, `town-testing` |
| 25 December 2026 | Gate 3, UNE sandpit: on phones `launch.js` grows the Moodle frame to the town's height and sets `--tw-frame-top`; `town.css` uses it for `scroll-margin-top` on the place panel (section 7) | `town-moodle`, `town-interface`, `town-testing` |
| 25 December 2026 | `mountTown` takes an optional `reveal(el, { smooth })`; `launch.js` gives it in Moodle so a place lands clear of Moodle's header in Chromium as well as WebKit (sections 6 and 7) | `town-interface`, `town-moodle`, `town-testing` |
| 27 December 2026 | Frame height corrected from UNE's real player: fit at every width, set `height` and `min-height` on the frame and `#scorm_layout`, re-fit when UNE's script changes them, `overflow: visible` on `#scorm_content` for iOS; `town.js` calls `reveal` at every width (sections 6 and 7) | `town-moodle`, `town-interface`, `town-testing` |
| 27 December 2026 | Gate 3, Steve's three follow-ups: `--tw-screen` from the Moodle window caps the wide map (sections 6 and 7); `reveal` skips the scroll when the place's top is already in view below the header and in the top half of the window (sections 6 and 7); `fitFrame` leaves Moodle's height alone until `#town` has content, and never writes 0 px (section 7). No sticky map | `town-moodle`, `town-interface`, `town-testing` |
| 27 December 2026 | Gate 3 passed. Section 7 records UNE's real player at desktop width (the script's five measures, 20 runs, no fixed height on `#scorm_content`, the document scrolls, 61 px header); the test page matches it | `town-testing` |
| 29 December 2026 | Steve changed one earlier decision: buildings, tiles and learners may be restyled. He chose the River Commons art. The companions and the label layout stay (section 5). `town.css` gains the new `--town-*` colours for light and dark | `town-graphics`, `town-interface`, `town-testing` |
| 29 December 2026 | Unwritten Model Hall storeys are darker in dark mode only, through a new colour, `hallplan` (Steve's decision after the greyscale check) | `town-graphics`, `town-interface` |
