# Harness unit HM: the check

2026-12-10. I built none of HM-A or HM-B. I merged both on `yard-hm-a`, broke each item on scratch clones of the
repository, and fixed four defects, each with a test that fails without its fix. Running notes:
`hm-check.notes.md`. Scratch, outside every checkout: `yard-hm-scratch/a/check/` (its `bin/` holds every script
named here; `logs/` every run's output).

## The merge

- HM-A (`53fd6cf36`) and HM-B (`cb0b67dfb`) share the base `c9db978c6` and touch no file in common. HM-B had the trunk
  at `8505dccdf` already. `6d7e9cc83` merges them with no conflict. The trunk's later records (`09a072843`) came in at
  `9c6491f98`, also clean.
- HM-B left one line for the merge, in `harness/stages/T1.architect.md`. It is in at `82d9e21bb`, in its words, and the
  briefs suite passes with it (76).
- HM-A left none.

## The scratch machines

`bin/machine.sh` makes a machine as the live one stands before HM:
- a bare remote cloned from the repository at `yard-trunk`;
- a trunk checkout, sparse (`yard/`, `docs/yard/`), installed from pnpm's store;
- the shared four made by the **old** code's `stage lanes --make`;
- `lanes.json` as the live one (trunk `yard-trunk`, remote `origin`), plus a loop and a bench a loaded machine can run;
- the live words record, and the live run folders (`beast`, `delve`) committed as `advance` commits them. The first
  game has no run folder on the trunk.

The live records today: gameplay held by delve T3, graphics by beast T6, words free (last beast T1), harness none. On
each machine the old code starts those same two stages and commits a checkpoint in each. Three machines were used:
m1 (the merge mid-stage), m2 (an end in flight across the merge, before the fix), m3 (the same with the fix).

## 1. Lanes for each game

| What | On | Result |
|---|---|---|
| `stage lanes` after the merge, before adoption | m1 | delve gameplay held by T3, beast graphics held by T6, words and harness spares, "not adopted yet". `stage where` prints the same folders. |
| `--adopt --dry` | m1 | Six lines, as HM-A's report gives them. A snapshot of every lane file, worktree head, branch and ref, before and after: equal. |
| `--adopt` | m1 | Records only: `lanes/beast/graphics.json`, `lanes/delve/gameplay.json`, `spare/words.json`, `spare/harness.json`, `lanes.json` without `worktrees` and with `folder`. No worktree, head or branch moved. |
| `--adopt` again | m1 | "nothing to adopt"; the snapshot equal. |
| The two old-started stages end under the new code, started in the same second | m1 | beast T6 merged and pushed (`pnpm gfx` not run: beast has no client). delve T3 failed its loop: defect 2 below. With its fix merged, delve T3 merged and pushed, `pnpm game --game delve --workers 2` green in 260 s. The trunk holds all four checkpoints; the remote is the trunk. |
| Two games each start a gameplay stage at once, then both end in the same second | m1 | delve T4 on its adopted lane; beast T3 took the spare that was the shared harness lane. Both merged and pushed; beast's end "the trunk moved while the loop ran; merging it again". 4 stage commits, none missing from the trunk. The trunk moved by fast-forwards only. |
| One game's second stage on its held lane | m1 | delve T5: `lane.held` "delve's gameplay lane is held by its stage T4". |
| A game with no lane left to take | m1 | four-dollars took the last spare. stub's lane was made: "141 MB checked out, sparse (yard, docs/yard)", installed, start 3 s. `pnpm game --game stub --workers 2` in that lane: ok in 275 s. |
| `stage lanes` | m1 | Each game's lanes with what holds them or what ended there, the spares, `made in <folder>/<game>/<lane>`. |
| My break: an old-form record mid-stage (an end of the old code in flight across the merge and the adoption) | m2, m3 | Defect 1 below. |
| My break: two stage ends started in the same second | m1, m3 | Two games: as above, both merged. The same stage twice: one merged; the other threw "git branch -d yard/beast/T3: error: branch not found" after it. The state is right (record free, commit on the trunk). The old `endStage` has the same lines, and one game's advance never runs twice at once: pre-existing, not fixed. |
| My break: a lane folder removed by hand | m3 | Defect 3 below. |

### The moment of the merge, on the live trunk

With delve T3 running in the old gameplay lane and beast T6 in the old graphics lane, the merge itself moves nothing.
Proven on m1 by merging mid-stage:
- The new code reads the files as they stand. Each held lane is its holder's, the free ones are spares, and `stage
  where` (which every brief runs from the trunk checkout) prints the same folders. The agents in the lanes carry on.
- The first lane record the new code writes, or `--adopt`, adopts in place.
- Each lane takes the new code at its next trunk merge: `advance` merges the trunk into a held lane before each launch
  and at each gate.
- Old code run inside a lane after the adoption, if it reads the lanes (`stage where` from the lane's own `yard/`),
  stops with "lanes.json names no worktree for the gameplay lane" and writes nothing. `yard check` there writes its
  verdicts into the lane until the lane takes the trunk, as it does today.
- Each held stage then ends under the new code as any stage does.

The live files, read with `--adopt --dry` from this branch at 07:30 (nothing written; the folder's listing unchanged),
give the plan m1 ran:
- delve's gameplay lane (held by T3) and beast's graphics lane (held by T6), each where it stands, still held;
- words (last beast T1) and harness as spares;
- new lanes made in `yard-trunk-lanes/<game>/`.

Two hazards come only from a process of the old code still running across the merge:
- An end of the old code in flight writes its lane free at the old path after the adoption. That stuck the game. It
  is fixed (defect 1) and proven fixed on m3.
- An old-code waiter for `trunk.lock` breaks a new-code holder's lock. The old reader takes the new lock's text (its
  id and a token) for a dead holder's. Shown with `lockmix/hold.mjs`: the old process went in 1.5 s into the new
  one's 4 s hold. The reverse waits as it should. Two fast-forwards at once fail one of them with
  `trunk.checkout`. Not fixed: it needs an old process in flight. So the maintainer merges between advances
  (the commands in `harness-HM.md`).

## 2. Scratch folders

`item2/briefs.ts` wrote, as `advance` writes them (`writeBriefs`, with m1's repository), the briefs of two scratch
games for T2, T6, T3, A3 and G2, first and fix rounds:
- 200 briefs, each with exactly one `pnpm yard stage scratch` command;
- each command run gave 200 distinct folders, each made, each keyed by its game, stage, round and part, none inside a
  worktree.

With `scratchPart` returning nothing for the referee, `briefs.test.ts` fails: "T2 first p0 referee".

## 3. A seat's check in a lane

On m3, beast T2 took a spare lane and committed a checkpoint. `pnpm yard check --stage T2 --game beast` ran in the
lane's `yard/` with no `--runs`:
- 16 checks passed;
- the verdicts went to `m3/lanes/beast/scratch/checks/beast/verdicts/T2.json`;
- the lane's status was empty.

`stage end` then merged, and the trunk took the one file of the stage.

## 4. The step back

A scratch copy of `test/lanes-run/back.test.ts` (uncommitted) ran these steps:
1. `yard new`, then the run to stop 1.
2. Intake, then `yard back --to T2,T6,T3 --keep T3`.
3. `dry.t4` failing in every round.

T4 round 6 stepped back to T3. T3 round 3 opened as `following`, with briefs for critic-bold, critic-buildable,
critic-rows, referee and revise, and no drafts. Each brief has "## Sent back", the owner's LN2 and LN3, what changed
before it, and "stepped back from T4: the gate failed: dry.t4". The sections are in `logs/item4-report.md`.

## 5. The introduction

- `pnpm gfx:input --game stub --workers=1 intro.spec.ts layers.spec.ts play.spec.ts` (port 4917, one browser): 10
  passed.
- My own probe (`wt/yard/packages/shell/gfx/hm-probe.ts`, scratch) covered 1024x768 and 1440x900, each motion level
  (off, light, lively), by mouse and by touch. 120 checks held:
  - one screen at a time, with only its own lines and three dots;
  - the picture drawn as its stand-in, and the facts say `standIn`;
  - the picture's box the same on every screen once its entrance ends (mid-entrance it sits 3 px low: the 6 px rise);
  - 19 controls under it, all in an inert subtree, and a press where each one stands lands on the introduction;
  - `e`, `1`, `2`, `d`, Tab, Ctrl+Z and ArrowRight move nothing of the run;
  - CONTINUE has the focus as it opens;
  - SKIP tapped leaves it;
  - the page's controls are live after it.
- The stub rebuilt with a lines-only intro was drawn as before: no SKIP, no dots, CONTINUE focused, gone at one press,
  the page under it inert. 96 checks held.
- `screen.intro-read` on the head's real facts with screen 2's line removed from its page fails with
  `screen.intro-line-undrawn`, "screen 2: its line "Dig down through the grid, row by row." is not drawn whole". In a
  scratch root it also fails the readers' part (no reader key), as the untouched facts do. HM-B ran the readers once;
  I did not spend those calls again.

## 6. Titles

On a scratch worktree, `titles/check.json` held "The Doorman", "The Lonely Room" and "The Counting Engine". Beast's
villain was renamed "the Doorman" and the guard "lonely ROOM".
- `research.names-list` (advisory) listed exactly those two.
- "the Counting Man" holds a title's word and was not listed.
- `research.names` failed on them.
- Delve has no titles folder. Its names-list says "its names are held to none", and `titles.py check` exits 0:
  "nothing is asked".

## 7. The built-art run

The checks used scratch copies of delve's `draft-1` built style:
- With `scenes/map.house.scene` and `scenes/notes.txt` added, `pnpm art:build` exited 0 and printed "not rendered: 2",
  each with why.
- A copy whose `delve_wolf.vox` has no pose exited 1: "FAIL: 1 file the style's table plans made no picture".
- After a build, the model was renamed. `yard art check <finals> --game delve` reports "built: the batch is older than
  its models ... figures/delve_wolf.vox is no longer in ..." as a fault, with no throw. The partial draft fails
  coverage anyway.
- Delve's real table plans no row with a parent or with no finish, so the planned-scene case HM-B's test makes with a
  table of its own cannot be made on a real game.

## 8. Names on

`pnpm gfx --game stub` at the head drew 33 frames, 8 of them with Names on, and showed 26 of 26 plants.
- On those facts, `screen.text-size` passes.
- Without the Names-on frames in the index, it fails: "the facts hold no frame drawn with Names on".
- With a word on the fight page drawn with Names on set to 6 px at 1024 by 768, it fails: "the smallest words drawn
  with Names on are 6 px".
- `screen.words-at-rest` and `screen.words-at-rest-fight` give the same verdict, byte for byte, in all three.
- At the trunk (31 frames: two intro screens fewer), the fight budget reads the same: "90 fight pages, the most words
  at rest 12 against 30".

## 9. The first game

- No file of the first game's packages differs from the trunk, but for defect 2's test file.
- Its wiki, built at the head and at the trunk: 365 files each, `diff -r` empty.
- `pnpm game --game four-dollars --workers 2`: ok, 269 s at `6d7e9cc83`. The final head's run is below.
- Text digest (`notes/x4c-check-tools/text-shard.ts`, two shards): 101 lines at the head, 0 differ from the trunk's.
  The trunk's side is HM-B's record at `c9db978c6`, because no file the digest plays has changed since. It took 14
  min with the machine's load between 15 and 28.
- Trace gate (`trace-shard.ts`, two shards, against the game's record): 101 played, 0 differ, none unrecorded, in
  938 s.

## Defects found and fixed

| # | Defect | Fix | Test |
|---|---|---|---|
| 1 | An end the old code had in flight across the adoption wrote its lane free at the old path (`lanes/gameplay.json`). The game's own record still said held. delve's next stage was refused `lane.held` by T3, which had ended, and re-adopting removed the file and kept the stale hold (m2). | `f4bbe7c7d`: `readRecord` reads an own held record as free when an old-path free record ends that hold (same game and stage, ended after it started, the machine adopted). `adoptPlan` writes it so. | `game-lanes.test.ts` "an end the old code had in flight across the adoption frees its game's lane" |
| 2 | Every lane's loop fails at its end. `packages/content-noir/test/card-close.test.ts` (the words build, on the trunk since `c9db978c6`) looks for the first game's finals on disk, and a lane checks out `yard/` and `docs/yard/` only. None of the live lanes holds them, so delve T3's end on the live machine fails `loop.failed` on 3 tests, with or without HM. | `374d365b5`: `painted` also reads the commit's tree (`git ls-tree`). | The test itself, red 3 of 12 in m1's delve lane, green 12 of 12 there and in a full checkout. |
| 3 | A free lane's folder removed by hand refused every later stage of its game. The message was "its record stays until the worktree is back", and neither `--install` nor `--adopt` made the lane again (m3). | `8e423e43e`: a free lane whose folder is gone has its record dropped (`git worktree remove` of that entry, no force) and is taken or made again. A held one stays `lane.missing`. | `game-lanes.test.ts` "a free lane whose folder was removed by hand is made again" |
| 4 | On the live machine, beast T6 r1 holds the graphics lane, whose cones are `yard`, `docs/yard` and `art-runs/yard-delve`. It has 577 untracked files of beast's art run there. T6's paths hold `art-runs/yard-beast/**`, and git adds no file outside the cones (exit 1), so the round's checkpoint throws. The old shared lane had the same cones, and the adoption keeps them. | `ab8b64014`: `holdCones` adds the cones a lane lacks for its game (it never takes one away), at a stage's start and before each checkpoint. | `game-lanes.test.ts` "a stage in an adopted lane checks out its own game's art run", red with the live error, green. On m3, beast T6's checkpoint of its art run committed. |

## Not fixed, said once

- The lock's text across the merge (above). It needs an old process in flight; the maintainer merges between
  advances.
- The same stage's end run twice at once throws after the first merges. This is pre-existing.

## At the head

The final runs were at `ab8b64014`, with the trunk's `09a072843` merged in. `TMPDIR` was the check's scratch, and
loops ran at 2 workers.

| Run | Result |
|---|---|
| `pnpm typecheck` | 31 projects clean |
| stage (`harness/test/stage`) | 65 passed: HM's 62, and the check's 3 |
| lanes-run | 24 passed |
| machine | 42 passed |
| dry run | 29 passed |
| shell | 298 passed |
| `pnpm game --game four-dollars --workers 2` | ok in 243 s: harness 313, shapes and briefs 76, screen 192, story 50, art check 59 (12 skipped), fast tests 4112 |

Earlier, at the merge `6d7e9cc83`:
- art tools passed 74 and the research tools 44;
- `pnpm game --game stub --workers 2` was ok in 248 s.

In m1's made stub lane, at HM with the first three fixes, `pnpm game --game stub` was ok in 275 s.

## Verdict

Merge `yard-hm-a` into the trunk, between advances.
- On a scratch clone of the live machine, merged mid-stage, every item of HM does what its report says.
- The four defects the check found are fixed with tests.
- Two of the four are on the live trunk now, with or without HM: delve T3's end fails its loop on the card-close
  test, and beast T6's round can't commit its art run. Both clear once this merges.
