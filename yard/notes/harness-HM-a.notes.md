# Harness unit HM-A: notes

Progress log. Continue from the last entry.

- 2026-12-10: started. Base 8fa4e2294 (yard-hm-a). Reading lanes.ts, stage.ts, state.ts, scaffold/lanes.ts, cmd.
- Baseline (TMPDIR=yard-hm-scratch/a/tmp): harness 310 pass; stage 52 pass; lanes-run 24 pass; briefs 71/74: two
  fail only because the temp folder is under home (the brief writes worker.md home-relative, the tests compare raw),
  and `names the ledger rows bound to its stage` fails at base: it holds four-dollars' briefs to every row, game:beast's
  LN12 rows included. Both are brief/test fixes (mine).
- Live (read only): <common>/yard/lanes.json has the shared four in `worktrees`; lanes/gameplay.json held by beast T2,
  graphics by delve T6, words free (last beast T1), harness none. Lanes are sparse; graphics holds art-runs/yard-delve.
  du: gameplay 629M (466M modules), graphics 1.7G (374M modules + 62M client modules, 473M art run, 272M loops cache,
  45M client dist), words 495M (334M modules), harness 313M (248M modules).

## Plan

1. Lanes keyed by (game, kind). Record `<common>/yard/lanes/<game>/<kind>.json` IS the lane: its worktree path and
   what holds it; written only by that game's runner. lanes.json keeps the machine's settings and `folder`, where a
   game's lanes are made: `<folder>/<game>/<kind>`, sparse, at the stage start that first needs it, installed.
   Spares: `<common>/yard/spare/<kind>.json`, worktrees no game holds (the shared four that were free), taken by the
   first game that needs a lane. Legacy (lanes.json `worktrees`, lanes/<kind>.json) is read in memory; any write adopts
   first; `pnpm yard stage lanes --adopt [--dry]` is the one-time command. A lanes lock (sync) for adopt, claim, make.
   The trunk lock stays the one trunk serialiser.
2. Seat scratch: `<folder>/<game>/scratch/<stage>/r<round>/p<part>/<seat>`, named by head.md's {{scratch}}, made by
   writeBriefs. Fallback without lanes: tmpdir/yard-scratch/<game>.
3. `yard check` with no --runs, run in a lane, writes its verdicts to `<folder>/<game>/scratch/checks`, reading runs as
   before.
4. RunState.back (live send-back), set by sendBack, cleared when every stage it moved is done; derived from the
   journal for a state written before it. backSection reads it; reopen/stepBack keep a following stage following.
- 2026-12-10: committed 09941683f (lanes per game, adopt, scratch, check verdicts outside the lane); game-lanes.test.ts 7 pass; briefs 75 pass. Next: lanes-run test texts, item 4, DESIGN, scratch CLI test.
- merged origin/yard-trunk (b10507d21: the trunk's own scoped-rows briefs test taken over mine). Committed DESIGN (fee9ac4cf).
- s3 runs (after the merge, before the spare-cones fix): stage 61 pass, lanes-run 24 pass, dryrun 28 pass, machine 42
  pass, briefs 76 pass (after reverting an F5 wording that broke the stage text's page limit), harness 310/311 (the
  live-games lint caught live game ids in game-lanes.test.ts; renamed to hollow/warren). s4: harness, stage, typecheck
  running; then pnpm game four-dollars and stub at 2 workers.
- DEFECT found by the two-ends test (red 4/4): the trunk lock (and my lanes lock, and the job lock) let two in. A
  waiter read the file between create and pid write, took "" for a dead holder, removed it; release removed any lock.
  Fixed with lanes.ts tryLock/createWhole/unlock (link a whole file into place; break a dead lock only under a breaker
  and only while unchanged; release only one's own). Commits 5a5eeec58, then the job lock. Lock test red on old code
  2/2, green 4/4.
- Final at 535c0e127 (+docs): typecheck 31 clean; harness 311, stage 62, lanes-run 24, briefs 76, dryrun 29, machine 42; pnpm game four-dollars 38/38 240 s and stub 34/34 248 s at 2 workers (after git lfs pull of art-runs/yard-noir/review/b-quiet, pointers in this sparse worktree). Report: yard/notes/harness-HM-a.md.
- Re-verified at a32267259 (words build merged clean): typecheck, harness 311, briefs 76, dryrun 29, pnpm game four-dollars ok 272 s, stub ok 284 s.
