# T7 r10 p1: fixer

Stage T7 (the slice) of `beast`, round 10, part 1. Lane: graphics, on the integrator's checkpoint `5d98ae013` with the p0
fixer's work. Nothing is committed: the stage's end does it. The machine went down four times while I worked (18:14Z,
19:11Z, 19:36Z, 20:53Z). After each cut I checked every uncommitted picture and JSON file whole, and kept a copy of the client's
diff in my scratch (`wip-r10p1.patch`).

**In one line.** The lookers' findings in this lane's paths are mended at their cause, each with a test. The rest are
filed as asks. A one-way card now plays by mouse, a shut thing stands in a cell on the 3D stage, and the door that wins
a fight is seen. The drawing loop, the input loop and the gate did not run this round (see Left).

## What I mended, each with a test

| Finding | Cause | Mend | Test |
|---|---|---|---|
| A card with one play ignored every click (first-timer 1, worst 3; screen 3) | `fight.tsx` drew it as `ActionButton keyboardOnly`, which drops every mouse click | A click picks it up, drawn picked with its forecast; a second click plays it. So does a click on its thing, on him or on the cage. Enter still plays a focused card at once. Its tooltip says how: "Click it twice, or drag it into the room." (`cardClick`, `OneWayCard`, `OpenCage`) | `fight.test.tsx` "a card with one play" (4) |
| On the 3D stage a shut moth, guard or drain hands lay flat with no cell (all three lookers) | A cell was drawn only where the 2D caged pose was not painted, and the 3D stage never draws that pose | Every shut thing gets the packet's drawn cell on the 3D stage (`cellDrawn`) | `fight.test.tsx` "draws a cell round every shut thing on the 3D stage…" |
| The door that wins the fight was never seen (rules 3, screen 9, first-timer 6) | On the winning step the things walked out of the cage to their homes, and the page cut to the reward 0.3 to 0.7 s later | On a step that wins the fight, the things stay in the cage, set down, and the cage is drawn shut (`table.tsx wonByThisStep`, `OpenCage shut`). The last cell holds 1200 ms, not 600 | `fight.test.tsx` "on the door that wins the fight…" |
| The run's last END TURN did not say the run ends (screen 2) | `hitsLine` had no case for a loss | The end is stepped on a copy. When it loses the run, its tooltip says "That takes all your health, and the run ends." and the hits chip turns warning (`turn.tsx endsRunOf`). A hidden move never says so alone | `engine.test.tsx` "says an end that takes the last of his health ends the run…" |
| With The Old Padlock, END TURN said "The cell takes every bar" (first-timer 2) | A fixed sentence | The bars left are read from the module's own turn end on a copy (`turn.tsx barsAfterEnd`, `cage.tsx cellBarsLine`). It now reads "only the bars it needs, so 8 bars stay up". The bars keyword names the exception | `engine.test.tsx` "says the bars a shut leaves standing…" |
| A caged thing's plate stood over empty floor (rules 2); two caged intents overlapped at 1280 (first-timer 8) | Each intent was placed at its own figure. The line stays at home by the layout's contract | The caged things' intents stand in one row over the cage (`CagedIntents`). Each line at home wears the cage chip, "In your cage", so it never reads as a body's | `fight.test.tsx` "marks its line at home as in the cage…" |
| At 1024 a narrow card's tooltip covered its own peek (screen 4) | The tooltip was anchored on the narrow slot under the peek | The hand card's tooltips are anchored on the peek while one is drawn (`handTipAnchor`), and the peek is `data-tip-clear` | `hand.test.tsx` "keeps the card's own tooltip off its peek" |
| The two ends' numbers ran together (screen 5) | Two unframed rows stood side by side | Each end's row stands on a pill of its own (`EndUnder`) | `cage.test.tsx` "draw each end's row under it on a pill of its own…" |
| After a burst the plate kept "2 bars short" for up to 1.5 s (screen 6) | The page drew the step's first observation until settle | Once the replay tells the burst, the cage view is the newest observation's (`cageNow`) | `fight.test.tsx` "draws the cage empty once the replay has told its burst" |
| The prize's tooltip said the Counting Man "does nothing", while his Counted rose (rules 6) | A fixed line | A thing that counts says it still counts the move (`lostTip`) | `fight.test.tsx` "loses its next move, and the Counting Man still counts it" |
| A dare met by the door that ends the fight paid with no word (rules 7) | Its chip was drawn from the step's first observation | The replay tells each dare judged (`slice.tsx toldAfter`), and the chip shows it won or lost (`judgedSoFar`) | `cage.test.tsx` "a dare judged as the replay plays" |
| The days' hover said they "change nothing in a fight" (first-timer 9) | The line LN207 bars for the fallen | The line is gone. The days' job is the mechanic's (ask `T7-days-job`) | `run-pages.test.tsx` "says what a cell's days are…" |
| The map key had no "way taken", and its "walked past" bar looked like the route (screen 8). His face covered row number 3 in the drawer | The key's swatches; the face pinned at the room's left corner | "Way taken" is keyed as his chalk in a corridor, and "Walked past" as a room with his bar under it. The face moves to the room's right corner where the left would cross the row numbers (`faceAt`) | `run-pages.test.tsx` "keys the way taken apart…" |
| "You slept" came after the next row's scene (rules 9). "YOU SLEPT. GO ON." drew no control (first-timer 15) | Scenes were placed first; the press was the whole page with no control drawn | The Rest is said first, then the scene (`overOf`). A GO ON control is drawn | `run-pages.test.tsx` "says the Rest first…" and the rested test's GO ON line |
| The top played card's tag covered DISCARD's "A"; its Loud number was cut 3 px (screen 10) | The card was 44 px wide, and the tag stands 14 px above it | The cards out stand a tag's height lower and are 50 px wide (`OUT_CARD`, `TAG_ABOVE`) | `fight.test.tsx` "stands the cards out a tag's height…" |

