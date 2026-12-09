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
