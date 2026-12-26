# Town: Moodle activity

The town has its own SCORM 1.2 activity in Moodle. It saves progress only: no writing and no score. Its
only status is "incomplete", sent each visit, so it never records a completion.

## What is here

| File | What it is |
|---|---|
| `town-sandpit.zip` | The sandpit package. Every file is inside it, so it works before anything is released |
| `town.zip` | The normal package. It loads the town from the live site, so it works only once the town is on `main` |
| `package/` | The two files both packages start from: `index.html` and `launch.js` |
| `build.mjs` | Builds both packages: `node generate/town-sync/build.mjs` |
| `trial.mjs` | The storage trial below |

Rebuild after any change to the town's files, and before release. The sandpit package copies the files as
they are on the day it is built. The build stops if `store.js` and the content file disagree about the facts
saved to Moodle.

## Setting up the activity (Steve)

### 1. Get the package and the links

1. Open the generator (`generate/`), choose **EDSE358** and **Town (its own SCORM activity, EDSE358)**.
2. Download **the sandpit package** to test, or **the normal package** once the town is released.

### 2. Add the activity

In the Unit (or a sandpit Unit), add an activity: **SCORM package**. Upload the zip, then choose:

| Section | Setting | Choose |
|---|---|---|
| Appearance | Display package | Current window |
| Appearance, Show more | Student skip content structure page | Always |
| Appearance, Show more | Disable preview mode | Yes |
| Appearance, Show more | Display course structure in player | Hidden |
| Appearance, Show more | Show Navigation | No |
| Grade | Grading method | Highest grade |
| Grade | Maximum grade | 0 |
| Attempts management | Number of attempts | 1 |
| Attempts management | Force new attempt | No |
| Attempts management | Lock after final attempt | No |
| Compatibility settings | Force completed | No |
| Compatibility settings | Mastery score overrides status | No |
| Completion conditions | Completion tracking | Do not indicate activity completion |

The town sends "incomplete" as its status each visit and no score, so it never affects a grade.

### 3. Paste the links

Back in the generator, paste the activity's link (`https://mylearn.une.edu.au/mod/scorm/view.php?id=…`)
into **Town activity link** and press **Generate shell**. You get one link that opens the town where the
student left off, and one for each week from 1 to 11 that opens that week's place (Week 5 opens the Model
Hall, Weeks 9 to 11 the Testing House). The link text comes from the approved wording.

### 4. Check it in the sandpit

Use a student test account, not your own, and two browsers or devices (one of them a phone).

**Gate 3: the five things to try**

| Try | What to do | Checks below |
|---|---|---|
| A place on a phone | On the phone, open the activity, go to a place, make a choice and write a line | 1, 3, 7 |
| The Model Hall walk | Use the Week 5 link. Mark floors on the walk | 2 |
| Copying a draft | Open Drafts, copy a part and paste it into a document | none: all in the browser |
| Reopening on a second device | Open the activity on the other device | 4, 5 |
| Going offline | Turn the network off, make a change, then turn it back on | 6 |

**Before the checks:** upload the rebuilt `town-sandpit.zip` over the old one in the activity's settings
(or make a new activity with it). Then in the activity's **Reports**, delete the test student's earlier
attempts, or use a different test student. An attempt from before this fix may already be recorded as
completed, and would open in review mode, where nothing saves.

**Checks**

1. **It opens.** Open the activity as the student. The town appears inside Moodle, with no Moodle contents
   page first. Staff (any account that is not a student) see Moodle's **Enter** page first, because
   "Student skip content structure page" applies to students only.
2. **A week link opens its place.** Use the Week 5 link: the town opens at the Model Hall.
3. **Saving.** Make a choice at the Archive and write a line. The status shows "Saved to Moodle".
   The town fits inside Moodle at every width, so also check the page scrolls. On an iPhone, an iPad and an
   Android phone (Chrome): a swipe on the town scrolls the whole Moodle page, down to the bottom of the
   town, and choosing a place on the map scrolls to its place, which is not hidden under Moodle's header.
   Turn the phone sideways and back: a swipe still scrolls to the bottom of the town. On a laptop, open a
   long place more than 10 seconds after the town opens: nothing is cut off.
4. **Progress travels, writing does not.** Open the activity on the second device. The choice is there.
   The Archive shows the piece as written on another device, but the text itself is not there.
5. **An old tab does not undo newer work.** Leave the first device open. On the second, change the choice.
   Back on the first, without reopening, change a different thing. Reopen on either: both changes are there.
6. **Offline.** On one device, turn the network off, make a change, close the activity. Turn the network on
   and reopen: the change reaches Moodle (check from the other device).
7. **Links open in a new tab.** Use a Readings, Lecture, Forum or Live Hub link. The page opens in a new
   tab, and the town stays open in its own tab.
8. **Nothing graded.** In the gradebook, the town has no grade. In Activity completion, it has none.
9. **What Moodle records on exit.** The town sends "incomplete" as its status each time it opens. After
   the student closes the town, the activity's **Reports** should show the attempt as **Incomplete**. Then
   reopen as the student: the visit carries on in the same attempt with progress still there, the town opens
   normally (not in review mode, where the status line says "Saved in this browser only" from the start),
   and a change saves to Moodle.

   Found on 24 December 2026: when the town sent no status, Moodle 4.5 recorded the attempt as completed on
   exit and opened the next visit in review mode, so nothing saved after the first visit. No activity setting
   fixed it, so the town now sends "incomplete".
10. **What staff see.** In Reports, open the attempt's track details. You should see entries such as
    `choices.arc~2~ARC-C`: places, choices and counts only, never anything the student typed.
11. **Back button.** Open the town, then leave the activity through Moodle itself in the same tab (for
    example the Unit name in the breadcrumb, if the player shows it, or any other Moodle link on that page).
    Then press the browser's Back button. If the town reappears without reloading, the status line must say
    "Progress is not reaching Moodle. Close this activity and open it again." Reopening the activity saves
    to Moodle again.

    If the page shows no Moodle link (with the course structure hidden and navigation off, it may not), copy
    the Unit's address from another tab beforehand, paste it into the address bar of the same tab and open it,
    then press Back.
12. **If the town's files fail to load.** The activity shows "The town could not load. Anything you saved
    is still there. Check your connection, then close this activity and open it again." and keeps the
    attempt incomplete. The sandpit gives no easy way to break a file, so the automated tests cover this.

Known limits: if two tabs change the same thing, the one saved last stays. Outside Moodle (for example a
file opened directly), the town saves in that browser only and says so.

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

### Since the trial

- Way C is in contracts section 7 and in `moodle-blocks/town/store.js`.
- `test/town/store.test.js` now uses a mock as strict as the trial's.
- With no `cmi.core.lesson_status`, Moodle 4.5 recorded the attempt as completed on exit and opened the next
  visit in review mode (gate 3, 24 December 2026). The town now sends "incomplete" once each visit, with the
  save made when the visit opens; check 9 above confirms it.
