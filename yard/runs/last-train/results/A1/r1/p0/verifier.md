# A1 r1 p0: verifier

Stage A1 (rules and engine) of `last-train`, round 1, shape `build`. Lane: the gameplay lane of `last-train`, branch
`yard/last-train/A1`, head 0354f7853, tree clean. Paths are from the lane's root, or the run folder (`run/...`). Short
form: `game/` is `yard/games/last-train/`. I changed no code. The breaks below were made in a copy of `yard/` in the
seat's scratch folder.

**In one line.** The rules file, the examples, the stops and the core changes hold. 36 of 40 deliberate breaks fail a
test. The gate's one failing check, `fights.every-fight-ends`, is mostly the harness's. Four of its five soft locks
rest on a misread of the Hangman's health, and two of those are won from turn 2 by a plain line the gate's player never
plays. I filed two asks to the harness. What stays the stage's: the Company Town lock on seed 1000171, a damage preview
that ignores a marked lay (LN446), an unstated edge between The Offer and the shop's removal, and four tests that do
not exist.

## What holds at this head

- The gate's own verdicts, stamped 0354f7853 (the game's scratch, `checks/last-train/verdicts/A1.json`): 10 of 11 pass.
  `fights.every-fight-ends` fails on `fights.soft-lock` at `a1_hangman` and `a2_town`.
- Run again by me at the head (verdicts to my scratch): `mechanic.contract` pass (6), `engine.promise-examples` pass
  (24), `engine.text-from-data` pass (63), `engine.player-text-words` pass (238). `tsc -p game/tsconfig.json` is clean.
- In my copy: the game's fast tests and the stop tests in core and sim pass, 535 in 34 files. The client suite passes,
  240 of 249. The 9 that fail are `client/test/art.test.tsx`, because the copy reaches the art run through a link.
- Read through the engine: LN214 (play or lay on a free flatcar, never under 1), LN215 (the pass, from flatcar 1 to the
  last), LN218 (a coupled card goes to the exhausted pile for the fight and back to the deck after it). Each has a break
  below that its tests catch.
- LN360: each fight stop's view carries its case's `marks` (core `mapView`, `client/chart.tsx` `marksOf`). `loseForRun`
  takes a card out of the deck at once after the fight closes, and `dropFromRun` logs the removal. Breaks
  lose-closed-noop and drop-no-log are both caught.
- LN447: a played multi-hit whose target falls carries on to the next foe (`game/mechanics/train/acts.ts` `hitOne`).

## Deliberate breaks (40)

Each break is one edit to the copy. After each, the game's fast tests and the stop tests in core and sim ran, plus the
client suite where the page reads the change. The script and each run's report are in the seat's scratch
(`probes/mutate.py`, `probes/mut/results.jsonl`).

