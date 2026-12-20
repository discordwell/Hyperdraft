# T7 r1 p0: fixer

Stage T7 (the slice) of `last-train` (*Last Train*), round 1. Lane: graphics, branch `yard/last-train/T7`, from
`a7c251fd7`. Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the run folder (`run/...`).
Nothing is committed: the stage's end commits the tree.

**In one line.** Every verifier finding in this lane is fixed with a test that fails without its fix: each fight now
says its opening line over the stage, CowTrain and CowTrans are named in play, Daisy is seen on a ten-car train, the
packet states the client's sizes, the Devil's size and the piles' key are held, and Cowcatcher's name fits at 1024 by
768. The cold read's lines in this lane's words are said plainly. What the content or the module must say is filed as
asks to gameplay.

## What I ran

All on one build of the fixed tree (client build `4bc898118749`), at a machine load of 20 to 57.

- `tsc` on `client` and `client/test`: clean. The client's suite: 212 pass and 5 skip at first; the two reward
  expectations of "+N scrip" now read "Paid N", and `sweep-sample` timed out under load there and passed inside
  `pnpm gfx`. The game's suite (`yard/games/last-train/test`): 24 files, 395 pass.
- `pnpm gfx --game last-train`: green in 1415 s. 93 frames, 109 pictures, none failing; facts at five sizes, 505 files,
  26 of 26 plants.
- `pnpm gfx:input --game last-train`: the resize sweep passed; 43 specs pass, `play.spec` both tests among them (runs
  from the title to an ending by the page's own controls, and a player's page records its run). Failing:
  - `start.spec` at light and lively, both sizes: "the hero comes in from the left" (ask `T7-early-hero-entry`).
  - `wide-card.spec` (ask `T7-early-chip-text`).
  - `stage-contract.spec` timed out three times at load 38 to 57: each stage screenshot took 8 to 10 s and one
    evaluate 38 s, and no comparison was reached. Run alone at load 20 it passes both its tests.
- The gate, `pnpm yard check --stage T7 --game last-train --record`, with the screens composed again from this build:
  every gate passes, `screen.clipping` included (465 pages). The band `art.screens` fails 27 (below). The advisory
  `words.cold-read-list` lists 133 lines from 270 on the route (below).
- The cold read, twice (`node harness/readers/stage.ts --game last-train --question words`): 470 answers on file.
  Codex gave no answer within 240 s on one line each run ("1HeadbuttPlay: ...", "The Hangman"), so each run exited 3.
- The art handoff (`pnpm art:handoff --game last-train`), written to `run/art-handoff.md` and `.json` since the
  architect's: 211 keys, 189 with a final, 22 with none. Its one change since the integrator's is
  `logo.last_train`'s words.
- The stage sample (`node packages/shell/bin/stage-sample.ts --game last-train`), written again to
  `run/results/T7/r1/p0/stage-sample.json`. Its one change: Daisy stands 35 px at 1024 by 768, where she stood 31. No
  Theatre commit is named in the stage note, so the renderer slot stays open (LN328, LN342, LN368).

## The playable build (LN386)

The early slice's build stays served until this stage's end leaves its stop copy; naming it on the status page waits
on `T7-play-named`. This tree's build plays
from the title to an ending by mouse (`play.spec`). To serve it from the lane: `pnpm yard play --game last-train
--build --port 0`, from `yard/`. Every server and browser I started is closed.

## The band `art.screens` (27 faults, the band round's)

The same faults as the integrator's 25, and two more:

- The hues of the fights of Acts 1 and 3 (3.16 to 3.59 against 3.83), the intro's two scenes (1.76 to 2.31 against
  2.40), and the water tower's page at 1920 and 2560 (3.77, 3.80).
- The figure band's busyness: `over-the-moon` at every size (12.6% to 16.4%), `steerworks` at 1280 (13.9%) and now at
  1920 (10.6% against 10.5%). The fight's opening line now stands in the open ground on the composed fights, and its
  two caption plates add edges there. If the band round needs the room, the caption can stand in the sky instead
  (`captionRoom` in `client/layout.tsx` already falls back to it).

## What I fixed

