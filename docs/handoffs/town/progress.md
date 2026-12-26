# Town build: progress

The lead keeps this up to date. `/build-town status` reads it.

| Stage | State | Notes |
|---|---|---|
| Gate 1. Wording | Passed | Steve approved all 121 lines on 23 December 2026. He made one change: `WRK-P2` is required |
| 0. Get ready | Done | `fix/edse358-module4-at2` merged in (`dev` was already in). AT1 and AT2 each add to 100, AT1 Part D is 10. `npm run validate` passes; its only warnings are the known Week 4 Live Hub and Week 8 lecture links |
| 1. Contracts | Done | Contracts finished (changes in section 10), `config/town/town.schema.json`, three views in `views/`, and the full interface text |
| Gate 2. Contracts and look | Passed | Steve approved the contracts and all interface text as written, with no wording changes, on 23 December 2026 |
| 2. Content, rules, pictures, checks | Done | `town-content`, `town-mechanics`, `town-graphics`, `town-testing` started. Content merged: `config/town/EDSE358.json`, 121 lines, 108 interface lines, no `source` link or `approvedOn` date (contracts section 2). Mechanics merged: `engine.js` matches the three views with the real content. Lead accepted: `emptyState()` has nothing visited (the screens send `visit` on open); blank text here never clears a piece written on another device; an unknown saved place leaves nothing current, and the screens then open the Archive. Graphics merged: `art.js`; `town.css` must set every `--town-*` colour for light and dark, because the `light-dark()` fallbacks fail in older Safari. Testing merged: `validate-town.js` passes, `--release` fails with 17 problems as intended, `npm run test:town` 47 of 49 (links and store wait for stage 3), browser checks wait for `test/town.html` |
| 3. Screens and Moodle | Done | Interface merged: `town.js`, `town.css`, `test/town.html`; 72 of 72 screen checks passed for the agent with a stand-in store, and wait for `store.js` here. Lead accepted: moving to a place puts focus on its heading; the save notice shows until the first move; `town.css` loads itself; approved wording keeps its own capitals ("the whole class"); offline and paused are announced once when they start. Moodle merged: `store.js` (way C), `links.js` ("Readings" is the `materials` field), normal package, launch links and generator entry. Offline and paused announcement merged. All checks pass: `npm run validate`, `npm run test:town` 61 of 61, screen checks 80 of 80. Sandpit package merged (`generate/town-sync/town-sandpit.zip`, files identical to the branch). Both zips must be rebuilt with `node generate/town-sync/build.mjs` after any town file changes. Moodle storage trial merged: way C, one fixed objective per fact, chosen and written into section 7. `town-testing` checks for `recovered` merged (store and screen tests wait for stage 3 files) |
| 4. Testing and review | Done | Section 9 run in full on `feature/town-testing-stage4` (not merged yet): all pass, including the four routes through the engine and the screens, except one fault. Fault 1: `paused` is announced on every retry (17 times in 15 minutes), because `store.js` reports `saving` between retries; fixed in `store.js` (paused holds through retries) and merged with the stage 4 checks. All section 9 checks pass: `npm run validate`; `npm run test:town` 65 of 65; screen checks 86 passed, 0 failed (42 phone-only checks skipped at other sizes). Review done: nothing in its must-fix group. The lead moved two should-fix items up and sent them, with four smaller access fixes, to their owners: the UI-REC-1 alert repeats on every click (`town-interface`); review or browse mode shows "paused" for ever (`town-moodle`); the week strip shows finished by colour alone, tabs ignore arrow keys, hours buttons do not say the floor's count, and join and sort buttons break mid-word at 200% zoom (`town-interface`); back/forward cache (`town-moodle`). All fixed, with checks, and merged; both packages rebuilt. Final run: `npm run validate` passes; `npm run test:town` 67 of 67; screen checks 110 passed, 0 failed; `town-owners.sh all feature/town` OK (62 files). Release check fails with 17 problems, as intended. The flaky screen checks were the Python test server's 5-connection queue, replaced by `test/town/browser/serve.mjs` |
| Gate 3. Sandpit | Waiting | First try (Moodle 4.5, 24 December 2026): with no `lesson_status`, Moodle records completed on exit and the next visit opens in review mode, so nothing saves after the first visit; no setting fixes it. Steve decided: send `lesson_status` = `incomplete` with the first save of each visit, still no score. Contract section 7 changed (section 11 row). Sent to `town-moodle` (store, README, packages) and `town-testing` (store test, mock Moodle, second-visit test). Both merged (`fix/town-moodle-gate3`, `fix/town-testing-gate3`); packages rebuilt. Contract section 7 also notes that a refused status save may not reach Moodle in that visit, which is harmless. Checks: `npm run validate` passes; `npm run test:town` 70 of 70; screen checks 111 passed, 0 failed (49 phone-only skipped); `town-owners.sh all` OK; release check still 17 problems. Review of the change: nothing must fix; two should-fix items sent and merged: the status is now set in the player as the visit opens (so opening offline and closing before reconnecting cannot leave the attempt completed), and the README tells Steve to upload the rebuilt package and delete the test student's old attempts first; check 11 has a fallback. Final run: `npm run validate` passes; `npm run test:town` 71 of 71; screen checks 111 passed, 0 failed; `town-owners.sh all` OK; release check 17 problems. Steve retested the incomplete fix in a real Moodle 4.5: it passes, including six visits in a row (24 December 2026). He approved the failed-load message `UI-LOAD-1` with his own wording; it is in the interface text, the content file and `launch.js`, which also sets incomplete on that path. Tested with a missing content file and a missing `town.js`, inside a mock SCORM player. Final run: `npm run validate` passes (interface 109 of 109); `npm run test:town` 72 of 72; screen checks 116 passed, 0 failed; `town-owners.sh all` OK (64 files); release check 17 problems. Also closed: when the account cannot be confirmed, `launch.js` keeps the attempt open too (contract section 7), with checks. Final run: `npm run validate` passes; `npm run test:town` 72 of 72; screen checks 118 passed, 0 failed; `town-owners.sh all` OK; release check 17 problems. UNE sandpit (25 December 2026): choosing, typing, the Week 5 link, the walk, copying and links pass; the review mode seen there came from an old completed attempt. One fault: on iPhone a swipe on the town does not scroll the Moodle page (frame about 680 px, town about 2,300 px). Steve's fix, trialled on Moodle 4.5: grow the frame below 940 px. Contract sections 6 and 7 changed. Merged: `launch.js` grows the frame and its parents to the town's height whenever the frame is narrower than 940 px, and gives `mountTown` a `reveal` that scrolls the Moodle page so a place lands clear of Moodle's header (Chromium ignores `scroll-margin-top` across the frame; WebKit honours it); `town.css` `scroll-margin-top`; frame sizing can never stop the town loading. Phone checks in a Moodle-shaped host, in Chromium and WebKit, with the window or `#page` scrolling; CI installs WebKit; the browser checks never reuse a running server (`TOWN_PORT` picks another port). Review: nothing must fix; the one should-fix (older iPhones) merged. Final run: `npm run validate` passes; `npm run test:town` 72 of 72; browser checks 150 passed, 0 failed; `town-owners.sh all` OK (66 files); release check 17 problems. Back to Steve at gate 3. 27 December 2026: Steve stopped af03dc2. The frame fix came from a wrong diagnosis: UNE's player script sets `height` on `#scorm_object` and `height`/`min-height` on `#scorm_layout` every 500 ms for 10 seconds, then stops; iOS CSS sets `overflow: scroll` on `#scorm_content`, so `reveal` picked that box; the cut-off also happens at 940 px and wider. Steve's measured change to `fitFrame` applied by `town-moodle`; contract sections 6 and 7 corrected; `town-interface` calls `reveal` at every width; `town-testing` makes the host behave like UNE |
| 5. Hand back | Not started | |
| Gate 4. Release | Waiting | Steve |