The client's typechecks pass. After the fourth cut the client suite ran once with two workers on this tree: 21 files and
290 tests pass, the sweep test left out (scratch `suite-3.log`). The sweep test (`sweep-sample`) timed out once at load 48, as it did for the p0 fixer. My
additions to the turn cost about 0.04 ms of its 0.66 ms (scratch `perf/times.txt`).

## Asks filed

- `T7-days-job` (gameplay): the days have no job. Give them one, or take the count off.
- `T7-first-script` (gameplay): synthesis 2.9's scripted first fight is not built.
- `T7-one-way-rests` (gameplay): row 11 deals four Rests that each lead only to the boss.
- `T7-continue-won` (harness): after a won run, CONTINUE leads nowhere new.
- `T7-map-skipped` (harness): a one-way stop goes on with no word of where.
- `T7-plays-itself` (gameplay): data for LN170 and LN176. Rooms play themselves, and Hype sits idle.
- `T7-cold-words` (gameplay): "big noise", dares, "classes" and "Keter" are met cold.

These were seen again and not filed a second time: `T4-nan-order` (Nan's offer comes before her scene),
`T7-room-lines`, `T7-tenant-moth`, `T7-cell-nine-line`, `T7-close-true`, `T5-barricade-close`, `T7-choice-words`,
`T7-hook-site`, `T7-name-five` and `T5-twin-numbers`.

## What I kept, and why

I kept everything the p0 fixer and the integrator left: the fallen's floor, the peek rule, the prices, the look, the
story and the style (LN192), and the 3D stage as the renderer (LN367). The art handoff is unchanged, since no content
changed. The stage sample was written again: `run/results/T7/r10/p1/stage-sample.json`.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A one-way card: the first click picks it up and the second plays it | One click plays it | One click that plays at once fires on a stray click, which is why the template drops mouse clicks. Picking matches how an aimed card is clicked, and shows its forecast first | `cardClick` returns "pass" for one play, with `keyboardOnly` dropped |
| 2 | The page draws the packet's cell over a shut thing on the 3D stage | Change the 3D cast to cage its figure | No new pictures (LN193, LN200); the cell is the packet's code drawing | `cellDrawn` |
| 3 | A caged thing's line stays at its home, wearing a cage chip | Move the lines under the cage | The layout's contract keeps a thing's numbers in one place all fight. Three lines do not fit under the cage at 1024 | `IN_CAGE_TIP` and the layout |
| 4 | The winning door holds 1200 ms before the cut | 600 ms, as before | At 600 ms the lookers saw no shut | `HOLD.lastCell` in `beats.tsx` |
| 5 | Nothing committed, though the coordinator asked for commits after each piece | Commit as I go | The brief forbids commits in this seat; a copy of the diff is in scratch | Commit `wip-r10p1.patch` |

## Late notes

I read `run/late-notes.md` at the start, after each reboot and before finishing. It held 121 rows (LN6 to LN390) every
time. Each row is in the result.

## Done and open

**Done.**
- The lookers' lane findings are mended as above, each with a test.
- Seven asks are filed.
- The stage sample is written again.

**Open, worst first.**
- The days' job (`T7-days-job`).
- The first fight's script (`T7-first-script`).
- Nan's order (`T4-nan-order`).
- CONTINUE after a win (`T7-continue-won`).
- The rooms' lines (`T7-room-lines`, `T7-tenant-moth`, `T7-cell-nine-line`).
- Row 11's Rests (`T7-one-way-rests`).
- A one-way stop with no word (`T7-map-skipped`).
- The close lines (`T7-close-true`, `T5-barricade-close`).
- The words met cold (`T7-cold-words`).
- The 3D Counting Man's attack face (LN28): this lane's, left for the 3D redo.
- A burst hides its thing's line while it walks out: this lane's, worst 1.
- The p0 fixer's gate items, not read again this round: `T7-moment-installed`, `T7-name-five`, `T7-onoff-starstruck`,
  `T7-name-slack`, `T7-standin-wide`, and the band `art.screens`.

**Left (not run).**
- `pnpm gfx --game beast` and `pnpm gfx:input --game beast`.
- The gate, `pnpm yard check --stage T7 --game beast`, and the cold read.
- The sweep test on its own (the rest of the client suite passes).
- No browser check of the mends. No mutation run of the new tests.
