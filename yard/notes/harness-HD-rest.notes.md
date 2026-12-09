# Harness HD, the checks and the walk: running notes

2026-12-08. Branch `yard-hd`. My part: the wiring check (1), the whole-game record's bound (2), the players' gates
(3), the dry run on sparse lanes (4), `yard status --for final` and a variant flag on `pnpm gfx` (5), one tuning on
screen (6). Another builder holds harness/readers and the reader stage in this worktree.

## Progress

- Started. Read HC-check and HC.
- Item 2 done: graph.ts `heldActs(stage, of, plan.built)`; `Plan.built`; `Ctx.stage` (yard check passes it);
  whole.ts record `held`, `runFaults(r, held)`, `heldText`; recording-replays reads it and fails a record held to
  fewer acts than its stage; loops/whole.ts `--stage`, pickSeed against the bound; J1/F6 jobs pass `--stage`;
  plant `screen.whole-held-short`; J1.md and F6.md say it. At every act a run must now win in the last act (a death
  there stops inside a held act); before, a loss in the last act passed.
- Item 1 done: `screen.wired` (G4, J1, F1, F6) over the held acts: a frame tagged `case:<id>` for every encounter
  (from the frame facts' index, so of the build drawn), and every kept final (`<art run>/final/<style>/`) of those
  acts asked of the art table by the shell's rule (`packages/shell/src/art/names.ts` `callOf`) and loaded from its own
  file. Shell: `encounterTag` (page.ts), `ArtTable.hero`. Scaffold: frames tagged by case + one frame per case;
  `FINALS`/`HERO_ART` in art.tsx. Plants: `screen.wired-no-finals`, `screen.wired-no-frame`. G4.wire.md says it.
- Item 4: the dry run's lanes are made by `ensureLanes` (sparse; the art run in the graphics lane alone), and an
  art batch's stub paints a picture into the art run. Plant: `primaryOf` undone to the first lane: the dry run fails
  in 102 s with HC's error (`git add ... art-runs/yard-probe ... outside of your sparse-checkout definition`). Restored.
- Item 3 done: `players.ladder` (A5, F2) and `players.pilot` (A2) gates read the stage's latest job result in the
  runs folder (`Ctx.runs`, from `yard check --runs`). Ladder: missing/halted/unfinished/refused, no reference rung,
  a rung short of the bill's seeds or a bill off the confirm seeds, a rung below the one under it beyond its
  interval. Pilot: missing/halted/unfinished, runs short of the bill, capped runs (A2's fold now keeps `capped`), a
  non-junk card drawn at least once a run and never played; the job's known refusal is listed, not failed. Plants:
  `players.ladder-inverted`, `players.ladder-refused`, `players.pilot-stalled`.
- My dry-run plant (primaryOf undone) stood in the shared tree when the readers builder committed lanes.ts in
  e2d877ef and pushed it. Restored in d0ff97c7. Plants go in scratch copies from now on.
- Item 6 done: manifest `inTuning` (core manifest.ts); the shell's new-run page offers the tunings only when the build
  says the game is in tuning (vite define VITE_YARD_IN_TUNING, Store `inTuning`); `?variant=` still loads one.
  `screen.one-tuning` (G2, G4, J1, F1, F6) reads the new-run page's facts (version 2) and fails a `variant-*`
  control on a game not in tuning; plant `screen.tuning-selector`; ledger row B5.19-one-tuning. F4.md and the F4
  job say the variants are the harness's tests.
- Item 5b left: a variant on `pnpm gfx` is not a few lines: the frames are states the client scripts from the base
  pack (`FrameSource.scripted` takes no variant), so `?variant=` on the frames pass would still draw the base. The F4
  job's lack now says that.
- Fixed in passing: the shell's no-game lint matched the first game's new title inside "other mark" (base failure);
  titles now match as words, with a regression line.
- Item 5a done: `pnpm yard status --for final --game <id> [--runs] [--json]` (run/scorecard.ts): the grade
  (state.ts gradeOf) first, then every band of F3's last verdicts, value, interval, seeds, player, difficulty, near an
  edge within its own interval's half-width; core bands that decide marked; a reading not on `seeds.frozen` or none
  exits 1. F6's job runs it as a step and no longer refuses it. F6.md names it (my hunk staged alone: the readers
  builder has an uncommitted hunk in the same file).
- Runs: pnpm full stub green (85 s), bench green (158 s); `yard check --check screen.recording-replays --game stub`
  pass, its evidence "held act 1 of 1". tsc clean. Stage tests 48, lanes-run 14.
- The first green dry run failed one test: the trunk was ahead of the remote from G1 on. The stub art batch's
  pictures made every push need the art store's token, and the scratch config names no `renew`, so each end left the
  push pending (push.no-renew) and the run went on: designed ("the next stage end pushes it"), but a run with no
  renew never pushes once pictures enter, and nothing halts. Reported, not changed. The dry run's sparse lanes now
  name a renew that always succeeds.
- Dry run green on sparse lanes: 28 of 28 in 503 s.
- `pnpm gfx --game stub` green (21 frames, 105 facts files). On those facts: `screen.wired` pass, 3 of 3 encounters
  framed, no art run named; `screen.one-tuning` pass, 5 pages of the new-run page, no tuning offered.
- pnpm game --game four-dollars --workers 2: ok in 1281 s (fast tests 3608 passed after waiting for the worker lock; harness tests 178; screen 108; briefs 68). (Before the trunk merge.)
- Merged origin/yard-trunk (X4b, the mechanic contract; 18 commits) with no conflict. At the merged head: tsc clean;
  screen 109, shell 218, briefs 68, jobs + players + scorecard 35, stage 48, lanes-run 14, dry run 28 of 28 (916 s);
  pnpm full stub green (155 s) and bench green (191 s); pnpm game --game four-dollars --workers 2: 37 of 38 steps
  green in 954 s (fast tests 3635, harness 186); the one red, harness/stop/test/restart.test.ts "a finished run: the
  owner is told once", read nothing in time under load and passes alone, 67 of 67, twice.