## Notes from stage 0

- Shipping the town also ships the AT1 and AT2 corrections from `fix/edse358-module4-at2`.
- The handoff says all 14 criteria are covered. 13 are covered by pieces; `2A3` (Theory and literature) is
  covered only by the readings noted at each place (`alsoFedBy`). This matches the prototype.
- Steve's working copy had an uncommitted `unit-editor` entry in `.claude/launch.json` and an untracked
  `Field-Guide-Visual-Asset-Kit-v1.0/`. The lead left both alone and has not committed them.

## For Steve, from the review

1. Staff can read each choice and each join and sort answer in Moodle's SCORM track details. Say so in UI-SAVE-1, or stop sending joins and sort.
2. Drafts page: three "Write at the Workshop" buttons in AT1 Part B look identical while empty (WCAG 2.4.6). Fixing it needs a new interface line naming the item.
3. `WRK-2` ends "then choose what goes on the benches", but the Workshop has no choice step (the prototype was the same).
4. 2A3, Theory and literature (15 marks), is fed only by the optional reading notes.
5. Lecture links for Weeks 5 to 7 all open the same course section (with the T1 2027 link work).
6. The cultural review should also cover the walk group "Aboriginal learners (4 of 24)", `WRK-P2`'s label and frame, and the map's learners if wanted.
7. Map names are about 13 px on a 360 px phone and do not follow text-only zoom; the week strip repeats them.
8. Done: the failed-load message `UI-LOAD-1`, approved by Steve on 24 December 2026.

## Needed before release

- [ ] Review of `HAL-W31` to `HAL-W35` with Aboriginal colleagues
- [ ] T1 2027 Moodle site links
- [ ] T1 2027 dates confirmed
- [ ] A working Week 4 Live Hub link and Week 8 lecture link

## Contract changes

See section 11 of `contracts.md`: `store.load()` returns `recovered`; saving uses way C (store tests now as strict as the live player); section 9 names `npm run test:town`; how the HAL review is recorded. Changes made while finishing the draft in stage 1 are in section 10 of `contracts.md`.

## Decisions from Steve

| Date | Decision |
|---|---|
| 23 December 2026 | The build plan is agreed |
| 23 December 2026 | The town has its own Moodle activity |
| 23 December 2026 | The 5 marks from the AT1 feedback plan go to reflection, which carries 10 |
| 23 December 2026 | Gate 2: contracts and interface text approved as they are |
| 23 December 2026 | The map's learners are fine as drawn, including the two who use wheelchairs |
