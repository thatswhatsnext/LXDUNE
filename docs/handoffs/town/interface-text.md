# Interface text for gate 2

Buttons, labels and notices. These were not in the wording review, so **Steve approves them at gate 2**.
None of this is approved yet. Everything students read that is not in `approved-wording.json` is here.

Placeholders in braces are filled in by the code. An ID ending in `-ONE` is used when `{n}` is 1.
Source: **prototype** means the prototype already shows it; **new** means the lead wrote it; **changed** means the
lead changed the prototype's text, with the reason.

## Saving and the first screen

| ID | Where | Text | Source |
|---|---|---|---|
| UI-SAVE-1 | First screen | Your progress saves to Moodle, so your town is here on any device. Teaching staff can see that progress. | new |
| UI-SAVE-2 | First screen | Your writing stays in this browser. Copy anything you want to keep. | new |
| UI-SAVE-3 | First screen | The town is optional and gives no marks. | new |
| UI-ELSE-1 | A piece written on another device | You wrote this on another device. Open it there to copy it, or write it again here. | new |
| UI-REC-1 | A save that could not be read | Your saved town could not be read, so this one starts empty. The old save is kept in this browser. | new |
| UI-LOAD-1 | The town's files fail to load (written into the package too, because the content file may be what failed) | The town could not load. Anything you saved is still there. Check your connection, then close this activity and open it again. | new: Steve approved this wording on 24 December 2026, after gate 2 |
| UI-STAT-1 | Saving | Saving to Moodle… | new |
| UI-STAT-2 | Saved | Saved to Moodle | new |
| UI-STAT-3 | Offline | You are offline. Your progress is saved here and will go to Moodle later. | new |
| UI-STAT-4 | Paused | Progress is not reaching Moodle. Close this activity and open it again. | new |
| UI-STAT-5 | Outside Moodle | Saved in this browser only | new |

## Around the town

| ID | Where | Text | Source |
|---|---|---|---|
| UI-TITLE | Page heading | A town for 24 learners | prototype |
| UI-TAB-1 | Tab | Town | prototype |
| UI-TAB-2 | Tab | Drafts | prototype |
| UI-TAB-3 | Tab | Alignment | prototype |
| UI-WEEK-1 | Week label | Week {n} | prototype |
| UI-WEEK-2 | Week label, Testing House | Weeks {n} | prototype |
| UI-MAP-1 | Map, spoken | Town map. Choose a place to visit. | prototype |
| UI-MAP-2 | Each place, spoken | {place}, {week}, {state} | changed: the prototype said nothing for a place not started |
| UI-STATE-1 | State, spoken | not started | new |
| UI-STATE-2 | State, spoken | started | prototype |
| UI-STATE-3 | State, spoken | finished | new |
| UI-STRIP-ARC | Week strip | Archive | prototype |
| UI-STRIP-FLD | Week strip | Station | prototype |
| UI-STRIP-QUE | Week strip | Floors | prototype |
| UI-STRIP-WRK | Week strip | Hours | prototype |
| UI-STRIP-HAL | Week strip | The walk | prototype |
| UI-STRIP-SIG | Week strip | Signal | prototype |
| UI-STRIP-ASS | Week strip | Joins | prototype |
| UI-STRIP-GAT | Week strip | Gate | prototype |
| UI-STRIP-LAN | Week strip | Lantern | prototype |
| UI-STRIP-TES | Week strip | Finish | prototype |
| UI-NAV-1 | Next button | Go to the {place} | prototype |
| UI-NAV-2 | Next button, Testing House | See my drafts | prototype |
| UI-NAV-3 | Back button | Back to the {place} | changed: the prototype showed only the place name |
| UI-LINK-0 | Links heading | This week in Moodle | new |
| UI-LINK-1 | Link | Readings | new |
| UI-LINK-2 | Link | Lecture | new |
| UI-LINK-3 | Link | Forum | new |
| UI-LINK-4 | Link | Live Hub | new |

## In a place

