# T7 r1 p0: verifier

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 1. Lane: graphics (`yard-trunk-lanes/graphics`), at
7737df31d. I changed nothing in the lane. Every break ran in a scratch copy of the lane's `yard/` folder, with the lane's
`node_modules` linked in. Paths are from the lane's `yard/` folder unless they start with `docs/` or `art-runs/`.

**In one line.** The slice plays. I played two whole runs by mouse, at 1440x900 and 1024x768. Every gesture took, no page
reported an error, and both runs replay to the recorded end. The stage's gates pass as the integrator says. But the gates
and the loops miss most deliberate breaks. 18 of 51 breaks pass every test, loop and check, and 24 more are caught only by
the client's own tests, which no loop runs. Four defects show on screen: the told arrival stands half off the window,
two-line card titles lose their tops in the hand at 1024x768, a Work takes 3 to 6 s to replay, and the front mark reads as
a letter K.

## What I checked, and how

- **The gate.** `pnpm yard check --stage T7 --game delve` (verdicts to a scratch runs folder): every gate passes. The
  advisories pass too. `art.screens` (band) fails 16 of 20. This matches the integrator.
- **The client's tests.** 80 of 80 pass in 3.4 s.
- **The loops, in scratch at the same tree.**
  - Build, frames and facts: 49 frames, 0 failing. 6 of 16 plants are shown; the other 10 need a pending choice, and the
    plant files say so (`harness/plants/screen/v2-cards-veiled.plant.ts`).
  - `gfx:input`: 10 pass and `play.spec` part one fails at the step the integrator names (ask `T7-play-off-still`).
- **Breaks.** I made 51 deliberate breaks of the client and one no-op control, one at a time. Each ran against the client's
  tests. 21 of them also ran through the build, the frames runner, the facts and the stage gate, and 2 through `gfx:input`.
  The scripts are `scratchpad/v/mutate.py` and `mutate_loops.py`. The table is below.
- **Played by mouse.** The sim's greedy player chose each action. A real mouse and keyboard then made it by the game's own
  gesture: a drag of the card to its block, a click on the laid card, on Work or on a control, and once the W key. The
  page was served from the lane's build with `tools/play-server/serve.ts`.
  - **1440x900, Hard, seed 2:** 140 steps, 10 fights, into Act 2, lost.
  - **1024x768, Regular, seed 1:** 222 steps, all three acts, lost.
  - Seeds 1 and 2 are in no pool. They were used to play, not to measure.
  - **On the first turn of each run, by hand:** I hovered a card and an intent, dropped a card where it was refused, laid
    one and lifted it, and laid one and pressed UNDO.
  - **The result:** every action took, with 0 console errors. `pnpm sim:runlog` read both run logs: 2 runs, 370
    decisions, 0 refused. The replay checks the recorded final state's hash (`packages/shell/node/replay.ts`).
- **Patched `play.spec`.** In scratch, I added the one line that ask `T7-play-off-still` asks for, then ran the spec.
- **LN31 (1).** `node art-runs/yard-delve/jobs/packet-proof.mts` exits 0, and `pnpm art:catalog --game delve --plan` says
  "style print".

## The breaks

"Tests" is the client's tests. "Loops" is the frames runner and the facts, then the T7 gate, and for two breaks
`gfx:input`. A break marked † I did not run through the loops. No spec presses W, triggers a refusal, undoes a Work or reads
an action's name, so a loop cannot catch it.

| Id | Break | Where | Tests | Loops |
|---|---|---|---|---|
| M03 | `opening` dropped (LN25) | engine.tsx | missed | missed |
| M04 | no lift is ever legal: the laid card is a dead control | engine.tsx legalOf | missed | missed |
| M08 | the way on named "Let the day pass" | engine.tsx innerName | missed | missed |
| M10 | `step` takes a lay the course refuses | engine.tsx actionOf | missed | † |
| M11 | a Work is undoable (it deals the next hand) | engine.tsx undoable | missed | † |
| M15 | every card's width is 1 in the turn | turn.tsx widthsOf | missed | missed |
| M20 | the front mark never shows | table.tsx marksOf | missed | missed |
| M26 | a status chip's words are its id | table.tsx statusChips | missed | missed |
| M27 | Wren's statuses not drawn under her | table.tsx heroPlate | missed | missed |
| M28 | a foe's statuses not drawn under it | table.tsx foePlate | missed | missed |
| M30 | a foe in the Fell's dark drawn lit | table.tsx sceneOf | missed | missed |
| M31 | a refused drop says nothing | fight.tsx | missed | † |
| M32 | W does not work the row | fight.tsx fightKeys | missed | † |
| M41 | the ore gone from the run bar | bar.tsx | missed | missed |
| M42 | the ending has no way back to the title | views.tsx Ending | missed | missed |
| M46 | a foe that loses its move shows its move | table.tsx intentOf | missed | missed |
| M51, M52 | the protocol's names come back: "Follow The Bread Store", "Follow Three Wolves" (shown), and walkBeat by the same path | engine.tsx innerName | missed | † |
| M16, M17, M18, M21, M29 | batter or reach chip gone; hidden intent drawn as nothing; width glyphs one block; intent number off by one | table.tsx | caught | missed (M17 not run) |
| M01, M02, M05, M06, M09, M12, M13, M14, M19, M22 to M25, M35 to M38, M43, M47 | fold, marks, row log, seeds, names, refusal words, forecast, marks, replay row, layout, fire counts, wide drops, gestures, cues | engine, turn, table, gestures, beats | caught | not run |
| M33, M34, M39, M40, M44 | no Work button; laid card not liftable; no forge on the reward; reward routed to the run page; wrong after-Work health | course, views, fight | missed | caught by the frames runner |
| M45 | the draw pile reads 0 before the deal | fight.tsx | missed | caught by `start.spec` |
| M50 | a drop on a block that takes the card lays nothing | fight.tsx | missed | only by `play.spec` patched as the ask says; the loop as run is red before any drag |
| M07, M48 | an inner step keeps the row; `waits` ignores a pending choice | engine, turn | missed | equivalent: delve's fight offers no inner action and has no pending choice |
| M49 | no-op control | intro.ts | passes | |

