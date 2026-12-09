# Harness HC, the runner, the graph and the jobs: running notes

Appended as I go. Continue from here if this file exists.

## 2026-12-08, start

- Read worker.md, the referee's report (stage-texts-referee.md) and stage-texts.notes.md. No notes file existed.
- Asks this unit closes: 1 (jobs), 2 and 3 (lanes), 4 and 10 and 5 (graph), the machine-fault halt, 9 (blind pair),
  the disk recheck at art launch, 12 (small ones).

## Item 2, lanes: done (b6b3b40d)

- lanes.ts: graphics gets `<game>/client/**`; harness gets `yard/packages/shell/**`.
- guard.ts: `lanesAtEnd` reads the manifest's lanes at the head (end) and the worktree (checkpoint) as well as at the
  base, keeping only additions inside the game's own folder.
- asks.ts: an ask may carry `path`; head.md's ask line names it, and says the shell is the harness's.
- The scaffold's brief table has a `client/` row. The manifest's `lanes` do not repeat `client/**`: lanes.ts gives it
  to every game, including the two made before.
- Tests: stage.test.ts "a game's client and the shell" (2), asks.test.ts "an ask that names a file".

## Item 3, the graph: done

- G4 work [solo, look-fix]; F1 [author, art-batch, solo, look-fix]. The solo seat at those stages is `wire` (cast.ts
  `wire`, roles.ts duty `wire`). Text: `G4.wire.md` (new); G4.md rewritten (lookers read the wired screens; the fixer
  keeps the wiring whole); F1.md lists four parts.
- graph.ts `ROLE_SHAPE` = { critics-revision: several }; state.ts workFor reads it. A3.md's fix line points at
  A3.judge.md and A3.revise.md; A3.revise.md has the revise seat write into the content and run the integrator's checks.
- state.ts `freshWork`: a stage pending at round 1, never started, takes the graph's work (journal row `graph|<id>|...`),
  so delve's G4 and F1 get the wiring seat. advance.ts calls it first.
- F5: both screen checks unregistered there; registry.ts refuses a `screen.*` check registered on a stage with no
  graphics lane (plant in registry.test.ts). F5.md's gfx sentence replaced.
- G2.md, G5.md: the shell is the harness lane's; asks name its file.

## Item 4, machine faults: done (4f75e691)

- stage.ts: a loop over budget is `machine.loaded` when the bench read capped, `machine.lock-wait` when its whole wait
  for the worker lock passed the forgiven cap (LaneConfig `lockWaitCap`, seconds, for tests); `lane.install` was there.
  `MACHINE_FAULTS`, `machineOnly`.
- advance.ts gate(): an end refused by machine faults alone halts (`machine`), hold `MACHINE_HOLD`, stage stays gating,
  no fix round; the halt names `--regate <stage> --why`. regate() lifts a machine halt and reads the gate again.
- Tests: stage.test.ts (two), lanes-run/machine-halt.test.ts (scratch repo, DryRun).

## Item 6, the disk at an art launch: done

- run/art-disk.ts `artDiskNow` (the catalog's `diskAt` at the art plan's figure; the run's own plan while the content
  is the scaffold's); advance.ts `artDiskAtLaunch` halts `disk-floor` before any launch line when short. Only for a run
  with a disk plan (`yard new` writes it; dry runs have none).
- Test: harness/test/art-disk.test.ts.

## Item 1, the jobs: done (7d9f1c24)

- harness/jobs: common.ts (game read, workers, start budget `job.start-hours`† new in LIMITS, intervals, the fitted
  policy at `players/run-policy.json`), step.ts (a command at one head, recorded, exit 0), head.ts (steps at one head,
  head read first and last), ladder.ts (rungs, chunks of confirm seeds on hard, fold).
- A2: the pilot (t2 on the game's fitted table, else prior) on dev seeds, card use; refuses the per-action scored count
  (lacks a choice log from the turn search). A5, F2: the ladder; the reference's two rungs refused when the game has no
  fitted table. J1: loops, build, full, variants loaded; refuses the art top-up and the browser model pilot. F4: per
  variant soak + random/greedy runs both difficulties + the shell's save tests; refuses gfx per variant and the
  breakers' blind reading. F6: loops, `yard check --all` into the run's folder, build, full; refuses the frozen
  scorecard (`yard status --for final` not built) and the before-and-after reading.
- cmd/job.ts: spec `lacks` (bill line "refused, not measured here", result `job.lacks`); JobCtx `runs`.
- Decision: "refuses" read as refusing the part, by name, and running the rest, so no stage is held for a missing tool.
- Texts: A2 (refused count; `--write .../players/run-policy.json`), J1, F6, F4 (the job's refusals).

## Item 5, the blind paired test: done (d24048c7)

- run/blind.ts: `flattened` (every `{base, per, of}` per -> 0 and every gainGrit n -> 0 in cards and relics),
  `inflated` (the starter deck's first damage card: amount = 10 x the largest enemy hp, cost 0, both faces), `plant`
  (builds under `b-xxxxxxxx` names in ~/.cache/yard/blind/<game>/ or YARD_BLIND_DIR; key sealed there, its sha256 in
  `run/blind/<stage>/r<n>/builds.md`), `unblind` (checks the hash, writes key.json).
- advance.ts `plantBlindPair`: at a `play` launch whose cast has breaker seats. DryRun gives a blindDir of its own.
- packages/players/bin/session.ts: `new --build NAME`; the run folder keeps `build.json` with the name alone.
- cmd/blind.ts: `yard blind unblind|plant`. A7.md: breakers read `run/blind/A7/`; the triage unblinds first.
- Tests: harness/test/blind.test.ts (first game and the stub shell game; session plays a build).

## Item 7, the small ones

- Done: `yard owner-runs` defaults to `games/<game>/players/strategy.json` (`strategyPath`, tested inside the gameplay
  lane); `pnpm discover --game <id>` (packages/discover/src/game.ts `gameRefOf`, test game-ref.test.ts); A3.md, A5.md.
- Not done, the archetype flag: a card's archetype is core's fixed union of the first game's names (content.ts
  `Archetype`), and the sim's flag matches the first game's symbols; a second game's tags live only in its plan, with
  no card-to-tag map. That needs core's content shape first, which another unit is changing now. Not a few lines.
- Not done, `Example.teaches`: core's example type holds numbers, and the wiki maps them to the first game's rules
  (packages/wiki/src/model.ts, site/pages.ts). A game's own rule ids change the type and the wiki's rule links: W1's
  first unit (the wiki takes a game's rules). Not a few lines.
- Fix found on the way: advance.ts imported packages/ directly; the brief runner's mirror of advance could not load
  it (c6591a75). Its imports stay inside harness/.

## Finish

- Merged origin/yard-trunk (660a33d0): one comment conflict in loops/game.ts (the budget line), both sides kept.
- The runner's dry run caught the blind plant printing "planted already" on a second advance (an advance run twice
  must print the same): fixed, the line is read from the key either way. Dry run 28 of 28 after.
- tsc clean (harness, players, discover, sim, core, loops, tsconfig.test). Tests green: harness 148, stage 47,
  lanes-run 13, brief 68, machine job and disk 22, dry run 28.
- check-files.txt: harness/run/art-disk.ts and harness/run/blind.ts added.
- yard/notes/harness-HC.md written for a stage's author.
- pnpm game --game four-dollars --workers 2: ok in 777.7 s (fast tests 3607 passed; the machine's lock was busy).
