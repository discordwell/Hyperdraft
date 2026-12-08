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
- 18:58 Scratch ferry: yard new green (proofs: tsc, the text game ran seed 1 to a win in 105 commands, pnpm game
  --game ferry ok in 238 s at load 99 to 204); committed bb85ad93 on the scratch main; four sparse lanes made. Run
  again: "nothing changed", HEAD and tree unchanged. advance: "judge T0 r1 ..."; advance twice: state and journal
  byte-equal. `--judged T0=pass` -> "launch T1 r1 build (first)" with briefs, words lane held by ferry T1.
- Briefs read as a stage agent: no theme, a gate that said "fails until one is", the words lane's loop named as
  wiki:check (lanes.ts runs pnpm game), no word of the parts a new game lacks, and game.json in no lane (T6 could
  not name the art run). Fixed in harness/brief/generate.ts and the scaffold's manifest; stage end's default loop
  now takes --game. Test: a new game's T1, T2, T6, T3 briefs (fails with the game section taken out).
- The trunk checkout (yard-trunk) is on branch yard-trunk, sparse (cones .github/workflows, docs/yard, yard); main is
  the HYPERDRAFT main. So delve's commands pass --trunk yard-trunk. This machine has no lanes.
- Lane measure (scratch, sparse cones yard + docs/yard + art-runs/yard-ferry): 319 MB by du, 254 MB of it modules,
  which pnpm clones from its store (an install moved df by 4 MB). A full lane, as `stage lanes --make` makes it, is
  the whole tracked tree with LFS smudged: 7.8 GiB by git's count (not made: four would be 31 GiB on a volume with
  about 16 GiB free).
- 19:03 Fresh session (claude -p, opus, only the skill, scratch y2) started on a beekeeper theme.
- 19:05 A reading that does not parse now writes nothing (the judge reads before the run is made); test. Only the
  graphics lane holds the new game's art run (the disk plan counts it in one lane).
- 19:06 delve's disk plan on this machine (`yard reap disk --game delve`): 13.0 GiB (458 pictures, the first game's
  count) and the 5 GiB floor need 18.0 GiB; 13.9 GiB free: refused, 4.1 GiB short. The plan counts four lanes'
  modules whole (1.2 GiB), though pnpm clones them.
- Stages with no registered check, so judged by the session: T0 T1 T2 T3 T4 T5 A1 A2 A3 A4 A6 A7 G5 W1 F3 F4 F7.
- 19:09 pnpm game (four-dollars, 4 workers) green in 169 s at load 50 to 120, on the tree as of 19:06.
- 19:09 The fresh session (y2) reached T1's launch: yard new twice (prompt, then reading), the T0 result, its own
  judgment of T0 (a by-hand row) and `launch T1 r1 build`. It passed "Build a YARD game: ..." as the theme, and its
  reading guessed the art stages from bare stage ids; both fixed (skill wording; the judge's stage list names each
  stage). The trunk's branch here is yard-trunk, so the skill now names --trunk.
- 19:15 The fresh session's answer listed what the skill left unclear: "waiting" after a judge line, the expected
  exit 2 of the first call, pnpm's banner before the standing line, the long timeout, where the lanes go, whether to
  commit the run folder. The skill now says each (70 lines). Scratch repositories y1 and y2, their lanes and the
  inbox the fresh session made (~/.yard, which did not exist before) removed.

- 19:13 At 8b26ecce: pnpm game (four-dollars, 4 workers) green in 141 s; N1's dry run 28/28 in 291 s; N2's stage
  tests 25/25; N6's lanes-run 6/6; harness tests 78 (yard new's 9 among them); intake 60.

## Starting delve on the trunk

The trunk's checkout is on branch yard-trunk (sparse: yard, docs/yard, .github/workflows); this machine has no lanes.
After this branch is merged there and `pnpm install --offline` has run, from its `yard/` folder:

1. Save the owner's message (BRIEF 5.16, the second request, as dictated) to a file outside the repository.
2. `pnpm yard new "<theme>" --game delve --trunk yard-trunk --message <file>`: prints the standing line and the
   disk plan, writes the judge's instructions to ~/.yard/inbox/delve/intake-prompt.md, exits 2, writes nothing else.
3. The session writes its reading (JSON, as the instructions say) outside the repository and runs the same command
   with `--reading <file>`. It needs about 5 minutes (pnpm game on delve).
4. `pnpm yard note --game delve --by maintainer --placed T1 "<the maintainer's reading of 5.16>"` for what the
   owner's words do not hold (an original block-world game, none of Minecraft's names or assets).
5. `pnpm yard advance --game delve` prints `judge T0 r1`; `pnpm yard advance --game delve --judged T0=pass --why
   "<what the session read in results/T0/r1/p0.json>"` prints `launch T1 r1 build` with its briefs.

Today step 3 is refused: delve's plan at the first game's 458 pictures is 13.0 GiB, and with the 5 GiB floor needs
18.0 GiB; the volume had 13.9 to 15.7 GiB free during this unit.

## Open
- Every stage with no registered check waits for the session's judgment, a by-hand row: 17 of 32 stages today.
- T6's art checks read `tools/art/check/references/<id>.json`, a check file no theme stage may write.
- The graphics lane's loop is `pnpm gfx`, which draws the first game alone until X5.
- Stage start does not set a lane's cones by stage (F1's art batch works in the gameplay lane, which lacks the art).
- The disk plan counts the lanes' modules whole; pnpm clones them.
- Who commits `yard/runs/<id>/` after advance is not settled (N6).
