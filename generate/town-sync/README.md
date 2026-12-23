# Town: Moodle activity

The town has its own SCORM 1.2 activity in Moodle. It saves progress only: no writing, no score and no
completion. Setting-up steps for Steve are added here once the packages are built.

## Storage trial (contracts section 7)

Run on 23 December 2026 with `node generate/town-sync/trial.mjs`, using the real `engine.js` (`reduce`,
`mergeProgress`) and the real content file.

### The mock Moodle

It behaves the way the live Moodle player does, as learnt in `generate/studio-sync/`:

- A session (a device or a tab) reads only what Moodle held when it opened. It never sees a later save
  from another tab.
- On commit, the player sends only values that differ from what this session last tried to send, and it
  remembers them even when the request fails. A retry must therefore change the value, or it is never sent.
- `cmi.suspend_data` holds at most 4,096 characters. An objective's `id` is 1 to 255 printable characters
  with no spaces. Objectives can only be added in order (`n` no greater than `_count`).

### The three ways tried

- **A.** The whole progress object, as JSON, in `cmi.suspend_data`, merged by `rev` on opening.
- **B.** A new numbered `cmi.objectives` entry for every change, as the existing package adds facts.
- **C.** One fixed `cmi.objectives` entry for each fact: 49 entries (the 39 facts with a count in section 3,
  plus `visited` for each of the 10 places). The entry's `id` holds the fact, its count and its value, for
  example `choices.arc~3~ARC-C`. A save sends only the facts that changed. A session that opens a record
  with fewer than 49 entries lays them all out at once, before any change is made.

C was added because A and B both failed the old-tab test. It follows what the existing package actually
does: each entry stands for one fact, so a save from one tab never overwrites another fact.

All three change the value on a retry (`t` in A, a `~R` ending in B and C), as `sync.js` does.

### Results

| Test | A | B | C |
|---|---|---|---|
| A change on a second device appears after reopening | Pass | Pass | Pass |
| An old open tab does not erase newer progress | **Fail** | **Fail** | Pass |
| Saving offline catches up later | Pass | Pass | Pass |
| A refused save is retried, including a change made while failing | Pass | Pass | Pass |
| A trimester of repeated changes does not run out of room | Pass | **Fail** | Pass |

The old-tab test runs twice: on a new record, and on one already saved from another device. The old tab
changes one fact listed early and one listed late.

- **A** fails because the old tab sends its whole, out-of-date progress object, which replaces the newer
  one. The newer facts come back only when the device that made them is reopened, so anyone opening a third
  device in between sees them lost.
- **B** fails because the old tab adds its entries at the number it saw when it opened, on top of the
  entries another device has since added.
- **C** passes because the old tab sends only the facts it changed, each into its own entry.

### Numbers

- **A**, worst case with every fact set to its longest value: 1,422 characters with every count at 99,
  1,461 at 999, and 1,539 at 99,999, against 4,096. After the trimester run: 1,017. Room is not A's problem.
- **B**, trimester run (600 rounds of a choice, a walk mark, a visit and a companion change, about 200
  saves and 20 reopenings): it needed 1,425 entries and hit the ceiling of 900 that the existing package
  sets itself. SCORM 1.2 sets no maximum, but every entry is one more row Moodle loads at each opening.
- **C**: 49 entries for ever. The longest `id`, at a count of 99,999, is 30 of 255 characters.

### Recommendation

**C, one fixed objective per fact.** It is the only way that passes all five tests, and it uses a fixed 49
entries however long the trimester runs.

Limits of C that the store must keep:

- Every saved value is a place, choice, companion or piece ID, a number, or a yes or no. No student
  writing can fit in this format, and the trial checks that a marker word typed by the student never
  reaches Moodle.
- Two tabs changing the **same** fact keep the one saved last, which is the student's latest action.
- If two devices open a brand-new record at the same moment, both lay out the same empty entries, which
  does no harm. A real change is lost only if it is saved in the few milliseconds between the other
  device opening and laying out its entries.

### For the lead

- The merged `test/town/store.test.js` mock lets a session read what another session committed
  (`LMSGetValue` reads the shared record). The live player does not, so A would pass that test and still
  fail in Moodle. A stricter mock, like the one in `trial.mjs`, would catch it. That file belongs to
  `town-testing`.
- The trial does not cover what Moodle itself does on exit with no `cmi.core.lesson_status` sent. That
  needs checking in the sandpit with completion tracking off and no grade.
