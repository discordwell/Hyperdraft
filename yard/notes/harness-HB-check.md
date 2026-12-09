# HB, checked

2026-12-08. The independent check of unit HB on branch `yard-hb`: its runner and tests part (`harness-HB.md`) and its
art tools part (`harness-HB-art.md`). The checker built none of HB. The checker's log is `hb-check.notes.md`.

## For the maintainer

### Answer these asks

Run in the trunk's `yard/` once the trunk holds `yard-hb`. Each answer was checked as described below.

```
pnpm yard ask --game delve --answer T3-plan-path --by "harness HB" --how "one path, yard/games/<id>/bible/plan.ts: harness/cmd/check.ts planPath, the scaffold's brief and the gameplay lane's bible/** agree; T4's stage text writes it from the mechanic's synthesis, T3's synthesis gives the plan a section, T5 writes the closed forks back"
pnpm yard ask --game delve --answer T1-parity --by "harness HB" --how "the gate parity.screen-list (T2, G2) reads the reference game's table and the game's own, <docs>/research/parity.json, against the marks in bible/screens.json (harness/reference/parity.ts); a mark for a line no table holds fails too (parity.stray-mark); T4 writes delve's marks from its synthesis's section 9, each naming its table by path"
pnpm yard ask --game delve --answer T6-screens --by "harness HB" --how "the art check reads a kind screen (screen.<name>, or any picture in a screens folder) whole with tools/art/check/screen.py: hues held and the figure band, against accepted.screens in the game's references (record.ts --screens); art.screens reads <art run>/final/<style>/screens at T7, G1, G3 and F1; delve's references carry the first game's three"
pnpm yard ask --game delve --answer T6-widths --by "harness HB" --how "the accepted screens are recorded at each width a game ships (1024, 1280, 1440, 1920, 2560) and a screen is held to them at its own width (screen.py: the cover crop's scale as a 16:9 width); the first game's three resized to each width pass, and delve's round 2 Salt and Noon Hall fights fail at 1024 and 1440"
pnpm yard ask --game delve --answer T6-outline --by "harness HB" --how "screen.py reads each figure of masks/<file>: the CIE76 difference of local means just inside and outside its alpha edge (4 px rings, 9 px windows), median and share under 10; rule outline and check art.outline (G1, G3, F1), line from accepted.outline (record.ts --outline; delve's from its picked screens: 14.5, 14.6%); plant art.lost-outline"
pnpm yard ask --game delve --answer T6-finals --by "harness HB" --how "pnpm art:finals --game <id> reads the game's FinalsTable (yard/games/<id>/art/finals.ts, else the table its art tables' data plans); the first game's table is games/four-dollars/art/finals.ts; keep.py is retired; the art check's consistency fails a final whose feet are off its manifest's baseline"
```

T1-parity's, T6-widths' and T6-finals' lines differ from HB's notes: the first and last add what this check's fixes
changed, and T6-widths says what was measured here. Leave T3-contract and T3-contract-r2 (X4's contract) and the two
T3-course-screen asks (to graphics, for T7) open.

### What a stage's author does differently now

- **No hand merges of the trunk into a lane.** `advance` merges the trunk into the stage's lane before each launch's
  brief and at each gate after the round's work is committed. A trunk that moved only in `yard/runs/` is not merged
  until the stage's end (this check's fix: advance commits the run folder at every pass). A merge that conflicts is
  undone and named. At a launch the stage waits; at a gate the end refuses and opens a fix round. Either way: merge by
  hand in the lane under `merge(<game> <stage>): the trunk into the lane`. Then run `advance`. After a gate's
  conflict, run `advance --regate <stage> --why "..."`, which ends the stage with the round given back (dry run G).
- **Do not commit `yard/runs/<game>/`.** `advance` commits it at the end of each pass. A key or token in it blocks
  the commit, and the line names the file and line.
- **Do not clean up after a loop.** A stage end's loop leaves no process, no changed file and no stray file.
- **The plan is `yard/games/<game>/bible/plan.ts`**, which T4 writes. The style packet is
  `docs/yard/<game>/style/packet-<style>.md`, and the graphics lane's amended copy is
  `yard/games/<game>/style/packet-<style>.md`, which the catalog reads first. The second game's `packet.md` is not in
  the one format, so the catalog refuses it: T7 (whose text asks for `packet-<style>.md`) or G1 writes
  `packet-print.md` in that format before G1's catalog runs.
- **Screen marks** are `yard/games/<game>/bible/screens.json`. Each mark names its table by path
  (`yard/harness/reference/parity.json`, `docs/yard/<game>/research/parity.json`) and spells the screen as the table
  does. T4 writes them for the second game.
