# Wave new: X1 and Y1 checked and integrated

2026-12-07. The integrator's working notes, appended as I go. Branch yard-new, base de8dadf0, head at start 9cb78f9f.

## Log
- Start. origin/yard-trunk has moved by two commits past the base: 1ed0812c (L1, pnpm game inside its budget: the
  loops' step lists) and d2e69ebd (D2, packages/lint and story.ts). No notes/harness-wave-3d.md on it, but L1's
  step lists are there, so the loop files are resolved now (L1's steps, this branch's --game).
- 19:19 X1's check at the unit's head 9cb78f9f: `trace.ts --workers 2` identical (101 items, 0 differ, 86 s, load 20).
- Read Y1's code. Gaps seen before planting: new.test.ts uses stand-in proofs, so proveCompiles/provePlays/proveLoop
  run in no test; harness/scaffold/test/pack.test.ts runs in no config of this repository (harness/test's config
  takes harness/test/*.test.ts only; the root `game` project takes games/*/test); the absolute-path refusal has no
  test of its own. sim/test/game-arg.test.ts' lint catches NOIR and content imports, not manifestOf(DEFAULT_GAME).
- 19:20 Merged origin/yard-trunk (fefb1b1a). Conflicts in loops/game.ts, loops/soak.ts, vitest.config.ts only:
  L1's step lists kept (game.ts' wiki:check step is gone, its checks are packages/wiki/test/build.test.ts in the fast
  tests, so X1's `needs: "wiki"` step went with it), --game read once as X1 had it (forGame; the census's --game),
  games/*/test added to L1's fast and slow file lists. tsc harness, loops, lint, tsconfig.test.json clean.
- 19:21 X1 plant 1, coverage.ts reading manifestOf(DEFAULT_GAME): tsc and every X1 test green. Missing test.
- 19:23 X1's check, every sim command on probe and anchor at the smallest sizes under a loader trap that fails an
  import of another game's pack (scratch sweep.ts): no command loaded another pack. probe: 19 ok; loops exit 1 on
  its own verdict (the probe's energy loop); sim-bench and build-value refuse (no STAND-IN bench), calibrate (no
  --record), trace (no trace). anchor: 23 ok; calibrate and trace refuse. fit needs --samples 2 (my args): rerun
  alone on probe, ok in 12 s with --race off --census-runs 1. The sweep's default outputs (out/fights-dev-0-2.json,
  spread-..., bench-starter.json, forks-anchor, forks-probe) removed. Found: fights, sim-spread, sim-bench, sim-ab,
  sim-runs and coverage name their default output by pool and size, not game, so --game anchor writes the same file
  a Four Dollars run would. No code reads them; left open.
- 19:25 Y1 plants:
  - scaffold pack with a type error: tsc -p harness fails (a pnpm game step). Caught.
  - scaffold pack importing ../../run/lanes.ts (resolves from harness/scaffold, not from games/<id>): tsc harness
    and new.test.ts green. Missing test: harness/test/scaffold.test.ts writes gameFiles into a scratch tree shaped
    like the repository (links to package.json, packages, node_modules, the base config) and runs tsc -p there; it
    fails naming the import. harness/test's config now also runs harness/scaffold/test/pack.test.ts, which ran in no
    config of this repository.
  - no LFS lines for the art folder: 4 of new.test.ts red. Caught.
  - a second yard new appending to the journal: "run again" red (HEAD moved). Caught.
  - the home folder written into brief.md: 4 red (the refusal fires). Caught. The refusal itself taken out: 9 of 9
    green. Missing test: a reading whose rule names a file under the home folder; yard new exits 1, names
    rows.json, commits nothing. Red with the refusal out, green with it.
- 19:27 X2 plant 2: games/probe/game.json pointing at a missing pack: 7 red; a misnamed export: 3 red. Caught.
- 19:29 packages/sim/test/game-arg.soak.test.ts (+ fixtures/game-trap.ts): every sim command on probe under the trap.
  Red on plant 1 naming the noir pack; green without it, 55 s at load ~20. forks --cached makes its empty output
  folder; the test removes it when it made it.
- (correction: the 19:27 line is X1's plant 2, not X2's.)
- 19:31 Scratch game as a new session with only the skill: a shared clone of this branch (723d0150 + 5ce95d70),
  sparse (yard, docs/yard, .claude), branch main, a bare scratch remote; theme "a ferryman who carries the dead across
  a river of lanterns", id lantern-river.
  - `pnpm yard new "<theme>" --game lantern-river`: the standing line, the disk plan, then refused: 12.8 GiB and the
    floor need 17.8 GiB, 12.4 GiB free, 5.4 GiB short. The skill gives --pictures only when the owner sized the game,
    so a new session stops here and must ask; with --pictures 40 it went on (2.4 GiB and the floor, 7.4 GiB).
  - Second call: exit 2, the judge's instructions in ~/.yard/inbox/lantern-river/intake-prompt.md (154 lines).
  - With my reading (one remark, an example): folder, run, LN1, 2 + 15 art lines, the test picture an LFS pointer,
    tsc ok, the text game won in 105 commands, pnpm game --game lantern-river ok in 111.7 s (L1's loop, the pack's
    test in the shared `game` project), one commit on main, four sparse lanes of 304 MB each. 126 s.
  - Run again: "nothing changed", HEAD the same, the tree clean.
  - advance: "judge T0 r1 ... Read its result (run/results/T0/r1/)": a path no one has; fixed to
    yard/runs/<id>/results/... . --judged T0=pass: "launch T1 r1 build (first)" with five briefs.
  - The briefs (architect read in full): the theme quoted, the folder, the parts the manifest lacks, the scaffold
    named a stand-in, the session-judged gate, no number, no machine path in the run folder. Two faults: the words
    lane's loop line said pnpm game runs wiki:check (L1 moved it; fixed), and T1's architect under the `build` shape
    is told to "write the types and function signatures", a build text on a research stage: no stage text exists
    yet (the acceptance run writes them), left open.
  - Removed: the scratch repository, remote and lanes (1.2 GB), ~/.yard (which did not exist before).
- 19:37 to 19:44 at d8f154bd, 4 workers, load 120 falling to 50: pnpm game four-dollars ok 94.3 s (3426 fast tests in
  180 files, harness tests 83), anchor ok 104.5 s, probe ok 89.4 s; trace.ts --workers 2 identical (101 items, 84 s);
  ledger check exit 0, pending 120.
- Ledger: 12 rows pending on Y1. L4, L12, L137 moved to defaults (scaffold.ts, new.ts, new.ts); pending 117. The other
  nine wait on defaults that are in neither the scaffold nor its brief (one enemy, no rare, no introduction) and L16
  on games/four-dollars/brief.md, which does not exist.
- BUILD.md rows X1 and Y1: "Done in wave new", as N4a's row has it.
- delve's T1 was run by hand on the design branch (5b82ec2f, docs/yard/delve/research/), not on the trunk. Recorded
  in the wave record's open list and the start commands.
- 19:47 game:soak --workers 4 started at 3cc6c51c (BUILD.md edited, uncommitted), then pnpm game again.
- 19:55 game:soak --workers 4 ok in 607.1 s (load 20 to 55); pnpm game four-dollars ok 73.8 s at load 30.
- 19:50 to 20:17 fit on the anchor under the trap, small flags: no trap, table written, 1562 s on one worker.
- Wave record written: notes/harness-wave-new.md. Commit, then push yard-new.