| Finding | Fix | Regression test |
|---|---|---|
| Verifier 1: no fight's line reaches the screen (client part) | `yard/games/last-train/client/said.ts` takes each fight's opening line from the story's scene the fight plays, in breaths a caption holds with its speaker's name (12 words), every word kept. `client/fight.tsx` draws it on the fight's first turn with the shell's `Captions`. `client/layout.tsx` `captionRoom` finds its room: the open ground under the plates and over the band, or the sky under the run bar where the ground has none, clear of every plate, intent, chip, count and figure. | `client/test/said.test.tsx`; `client/test/layout.test.tsx` "the line said as a fight opens" and the room's clearance in the invariant walk |
| Verifier 1: the scenes by day (content part) | Filed `T7-scene-days` to gameplay. | (the ask) |
| Verifier 2: CowTrain and CowTrans only on the title | `bible/story.ts`: the gate crew, the brand inspection, the rail gang, the imp's notices and the Steer Clear sign are CowTrans's; the clerk's engine, the Cash Cow's scrip and the repossession are CowTrain's; the Company Town is "a proud division of CowTrans". Every first fight of a run (the Yard Gate) says CowTrans. Dated comment at the bible's head. | `test/story.test.ts` "CowTrain and CowTrans" |
| Verifier 3: a long train shrinks until the cow is not seen | `client/layout.tsx` `HERO_LEAST`: Daisy never stands under 4.5% of the height (40 px at 1440 by 900, 35 at 1024 by 768); at ten flatcars she stood 15 px. | `client/test/layout.test.tsx`: Daisy at least 32 px in every case of the walk (5 sizes, 3 to 10 flatcars, 0 to 3 foes a place, three aspect sets) |
| Verifier 4: the packet states old figure sizes | `docs/yard/last-train/style/packet-night-line.md` section 3: foes 24.5%, the Devil 1.4 times and taller than the engine, a foe alongside's feet 96 px over the band, Daisy's least, where the opening line stands, and the fit paragraph's sizes. | (a document) |
| Verifier 5: no test holds the Devil's size | A test of its own numbers: the Devil riding stands at least 1.3 times every other foe of his fight and at least as tall as the engine, at every size and three train lengths. It reads neither `RIDER` nor `isRider`. | `client/test/layout.test.tsx` "the Devil riding" |
| Verifier 6: no test holds the piles' key | `copyOf` exported from `client/pages.tsx`; a test upgrades one copy of a real new run's deck and observes it. | `client/test/piles.test.tsx` |
| Verifier 9: the title's mark is a lightning bolt | `art/tables.ts` and the packet's marks table ask Codex for the engine's front head-on with a pair of short cow's horns on its smokebox. No picture painted (LN374). | (words for Codex: the handoff) |
| Gate `screen.clipping`: Cowcatcher's name 1.08 px past its box at 1024 by 768 | `client/layout.tsx` `END_COLUMN` 236 to 226 (HIGHBALL, UNDO and END TURN take 194 with the edge): a hand of five now stands 126 px faces at 1024 by 768, a width the face table measures, where it stood 124. The harness ask `T7-name-slack` stays open for the shell's own rule. | `client/test/hand.test.tsx` "a hand of five" |

## The cold read's lines (`words.cold-read-list`: 142 before, 133 after)

Taken in this lane's words:

- Intents: "1 Strength on itself" is now "gains 1 Strength" (and "puts N Weak on you", "gives every foe N"); the
  train's clauses read "adds 2 Drag to your train", "climbs onto your rear car", "hooks your rear car off the train"
  (`client/table.tsx` `trainLine`).