## Found

1. **18 breaks pass every test, loop and check** (worst 3). Each table row marked "missed" or † in both columns is a
   behaviour the slice promises with no guard. Two of them are the names in finding 2. These matter most:
   - The lift's legality. With M04, a laid card is drawn as a control that does nothing, and no check looks for a control
     whose action is not legal.
   - The Work being final. With M11, a player can undo a Work after seeing the next hand.
   - `Engine.opening`. LN25 says a client that drops it has its runs counted with fights missing.
   - Statuses under their owner, and their words. L74's chip rule is held by `screen.glyphs`, which only reads chips that
     are drawn (M27, M28).
   - The turn's widths, which LN31 (3) asks to be seen on the face (M15).
   - The refusal's words on a drop, which LN31 (3) asks for (M31).
   - The front mark, the dark look of an unlit foe, and the lost-move chip.
   - The ore on the bar, which `T5-client-forge` was closed on (M41).
   - The ending's way back.
   - The W key that the gesture table names.

   Regression tests in `games/delve/client/test/` can hold all of these. The view-level ones can render the page, as
   `pages.test.tsx` already reads its parts.
2. **The names test does not hold the defect it was written for** (worst 2). The test is `engine.test.tsx`, "names every
   action of a run with no card number, tier mark or key".
   - The break: with the `follow` case of `innerName` removed, the names a player hears are "Follow The Bread Store" and
     "Follow Three Wolves". These are the protocol's "follow <title>", which the integrator removed, and the test still
     passes.
   - The cause: `plain()` capitalises a name, and the test's `/let the day pass/` is lower case and does not look for
     "follow". The same holds for walkBeat's name.
3. **The told arrival stands half off the window and over the last foe** (worst 2). On fight 1's second turn, at both
   sizes, the told wolf's figure runs past the right edge. Its chip, "→|20", stands at the rim.
   - Seen in `play-1440/011-work-replay-150ms.png` and `play-1024/013-work-replay-1000ms.png`.
   - The cause: `fightLayout` puts a told figure's feet near `rim.x + rimW/2` at up to `rimW * 2 * 1.15` wide.
   - The wolves-apart test covers the standing foes only.
   - The standing wolves still touch, which the integrator reports through `art.screens`.
4. **Two-line card titles lose the tops of their capitals in the hand at 1024x768** (worst 2). This happens on the 96 px
   hand cards: Read the Grain, Drystone Wall, Swing Through and Drive Home (`scratchpad/v/crop-hand-1024.png`). At the
   reward's 152 px and at 1440x900 they read whole.
   - The cause is in the shell's `Card`: the name is `lineHeight: 1` under `overflow: hidden`, and its fit test reads
     `scrollHeight`, which does not see ink. So `screen.clipping` passes.
   - The fix needs an ask to `harness`, or wider hand cards at 1024 in delve's layout.
5. **A Work takes 3 to 6 s to replay at Normal** (worst 2). I timed 14 Works over the two runs, from the press to idle:
   - Hard, 1440x900: 4.6, 5.1, 5.2, 4.1, 3.2, 4.8, 3.6, 4.0 and 4.8 s.
   - Regular, 1024x768: 5.7, 4.1, 6.1, 5.1 and 6.0 s.

   A run is 40 to 60 Works, so that is several minutes of watching. The time comes from the holds in `beats.tsx` (280 ms
   for each fire, 320 for a dig, 360 for a tell) and the card flights. The integrator rated this 1. The lookers decide
   whether it drags.
6. **The front mark reads as the letter K** (worst 1). In `glyphs.tsx`, `front` is a vertical bar and a chevron. Each foe
   on the Fell carries it beside three more marks (`scratchpad/v/crop-marks.png`).
7. **The two ore counts on the bar differ only by the outline of the same nugget** (worst 1). This shows at Act 3 at
   1024x768 (`scratchpad/v/crop-ore.png`).
