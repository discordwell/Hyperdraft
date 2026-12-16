# T7 r2 p0: fixer

Stage T7 (the slice) of `last-train` (*Last Train*), round 2. Lane: graphics, from `0ffc3a445`, clean at the start.
Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the run folder (`run/...`). Nothing is
committed: the stage's end commits the tree.

**In one line.** LN405's cause is found and fixed: the struck foe's plate was painted on a layer in one replay and
not the other. The worst finding of the round is fixed at its cause: a foe alongside now stands clear of the train, so
a press or a drop on a drawn flatcar lays the card. The act card plays between acts; the hook, the highball's Cinder,
a dead car, a hit on a car and a stop's cost to tomorrow are said where the player looks; a felled foe keeps its place.
Every gate passes on this build, the input loop's `stage-contract.spec` and `play.spec` among the specs that pass; the
five specs that fail are filed asks.

## What I fixed

Each fix is at its cause, with a test that fails without it (the proof is below the table).

| Finding | Fix | Regression test |
|---|---|---|
| Looker-screen 1, first-timer 2 (worst 3): at 1024 by 768 and 1280 by 720 a press or a drop on a drawn flatcar played the card at the Heeler over it | A foe alongside stands clear of the train (`client/layout.tsx` `feetAlongside`): its head under the flatcars' drop, lower again where the window lets its intent stand over its head; its plate keeps its foot on the band and stands over its feet where it must. Its drop starts under the flatcars' drop (`client/table.tsx` `foeDrop`). This also takes the Heelers' heads off the flatcars' wheels (looker-screen 7, in part) and the Hook Car's crane off the caboose | `client/test/layout.test.tsx` "a foe alongside": every point of every drawn flatcar takes a drop to that flatcar, at every size, for four fights |
| Looker-rules 1: the act seam was not drawn | `client/engine.tsx` `actCard` and `seamOf`: each act a step starts shows its card first, "Act Two: The Steerworks.", with the heal between acts under it ("Daisy heals 24 on the way."), over the act's own place (`client/pages.tsx` `panelKey`), with CONTINUE. The facts state it as a scene of the seam (`client/facts.tsx` uses the engine's `seamOf`). The closing and opening scenes are the content's: ask `T7-seam-scenes` | `client/test/pages-run.test.tsx` "plays the act card as a run starts its next act"; `frames.test.tsx` and `engine.test.tsx` follow the card |
| Looker-rules 2, first-timer 4: the hook's Strength was never said, and the hooked card vanished | The Hook Car's intent says it takes the rear car and the Hangman Express hits 3 harder for each car it takes, until the Hook Car falls (`client/table.tsx` `HOOK_LINE`, the number from the train's tuning). The engine's Strength tooltip says how much of it the hook gives. The hooked cards stand over the Hook Car's plate, the hook's glyph and each card's picture, their words behind a hover (`client/fight.tsx` `HookLoad`) | `client/test/car-lost.test.tsx` "the Hangman's hook": 4 tests |
| Looker-screen 10: the hooked car's mark said "rides with the hook" after the Hook Car fell | `lostLine(…, onHook)` says the card dropped into the discard pile once it is off the hook | the same describe |
| Looker-rules 3: Open Her Up's tooltip gave the whistle's cost and time, and no word said its Cinder | The card's tooltip says each car it runs throws a Cinder (`client/fight.tsx` `handLine`). The Highball keyword says the whole train runs, the Cinder, and HIGHBALL's cost apart from a card's "Highball now" (`client/words.tsx`). The face's own words are the train module's: ask `T7-highball-cinder` | `client/test/lay-taught.test.tsx` "says the Cinder each car it runs throws" |
| First-timer 10: a Cinder's and the Ear Tag's tooltips promised a car that fires | A card with no train data couples on "as a dead car. It fires nothing, and it stays out of your draw for the rest of the fight." (`handLine` `dead`, `client/table.tsx` `deadCar`) | `lay-taught.test.tsx` "a junk card laid" |
| Looker-rules 5, first-timer 5: a stop today shut tomorrow's stops, and the chart said so only the day after | Each stop's tooltip says "A stop today shuts the stops tomorrow: no stopping two days running." while tomorrow is a day of ways, and each day ahead says its stops are "never two days running" (`client/chart.tsx` `shutsTomorrow`, from the economy's `offDutyWhen`) | `client/test/chart.test.tsx` "a stop today on the chart": 2 tests |
| Looker-screen 9, first-timer 12: a fight with a deadline was drawn twice | On its last day such a fight, open today, reads "Last chance: Rustlers", and the day's tooltip says it is one of today's ways (`client/chart.tsx` `LAST_DAY`) | `chart.test.tsx` "a fight with a deadline that is open today" |
| Looker-screen 2: a dead car's crate and its chip stood in one place | The crate's box is the layout's (`client/layout.tsx` `crateRect`), and the chip of a car whose card has no painted car stands over its crate (`LayoutInput.laden`) | `layout.test.tsx` "a card's crate on a bare flatcar" |
| Looker-screen 4: with Names on, "DISCARD PILE" ran under the first hand card | The piles' names under their counts are one word, "Draw" and "Discard"; the tooltips keep the whole names (`client/fight.tsx` `PILE_NAMES`) | `client/test/fight.test.tsx` "the piles' names with Names on" |
| Looker-screen 5: cards that cannot be played looked like cards that can | A slash in the Devil's raspberry over the cost of a card that can be neither played nor laid (`client/fight.tsx` `CantMark`); no veil, so the hand keeps its full strength | `fight.test.tsx` "a hand card that can be neither played nor laid" |
| Looker-screen 8, first-timer 3: a foe's fall moved the rest, and the Yard Bull's moved the train | A foe felled this fight keeps its place until the fight ends (`client/slice.tsx` `fallenBy`, `Local.fallen`; the layout's `gone` foes). A foe that boards is not kept, as it may have stood on a car | `layout.test.tsx` "a foe felled this fight": 2 tests |
| First-timer 13: after a hard fight the card page had no heading | What the fight paid stays the heading of every page of its reward (`client/slice.tsx` `onStep`) | `car-lost.test.tsx` "a fight's pay as its reward's heading" |
| First-timer 14: a car's flatcar number sat in the cost's round disc | The number stands on a square plate (`client/fight.tsx` `ChipFace`) | `fight.test.tsx` "a car's flatcar number" |
| First-timer 17: the Cash Cow was never pictured | Her key `char.trader.idle` with words for Codex (`games/last-train/art/tables.ts`), drawn beside her line in the shop (a stand-in until it is painted) | (a picture key; the handoff lists it) |
| Looker-rules 10 (CowTrain's mark): it stood on the title page alone | The engine's words paint CowTrain's mark on the tender's side (`art/tables.ts` `ENGINE_PAINT`, dated comment) | (art words; ask `T7-handoff-stale-final` for the handoff to ask for the repaint) |

**The proof.** With HEAD's sources put back for the round's source files (the fixed files kept in the seat's scratch,
restored and the diff compared byte for byte after), 19 of the new tests fail, most on their assertion and five on an
export the old tree lacks (`hookedLine`, `shutsTomorrow`, `deadCar`, `crateRect`, `fallenBy`); `pages-run.test.tsx`
fails to load for `seamOf`. Two tests added later were proved the same way, alone: "a foe alongside's intent" (with the
fallback off, the 1024 by 768 Heeler's intent stands on its top half) and "every plate of a fight" (without the layer
style, Daisy's plate lacks it). "a hit aimed at a car" reads `car-hit`, a glyph the old tree has no name for.

Also fixed after the table:

| Finding | Fix | Regression test |
|---|---|---|
| Looker-screen 3: every foe alongside wore its intent across its face | Over its head where the window has room (1440 by 900 and up, with the foe stood clear of the train); else over its plate's right end, on its feet (`client/layout.tsx`) | `layout.test.tsx` "a foe alongside's intent": never on the top half of its own figure, at every size |
| First-timer 1 (in part): a hit that takes a car looked the same as one on Daisy | A hit whose move aims at a car (the train's `car:` flags on the hit) wears its own glyph, a blow on a flatcar (`car-hit`, `client/glyphs.tsx`), and its tooltip says which car and the train's rule: "A hit on a car meets your Block. If any of it gets past, the car is knocked loose and you take none of it." The facts state the same glyph (`client/facts.tsx` `heldChip`). Which flatcar it names waits on `T7-early-named` | `car-lost.test.tsx` "a hit aimed at a car" |
| LN405: two replays of one play drew different pictures | Below | `fight.test.tsx` "every plate of a fight" |

## LN405: the replay's frame-8 difference

LN405 asked for the cause of round 1's open defect first. Found and fixed:

- **The probe.** The seat's own copy of the spec's two replays (the fight frame's save, its first card play, a held
  clock, every eighth frame's picture and markup kept), on HEAD's build (`0ffc3a44`), in the browser slot.
- **What differs.** Frame 0 is the same. From frame 8 to rest, 6 pixels differ, 4 levels apart: the rounded corners of
  the struck Yard Bull's health bar (x 76 to 162, y 372 to 383 at 1440 by 900). The figures' places and poses are the
  same, so only the picture check failed.
- **The cause.** The plate fades its opacity as its figure arrives and when a hit moves it (`packages/shell/src/ui/
  presence.ts`), so the browser lifted the plate onto a layer of its own in one replay and not the other, and painted
  the bar's corners a little differently.
- **The fix.** Every plate of the fight stands on a layer of its own for good (`client/fight.tsx` `PLATE_LAYER`,
  `willChange: opacity`). The probe on the new build, twice: every frame the same.
- **The test.** `client/test/fight.test.tsx` "every plate of a fight": each plate's style holds the layer (fails
  without). The spec itself is the input loop's (below).

## What I ran

One browser job at a time, in the machine's one browser slot (taken at 13:22Z after a wait from 05:15Z: another
game's fixer held it), one worker.

- `tsc` on `games/last-train`, its `client` and `client/test`: clean.
- The client's suite (`vitest --config games/last-train/client/vitest.config.ts --maxWorkers 1`), before the last fixes:
  21 of 23 files, 248 tests pass, 4 skip. `frames.test.tsx`'s seam test held "no seam where the content declares
  none" and now holds the act card (passes, 12 of 12). `sweep-sample.test.tsx` timed out at 300 s under load and
  passed alone (296 s). After the last fixes, every changed test file again: 121 pass, 3 skip, and `layout`,
  `car-lost`, `art`, `facts`, `tips`, `hand`, `unclaimed`, `frame-claims`: all pass.
- The build (`packages/shell/bin/build.ts --game last-train`): client build `6a40d75d37a7`.
- The frames (`packages/shell/gfx/run.ts`): 96 frames (the act cards' two among them), 112 pictures, 0 failing. Read by
  eye: the act card over the Steerworks, the Heelers clear of the train with their intents over their heads at 1440 by
  900, the Hangman fight, the Cash Cow's stand-in by her line.
- The facts (`loops/facts.ts`): 96 frames at five sizes, 520 files, 26 of 26 plants shown.
- The input loop (`loops/gfx-input.ts --game last-train --workers 1`): the resize sweep passed (8 screens, 3 of 3
  plants). Specs: 42 pass, 11 skip, 5 fail. `stage-contract.spec` passes (LN405). `play.spec` and `resize.spec` pass.
  The five that fail are filed asks: `start.spec` four times, "the hero comes in from the left" at light and lively
  (`T7-early-hero-entry`: every figure of this game walks in from the right), and `wide-card.spec`
  (`T7-early-chip-text`).
- The gate (`node harness/bin/yard.ts check --stage T7 --game last-train`) on this build: every gate passes, among them
  `screen.clipping`, `screen.dress`, `screen.glyphs`, `screen.text-contrast`, `screen.text-size`,
  `screen.tip-every-control`, `screen.truth` and `screen.words-at-rest-fight` on 480 pages, `screen.figure-size` on 360,
  `screen.installed-card-seen` on 95, `screen.scene-shown` on 10 (the act cards), `screen.resize-sweep` on 8,
  `page.says-true` on 18741 claims and `page.every-card-renders` on 9623. The advisory `screen.covered` passes (round 1:
  10 controls on 4 pages, the flatcars under the Heelers). The band `art.screens` examined nothing: its screens were
  composed from an older build (the stage's end composes them again with `--record`).
- The cold read (`node harness/readers/stage.ts --game last-train --question words`), three runs (its bound is 120
  lines a run), 777 answers on file for build `6a40d75d37a7`. `words.cold-read-list` (advisory) lists 42 lines that do
  not read cold. Mended in this lane after it: "Last day:" before a deadline fight read as a day gone by (now "Last
  chance:"); the hook's lines ("the car on the hook" was not known: now "takes your rear car off the train", "each car
  it takes", "Taken by the hook"); the foes' intents with no subject ("Stoke Up: gains 6 Block." is now "it gains 6
  Block"); "Its next move is hidden." (now "You can't see what it does next."); a station's "Day 4, Lowing Bend:
  today" (now "you are here"). The rest are the content's words (Long Siding, Headlamp, Pressure Gauge, Asbestos
  Gloves, the Berth's hub names), the protocol's spoken action names ("Follow Rustlers", "End turn: lay Headbutt on
  flatcar 1 and highball"), the game's own taught words (CowTrain, Couple, Block, Drag, HIGHBALL), or a tooltip a
  reader would cut: data for the words stages, under `T7-cold-words`.
- After the cold read's mends: the build `2bf8f7e873ba` (with "Last chance:") ran the frames (96 frames, 112 pictures,
  0 failing), the facts (520 files, 26 of 26 plants), the resize sweep (8 screens, 3 of 3 plants) and the gate: every
  gate passes again.
- The final build `7018c4e5034d`, with the other mends: the client's whole suite (23 files, 253 pass, 4 skip), the
  frames (96 frames, 112 pictures, 0 failing), the facts (520 files), the resize sweep (8 screens, 3 of 3 plants) and
  the gate: every gate passes. The input loop's specs ran on `6a40d75d37a7`; the builds after it change words in
  tooltips and one chart label only.
- `pnpm art:handoff` and the stage sample: below. The seat's scratch keeps the probe, its pictures, every job's output
  and the fixed files.

## Asks filed

- `T7-seam-scenes` (gameplay): the acts' closing and opening scenes from the bible's seams.
- `T7-highball-cinder` (gameplay): Open Her Up's face says its Cinder (widens `T7-early-highball-words`).
- `T7-closing-lines` (gameplay): the Hangman's "empty" and the Rustlers' fire bucket, which read cold as nothing.
- `T7-handoff-stale-final` (harness): the handoff never asks to paint again a final older than its words
  (`logo.last_train`'s bolt) or a vehicle whose words changed (`char.engine.idle`, CowTrain's mark).

## The art handoff

`pnpm art:handoff --game last-train --out run/ --since` round 1's handoff (copied to the seat's scratch first):
`run/art-handoff.md` and `run/art-handoff.json`. 213 keys, 189 with a final, 24 with none. Its change since round 1:
`char.trader.idle` added (the Cash Cow). The engine's new words (CowTrain's mark) are not listed as changed, and the
title's bolt is not listed to paint again: the handoff cannot see either (`T7-handoff-stale-final`). Codex: paint
`logo.last_train` again from its words (an engine's front with cow's horns, not the bolt), and `char.engine.idle` with
CowTrain's mark on the tender.

## The stage sample

`run/results/T7/r2/p0/stage-sample.json`: 7 figures at 1440 by 900 and 1024 by 768; the turn in 4 steps. The first
fight still deals no multi-target or multi-hit action (`T7-sample-reach`). No Theatre commit is named, so the renderer
slot stays open on the 2D stage (LN328, LN342, LN368).

## Late notes

Read at the start, at each append to my notes and before this report: 59 rows, LN209 to LN405, until LN408 was added
at 15:25Z (Heat's count at A6's tuning: not this stage's). LN405 is taken above. The result lists each row.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A foe alongside stands clear of the train, lower than the ground's row where the window is short, its plate over its feet | Keep the foes on the row and split the drop by the figure's silhouette | Round 1 and round 2 found the overlap from both sides (a drop on the head laid the card; a press on the deck played it); at one foe height (`screen.figure-size`) a 768-high window has no room for the foe, its plate and the rail apart | `feetAlongside` in `client/layout.tsx` |
| 2 | The act card is drawn as a picture of the seam, its line narrated | A banner over the next act's first page | Core's rule 186 names the card; the shell's ScenePanel is how a seam is drawn and read (`screen.scene-shown`) | `actCard` in `client/engine.tsx` |
| 3 | A felled foe's place is kept to the fight's end, but not a boarder's | Slide the rest to their new places | StS keeps places; a boarder may have stood on a car | `fallenBy` in `client/slice.tsx` |
| 4 | An unplayable card wears a slash over its cost | Dim the card | A dimmed card is a veiled hand to `screen.hand-veiled` | `CantMark` in `client/fight.tsx` |
| 5 | The Cash Cow gets a key for Codex and a stand-in | Leave her unpictured until a stage asks | First-timer 17; LN374 gives the painting to Codex | `trader` in `art/tables.ts` |

## Open

Worst first; the result's `open` gives each with its asks.

- Worst 2, waiting on gameplay: the scenes between fights (`T7-scene-days`; Clinker is still met only by his first
  caption); the acts' closing and opening scenes round the act card (`T7-seam-scenes`); which flatcar a foe's hit names
  (`T7-early-named`: the hit now says which car by its glyph and words, but no car is bracketed on the train); Coupling
  Rod's car words (`T7-car-words`, `T7-early-rod-ends`); Drag in every first fight and a dull Act 1 on starters
  (`T7-expert-loses`, tuning data for T5).
- Worst 2, waiting on the harness: the train stands still on a still ground (`T6-moving-ground`, or the Theatre).
- Worst 1, mine: two Heelers still overlap each other at 1024 by 768 and 1280 by 720 (two dogs at one foe height are
  wider than the ground, round 1's decision 2); the Cash Cow's removal row draws faces at 120 px at 1024 by 768 (the
  least face is the clipping gate's floor; more rows by count push the shop past a 720-high page).
- Worst 1, waiting on others: the days ahead beyond the fixed ones (`T7-early-ahead-days`); Open Her Up's face
  (`T7-highball-cinder`, `T7-early-highball-words`); the intro's CONTINUE over END TURN (`T7-intro-continue-press`); the
  intro under the run bar (`T7-intro-bar-room`); the two closing lines (`T7-closing-lines`); Long Siding's cap
  (`T7-siding-cap`); the card words' mixed terms (`T7-cold-words`, `T7-car-words`); the Ear Tag's face
  (`T7-ear-tag-words`); the title's bolt and the engine's CowTrain mark, to paint again (`T7-handoff-stale-final`;
  Codex); the Devil's rose, the Devil's desk and the Cash Cow, to paint (Codex, from the handoff); the input specs
  above (`T7-early-hero-entry`, `T7-start-click-race`, `T7-early-chip-text`).
- Band `art.screens`: examined nothing at this build; the stage's end composes the screens again.

## Left

- `pnpm gfx` as one command did not run: its parts ran one at a time in the slot (the shell's own suite, not this
  lane's, was not run).
- No look at 1024 by 768 or 1280 by 720 by eye on this build beyond the facts: the frames photograph the fights at
  1440 by 900.
- Codex's pictures: `char.trader.idle`, `panel.devil_desk`, the Devil's repaints, the title's mark and the engine's
  CowTrain mark.