| Break | What it breaks | Caught by |
|---|---|---|
| run-order | LN215: the pass runs from the rear | 35 tests (run-order and others) |
| drag-front | Drag sits out the front cars | 17 |
| highball-keeps-drag | a highball leaves Drag | 18 |
| chain-per-pass | train.again's cap is per pass | 5 (two-shifts) |
| boarder-no-sit | a boarded car fires | 5 |
| fire-told-start | the A1 mend to `fireCar` undone | 4 (rod-fires-no-rod, run.test promise 7) |
| whistle-order | lays couple from the rear | 24 |
| whistle-no-fire | a laid card does not fire at the whistle | 42 |
| highball-free | a highball costs no energy | 3 |
| coupled-to-discard | LN218: a coupled card goes to the discard pile | 18 |
| lay-no-floor | a lay can cost 0 | 3 |
| lay-on-taken | a lay on a taken flatcar | 5 |
| pickup-past-cap | a ninth flatcar | 4 |
| backcar-never-home | the back car never comes home | 3 |
| short-ignored | never a flatcar short | 4 |
| offer-keeps-card | The Offer pays and keeps the card | 4 |
| offer-free | The Offer pays nothing | 4 |
| offer-starter-free | a starter priced 0 | 2 |
| **offer-junk** | **The Offer offers junk (Hard's Ear Tag)** | **none** |
| pickup-not-acted | core: a Pick-up is not marked acted | 8 (one test ran 5 minutes: the run walk loops) |
| forced-not-taken | core: a forced offer is not taken on entry | 10 |
| offer-not-acted | core: a second offer can be taken at one stop | 4 |
| stop-no-day-check | core: `stopActHere` without its day test | none (no reachable state differs; not a finding) |
| kind-every-act | core: a kind with `acts` stands on every map | 3 |
| no-scene-act | core: a row scene's act is never done | 3 |
| drop-no-log | core: `dropFromRun` logs nothing | 4 |
| lose-closed-noop | core: `loseForRun` after the close keeps the card | 2 |
| swap-no-event | the A1 mend's `swap` event removed | 2 game, 1 client |
| cinders-discard | Cinders land in the discard pile | 18 |
| burn-no-health | a held Cinder costs no health | 5 |
| aim-order | alongside before ahead | 6 |
| hit-not-loose | a hit past Block does not knock the car loose | 10 |
| smoke-never-lifts | a hit never lifts the smoke | 2 |
| town-models-stay | a felled Town's models stay | 6 |
| heat-resets | Heat is lost each turn | 14 |
| spend-partial | a short spender acts anyway | 8 |
| gold-flat | LN540: flat gold again | 1 client (chart.test.tsx); no game test |
| **rules-drift-both** | **train.run's sentence says rear first, in `words.ts` and `rules.json` alike** | **none** |
| rules-file-only | the same edit in `rules.json` alone | 2 |
| **rules-drop-example** | **promise 4 loses couple-twice in `rules.json`** | **none** |

## The promises: rule, example, test, and the break that shows the test reads it

The builders' table (integrator report) matches `game/bible/rules.json`. `test/rules-file.test.ts` and
`test/examples.test.ts` read the file.

| # | Rules | Examples | Test | Break caught |
|---|---|---|---|---|
| 1 (LN214) | train.lay | play-or-lay, lay-floor | examples.test.ts; payload.test.ts | lay-no-floor, lay-on-taken |
| 2 | train.lay, train.whistle | marked-until-whistle | examples.test.ts; payload.test.ts | none made |
| 3 | train.whistle | whistle-order | examples.test.ts; whistle.test.ts | whistle-order, whistle-no-fire |
| 4 (LN218) | train.coupled | coupled-out-of-draw, couple-twice | examples.test.ts; module.test.ts | coupled-to-discard |
| 5 (LN215) | train.run | run-order, drawn-into-hand | examples.test.ts; run.test.ts | run-order |
| 6 | train.sit-out | boarder-sits, drag-two | examples.test.ts; run.test.ts | boarder-no-sit, drag-front |
| 7 | train.again | double-shift, two-shifts, rod-fires-no-rod | examples.test.ts; run.test.ts | chain-per-pass, fire-told-start |
| 8 | train.heat, train.spend | heat-stays, spend-short | examples.test.ts; run.test.ts | heat-resets, spend-partial |
| 9 | train.highball | highball-runs-all | examples.test.ts; whistle.test.ts | highball-keeps-drag, highball-free |
| 10 | ash.throw, ash.burn, ash.gone | cinders-on-top, cinder-burns, cinders-gone | examples.test.ts; ash.test.ts | cinders-discard, burn-no-health |
| 11 | ash.apart | ash-apart | examples.test.ts; ash.test.ts | none made |
| 12 | train.car-hit | hit-held, hit-past | examples.test.ts; foes.test.ts | hit-not-loose |
| 13 | train.leaves | switch-fires-all, switch-uncoupled | examples.test.ts; run.test.ts | none made |
| 14 | none | none | acts.test.ts "promise 14: ..." | swap-no-event |
| 15 | none | none | game.test.ts "promise 15: ..." | none made |
| 16 | train.whistle | forecast-is-whistle | examples.test.ts; payload.test.ts | none made |
| 17 | none | none | module.test.ts "promise 17: ..." | none made |
| 18 | none | none | game.soak.test.ts "promise 18: ..." | not run (soak) |
| 19 | train.smoke | smoke-lifts | examples.test.ts; foes.test.ts | smoke-never-lifts |
| 20 | train.end | town-falls | examples.test.ts; foes.test.ts | town-models-stay |
| 21 | none | none | module.test.ts "promise 21: ..." | none made |
| 22 | train.cars, train.pick-up-cap | pick-up, pick-up-cap | examples.test.ts; chart.test.ts | pickup-past-cap, forced-not-taken, pickup-not-acted, no-scene-act |
| 23 | train.back-car | back-car-taken, back-car-home | examples.test.ts; chart.test.ts | backcar-never-home, short-ignored, no-scene-act |
| 24 | train.offer | offer-pays | examples.test.ts; chart.test.ts | offer-keeps-card, offer-free, offer-starter-free, offer-not-acted, drop-no-log; **not offer-junk** |

## The three measures, read again

- **Sibling edges.** The builders' seven zones read true against the code. They left out one zone: the run's deck,
  which The Offer and the shop's removal both take a card from. The two differ at its edge, and no rule says why
  (finding 4).
- **Second use against first** (`stack.second-use`, no value). The couple-twice numbers check out: the share of the
  deck drawn each turn goes 5/10 to 5/9 (+0.056), then 5/9 to 5/8 (+0.069). Block a pass rises +2, then +2. The F7 rows
  are T5's, quoted correctly. The second use is worth at least the first.
- **Fizzle census** (`fizzle.share`, no value). I read the method: acts counted on the step's own state over 48 Hard
  runs. I did not run it again.

## The gate's failing check, read again

`fights.every-fight-ends` lists five first-timer soft locks: four at the Hangman Express (dev seeds 1000010, 1000052,
1000115 and 1000192) and one at the Company Town (1000171). I replayed them on the head with the gate's own players and
its own reading (`playFightLog`, `stallWhy`, `trapOf`).

- **The misread** (ask `A1-pass-read-as-heal`). At seed 1000010 the engine's health at each turn's start is 77, 73, 67,
  63, 57, 57, 51, 51, 45, 45, 39, 39, 27. There is no heal event, yet `stallWhy` returns count-resets ×4.
  - The cause is in `yard/packages/sim/src/fight-ends-read.ts` `playFightBy`. It opens a turn's log at `turnStarted`
    with the state after the whole step.
  - The train's pass fires in that same step, so its hits sit in the new turn's opening count and also in its moved
    set. A turn whose hits all land in Stoke Up's Block then reads as health that came back.
  - The same reading marks 1000052 and 1000115 by the engine's health, and 1000192 by its grit.
  - 1000010, 1000115 and 1000192 are lost from the fight's start as well, so only this misread makes them soft locks.
- **The player's blind spot** (ask `A1-hook-car-blind`). From the first-timer's turn-2 state I ran a plain scripted line:
  every attack at the Hook Car while it stands, then at the engine, Block cards when hits come, no lays.
  - 1000052: the line wins with 21 health left, where both gate players lose in 14 turns. Its hook holds the Berth's
    Brace.
  - 1000010: the line wins with 11 left. In the gate player's play the Hook Car stays at 28 of 28 all fight. The player
    lays a card that the hook takes every other turn, and the engine's grit climbs to 19.
  - 1000115 and 1000192: the line loses.
  - So the `a1_hangman` fault is the harness's: the misread, and a player that never finds promise 18's answer to the
    hook ("its car's fall").
- **The Company Town, 1000171, stays the stage's.** The strongest player wins it from the start in 13 turns and loses
  from turn 2, with the hero at 71 of 71. The log gives no reason. My two plain lines (attack the Town first, or Block
  first) lose, from turn 2 and from the start.

## Findings

1. **`fights.every-fight-ends` fails on the Company Town, seed 1000171** (`a2_town`, LN154, B5.29-fights-end). Neither
   ask above explains it. The fixer replays it: what the first-timer's turn 1 left (two Cinders in hand after a
   highball), and whether a line wins from turn 2. If one does, the fault is the player's and goes to the harness.
   Otherwise the mend goes in the rules.
