# T7 r10 p0: fixer

Stage T7 (the slice) of `beast`, round 10. Lane: graphics (`yard-trunk-lanes/graphics`), on the integrator's last
checkpoint `5d98ae013`. Paths are from the lane's root or the run folder. Nothing is committed: the stage's end does it.

**In one line.** The verifier's two look findings are mended at their cause: the fallen now lie on the fight's whole
floor, in one place all fight, never in the open cage and never more than half under a fighter. The hand-veiled fault
is mended. The 12 breaks nothing caught each have a test that fails without them. Both loops are green on one build,
apart from the frame that waits on two card names. The gate passes 20 of 24 gate checks. The four that fail each wait
on an ask (three to the harness, one to gameplay).

## What I mended, each with a test that fails without it

1. **The fallen moved in the middle of a turn, and lay over a caged thing's home** (verifier finding 1).
   - **Cause.** `table.tsx` laid the bodies clear of what stood at that moment. A thing that ran into the cage left its
     home empty, so the bodies were laid again, and the stage walked them to the new place.
   - **Mend.** The bodies are laid on the fight's whole floor (`fallen.tsx` `Floor`): him, his camera, every thing's
     home and its intent whoever is loose, caged or shut now, and the open cage at its largest. Nothing on that floor
     changes in a fight, so nothing moves.
   - **Test.** `fight.test.tsx` "lays the fallen once for the whole fight, out of the open cage and showing at least
     half of each, at every size". It plays the verifier's own case (the boss's room, run seed 4, both moths run in).
2. **Bodies lay in the open cage and under the moths** (verifier finding 2; LN208; packet section 18).
   - **Cause.** On a full floor, each body was laid where it covered least, the cage included. A body could lie
     wholly under a fighter.
   - **Mend.** `fallenPlaces` never lays a body over the open cage. A body takes, in turn:
     - a clear place by its spot, the front row first;
     - a clear place anywhere on the floor;
     - the place where it shows most of itself, at least half (`SEEN_LEAST`).

     Where the front row is full, a body may lie further up the floor (`ROWS_UP`, to 0.4 of his height, which is still
     floor on the 3D stage), smaller there. A body with none of these is not laid in that room (decision 1). Carried to
     other window sizes, a body keeps its share and its depth and is moved out of the cage (`fallenCarried`).
   - **Tests.** `fallen.test.tsx`:
     - "never lays a body in the open cage, nor where fighters hide more than half of it";
     - "lays a body with no room at the front further up the floor and smaller";
     - "carries the bodies to another window's floor at their share and depth".
   - **By eye**, in scratch `shots-after/` and the composed screens: on both stages the bodies lie at the back of the
     room, behind the moths, and none is in the cage. The stage sample is written again
     (`run/results/T7/r10/p0/stage-sample.json`). Before, `fallen:1` stood at x 469 at 1440, inside the cage.
3. **screen.hand-veiled: A Hundred Days, picked, lay under its own peek at 1024 by 768.**
   - **Cause.** The row keeps the turn's six places, so each card is narrower than a card's size. The page drew the
     peek of a picked card over its own slot.
   - **Mend.** `fight.tsx` `peekOf`: a picked card shows its peek only where it is drawn by its spine. A narrow card
     picked stays in sight in its slot, drawn picked. A card pointed at still peeks.
   - **Test.** `hand.test.tsx` "the peek over the hand". The gate now passes it.
4. **Twelve breaks that no test caught** (verifier finding 5). The table below lists each, with its test. My own
   mutation run (scratch `mutate.py`, `mutants/results.jsonl`) applies each break to the lane's file and runs its tests.
   All 12 fail, and so do 4 breaks of this round's own mends: the fallen re-laid by the moment, a body in the cage, a
   body wholly under a fighter, and a narrow picked card peeked.

