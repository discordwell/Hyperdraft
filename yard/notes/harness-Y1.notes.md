# Y1: the scaffold, `yard new`, the skill

2026-12-07. Working notes, appended as I go. Branch yard-new, base 6146f14d (X1 landed).

## Read first
- BUILD.md 0 and row Y1; DESIGN 1.1, 2.1 to 2.3, 4.4, 7.1, 8.1; wave notes 1a, 2a, 3a, 3b, 3c; X1's notes.
- X1's open items for Y1: `pnpm game --game <new id>` typechecks the pack but runs only the fast tests vitest's game
  project names (packages/<list>/test); the scaffold must add a new pack's tests there, or the project must take
  games/*/. lanes.ts derives docs and art from the id (docs/yard/<id>, art-runs/yard-<id>).
- N2's open item: no lane holds docs/yard/<game>/; a game's game.json can add it (`lanes`).
- N4a's open item: `yard new` should call `planFits(planFor(...))`.

## Log
- 18:20 Plan. The scaffold pack imports the engine by path (`../../../packages/core/src/index.ts`, the same from
  harness/scaffold and from games/<id>), so a game's folder is no workspace package: no lock change, and a lane made
  before the game exists runs it with the modules it has. vitest's game project takes games/*/test.
- The runner failed every gate with no registered check (state.ts readVerdicts; N1's test pinned it), and T0 to T3
  have none, so a new game could never pass T0. advance now holds such a gate for the session's judgment
  (`--judged S=pass|fail --why`), a `by hand` row and a decision; N1's test rewritten to the new rule. Dry run 28/28
  (434 s, load 20 to 99).
- 18:35 harness/test/new.test.ts on a toy repository (machine LFS, made-up volume, recorded reading, stand-in proofs):
  6 tests, then 7.
- 18:37 Scratch repository (shared clone of this branch, sparse yard + docs/yard + .claude, a bare shared remote) in
  the scratchpad. Disk plan at the default 458 pictures: 12.8 GiB + 5 GiB floor against 16.4 GiB free: refused,
  1.4 GiB short. Ran with --pictures 40.
- Bug: the pointer proof's `git add` refused a path outside a sparse checkout's cones. Fixed with --sparse; test.
- Bug: after yard new, `pnpm game --game ferry` failed 9 tests: X1's tests pinned the list of games and used 'delve'
  as an unknown id; N5's numbered intake rows from LN1 and counted 197 ledger rows. Starting delve on the trunk
  would have turned pnpm game red. Fixed in the tests (they now read the ledger and gameIds()).
