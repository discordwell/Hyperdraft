# Wave new: X1 and Y1 checked and integrated

2026-12-07. The integrator's record for two units of `docs/yard/harness/BUILD.md`: X1 (wave 2, a game argument
everywhere and the manifest) and Y1 (wave 5, the scaffold, `yard new` and the skill), built on branch `yard-new` from
trunk de8dadf0, so that the second game (working id delve, BRIEF 5.16) is started by the harness. The trunk's L1 and D2
are merged in. Working notes: `notes/harness-wave-new.notes.md`. The builders' notes: `notes/harness-X1.notes.md`,
`notes/harness-Y1.notes.md`.

| Unit | Commits |
|---|---|
| X1, a game argument everywhere | de9c3426, 21e76267 (notes 32e99326, 6146f14d); the integrator's test 5ce95d70 |
| Y1, the scaffold, `yard new`, the skill | 3ce15637 to 9cb78f9f (17 commits); the integrator's tests and fixes 723d0150, d8f154bd |
| The trunk's L1 and D2 | merge fefb1b1a |

## What landed

**X1.** A manifest for each game, `games/{four-dollars,anchor,probe}/game.json`, read through one function,
`readManifest` in `packages/core/node/manifest.ts`; its shape, `--game` reading and `needPart` are in
`packages/core/src/manifest.ts`, which keeps no platform access. An unknown id is one error that lists the known ones.
Every sim command, both gameplay loops, the graphics loops, the wiki and players commands, the text game and the
harness's `check`, `owner-runs` and `art` take `--game`. A game that lacks a part (wiki, client, trace, the STAND-IN
bench's cases, a players' record) gets a message naming it; a command that needs the part refuses, and no command
falls back to Four Dollars. Outputs that are Four Dollars' (the run policy table, the build model, the players'
record, the hand run) are never written for another game.

**Y1.** `pnpm yard new "<sentence>" --game <id>` is stage T0: intake of the owner's message (exit 2 and the judge's
instructions in `~/.yard/inbox/<id>/` until the session gives a reading), the game's folder from
`harness/scaffold/` (manifest, brief, TypeScript project, the scaffold's pack and its test, marked as scaffold three
ways), the run folder, the art folder's ignore and LFS lines, a test picture proved an LFS pointer, the pack's proofs
(tsc, a whole run in the text game, `pnpm game --game <id>`), T0's result, one commit on the trunk, and four sparse
lanes when the machine has none. Its first line says where the player stands; the disk plan is printed and refuses
under plan plus floor. Run again, it changes nothing. A gate with no registered check waits for the session's
judgment (`advance --judged`), a `by hand` row: 17 of 32 stages today. `.claude/skills/yard/SKILL.md` is the session's
whole procedure.

## The merge with the trunk

`origin/yard-trunk` had moved by L1 (1ed0812c, `pnpm game` inside its budget) and D2 (d2e69ebd, `packages/lint` and
`games/four-dollars/bible/story.ts`), merged at fefb1b1a. `notes/harness-wave-3d.md` was not on it yet, but L1's step
lists were, so the loop files were resolved then; the record landed after (42dfded6, notes alone) and is merged at
4b8fe507. Three files conflicted:

- `loops/game.ts`: L1's step list (both fast projects with sweeps skipped; no `wiki:check` step, whose checks are now
  `packages/wiki/test/build.test.ts`; `packages/lint` typechecked) and X1's `--game`, read once, with `forGame` (a
  step a game lacks the part for is listed as not run; the game's pack is always typechecked). X1's `needs: "wiki"`
  step went with L1's removal of the step.
- `loops/soak.ts`: L1's steps (slow tests, the trace gate apart, the census then the sweeps, `--lab`) and X1's
  `--game`, handed to the census.
- `vitest.config.ts`: L1's projects, with `games/*/test` added to the fast and slow files (Y1's, so a new game's pack
  test runs in `pnpm game`).

## The checks, as BUILD.md words them

