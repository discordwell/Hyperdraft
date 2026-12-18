# G2 r1 p0: verifier

Stage G2 (screens on fixtures) of `beast`, round 1. Lane: graphics, at `a66127700` (client build `b2df3db768cd`).
I checked it on two copies of the lane in the seat's own scratch (`stage scratch G2 --round r1 --part p0 --seat
verifier`), never in the lane. Notes: `run/notes/G2-r1p0-verifier.md`. I changed no code.

**In one line.** The integrator's reading of the gate holds. 20 of the 23 checks pass, and each of the three failing
gates is one class of fault that an open harness ask names. Outside the gate, the run bar's money is hidden under the
deck drawer, and the end card's one chalk mark is cropped off. Of 66 deliberate breaks, 8 pass the client suite, the
graphics loop and the gate.

## What I ran

- Both client typechecks are clean. The client suite passes 408 of 408 in 28 files.
- I ran the gate on a copy, with records as they stand. It gives the same verdicts as the integrator's run (table
  below; scratch `logs/verdicts-base.json`).
- A browser probe on the copy's build measured each of the 46 names that `screen.clipping` faults (scratch
  `tools/name-probe.ts`).
- A browser probe used the raised face by mouse at 1440 by 900 and 1024 by 768 (scratch `tools/raised-probe.ts`). A
  right-click opens it and takes no step. Escape shuts it and keeps a card picked to aim. A second Escape drops the
  aim. A press anywhere else shuts it. The page threw no errors. A long press opens it with a finger or a pen only, as
  `yard/games/beast/client/raised.tsx` says.
- 66 deliberate breaks of the G2 code, each run against the whole client suite. The survivors then went through `pnpm
  gfx --game beast` and `pnpm yard check --stage G2 --game beast --record` on a second copy.
- Shots and facts of the new frames, read by eye and by script.

## The gate

| Check | Verdict | Faults | Cause |
|---|---|---|---|
| `screen.clipping` | fail | 46 `screen.name-cut` | ask `T7-name-slack` (harness) |
| `screen.glyphs` | fail | 5 `screen.glyph`, Starstruck on `marks` | ask `T7-onoff-starstruck` (harness), LN399 |
| `screen.installed-card-seen` | fail | 85 `screen.installed-card-unseen` | ask `T7-moment-installed` (harness), LN401 |
| the other 18 gate checks, and both advisories | pass | | |

- **`screen.clipping`.** All 46 faults are card names, on study-held (14), seam-1-2 (16), seam-2-3 (7), scene-a3
  (6), deck-raised (2) and shop-act2 (1). Measured in the browser, each name runs 1.05 to 1.67 px past its box. That is
  about one design pixel; 1.67 is at 2560 wide. In every case `scrollWidth` is at most `clientWidth + 1`, so the
  shell's own fit reads none of them as cut. The shell's fit and the walker disagree, as the ask says. One class.
- **`screen.glyphs`.** The game's words state Starstruck as on or off (`yard/games/beast/content/index.ts`
  `statusCounts`, starstruck `"none"`). The chip shows no count on purpose, and the check reads every chip as owing one.
- **`screen.installed-card-seen`.** All 85 faults are on the 17 `moment:` frames played at Light or Lively
  (`run-in`, `encounter-*-scare-light`, `encounter-*-scare-lively`). The `-scare-off` moment frames pass, and no other
  frame has a fault. This fits the ask: the check reads a card still in flight against the step's newest observation.

## The carried rows

- **LN399** stands on `T7-onoff-starstruck`. Verified as above.
- **LN400** is mended. `screen.hand-veiled` passes. It still passes with `PICK_LIFT` at 0, so no test or check holds
  the risen spine that the fight unit says it built (break `pick-lift-zero`, below).
- **LN401** stands on `T7-moment-installed`. Verified as above.
- **LN402** passes the check, because `fight-hand-7` holds four-word names. "A Prize Nobody Asked For" and "Never Seen
  Anything Like It" are still dealt, so the defect is in the game. It waits on `T7-name-five` (gameplay).

## Breaks

66 breaks, listed in scratch `tools/mutants1.json` and `tools/mutants2.json`. The client suite catches 56 of them. The
graphics loop's frames pass catches two more:

- `kept-line-long`: `KEPT_LINE` with more words. shop-act2 then has 42 words against 40. The integrator named this pass
  as its test.
- `leftbehind-pack`: the fight bar's walked-past count read on the pack. The facts say "left-behind shows 2, the engine
  says 3" on scene-a3-*. The gate's `screen.truth` passes those same pages.

These 8 pass the suite, the loop and the gate:

| Break | File | What then goes wrong unseen |
|---|---|---|
| `pick-lift-zero` | `client/fight.tsx` `PICK_LIFT` = 0 | A spine picked to aim no longer rises (LN400's claim). |
| `past-left-gone` | `client/history.tsx` `PastRoom` | A past video's plan draws no chalk arrow at a hard room walked past (screens.json "Map": the arrow up the sheet). |
| `gate-caught-hidden` | `client/views.tsx` `GateCaught` returns null | The end card never shows the hard rooms caught at the gate (screens.json "Death and victory"). |
| `slice-seam-dropped` | `client/slice.tsx` `onStep` drops `seam` | A real run never plays an act's seam. The frames open seams by `Msg seamAt`, so no frame takes this path. |
| `drawer-words-gone` | `client/index.tsx` drawers `videos`, `book` | The two new drawers lose their titles. |
| `read-uncapped` | `client/history.tsx` `readHistory` | A stored history is read with more than `VIDEOS_KEPT` videos. |
| `read-any-been` | `client/history.tsx` `readStop` | A stored stop with any `been` is read as good. |
| `behind-any-act` | `client/behind.ts` `behindOf` | A stop walked past is matched to a case of the same name in any act (the fixture's acts reuse Act 1's names). |

## Findings for the fixer

1. **The money is hidden under the deck drawer on the run page** (LN294). The run bar draws the money on its right,
   and the deck drawer covers it at every size (frames deck-run and deck-raised; at 1440 the money starts at x 1115
   and the drawer at x 1056). The fight bar draws it on the left, so fight-deck shows it.
   `screen.money-always-shown` checks only that the number is inside the window, so it passes. Ask `G2-money-covered`
   (harness) is filed for the check. The fix itself is the client's: `client/views.tsx`, the run bar.
2. **The end card's one chalk mark is cropped** (ending-card, 1440 by 900). `client/art.tsx` `endCard` draws the mark
   at plate y 130 to 226, and the panel slices from the foot (`xMinYMax slice`). Only its last few pixels show, so the
   end card no longer reads as "the same cell with one mark on the wall".
3. **The 8 surviving breaks above**, one regression test each.
4. **Only Act 3 pins a page by its last stop.** In Acts 1 and 2 no boss's page is pinned beside the stair (run-1a,
   run-act2). The "Map" line asks for one (story synthesis 489 and 503). Act 1 was built this way at T7.
5. **Confirmed from the integrator's list.** The bar names the next act while the last act's closing plays (seam-1-2
   reads "ACT 2", seam-2-3 reads "ACT 3"). No caption stands over the fights of Acts 2 and 3 (the Director, the gate).

## Asks

Filed `G2-money-covered` (harness, `yard/harness/checks/screen/money-always-shown.check.ts`). No ask to graphics is
open.

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| The 46 name cuts are left to `T7-name-slack` | Calling them the client's | Every name is about 1 design px past its box, and none is cut by the shell's own fit | Answer the ask, or widen faces in the client |
| The money under a drawer is a defect | Reading a drawer as a pause in the run | LN294: "on screen at every point of a run"; the fight bar keeps it in sight | Decline `G2-money-covered` and say drawers are exempt |
| A break caught only by the loop's frames pass counts as caught | Holding every claim to a unit test | The integrator named that pass as the test for `KEPT_LINE` | Ask for unit tests of both |

## Done, and open

**Done:**

- The baseline and the gate, checked again.
- Each of the three failing gates, traced to its ask.
- The four carried rows, read.
- Two browser probes.
- 66 breaks, and the survivors through the loop and the gate.
- One ask filed.

**Open:**

- `screen.clipping`, `screen.glyphs` and `screen.installed-card-seen` wait on their harness asks.
- Findings 1 to 5 above.
- The rest race waits on `G2-rest-fade`. I did not run the input loop again.
- The lookers' pass by mouse at two sizes has not been run.
