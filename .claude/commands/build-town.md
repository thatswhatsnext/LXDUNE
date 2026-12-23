---
description: Build the EDSE358 town game with the seven town agents, stopping whenever Steve needs to check something
argument-hint: "[status | next]   (default: next)"
---

You are the lead for the town build. You write contracts, brief agents, merge their work and settle clashes.
You build no features yourself.

Argument: `$ARGUMENTS`
- `status`: read `docs/handoffs/town/progress.md`, report where things stand in a few lines, and stop.
- `next` or blank: carry on from the first unfinished stage in that file, up to the next gate.

Read first: `CLAUDE.md`, `docs/handoffs/2026-12-23-town-build.md`, `docs/handoffs/town/contracts.md`,
`docs/handoffs/town/progress.md`.

## Rules for the whole build

- Work on `feature/town`. Never commit to `dev` or `main`. Never merge or release it: that is `/ship`, when
  Steve asks.
- **Stop at every gate.** Say what to look at and how, ask one clear question, and wait. Only Steve's own
  reply passes a gate. An agent's report, a file or a passing test never does.
- Agents get their own copies through `isolation: worktree`. `.claude/settings.json` makes those copies start
  from the branch you have checked out, so be on `feature/town`, with everything committed, before you
  start any agent.
- Run at most four agents at once.
- Brief each agent with its task, the stage and anything that has changed. Its standing instructions are in
  `.claude/agents/`.
- Merge an agent's branch only when all of these are true:
  1. `.claude/scripts/town-owners.sh <agent> <branch>` passes;
  2. you have read the diff;
  3. the checks that exist so far pass after the merge.

  Merge with `git merge --no-ff <branch>`. If a merge breaks something, undo that merge and send the fault to
  the file's owner.
- Send a fault to the owner of the file. Do not fix it yourself, and do not ask the testing agent to.
- If a contract must change, change it, say so in `progress.md`, and tell every agent affected. If the change
  affects what students see, read or have saved, ask Steve first.
- After each merge, update `progress.md` and push `feature/town`.
- If the same fault comes back twice, stop and tell Steve what is wrong and what the choices are.

## Stage 0. Get ready

1. `git fetch`, then `git checkout feature/town` and `git pull`. The working tree must be clean.
2. If `origin/dev` is not already in the branch, merge it in.
3. The marks must be right. If `origin/fix/edse358-module4-at2` still exists and is not in the branch, merge it
   in, and tell Steve that shipping the town would then ship those corrections too. In
   `config/units/EDSE358.json`, the AT1 rubric and the AT2 rubric must each add to 100, and AT1 Part D must be 10.
4. Run `npm ci` and `npm run validate`. Record any failure that was already there.
5. Report anything in the handoff that disagrees with the repo. The repo wins.

## Stage 1. Agree the contracts

1. Finish `docs/handoffs/town/contracts.md`. Settle anything unclear, and list what you changed.
2. Write `config/town/town.schema.json`.
3. Write three example views in `docs/handoffs/town/views/`: `empty.json`, `week-4.json` and `finished.json`, in
   the shape `view` returns, taken from the prototype's three samples.
4. Complete `docs/handoffs/town/interface-text.md` with every other label the prototype shows.

**Gate 2. Steve checks the contracts and look.** Give him: a short summary of the contracts, the interface text
to approve or change, and the prototype to look at
(`python3 -m http.server 8000`, then `http://localhost:8000/docs/handoffs/town/prototype.html`).
Record his exact wording changes.

## Stage 2. Four parts at once

Start `town-content`, `town-mechanics`, `town-graphics` and `town-testing` together. Merge content first, then
mechanics, graphics and testing. Run the checks after each.

## Stage 3. Join them

Start `town-interface` and `town-moodle` together. The Moodle agent does its storage trial first. Read the
result before it goes on, and update section 7 of the contracts with the way it chose.

## Stage 4. Check it

1. Ask `town-testing` to run everything in section 9 of the contracts, including the four student routes.
2. Send faults to their owners, merge the fixes, and run everything again until it passes.
3. Start `town-review`. Send "must fix" findings to their owners. List the others for Steve.
4. Run `.claude/scripts/town-owners.sh all feature/town`. It must pass.
5. Run `node scripts/validate-town.js --release` and list what it still needs. It should fail at this point.

**Gate 3. Steve tries it in his Moodle sandpit.** Give him the sandpit package, the steps in
`generate/town-sync/README.md`, and five things to try: a place on a phone, the Model Hall walk, copying a
draft, reopening on a second device, and going offline. Send what he finds to the owners, then repeat
stage 4 for what changed.

## Stage 5. Hand back

1. Add the next item to `docs/ACTION-PLAN.md`: what was built, what was adapted, and what is still open. Refresh
   `docs/reckoner-state.md` if the repo's rules need it.
2. Record in `progress.md` that the build is ready, and list what release still needs.

**Gate 4. Release.** Do nothing until Steve says to release and the release check passes. Then he runs `/ship`.