| Unit | BUILD.md line | Result |
|---|---|---|
| X1 | The trace digest is unchanged for Four Dollars | Pass: `trace.ts --workers 2` identical (101 items, 0 differ) at the unit's head 9cb78f9f (86 s, load 20) and at the merged head d8f154bd (84 s) |
| X1 | Every sim command runs with `--game anchor` and `--game probe` | Pass. Every command at its smallest size, one at a time on one worker, under a loader hook that fails any import of another game's pack: no command loaded one. The 23 commands of `packages/sim/bin`: on the probe 18 play it; `loops` exits 1 on its own verdict (the probe's energy card loops); `sim-bench` and `build-value` refuse ("probe has no STAND-IN bench"), `calibrate` ("give probe's with --record"), `trace` ("probe has no trace"). On the anchor 20 play it, and so does `fit` with the same small flags (one round, wrote its table to a scratch folder; 1562 s on one worker, the anchor's rollouts being slow); `calibrate` and `trace` refuse as above. On the probe `fit` ran with `--samples 2 --race off --census-runs 1` (12 s) |
| X1 | `pnpm game` runs with `--game anchor` and `--game probe` | Pass at d8f154bd, 4 workers, load 50 to 120: anchor ok in 104.5 s, probe ok in 89.4 s, each with its pack typechecked |
| Y1 | `yard new` makes a folder whose pack compiles, plays in the text game and passes `pnpm game` | Pass on a scratch game (below): tsc clean; the text game won seed 1 in 105 commands; `pnpm game --game lantern-river --workers 4` ok in 111.7 s, the pack's own test in L1's shared fast project |
| Y1 | The art folder's ignore and LFS lines are added and a test picture is a pointer | Pass: 2 lines in `.gitignore`, 15 in `.gitattributes`; the test picture staged as a pointer (size 70) and removed |
| Y1 | The disk plan is printed | Pass. At the default 458 pictures it refused on this volume: 12.8 GiB and the 5 GiB floor need 17.8 GiB, 12.4 GiB free |
| Y1 | The first line says where the player stands (4.4) | Pass: "The player stands nowhere yet: no go line has been read (the check players.go, BUILD.md Q4b, is not built); this run will end complete, untuned unless the players' units land first." |
| Y1 | A fresh session with only the skill reaches the first launch line, which needs the lanes made first | Pass, with one stop on the way (below). The builder also ran a headless session given only the skill to T1's launch line |

**The scratch game.** A shared clone of this branch at 5ce95d70, sparse (`yard`, `docs/yard`, `.claude`), on `main`,
with a bare scratch remote; the session followed the skill's words alone. Owner's sentence: "Build a YARD game: a
ferryman who carries the dead across a river of lanterns." Id `lantern-river`.

1. `pnpm yard new "<theme>" --game lantern-river`: the standing line, the disk plan, refused (5.4 GiB short). The skill
   names `--pictures N` only for a game the owner sized, so a session with only the skill stops here and asks. With
   `--pictures 40`: exit 2, the judge's instructions (154 lines) in the inbox.
2. With the reading (one remark, an example, stages T1, T2, T6): everything above, one commit on `main`, four sparse
   lanes of 304 MB each, in 126 s. Run again: "nothing changed", the same HEAD, a clean tree.
3. `pnpm yard advance --game lantern-river`: `judge T0 r1`. With `--judged T0=pass --why "..."`: `launch T1 r1 build
   (first)` with its workflow line and five briefs.
4. The architect's brief, read in full: the theme quoted from `run.json`, the game's folder, the parts its manifest
   lacks, the scaffold named a stand-in, the gate judged by the session, the owner's rows and lines for T1, no number,
   no path of this machine in the run folder.

Removed afterwards: the scratch repository, its remote and lanes (1.2 GB), and `~/.yard`, which did not exist before.

## Plants

| Unit | Plant | Before | Now |
|---|---|---|---|
| X1 | `coverage.ts` reads `manifestOf(DEFAULT_GAME)` in place of `manifestOf(gameArg(...))`: the fire census plays Four Dollars under `--game probe` | Green: tsc and every X1 test (the lint in `sim/test/game-arg.test.ts` catches a game constant or a content import, not a fallback through the manifest) | Red: `packages/sim/test/game-arg.soak.test.ts` runs every sim command on the probe under `fixtures/game-trap.ts`, a loader hook started with `--import` that fails an import of `content-noir` or `content-anchor` on any thread; it names `coverage: ... loaded .../content-noir/src/index.ts`. About 55 s on one worker, in the soak |
| X1 | `games/probe/game.json` names a pack module that does not exist | Red: 7 tests (manifest, loops, sim) | |
| X1 | `games/probe/game.json` names an export the module lacks | Red: 3 tests | |
| Y1 | The scaffold's pack has a type error | Red: `tsc -p harness`, a step of `pnpm game` | |
| Y1 | The scaffold's pack imports `../../run/lanes.ts`, which resolves from `harness/scaffold/content` and not from `yard/games/<id>/content` | Green: tsc and `new.test.ts` (its proofs are stand-ins); every later `yard new` would fail its first proof | Red: `harness/test/scaffold.test.ts` writes the scaffold as `yard new` does into a scratch tree shaped like the repository (links to `package.json`, `packages`, `node_modules`, the base config) and runs `tsc -p games/scratch`; it names the import |
| Y1 | No LFS lines for the art folder | Red: 4 of `new.test.ts` | |
| Y1 | A second `yard new` appends to the journal | Red: "run again, it changes nothing" | |
| Y1 | The home folder written into `brief.md` | Red: 4 tests (the refusal to commit fires) | |
| Y1 | The refusal to commit a machine path taken out | Green: 9 of 9 | Red: a reading whose rule names a file under the home folder; `yard new` exits 1, names `rows.json`, and commits nothing |

Also found: `harness/scaffold/test/pack.test.ts` ran in no config of this repository, only in a game made from it, so a
scaffold that compiled and never ended a run would fail at the next game's start. `harness/test`'s config now runs
it.

## Fixed on the way

- The judge line said "Read its result (run/results/T0/r1/)", a folder no one has: it now names
  `yard/runs/<id>/results/<stage>/r<n>/`.
- The words lane's brief said `pnpm game` runs `wiki:check` once the game names a wiki. Since L1 the wiki's checks are
  `packages/wiki/test`, which build the first game's wiki; the line now says so and names
  `pnpm wiki:check --game <id>` for a game's own.

## Ledger rows

`pnpm yard ledger check` exits 0. Pending: 117, down from 120 (D1 36, Z2 22, Z1 12, Y1 9, X5 8, M2 5, Q6 5, S2 5, N4b 4, Q4b 4, R1 2, X4 2, E3 1, U0 1, V1 1). Held by prose alone: 10. X1 held no row.

| Row | Was pending on | Now | Why |
|---|---|---|---|
| L4 | Y1 | default, `harness/scaffold/scaffold.ts` | `yard new` writes each game's pack as typed content on the shared packages, by path |
| L12 | Y1 | default, `harness/cmd/new.ts` | A game starts from one sentence through `yard new`; the scratch game reached T1's launch line through it |
| L137 | Y1 | default, `harness/cmd/new.ts` | `yard new` writes the three default stops to `run.json`, `--stops none` none; `run/state.ts` reads them |

Nine rows stay pending on Y1, because their defaults are in neither the scaffold nor its brief: L8, L24, L42, L50,
L109, B5.14-office, B5.14-rarity-boss, B5.15-shuffle-marks ("with its example": the scaffold has one enemy, no rare,
no introduction), and L16 (`games/four-dollars/brief.md` does not exist).

## The loops at the merged head

| Loop | Result |
|---|---|
| `pnpm game`, 4 workers, at d8f154bd | four-dollars ok in 94.3 s (3426 fast tests in 180 files; harness tests 83, the scaffold's pack test among them); anchor 104.5 s; probe 89.4 s. Load 120 falling to 50 |
| `pnpm game:soak --workers 4`, at 3cc6c51c with BUILD.md's two rows | ok in 607.1 s at load 20 to 55: slow tests 16 files, 57 tests, the new sim soak test among them; the trace gate (2 files); the census at the small size; the sweeps; the dry run 28; stage 25; lanes-run 6; machine 39. L1 measured 6 minutes on about 8 workers |
| `pnpm game`, 4 workers, the same tree | ok in 73.8 s at load 30 |
| `trace.ts --workers 2` | identical at 9cb78f9f and d8f154bd |
| `pnpm yard ledger check` | exit 0, pending 117 |

## Open

- **delve's disk plan does not fit this volume.** At the first game's 458 pictures: 12.8 GiB and the 5 GiB floor need
  17.8 GiB, and the volume had 12.4 GiB free today. The plan counts the four lanes' modules whole (973 MB), though
  pnpm clones them. Either space is freed (deleting data is the owner's yes) or the game is sized with `--pictures`.
- **delve's T1 was run by hand** on the design branch (5b82ec2f, `docs/yard/delve/research/`, ten files), which is not
  on the trunk. Merged into the trunk before `yard new`, it is in the T1 agents' inputs ("its documents in
  `docs/yard/delve/`"). The harness has no command that adopts a stage done outside it.
- 17 of 32 stages have no registered check and wait for the session's judgment, each a `by hand` row.
- No stage texts exist (`harness/stages/`): T1's architect, under the `build` shape, is told to write types and
  function signatures, which is the build text on a research stage. The acceptance run writes the stage texts.
- After L1, `pnpm game --game <id>` runs no check of a game's own wiki: the wiki's tests build Four Dollars', and
  X1's `needs: "wiki"` step is gone. Moot until a second game has a wiki (X5).
- T6's art checks read `tools/art/check/references/<id>.json`, a check file no theme stage may write. The graphics
  lane's loop `pnpm gfx` draws Four Dollars alone until X5.
- The bots play every game by Four Dollars' run policy table and `EVAL_WEIGHTS`. A third game has no STAND-IN bench,
  trace record or players' record until it records its own.
- The default outputs of `fights`, `sim-spread`, `sim-bench`, `sim-ab`, `sim-runs` and `coverage` are named by pool
  and size, not game, so another game's run writes the file a Four Dollars run would. No code reads them.
- D2's story checks keep a table of their own keyed `four-dollars` (`harness/checks/story/run.ts`) that the manifest
  could hold.

## For the join branch

The retune changes `packages/sim`, whose commands gain `--tuning`. X1 edits every file of `packages/sim/bin`,
`src/cli.ts` (`parseFlags` takes `--game`; `RunFlags` gains `game` and `gameId`), `src/bot.ts` and `src/loops.ts`
(the probe's relic and HP fixes), so the merge meets them there. The game loops' step lists are L1's with `--game`.
Wave 3d's record names `loops/soak.ts`' four conflict regions with the retune's `--tuning`; the census's arguments now
also carry `--game`, and both stay.

## Starting delve on the trunk

After this branch is merged into `yard-trunk` and pushed, in the trunk's checkout (branch `yard-trunk`, sparse: `yard`,
`docs/yard`, `.github/workflows`), from its `yard/` folder:

```sh
pnpm install --offline --frozen-lockfile
# 1. The owner's message (BRIEF 5.16, the second request, as dictated) to a file outside the repository.
# 2. The standing line and the disk plan; exit 2, the judge's instructions in ~/.yard/inbox/delve/intake-prompt.md.
pnpm yard new "<the theme>" --game delve --trunk yard-trunk --message <message file>
# 3. The session's reading, JSON as the instructions say, outside the repository; about 5 minutes (pnpm game on delve).
pnpm yard new "<the theme>" --game delve --trunk yard-trunk --message <message file> --reading <reading file>
# 4. What the owner's words do not hold: an original block-world game, none of Minecraft's names, creatures or assets.
pnpm yard note --game delve --by maintainer --placed T1 "<the maintainer's reading of 5.16, one sentence>"
# 5. T0's gate, judged by the session, then T1's launch line.
pnpm yard advance --game delve
pnpm yard advance --game delve --judged T0=pass --why "<what the session read in yard/runs/delve/results/T0/r1/p0.json>"
```

Step 2 refuses today on the disk plan (above): add `--pictures N` to both calls, or free the space first. The theme is
the sentence after the colon of the owner's "Build a YARD game: ..."; for delve it is the maintainer's reading of
5.16's second request, since the owner dictated a message, not that sentence. The lanes are made beside the checkout
(`--lanes <folder>` elsewhere) when the machine has none; this machine has none.