- Money on controls says money plainly (WORDS rule 9; "scrip" is on the voice page's list): the bars' "Money 114",
  the reward's "Paid 15", the shop's "Costs 50", "Buy Hot Box for 50", "Remove a card: 75", the money glyph's title.
  `client/test/pages-r1.test.tsx` holds that no tip or label of the reward page says scrip.
- The Berth's words: "Pick a card for flatcar 2", "Put Brace on flatcar 2", "Brace rides on flatcar 2".
- The chart's trouble marks say whose: "Foes ahead", "Foes alongside", "Foes aboard" (bible strings and glyph titles).

- "Daisy's engine" on the chart is "Your engine": no screen says her name before it.

The 133 left are mostly lines the readers would cut: tooltips that say what a control does (B5.4 asks every control
one), the story's own lines, now with each fight's opening, and its titles. Kept, each a decision below: the place
names (8 lines by rule), the owner's lines (LN210), and the CowTrain and CowTrans marks. A long opening line cut at its
middle reads as two fragments to a reader shown one ("built for you."), as decision 2 accepts.

Not this lane's, filed as `T7-cold-words` to gameplay: END TURN's and the Berth's action words, the Town's "Model",
and four fittings' words. The shell's "Close", "NAMES", "Undo" and "More below" are the harness's.

## Late notes

Read at the start, at each append to my notes and before this report: 56 rows, LN209 to LN387, unchanged. The result
lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Each fight's opening line is drawn as captions on its first turn, in the open ground or the sky | Wait for the content to place the story's lines | Verifier finding 1; the bible gives every fight an opening; captions are counted as lines, not words at rest | `openingOf` in `client/said.ts`, the caption in `client/fight.tsx` |
| 2 | A sentence too long for one caption is cut at its comma nearest the middle, else the word nearest it | Shorten the bible's lines | WORDS rule 6: budget the screen, never the sentence | `cutWithin` in `client/said.ts` |
| 3 | Daisy has a least height and stands taller than the train's scale on a long train | Draw the train on two rows, or let the rear cars leave the screen | LN222 needs every car seen; the width holds twelve vehicles only at about 80 px each | `HERO_LEAST` in `client/layout.tsx` |
| 4 | The place names stay in the stations' tooltips (Tally Point, Hornswoggle Siding, Brand Crossing, Cud Junction) | Rename them, or drop them from the tooltips | B5.22 keeps the trade's talk in place names; the stations draw no other name | Name the stations plainly in the story's chart names |
| 5 | Money is "money" on every control; "scrip" stays in what people say | Keep "scrip" on the bar | WORDS rule 9; the voice page lists scrip | `client/chart.tsx`, `fight.tsx`, `pages.tsx`, `glyphs.tsx` |
| 6 | The end column is 10 px narrower so the hand's faces are 126 px at 1024 by 768 | Wait for `T7-name-slack` | The gate holds the stage on it; the column needs 194 px | `END_COLUMN` in `client/layout.tsx` |
| 7 | The handoff is written since the architect's, not since the integrator's | Since the integrator's | Written since the integrator's, it listed only the logo, and the 40 rewordings Codex has not painted dropped out of its list | Write it again with `--since` the integrator's file |

## Open

Worst first.

- `T7-scene-days` (gameplay): the story's scenes between fights (The Devil Rides Up, The Back Car and the rest) are
  never played. The fights' own opening lines now reach the screen.
- `T7-expert-loses` (gameplay): on the trunk's T4 rules the sim's expert loses every run. This is tuning data for T5.
- `art.screens` (band): 27 faults, above.
- `start.spec` x4 waits on `T7-early-hero-entry`, and `wide-card.spec` on `T7-early-chip-text` (harness).
- `T7-cold-words` (gameplay): END TURN's and the Berth's action words, the Town's "Model", and four fittings' words.
- The cold read's other lines, kept (decision 4 and the list above).
- `T7-play-named` (harness): the status page does not name the served early slice.
- `T7-sample-reach` (harness): the sample has no multi-target or multi-hit beat from the first fight. The early
  slice's sample beside it has both.
- Three client tests skip until `T7-car-words` and `T7-ear-tag-words` land (gameplay).
- Seen in the frames, mine, for the lookers: the Devil's intent chips stand on his chest (`a3_devil`), and a foe
  aboard's plate overlaps a Heeler's head (`fight-three-places` at 1440 by 900).
- `T7-name-slack` (harness) stays open for the shell's own rule. The client no longer trips it.

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768.
- Codex's repaints, `logo.last_train`'s new mark among them, and the 22 pictures with no final.
- The stage's end: the trunk merge and the stop copy. Nothing here is committed.