8. **The first page of the build is a chooser of two workshop names** (worst 1). The play server's `/` lists "As decided"
   and "Ring and a half", in orange `#f07b1f` on `#111`. LN34 bars workshop words before the game.
   - The variant titles are gameplay's (`games/delve/variants/`).
   - The page is the harness's (`tools/play-server`).
   - This finding is for asks, not for a graphics fix.

## Open

1. **The gate cannot see most of what the slice promises** (worst 3).
   - 18 breaks pass everything (finding 1 and M51/M52).
   - 24 are held only by the client's tests, and no loop or gate runs those (ask `T7-client-tests`, open).
   - The checks that hold L74 (`screen.glyphs`) and L140 (`screen.clipping`) read what is drawn and not what should be:
     a missing status chip, a missing intent, a wrong intent number and a cut title all pass.
   - What is wanted is an ask to `harness`: facts that carry each figure's intent and statuses from the observation, so
     the check compares them with what is drawn, and a check that every control's action key is legal.
2. **`gfx:input` stays red after `T7-play-off-still` lands** (worst 2). The integrator's open item 3 says otherwise.
   - With the ask's line added, `play.spec` part one fails on `"continued": false`. Its policy lost Wolves at the Fold
     and never reached the run layer.
   - The sim's random player loses that fight on all of the first 20 dev seeds, on Regular and on Hard, in 3 to 6 Works.
   - So no loop shows undo, save and continue, a reward, the run layer or the ending made by gestures. Ask
     `T7-play-first-fight` is the one that holds this. My mouse runs showed all of them except save and continue.
3. `art.screens` fails 16 of 20 (the integrator's findings 1 to 3). The band round takes them.
4. `pnpm gfx` stays red on the 10 plants that need a pending choice (`T7-plants-no-choice`). I checked that the plants
   need one.
5. No person has played the slice by mouse at the two sizes. My runs were scripted choices made by the mouse.

## For the lookers

- **The first minute on Hard swings all or nothing.** In Wolves at the Fold, on the first 20 dev seeds, the sim's greedy
  player loses no health on 16 of 20, in 2 to 9 Works. The random player dies on all 20, in 3 to 6 Works. The turn that shows it is fight 1, turn 1 of Hard
  seed 2: Lampstone, Drystone Wall and Mattock. The wall takes the only bite, and the Lampstone stops the second wolf's
  move. This is gameplay's to size (A3).
- **The card faces are a line of 11 px glyphs**, and most of each card is empty below it. Hand and reward screenshots are
  in `scratchpad/v/play-1440/` and `play-1024/`. The integrator also found this (finding 4).

## Left

- The run layer of the story (tunnels, the Hanging House, food): A1 (LN28). The grid draws the chassis's board.
- 12 foes are stand-ins, and the alias-named finals wait for G1.
  - `screen.wired` is not on T7's gate. It fails 13 on `heat_hungry`, `risen_stone`, `salt_eel` and the rest, which the
    client reaches through its alias table.
- `screen.intro-read` examined nothing. Its readers are G4's.
- The chassis's narration says "Pick+" and "HP" ("0 off your HP"). These are `T4-tier-word` and LN35's ask to harness.
- LN36 is A1's: the forge's offer names, and the rule id in `canPlay`.
- The asks this stage had to close are closed: `T3-course-screen` and `T3-course-screen-r2`, both by the integrator.
  - Their numbers match the gate.
  - `T4-fold-client`, `T5-client-forge` and `T5-course-screen-r3` are closed too.
  - The claims behind them hold in play: the flag chips and widths on faces, the forge on the reward, the ore on the bar,
    a Lampstone beside the course, and the lost-move chip. The ore on the bar and the widths have no guard (finding 1).

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Breaks ran in a scratch copy of the lane, never in the lane | Edit the lane and revert each | The brief says I change no code, and other agents read the lane | Run `scratchpad/v/mutate.py` against the lane |
| I ran `play.spec` with the ask's one-line fix, in scratch only | Report only the step that is red today | It shows what the loop proves once the ask lands: still red | Drop open item 2 |
| Mouse runs made the sim's greedy choices by real gestures | Free play by a person | They are deterministic and replay: 0 refused | The lookers' free play |
| The cut card titles go to harness (the shell's `Card`) | Delve widens its hand cards at 1024 | The cut is in `Card`'s name span, and other shell games share it | Fix in delve's `fightLayout` |
| The Fell's swing is a lookers' note for A3, not a found defect | A found item for this lane | Sizing foes is gameplay's (LN30, LN32) | Move it to found |
| I filed no asks; the fixer files those named above | File them now | The brief lets me write only my report and notes | `pnpm yard ask` for each |
| The Work replay is rated worst 2 | The integrator's 1 | 3.2 to 6.1 s on every Work at Normal | The lookers' verdict |

## Late notes

I read LN1 to LN35 at the start and at each append to my notes. LN36 arrived during the work, and I read it before
finishing. Taken: LN25, LN31, LN33 and LN34. The rest are placed at other stages.
