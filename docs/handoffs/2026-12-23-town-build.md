# Handoff: A town for 24 learners (EDSE358)

**Reviewed and signed off by:** Steve Grant, 2026-12-23 (the plan and the 121 lines of student wording).
Not covered: the interface text, the contracts, and the review of `HAL-W31` to `HAL-W35` with Aboriginal
colleagues.

**Branch:** `feature/town`

**Run it with:** `/build-town`, not `/apply-handoff`. The command stops whenever Steve needs to check something.

## Goal

Give EDSE358 students a town that grows as they design. Over eight weeks each place asks for one decision and
one short piece of writing, and each piece feeds a part of AT1 or AT2. The game is the learning, not a reward
for it. It sits beside the current Studio and stays optional.

## Start here

In Claude Code, from the repo:

1. `git fetch && git checkout feature/town`
2. Start Claude Code on that branch, and accept the folder's trust prompt if it asks.
3. `/build-town`

It prepares the branch, finishes the contracts, then stops for gate 2.

## What it builds on

| File | What it is |
|---|---|
| `docs/handoffs/town/approved-wording.json` | Every approved line, with IDs, criteria, marks and draft order. Generated from the review document |
| `docs/handoffs/town/prototype.html` | The working prototype. A guide to behaviour and look, not code to ship |
| `docs/handoffs/town/contracts.md` | How the parts fit together |
| `docs/handoffs/town/interface-text.md` | Buttons and notices that still need approval |
| `docs/handoffs/town/progress.md` | Where the build is up to |
| `.claude/agents/town-*.md` | One brief for each of the seven agents |
| `.claude/commands/build-town.md` | The lead's instructions |
| `.claude/scripts/town-owners.sh` | Checks that each agent changed only its own files |
| `.claude/settings.json` | Makes agents' copies start from the branch in use. Without it they start from `main` |

## Scope

- **Adds:** `config/town/`, `moodle-blocks/town/`, `generate/town-sync/`, `generate/town-shell.js`,
  `test/town/`, `test/town.html`, `scripts/validate-town.js`, `.github/workflows/town.yml`
- **Changes:** `generate/index.html` (one new entry), `package.json` and `package-lock.json` (the town's check),
  `docs/ACTION-PLAN.md`
- **Comes in by merge:** the AT1 and AT2 corrections in `fix/edse358-module4-at2`, unless `dev` already has them
- **Must not change:** `moodle-blocks/studio-journey/`, `moodle-blocks/science-teaching-studio.js`,
  `generate/studio-sync/`, `generate/studio-shell.js`, `reckoner/`, `play/`, `tools/reckoner/`, `frameworks/`,
  `games/`, and other units

## How the town matches the unit

| Place | Week | Module | Feeds |
|---|---|---|---|
| Archive | 1 | 1 | AT1 A, B |
| Field Station | 2 | 2 | AT1 A, B |
| Question House | 3 | 3A | AT1 B, C |
| Workshop | 4 | 3B | AT1 B, C |
| Model Hall | 5 | 1 to 3B | AT1 B, D |
| Signal Tower | 5 | 4A | AT2 B |
| Assay Office | 6 | 4B | AT2 A |
| Open Gate | 7 | 4C | AT2 A, B |
| Lantern | 8 | 4D | AT2 A, B |
| Testing House | 9 to 11 | none | AT2 C |

Module 4 prepares students for **AT2**, not AT1. AT1 is due around Week 5 and AT2 around Weeks 10 to 11.

## Decisions already made

- The Workshop's second piece, an Aboriginal or Torres Strait Islander perspective in the science, is
  **required**. Steve's words: "Not optional, essential".
- The town has its own Moodle activity, separate from the Studio's.
- Progress saves to Moodle. Writing stays in the student's browser.
- No scores, locks, fading or lost progress.
- The AT1 feedback plan is not assessed. Reflection carries 10 marks and AT1 adds to 100.
- No student testing for now. Four scripted routes stand in for part of it.

## Expected results

- Places: 10. Approved lines: 121. Pieces: 12, all required.
- Criteria covered: 14 of 14. AT1 and AT2 marks: 100 each.
- Existing checks: all still pass.
- Release check: fails until the open items below are done.

## Open questions

Before release:

1. Review of `HAL-W31` to `HAL-W35` with Aboriginal colleagues.
2. The T1 2027 Moodle site and its links. Every current link belongs to T2 2026.
3. The T1 2027 dates. `config/trimester-config.json` has a T1 2027 start, but Steve has said that the dates are
   not final.
4. The Week 4 Live Hub link may open the T1 2026 site, and the Week 8 lecture address is malformed.

Not blocking, but worth settling:

5. The alignment map lists LO1 for AT2, and the AT2 rubric does not.
6. The Week 3 forum prompt prepares for AT1 Part A, which was due at the end of Week 2.
7. AT1 in `config/units/EDSE358.json` still says the forum post is due "by 8 March".