- **Composed screens** go in the art run's `final/<style>/screens/`, at the grid's sizes (1024x768, 1280x720,
  1440x900, 1920x1080, 2560x1440). At G1, G3 and F1 each screen also needs its figure mask in `screens/masks/<same
  name>`. Only composed screens go in that folder: a bare ground holds 2.5 to 3.8 hues and fails the 3.83 line. An
  empty or missing folder fails `art.no-screens`.
- **Finals** come from `pnpm art:finals --game <id>`. A final whose figure stands off its manifest's baseline fails
  the art check (consistency).

## 1. The runner, dry-run on a clone

How it ran: a `git clone --shared` of `yard-hb`, with its own bare remote and its four lanes (`yard stage lanes
--make`, `pnpm install` in each). The run folder was in the clone's trunk checkout (`yard/runs/probe`), where advance
commits it. HB's own runner (`advance`) ran in process. The dry run's stub session launched every line, and each
stub's work was one file in its lane. Each lane's gate ran that lane's own `node harness/bin/yard.ts check` against the
dry run's scripted checks. The driver is `dry.ts` in the checker's scratchpad. It ran twice: once on HB's head, and
once on a fresh clone at `07b5b927` after the fixes.

| Step | What happened | Verdict |
|---|---|---|
| T1 round 1 fails on a check the lane lacks. A trunk commit conflicts with the round's committed work. Regate. | Refused: "merging the trunk into T1 conflicts ... (yard/games/probe/wiki/T1-r1-p0.md)". The lane's head did not change, and the lane is clean. | halts cleanly |
| The conflict taken back. The fix committed on the trunk, with a marker line in `harness/cmd/check.ts`. Regate. | "regated T1 ... T1 is done (passed), with no round spent". Round 1's `gate.log` prints the marker, so the lane ran the trunk's check command. | runs the fixed harness |
| T2 round 1 fails. The fix is committed on the trunk while the lane is held. Advance. | Round 2's launch merged the fix before its brief, under `merge(probe T2): the trunk into the lane`. Round 2's gate passed. | runs the fixed harness |
| T6's job launches while part 0's work is uncommitted. | The launch went out on the lane as it was, with the line saying so. The lane was not touched. | as designed |
| The trunk conflicts with that work. Gate. | Checkpoint committed. The merge was undone, and `gate.log` says so. The gate read the lane as it was. The end refused (`merge.conflict`) and opened round 2. The next launch was held, with the file named. The lane is clean. | halts cleanly |
| The same on T4, then a hand merge and `--regate T4`. | T4 done, passed, round 1, fix count 0. | the round is given back |
| T6's end, with a loop that leaves a sleeper process, rewrites a tracked file and writes an untracked one and an ignored one. | `stage-end.log`: "stopped 1 process ... wrote back 1 tracked file (yard/loops/README.md) ... removed 1 file (yard/loop-out.txt)". The ignored file was kept. The lane is clean, and no sleeper is left. | leaves nothing |
| **Every step, advance run twice** (the dry run's own rule) | **On HB's head: failed at every launch.** See defect 1. At `07b5b927`: 26 of 26 hold. | fixed |

**The frames record, on the first game, in a fresh lane** (the real `pnpm gfx`, not the stub): the clone's graphics
lane, which had no `loops/frames.jsonl`, `yard stage start G1 --game four-dollars`, then `yard stage end`. The loop
started recording the frames (`node loops/frames.ts --game four-dollars`, recordFirst). It was then stopped at its
budget: `loop.over-budget`, 720 s (360 s scaled 2x: the bench read 2.36 times slower at load 42). The end failed.
It left no process. `CREDITS.md` and `manifest.gen.ts` were unchanged and the lane was clean. No frames file was
written, because the record caches only when it finishes, so the next end starts the record again. Run alone at 2
workers, the record waited about 6 minutes on the machine's worker lock (8 of 8 slots held by other runs' sims), then
recorded for about 7 minutes without finishing. The checker stopped it at 13 minutes to keep to two workers. It left
no `loops/.cache`. See Open.

## 2. Plants

Each plant was one edit, then the check that must catch it was run. The edit was then removed, and the file
compared with git's copy.

