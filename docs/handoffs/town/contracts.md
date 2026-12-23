# Town contracts (draft for the lead)

These are the agreements between the parts. The lead finalises them in stage 1, Steve checks them at
gate 2, and after that they change only through the lead.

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

The same structure as `approved-wording.json`, plus `unit`, `version` (integer) and `weekKeys` on each
place, which are the keys under `weeks` in `config/units/EDSE358.json`. Schema:
`config/town/town.schema.json`.

- Every line keeps its approved ID. Text matches the approved file character for character.
- `{n}` in a message is replaced with a number. Use `one` when the number is 1. `reviewedAs` records the
  example Steve approved and is not shown.
- Marks come from the content file and must equal the rubric marks in `config/units/EDSE358.json`.
- The content file holds no links and no dates.

Text on buttons, labels and notices is in `docs/handoffs/town/interface-text.md`. It was not part of the wording
review, so Steve approves it at gate 2. It then goes in the content file under `interface`.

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
mergeProgress(content, moodle, browser) // → progress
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
| `{type:'write', piece, text}` | Saves a piece |
| `{type:'floor', floor, text}`, `{type:'source', place, text}`, `{type:'post', field, text}` | Saves that text |

- **No locks, no fading, no scores, no lost progress.** Every place is open from the first visit.
- A place is `empty` with no piece written, `started` with one, and `finished` when every piece is written.
  The Workshop has two pieces and needs both.
- Clearing a piece returns the place to its earlier state. Spaces alone do not count as writing.
- Choices, joins, sorting, hours and the walk give a response. None of them is needed for `finished`.
- `mergeProgress`: for each fact, the higher `rev` wins. If equal, the browser wins. Then `visited` is
  true if either side is true.
- If Moodle says a piece is written and this browser has no text for it, its `where` is `elsewhere`.

### What `view` returns

```js
{
  places: [{ id, name, week, thread, state, current }],
  floors: [{ written, hours }],                 // five, first week first
  repairs: { feedback, structure, door, light, open }, // from Signal Tower, Assay Office, Open Gate, Lantern, Testing House
  roads:  [{ from, to, thread, open }],         // open when both ends have started
  crossed,                                      // true once the Model Hall or a later place has started
  learners: ['arc', 'arc', ...],                // 24 place IDs, shared evenly over started places
  companion,
  hours: { total, message: { id, n } },
  walk:  { changes, message: { id, n } },
  pieces: { 'ARC-P1': { where } }               // 'here' | 'elsewhere' | 'none'
}
```

The road list, the hours messages and their order come from the prototype (`ROADS` and `hourNote`).

## 5. Pictures: `art.js`

```js
drawTown(content, view)       // → SVG text for the map
drawCompanion(who, mood)      // → SVG text; mood: 'rest' | 'walk' | 'wave' | 'beckon'
```

- Drawn from `view` alone. The same view always gives the same picture.
- Each place is a link-like target in the SVG with `data-place="<id>"`, a visible name and a spoken name
  that includes its week and state. The target is at least 44 by 44 CSS pixels on a 360 pixel phone.
- Every building has three states that can be told apart without colour.
- Reuse the companions already in `moodle-blocks/studio-journey/illustrations.js` by importing it. Do not
  change that file or draw new characters.
- Colours come from CSS custom properties set in `town.css`, with fallbacks, so light and dark both work.

## 6. Screens: `town.js`

```js
mountTown(element, { content, links, store, week })   // → { destroy() }
```

- `week` (optional, 1 to 8) opens that week's place. Otherwise the town opens where the student left off.
- `links` is `{ [placeId]: [{ kind, label, url }] }`. A missing link is left out, never shown as broken.
- Views: Town, Drafts and Alignment, as in the prototype. No sample student and no reset to a sample.
- The first screen tells students where progress and writing are kept.
- Phone first, from 360 pixels wide. Everything works by touch, mouse and keyboard. Focus stays on the
  control just used. Responses are announced. Motion stops when the student asks for less.
- Student text is always escaped.

## 7. Saving: `store.js`

```js
createStore({ courseId, userId, api })  // api is the SCORM 1.2 object, or null for browser only
store.load()                            // → { state, origin: 'moodle' | 'browser' | 'new' }
store.save(state)                       // browser at once, Moodle shortly after
store.status()                          // 'saved' | 'saving' | 'offline' | 'paused' | 'browser-only'
store.onStatus(fn)
```

The town has its **own** SCORM 1.2 activity (Steve, 23 December 2026). It sends no score and no completion.

**First, a short trial.** The existing package only adds facts and never changes one. The town's choices do
change. Compare two ways in a mock Moodle and write the result in `generate/town-sync/README.md`:

- A: one short value in `cmi.suspend_data` (SCORM 1.2 allows 4,096 characters), merged by `rev`;
- B: numbered entries in `cmi.objectives`, as the existing package does, with a new entry for each change.

The chosen way must pass these: a change on a second device appears on the first after reopening; an old
open tab does not erase newer progress; saving offline catches up later; a refused save is retried;
repeated changes over a whole trimester do not run out of room. Moodle remembers submitted values after a failed request, which
`generate/studio-sync/sync.js` already works around. Read it before starting, and do not change it.

**Two packages from one build:** the normal one, which loads the town from the live site, and a sandpit
one with every file inside it. The sandpit package lets Steve test in Moodle before anything is released.

## 8. Links: `links.js`

`townLinks(unitConfig, content)` picks each place's readings, lecture, forum and Live Hub from
`config/units/EDSE358.json`. It never builds or guesses an address.

Known faults: the Week 4 Live Hub may belong to the T1 2026 site, and the Week 8 lecture address is
malformed. Leave both out until Steve supplies them. All other current links belong to T2 2026.

## 9. Checks

| Command | What it proves |
|---|---|
| `node scripts/validate-town.js` | Schema, exact wording, all 121 lines used, marks match the unit, all 14 criteria covered, no links or dates in the content |
| `node --test test/town/` | Rules, saving, links and the four routes |
| `npm --prefix test/town run browser` | Screens at 360, 390, 768 and 1240 pixels, light and dark, keyboard, reduced motion |
| `node scripts/validate-town.js --release` | All of the first, plus T1 2027 links and dates, no known faulty link, and recorded review of HAL-W31 to W35 |

The release check is **expected to fail** until Steve supplies those things. Never make it pass by removing
a test or by marking content as reviewed.

The four routes, from how students used the unit in T2 2026:

1. **Steady:** one place each week, in order.
2. **Catching up:** stops after two places, returns near AT1, and finds nothing lost or locked.
3. **Selective:** opens only the places that feed the next assessment.
4. **Assessment first:** starts at the Model Hall or Testing House and works back.