| ID | Where | Text | Source |
|---|---|---|---|
| UI-PLACE-1 | Under the thread | {week} · {module} | prototype |
| UI-PAL-1 | Companions, spoken | Ask a companion | prototype |
| UI-PAL-2 | Companion button, spoken | Ask {companion} | prototype |
| UI-PAL-SCHOLAR | Companion | Scholar | prototype |
| UI-PAL-SCOUT | Companion | Scout | prototype |
| UI-PAL-TINKER | Companion | Tinker | prototype |
| UI-STEP-1 | Step heading | {n}. {step} | prototype |
| UI-CHO-0 | Step | Decide | prototype |
| UI-CHO-1 | Before a choice | Choose one to see what follows. You can change your mind. | prototype |
| UI-FLO-0 | Step | Fill the five floors | prototype |
| UI-FLO-1 | Five floors | One line for each week of your unit. These become the outline of your AT1 program. | prototype |
| UI-FLO-2 | Floor field, and a floor with no line | Floor {n} | prototype |
| UI-HRS-0 | Step | Share the hours | prototype |
| UI-HRS-1 | Button, spoken | One hour less on floor {n} | prototype |
| UI-HRS-2 | Button, spoken | One hour more on floor {n} | prototype |
| UI-HRS-3 | Hours on a floor | {n} hours | prototype |
| UI-HRS-3-ONE | Hours on a floor | 1 hour | prototype |
| UI-WLK-0 | Step | Walk with | prototype |
| UI-WLK-1 | Walk, each floor | Floor {n}. | prototype |
| UI-WLK-2 | Walk, a floor with no line | Not written yet | prototype |
| UI-WLK-3 | Walk, hours on a floor | {n} hours of building | prototype |
| UI-WLK-3-ONE | Walk, hours on a floor | 1 hour of building | prototype |
| UI-WLK-4 | Button | It works | prototype |
| UI-WLK-5 | Button | I’d change this | prototype |
| UI-JOIN-0 | Step | Test each join | prototype |
| UI-JOIN-1 | Joins and sorting, answer differs | Look again. | prototype |
| UI-JOIN-2 | Button | It holds | prototype |
| UI-JOIN-3 | Button | Cracked | prototype |
| UI-SORT-0 | Step | Which changes open the door? | prototype |
| UI-SORT-1 | Button | Opens the door | prototype |
| UI-SORT-2 | Button | Lowers the floor | prototype |
| UI-PIECE-1 | Step, one piece | Write your piece | prototype |
| UI-PIECE-2 | Step, two pieces | Write your pieces | prototype |
| UI-FEED-1 | Criterion under a piece | {code} {name}, {n} marks | changed: the prototype showed the number without "marks" |
| UI-SRC-1 | Every place | A reading that supports this (optional) | prototype |
| UI-SRC-2 | Reading field hint | Author, year | prototype |
| UI-POST-0 | Step | Post your notice | prototype |
| UI-POST-1 | Notice | Your first two pieces make your AT1 Part A forum post. The task allows about 100 words. | prototype |
| UI-POST-2 | Field | Course and module | prototype |
| UI-POST-3 | Field | Alone, pairs or groups | prototype |
| UI-POST-4 | Empty notice | Your notice appears here. | prototype |
| UI-POST-5 | Notice text | {course}. | prototype |
| UI-POST-6 | Notice text | Learners work in {groups}. | prototype |
| UI-POST-7 | Word count | {n} words | prototype |
| UI-POST-7-ONE | Word count | 1 word | new |
| UI-POST-8 | Button | Copy post | prototype |
| UI-TES-1 | Testing House, repairs left | Still open: {places}. | prototype |
| UI-COPY-1 | After copying | Copied | prototype |
| UI-COPY-2 | Copying not allowed | Select the text to copy | prototype |

## Drafts and Alignment

| ID | Where | Text | Source |
|---|---|---|---|
| UI-DRA-1 | Task heading | {task}: {building} | prototype |
| UI-DRA-2 | Part heading | Part {part}. {name} | prototype |
| UI-DRA-3 | Part marks | {n} marks | changed: the prototype showed the number without "marks" |
| UI-DRA-4 | Nothing written yet | Write at the {place} | prototype |
| UI-DRA-5 | No reading noted yet | Note a reading at any place | prototype |
| UI-DRA-6 | Button | Copy Part {part} | prototype |
| UI-DRA-7 | Floors, one line each | Week {n}: {floor} | prototype |
| UI-DRA-8 | Hours | Model building: {list} | prototype |
| UI-DRA-9 | Hours, each floor, joined by "; " | Week {n}, {h} h | prototype |
| UI-DRA-10 | Readings | Readings you noted | prototype |
| UI-ALI-0 | Heading | How the town follows the unit | prototype |
| UI-ALI-2 | Under the heading | Both tasks add to 100 marks. | changed: the prototype also named who approved the wording and what is still under review. That is for staff, so it is left out |
| UI-ALI-3 | Column | Criterion | prototype |
| UI-ALI-4 | Column | Marks | prototype |
| UI-ALI-5 | Column | Where students practise it | prototype |
| UI-ALI-6 | Column | Taught in | prototype |
| UI-ALI-7 | Row, readings | Every place | prototype |
| UI-ALI-8 | Row, readings | Readings noted as you go | prototype |
| UI-ALI-9 | Row, floors | Five floors | prototype |
| UI-ALI-10 | Marks | {n} marks | prototype |

The Alignment page's opening paragraph (`ALI-1`) and the Drafts page's (`DRA-1`) are approved wording already.