| Plant | Check | Result |
|---|---|---|
| The first game's three accepted screens at the five widths. Only `screen_cleared` at 1024 is given strokes in its figure band (12.28% against the 12.06% line). | `yard art check --parts screens` | caught: 1 of 15 out, that one |
| Delve's picked Fell fight, one figure dimmed 60% toward its ground | `--parts outline` | caught: median 6.8, 91.1% of its edge under 10 |
| Delve's picked Noon fight, one figure's lower 38% printed in its ground | `--parts outline` | caught on the share alone: 42.0% under (its median held) |
| A scratch art run with no `final/print/screens`. Then an empty one. | the gate checks `art.screens`, `art.outline` | caught: `art.no-screens` |
| References with no `accepted.screens` or `accepted.outline` | the gate checks | caught: `art.no-anchor` |
| A finals pose pasted 6 px above the baseline (`tools/art/finals.ts`) | finals tests | caught by 5 tests |
| `anchor: "body"` ignored | finals tests | caught by 1 test |
| **A final on disk 60 px above its baseline, on the canvas its manifest gives** (the first game's `char.augie.boot`) | the art check (consistency) | **passed: defect 3, fixed** |
| A test calling `readManifest("delve")`, and a helper naming `art-runs/yard-delve` | `live-games.test.ts` | caught, both lines |
| The same test building the id at run time (`["del","ve"].join("")`) | the lint | not caught. A text lint cannot see it, so this is reported and not fixed. |
| **A line dropped from the game's own parity table** (fixture `lamp`) | `parity.screen-list` | **passed (16 of 16 marked): defect 2, fixed** |
| **The game's own table not found** (renamed `parity.md`) | `parity.screen-list` | **passed on the reference game's 15 alone: defect 2, fixed** |
| The marks naming the game's table by another path. A line renamed in the table. | `parity.screen-list` | caught |
| A key's shape planted in the run folder | `commitRunFolder` on the clone | caught: nothing committed, `notes-planted.md:2` named. A detached checkout is refused with a line. |

## 3. The second game's pictures, read without its run

Copied to the checker's scratchpad: the graphics lane's `style/packet/screens/picked` with its masks (round 3, the
kept style), and round 2's picked and further screens from git `1aba42b0` (read out of the LFS store). Also round 1's
`style/draft-1/screens` and the first game's three accepted screens. Read against `docs/yard/delve/style/references.json`
at this head, with `yard art check <dir>/screens --game delve --parts screens,outline`, and through the gate checks
with `YARD_ART_RUNS` set to a scratch art run.

| Screens | Figure band, at 1024 / 1440 (line 12.06 / 11.22%) | Hues (line 3.83) | Outline (median at least 14.5, at most 14.6% under) | Verdict |
|---|---|---|---|---|
| The first game's three accepted screens, resized to 1024, 1280, 1440, 1920, 2560 | `screen_cleared` sits on the line at every width (12.1, 11.4, 11.2, 10.5, 10.7%). Office: 11.3 to 9.8%. Rooftop: 11.4 to 9.9%. | 3.83 to 5.77 | no masks | screens: 15 of 15 pass |
| Round 3, picked: Fell, Noon Hall, Salt fights | 9.5/8.4, 11.6/10.4, 10.6/9.3 | 4.39 to 4.77 | 19 figures, weakest 14.5, 11.8% under | pass |
| Round 3, picked: home, the run | 10.8/9.5, 3.0/2.9 | 4.04 to 4.56 | (in the 19 above) | pass |
| **Round 2, picked: Noon Hall fight** | **18.4 / 14.7** | 3.96 / 4.40 | | **fail** |
| **Round 2, picked: Salt fight** | **13.8 / 11.9** | 4.44 / 4.42 | | **fail** |
| Round 2, picked: Fell fight | 10.4 / 9.9 | 4.44 / 4.40 | one figure 13.0 and 17.3% under (1024), 14.1 and 21.4% (1440) | fail on the outline |
| Round 2, further | the same two fights fail, 18.4/14.7 and 13.8/11.9 | 3.85 to 4.86 | the Fell figure, 14.0 at 1024 | fail |
| Round 1 (draft-1), the three fights | Noon 21.0/17.3, Salt 14.5/12.5, Fell 10.6/9.9 | 2.48 to 2.96 | no masks | fail on every fight |

The two fights the style stage found over the line (its round 2 referee's F2: Salt 11.9% and 13.8%, Noon Hall 14.7%
and 18.4%) fail at both widths, with the referee's own numbers. The accepted screens pass at every width. Round 3's
picked screens pass both readings. The outline line is the weakest of those same figures, so they pass it by
construction. Through the gate checks, round 2's art run fails `art.screens` (4 out) and `art.outline` (2 out), and
round 3's passes both.

## Defects found and fixed

Each fix has a test that fails without it. Each one was checked with the fix taken out.

1. **A second advance was no longer a no-op (runner; `28f9ecfb`).** `advance` commits the run folder on the trunk at
   the end of every pass. So the trunk moved at every advance, and the next one merged it into each ready stage's lane
   again. That made a lane merge commit for nothing but `yard/runs/`, and a `trunk` journal row under the launch's
   key, so the later merge that brought a real fix got no row. The run folder changed on every run-twice step. HB's
   tests kept run folders where git ignores them, so they never committed one. Fix: `trunkIntoHeld` (launch, gate,
   regate) skips a trunk whose commits the lane lacks touch only `yard/runs/`. The stage's end still merges
   everything. Tests: `stage.test.ts` "leaves the lane as it is when the trunk moved only in run folders" and
   `launch-trunk.test.ts` "is the same the second time when the run folder is in the trunk's checkout";
   `run-folder.test.ts` updated to the new reading (`a11c0764`).
2. **The parity check passed a game's own table that lost a line, or was not found (`a70e30a1`).** Marks were read
   only against the lines the tables hold. A mark for a line no table read holds is now `parity.stray-mark`, and it
   says whether its table lacks the line or was not read. Test: `parity.test.ts`.
3. **A final off its baseline passed the art check (`88a322b0`).** Consistency read each pose's canvas and facing,
   but not where the feet stand. A final the finals tool did not make (like `keep.py`'s copies) or one left from an
   older table could pass. It now fails a figure whose alpha box bottom is more than 2 px off its manifest's
   baseline. The first game's 178 kept finals read no fault. Test: `check.test.ts`.
4. **Two stage texts named no path the checks read (`07b5b927`, `f3cad13a`).** T7 did not say where its composed
   screens go, though `art.screens` reads only `final/<style>/screens/`. T4 writes the second game's screen marks
   without the table paths the parity check matches them by, and that game's synthesis calls its founder's table
   `parity.md`. Both texts now name the paths. Tests in `stage-texts.test.ts` bind each text to the code's path.
   The header of `screens.check.ts` named the wrong folder, and is corrected.

## Open

- **The first game's frames record does not fit a stage end on this machine.** In a fresh graphics lane, `pnpm gfx
  --game four-dollars` records the frames inside its own budget. The record waits on the shared worker lock, and a
  stopped record keeps nothing, so the end fails at its budget every time until one record finishes. Only a stage of
  the first game is affected (a shell game's frames come from its page), and the harness carries no run of the first
  game now. The fix belongs in the runner or the loops: record the frames before the timed loop with a budget of their
  own, or cache a partial record.
- **The outline reads masks, which a script makes.** G1, G3 and F1 compose their screens by script from the finals,
  as the style stage did, and that script writes the masks. T7 is exempt: the client writes no masks.
- **A gate conflict costs a fix round unless the maintainer regates.** The stage cannot fix a merge conflict the trunk
  caused. The round goes back only with `--regate` after the hand merge.
- **`trunkIntoHeld` with two merges.** When the trunk merges but the remote's trunk then conflicts, the first merge
  stays, while the line says "the lane is as it was". This happens only when the remote's trunk holds commits the
  local trunk lacks.
- From HB's own notes, still open: `tools/art/check/references.test.ts` on the lint's NOT_YET list; `music.ts
  --ensure` rewriting the credits at its cause (the graphics lane's); G1 cannot write `docs/yard/<id>/` to record
  `picked` again (T6-refs; the lane can name `yard/games/delve/style/references.json` in `game.json` instead); no
  disk recheck at an art stage's launch; no stage texts for G1 and G3.
- The live-games lint is a text lint. It cannot see a game id built at run time.
- `afterLoop` reads `git status --porcelain` without `-z`. A file the loop wrote with a non-ASCII name comes back
  quoted and escaped, is not removed, and the next start refuses the lane.

## Loops at the head

At `101e717d` (origin/yard-trunk `b1301c7d` merged: 14 commits, Her Mark stage 1, no conflict) and the checker's
commits after it, on a machine at load 17 to 32 from other runs, never more than two of the checker's workers:

| Check | Result |
|---|---|
| `pnpm typecheck` (every project) | exit 0 |
| `pnpm game --workers 2` (the first game) | ok in 251.4 s: fast tests 3545 passed, harness tests 112, harness shapes and briefs 66, intake and stop page 67, story checks 41, screen checks 55, art checks 45, art tool 18, the first game's art 73, audio 11, play server 7, ledger ok |
| stage suite (`harness/test/stage`) | 38 passed. One of HB's tests (`run-folder.test.ts`) expected a held lane to merge a run-folder-only trunk, which defect 1's fix changed; the checker missed it when it ran only the held-lane tests. It now expects the lane to read as current, and still holds that the end merges and pushes the run folder (`a11c0764`) |
| lanes-run suite | 11 passed, 109 s |
| art tools suite (`tools/art`: finals, finals-data, catalog) | 57 passed, 100 s |
| dry run suite | 28 passed, 467 s |
| `python3 -m pytest tools/art/test_codex_image.py` | 3 passed |

The branch is pushed. The trunk is not touched.