2. **The `a1_hangman` fault is the harness's** (asks `A1-pass-read-as-heal`, `A1-hook-car-blind`; evidence above). It
   fails the gate until the harness reads it again.
3. **The damage preview ignores a marked lay** (LN446, B5.29-page-says).
   - Hard, seed 3, turn 1: the text game says "Incoming: 5, 5 after your Block and cars". I took "End turn: lay Brace
     #10 on flatcar 1", and Daisy took 3, because the Brace car fired at the whistle for 2 Block.
   - Unit examples-foes counted the same on 6 of 22 ends (a lay's whistle Block, or Runaway Boiler's burn).
   - The line names no plain end. The pack's words (`game/content/words.ts`) leave out core `Words.plainEnd`, which
     exists for a turn that can end more than one way.
   - The shell's heart tag reads the same plain-end number while a lay is marked.
   - The fixer words the plain end, makes the number follow the marked payload (`payload.ts` `forecast` has the numbers),
     or both. The heart tag is the shell's: an ask to the harness.
4. **The Offer and the shop's removal part at the deck's edge, unstated** (sibling-edges measure).
   - On a deck of one Headbutt and four Braces, The Offer lists "Sell Headbutt (50 scrip)". The Fence's removal refuses
     the last attack (core rule 135, `removableAt`).
   - So The Offer can leave a deck with no attack. Neither rule's `edge` says so, and the measure's table has no deck
     zone.
   - The mend: `offerable` reads `removableAt`, or `train.offer` gets an `edge` with its reason.
5. **The Offer is mostly upside, take or leave** (LN325; LN541 judge).
   - It pays a common's 50 scrip for a starter, and the Fence charges 75 and up to remove one. So the stop hands over a
     removal plus 50 scrip.
   - No hard fight stands in front of it, and it is not one of a couple to pick between. Slay the Spire's nearest event
     (Bonfire Spirits) pays nothing for a basic card.
   - The story calls it "the one offer the player answers, and pays for" (`game/bible/story.ts`, a2-deal). As built, the
     player is paid. This is tuning for A3 and A6, or a price.
