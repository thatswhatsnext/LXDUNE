# Handoff: four games inside the town (EDSE358)

**Branch:** `feature/town-games`, from `feature/town`. **Asked for by:** Steve Grant, 27 December 2026.
**Not signed off:** the wording in `config/town/EDSE358-games.json` (`status: draft`).

Merge only after gate 3 passes on `feature/town`, so the sandpit test is of one thing at a time.

| Place | Week | Game | Leads into | Criterion |
|---|---|---|---|---|
| Question House | 3 | Hold Together | `QUE-P1` | 1B1, 1C1 |
| Workshop | 4 | The Faculty | `WRK-P1` | 1B2, 1C2 |
| Model Hall | 5 | Twenty-Four Minds | `HAL-P1` | 1B4 |
| Assay Office | 6 | Reasonable Doubt | `ASS-P1` | 2A1, 2A2 |

## Rules

- One optional game in each of four places, closed until chosen, just before the writing step.
- A game never changes a place's state, never locks anything, and gives no score.
- Game play is not saved and not sent to Moodle. The saved state stays at version 1 with 49 facts.
- The 121 approved lines, the interface text and `EDSE358.json` are unchanged. Game wording has its own file.
- If the games file fails to load, the town opens without games.
- The label must not say "optional": the Workshop holds the required perspective piece, and
  `screens.spec.js` checks for this.

## Files

- **New:** `moodle-blocks/town/games.js`, `moodle-blocks/town/games.css`, `config/town/EDSE358-games.json`,
  `test/town/games.test.js`
- **Changed:** `town.js` (one place to show a game, one to handle its buttons), `test/town.html`,
  `generate/town-sync/build.mjs`, `package/launch.js`, both zips

## Before release

1. Steve approves the game wording.
2. A Chemistry teacher checks the ideas and responses in Twenty-Four Minds and Hold Together, and a Biology
   teacher checks Reasonable Doubt.
3. Add the games file to `scripts/validate-town.js` and `contracts.md` (sections 2, 6 and 11).
4. After the frame height fix of 27 December lands on `feature/town`, merge it in here. Both change `launch.js`, `town.js` and the
   zips: keep both sets of changes and rebuild with `node generate/town-sync/build.mjs`, never by picking one zip.