| Break | Test |
|---|---|
| A thing's panic not drawn: the run past the bar, the `+N` | `cage.test.tsx` "draw every count the turn holds" |
| Hype and the big noise not drawn | the same |
| The Stick of Chalk's count not drawn | `cage.test.tsx` "draw the Stick of Chalk's waiting Fright" |
| The "runs in" mark not drawn | `cage.test.tsx` "mark the thing a held card takes to its nerve" |
| The hits past Block given as the whole hit | `cage.test.tsx` "count the hits that reach him past his Block" (the press's own loss) |
| The burst said to leave "a quarter" | `cage.test.tsx` "say what a burst leaves of a thing's nerve" (read from the burst's outcome) |
| END TURN as "PLAY", HOLD DOOR as "PAUSE" | `cage.test.tsx` "keep the ends' plain words", word for word (LN24, L61; dated) |
| A caged thing's intent left inside the bars | `fight.test.tsx` "lifts the intent of a thing in the cage" |
| A room walked past not barred | `run-pages.test.tsx` (the key's marks test): a bar under every room walked past |
| The cover's "Like & shut the door" emptied | `dress.test.tsx`, word for word (LN17; dated) |

5. **The cold read.** These are the lines in this lane's paths that read as nobody's words:
   - A price ran into its name: "The Old Padlock50", "Take a card out15" and "Sleep+11". `views.tsx` `Price` now says
     ", for 50", unseen as the shell's own offers do. The Rest's heal reads "Sleep +11". Test: `run-pages.test.tsx`
     "says each price apart from what it buys".
   - The short chip's line said the shortfall twice. `cage.tsx` `shortLine` now opens on the choice.

   The cold read was run again on this build (scratch `coldread-1.log`, `coldread-2.log`). The same three readers sat,
   claude-opus, codex and claude-sonnet. No line was left unasked. As in the integrator's runs, six pages could not be
   photographed.

   `words.cold-read-list` read 349 lines, and 288 were read by two readers or more. It lists 61 lines not passed and
   116 cuts. The integrator's run listed 57 and 121.

   - The run-together prices now read "The Old Padlock, for 50", and two readers of three would still say "Buy The Old
     Padlock for 50".
   - The short line still reads as more than anyone says at once.
   - The rest of the list is unchanged:
     - the module's count sentences (`CountDef.says`, gameplay's);
     - the bible's lines;
     - protocol's choice names (ask `T7-choice-words`);
     - terms met before the game says them (Hype, loud, bars, Fright, Nan, cells, forfeit, classes).

## The loops, on one build (`996518c7855d`)

- **`pnpm gfx --game beast`** (scratch `gfx-1.log`):
  - The typechecks, the shell's tests and the client's suite (22 files) pass. Facts at five sizes show 26 of 26 plants.
  - The frames pass fails one frame of 120. It is `fight-hand-7` at 1440, the two card names of five words. Those
    names are the content's (ask `T7-name-five`, to gameplay). The integrator's loop failed the same frame.
  - Run alone, `sweep-sample` once timed out under a load of 55 to 79. Alone it passes, and in the loop's suite it
    passed.
- **`pnpm gfx:input --game beast`** (scratch `input-1.log`): green. 47 specs pass and 11 are skipped. The resize sweep
  covers 7 screens and catches 3 of 3 plants. The recorded-run spec (`play.spec.ts`) passes.

## The gate

`pnpm yard check --stage T7 --game beast --record` ran on this tree (build `996518c7855d`, scratch `gate-1.log`). It
composed the screens again into `art-runs/yard-beast/final/gloss/`.

**Pass:** page.credits-shown, page.every-card-renders, page.says-true, screen.dress, screen.figure-size,
screen.hand-veiled (failed in the integrator's run), screen.harder-way, screen.intro-pictured, screen.map-shows-ahead,
screen.money-always-shown, screen.pending-choice, screen.resize-sweep, screen.scene-shown, screen.text-contrast,
screen.text-size, screen.tip-every-control, screen.truth, the band content.card-words, and the advisories.

**Fail:**

| Check | Faults | Waits on |
|---|---|---|
| screen.installed-card-seen | 85 | `T7-moment-installed` (harness): frames held at a step's moment |
| screen.words-at-rest-fight | 10 | `T7-name-five` (gameplay): two card names of five words |
| screen.glyphs | 5 | `T7-onoff-starstruck` (harness): an on-or-off status has no count |
| screen.clipping | 3 | `T7-name-slack` (harness, filed this round), below |
| art.screens (band) | 36 | the band round. Fight screens are within a point of the integrator's. `eyes` is 0.9 to 1.4 points lower, and the run page is unchanged |

**screen.clipping, measured.** I measured the shop's deck row in the browser (scratch `measure.ts`). The upgraded
Surprise! is a 96 px face. Its name stops at the 15 px step with scrollWidth 74 against clientWidth 73. The shell's
card fit (`Card.tsx`) allows one whole pixel, so it does not step down. The walker faults text 1.44 px past its box.
The two rules disagree, and both are the harness's, so I filed ask `T7-name-slack`. Nothing in the client's page makes
the name longer.

## Asks

- **Filed:**
  - `T7-name-slack` (harness): the card's name fit and the walker's name cut disagree by a pixel's slack.
  - `T7-choice-words` (harness): a choice from the hand is named "put on top Surprise!". All three cold readers say
    nobody says it so (protocol `names.ts`).
  - `T7-standin-wide` (harness): the 2D markup fallback draws a stand-in in a box half as wide as it is tall. A lying
    body is drawn about a fifth of its place's length on every frozen frame, while the canvas stage draws it whole.
- **This stage's to close:** `T3-cage-screen` and `T3-noise-count` were closed by the integrator. I checked them, and
  nothing this round undoes them.

## What I kept, and why

I kept everything the units and the integrator built, apart from the following:

- how the fallen are laid;
- whether a picked narrow card peeks;
- the price and heal separators;
- the short chip's line.

The look, the story and the style stand (LN192). The 3D stage stays the renderer (LN367). The carried patch stays
dropped (LN383). The art handoff is unchanged, since no content changed.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A room whose floor shows less than half of a body lays that body nowhere | Lay every body the data names, behind fighters if need be (the fallen unit's rule) | Probe (scratch `floor-*.jsonl`): at 1440, with five bodies a room, a floor of 0.5 lays 47 of 125 places, and rooms of three tall things (drain, chairs, barricade, crates, lockers, coat rack, mirror) lay none. A body laid anyway lay in the cage or under the moths (verifier finding 2; packet 18: "clear of every figure's place and of the open cage") | `SEEN_LEAST` in `fallen.tsx` (lower lays more, more hidden) |
| 2 | Bodies may lie up to 0.4 of his height up the floor, smaller (1.1 of their size per share of his height) | Front row only | The front row has no 288 px gap in any room of two things or more at 1440. The 3D Site's floor meets its back wall about 0.45 of his height up | `ROWS_UP` and `SHRINK` in `fallen.tsx` |
| 3 | A picked narrow card stays in its slot with no peek | Keep the peek and lift it off the card | The peek over its own slot hid 100% of it. Lifting it would cover the things' lines over the band | `peekOf` in `fight.tsx` |
| 4 | screen.clipping is left to the harness's ask | Widen the shop's deck row so this one name fits | The cause is the shell's fit against the walker's slack. A wider row moves the cut to another name and size | Answer `T7-name-slack`, or change `shopDeckSize`'s 96 |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes and before finishing. It held 115 rows at the
start and 121 at my last read (LN6 to LN390).

- **LN384, LN385, LN386** are the owner's rows, placed at T3 and T5: keep builds whatever a gate says, hold only for
  an unplayable game, and keep the last playable build served. This round throws no build away, and what it leaves
  goes on with its asks.
- **LN388 to LN390** are T5's tuning, carried to A6 and F3.

None of them is this stage's. Each row is in the result.

## Done and open

Done:

- The fallen are laid once a fight, out of the cage, at least half in sight (findings 1 and 2).
- screen.hand-veiled passes.
- The 12 uncaught breaks have tests, and my mutation run confirms each one.
- Prices are said apart from their names, and the short chip's line is shorter.
- Both loops are green on one build, apart from the content frame.
- The gate was run with records, and the stage sample was written again.
- Three asks were filed.

Open, worst first:

- screen.installed-card-seen (85), waiting on `T7-moment-installed`.
- screen.words-at-rest-fight (10) and the frame `fight-hand-7`, waiting on `T7-name-five`.
- screen.glyphs (5), waiting on `T7-onoff-starstruck`.
- screen.clipping (3), waiting on `T7-name-slack`.
- The band art.screens (36), the band round's.
- The frozen 2D fallback draws the bodies small, waiting on `T7-standin-wide`.
- The rest of the cold read's list (61 not passed, 116 cuts). It is advisory, and most of its lines are the module's
  counts, the bible's lines or protocol's choice names.