6. **The rule sentences are held to play for three rules only** (L52; break rules-drift-both). Make `train.run` say the
   pass runs "from the last flatcar to flatcar 1", in `words.ts` and `rules.json` alike, and every test still passes.
   The examples are tied to the rules by id alone. `test/words.test.ts` "the rules say what the module plays" covers
   `train.again`, `train.leaves` and `train.aim`. LN215's own rule is held by no sentence test.
7. **No test holds that The Offer refuses junk** (break offer-junk). On Hard, the Ear Tag's face says "it never leaves
   your deck". If The Offer offered it, nothing would fail. Every Offer test plays Regular, with no junk in the deck.
8. **Promise 21 (the Berth) has no rule and no example.** It names a draw and a turn ("after the first draw ... its car
   runs on turn 1"), and the brief asks an example of such a rule. Only `test/module.test.ts` holds it. An example
   (`fightOf` with a Berth fitting) is cheap.
9. **A promise can lose its twice example unnoticed** (break rules-drop-example). Remove couple-twice from promise 4 in
   `rules.json`: the sync and `rulesFileFaults` accept it. The stacking promise is then no longer played twice under
   its own number.
10. **Player text, three sentences** (L102, WORDS):
    - `train.again`'s "all that one car's own fire, one card you play or one car leaving sets off" does not read aloud
      or cold.
    - `train.coupled`'s "stays on the train for the rest of the fight" is not so for a car that `train.leaves` takes off.
    - The Ear Tag's "Hard's price:" says how the card came to be in the deck.

One line on the base: the shop sells 5 cards at a normal fight's odds beside a reward's 3 (`fence` and `offerOdds`
in `game/content/index.ts`, which this stage left unchanged), so it offers more cards but not a different selection (LN538).

## Rows read as a judge

- LN325, LN541: finding 5. A Find and a hard fight each offer two fittings, which is right.
- LN540: taken. Fights pay 10 to 20, 25 to 35 and 95 to 105 (`game/content/index.ts`, with a dated comment). The chart
  says the range. Only the client's chart test holds it (break gold-flat), which is enough.
- LN538: the base line above.
- LN495: the faces say what the card does. Finding 10 covers the Ear Tag.
- LN502: a highball's price is on its action ("2 energy, 1 Cinder"). The gate's player takes it late in long fights, so
  it is a priced choice.
- LN563, promise 17: nothing the run keeps grows with a fight's length. Gold comes from the fight's own roll.
- L26: the second coupling is worth at least the first (measures above).
- LN446: finding 3. LN447: holds.
- LN503, LN528, LN539: the screen's and the shop's, not built in this stage. I did not read them.

## Decisions

- **Two asks filed to the harness**, not left to the fixer. Alternative: the fixer replays the locks. Evidence: the
  replays above. To overrule: `pnpm yard ask --game last-train --decline <id>`.
- **The `a1_hangman` fault is read as the harness's alone, and `a2_town` as the stage's.** Evidence: scripted lines win
  1000052 and 1000010 from turn 2. The other two Hangman locks are lost from the start and marked only by the misread.
  To overrule: name `fights.soft-lock a1_hangman` in the band round's work.
- **stop-no-day-check is not a finding.** `map.at` moves on every travel, and `standOnStop` sets the day itself, so no
  reachable board stands on a stop's act on another day. To overrule: add a test of such a board.
- **The Offer is read as mostly upside** under LN325. To overrule: the owner says the Devil's deal is meant to pay.

## Open

1. `a1_hangman` soft locks: the harness's (asks `A1-pass-read-as-heal`, `A1-hook-car-blind`).
2. `a2_town` soft lock, seed 1000171 (finding 1).
3. The damage preview and a marked lay (finding 3).
4. The Offer against the Fence at the deck's edge (finding 4).
5. The Offer's upside (finding 5).
6. Rule sentences held to play (finding 6).
7. The Offer's junk refusal untested (finding 7).
8. Promise 21's rule and example (finding 8).
9. A promise's twice example unguarded (finding 9).
10. Three sentences (finding 10).

## Left

- I did not run `fights.every-fight-ends` (8,167 s on the integrator's run), `game.soak.test.ts` (promise 18) or
  `pnpm sim:loops` again. I read the stamped verdicts and replayed the five locks.
- The integrator's asks `A1-stop-act` and `A1-row-scene-art` (harness), and T7-closing-lines and T7-expert-loses
  (gameplay, A4 and A6), stay as the integrator left them.
