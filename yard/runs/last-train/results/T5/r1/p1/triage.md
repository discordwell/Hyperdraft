# T5 r1 p1 triage: last-train's probes

The lane is `yard-trunk-lanes/last-train/gameplay` at `f4a2596dd`. I read the six players' reports, `bible/forks.json`,
the 27 arm results in `run/jobs/T5/r1/p0/`, every reading in `run/lab/`, and the T4 verifier's and fixer's reports. I
checked each defect below in the code or by a run of the pack. I changed no game code. I wrote one test file,
`yard/games/last-train/test/probes-t5.test.ts`: 15 tests, and each fails now for its finding's reason.

## The round in one paragraph

Four model seats won through two acts on Hard on their first or second run. The harness's measuring player wins 0 of
200. The reason is plain: its run policy skips every card reward, and the pack never grows the train past three
flatcars. Every whole-run reading of this round (the census, the growth measure, the fork job's whole runs and LN280's
numbers) therefore measures a ten-card starter. The fork job also gave its runs four Pick-ups that the game does not
give. So I closed the forks on the measures that do not depend on drafting, and on play where they do. The three worst
defects are the player's drafting, the train that never grows, and a car hit that any 1-energy card absorbs whole. The
gate fails now on `content.act-seams`, and `players.wins-through` will fail when the census is read again.

The lab readings are stale against the lane's head. The census was read on engine `7f69becc6646372e` and players
`084a08389a675746`, and the lane is now at engine `b62696754e3c9632` and players `5fc5713296f98b05`. So I ran only the
gate's checks that read no lab file. A gate run in the lane remakes the census, which took 5.7 hours on 4 workers.

| Check | Class | At `f4a2596dd` |
|---|---|---|
| `content.board-ways` | gate | pass |
| `content.act-seams` | gate | fail: no scene at either seam (finding 4) |
| `fights.harder-pays` | gate | pass |
| `content.card-words` | band | pass |
| `content.count-twice` | band | pass |
| `content.counts-explained` | band | fail: 8 faults on Heat, Drag, free flatcars, models built and the hardest car (ask `T4-counts-reading`) |
| the 9 lab checks | | not run: the census, growth, strength, boss and fight readings are stale |

## The forks

The fork job's drafter took no train card: Dining Car 0 of 11, Salvage Crew 0 of 16, Mail Car 0 of 33 and Pressure Valve
0 of 27. Its runner also granted four Pick-ups (`players/record.ts` `PICK_UPS`), so its whole runs played trains of up to
seven flatcars built from starters. The populations with fixed decks (first-fire, stacking, chain, hopper,
armour-plate, town) are read as measured. Where the measure needs whole runs, the named measure decides when it
separates the arms. Otherwise play decides.

| Fork | Closed on | The numbers |
|---|---|---|
| first-fire | `at-coupling` (built) | Routes measure: the starter 1.33 against 1.34, random hands clearing the 2.5 line 0 of 40 on both arms, hand mean 1.28 against 1.32. `next-run` is lower on neither, so the built arm stays. All six seats favour it: the fire at coupling is often a car's only pay before a foe knocks it loose (12 of 29 lays, first-timer-a). |
| highball | `two-and-cinders` (built) | Job: a highball that does not end the fight on 0.1% and 2.1% of turns (Acts 1, 2), against 1.0% and 4.2% for `one-energy` and the same as built for `cinders-stay`. That player takes no card. In play the built arm was taken on 0% to 38% of turns, about 11% at the median (model-b 9 of 81, model-d 7 of 44 and 19 of 50, first-timer-a 3 of 77). Model-b and first-timer-b would take `one-energy` "on most turns" with a Steam Hammer and Heat. Under `cinders-stay`, model-d's hand held 5 Cinders. |
| plays-itself | `berths-rare` (built) | The two arms are the same runs: `berth-a-boss` gave no Berth, because its card is the best non-starter card and the decks held none. The job reaches the state first in Act 1 on 20 of 40 runs, on starter trains of 5 to 7 flatcars. That is the reverse of LN223, and `berth-a-boss` only adds reach. In play it was never reached in about 140 fights. |
| car-hit | `loose` (built), and finding 3 | Cars' share of damage in Alongside fights 0.53 and 0.52, strict share 0.11 to 0.29 by act. `hold` gives 0.53, 0.43, and 0.075 to 0.39. Both pass, so the built arm stays. Neither arm passes any of a car hit to Daisy, and that is finding 3. |
| dining-car | **open**: variant `past-hand` | The job cannot read it: its drafter picked Dining Car 0 of 11 on both arms. In play, coupled as worded, it is 1 energy every turn (model-d run2, lines 134 to 139). Players took it at first sight, and it is the best jade card in the census (+0.70, +0.93) and the strength measure (+6.1 excess). So as worded fails "not picked over every other jade card". `past-hand` is not read. Settled by: the job again on this arm and the built one, with a drafter that takes train cards (finding 1), reading Dining Car's pick share and payback against Mail Car, Salvage Crew and Pressure Valve. |
| hook | `for-fight` (built) | 80% of hooked cards are starters, because the decks held nothing else. But bait has a price: each card held gives the Hangman +3 Strength, and every seat paid it or avoided it. `with-flatcar` won the boss 11 of 40 against 7 of 40, under the job's seven-run noise. |
| stacking | as built (no rule arm) | A second copy saves more than the first with a payoff: Salvage Crew -0.07 then +0.19, Mail Car -0.42 then +0.23 health a fight. With no payoff: -1.82 then -0.26, and -1.78 then -0.48. L26 holds with Whistle Stop. Model-d and first-timer-b: each draw source added 6 to Whistle Stop. |
| chain | `loop` | The Works deck's best turn is 76 against 40, its late growth 1.57 against 1.52, 0 of 228 fights capped on both, and the strict share is the same. The direction favours the higher late damage, and a tie goes to swing. Promise 7's second clause changes with it. |
| flying-switch | `flatcar` | The lift over no fitting is 0.78 health a fight (`flatcar`), 0.72 (`free`) and -0.07 (`idle`). Cowbell's is about 1.18, so all three pass. I took the passing arm that keeps a place (LN139). In play `free` paid on 30 of about 50 turns (model-c) and refunded every decoy lay. It needs finding 2: a flatcar from a train of three is a third of it. |
| hopper | `every` | The Ash deck less the Rivet Gun deck: -1.20 and -1.29 a turn with `every`, -1.38 and -1.54 with `one`. Neither is above 0 (finding 11). |
| armour-plate | fails: Armour Plate is retuned | Block a fight: Alongside 19.0 against the Cowcatcher's 20.2, Aboard 29.8 against 31.4, Ahead 65.7 against 62.0. It gives less where it should give more (finding 10). |
| town | `none` (built) | No fight capped on either arm, and the train-only deck lost 40 of 40 (the question stays the player's). In play `carry` changed nothing, since the overflow went only to models (first-timer-b, model-d). |

The fixer writes these into `bible/plan.ts` and the pack (finding 12).

## Findings, worst first

Each finding's test is in `test/probes-t5.test.ts` and named "finding N". Duplicates across seats are merged.

### 1. The measuring player never takes a card (worst 3; LN90, LN288, gate `players.wins-through`)

- **Evidence.** The measuring rung is "the one-turn search on the prior run policy". The prior gives every card the train fires a weight of 0 (`packages/sim/src/policy.ts` `firedByModule`, `priorWeights`). So every card offered scores below the skip. In a whole pack run on dev seed 1000003 it skipped all 14 card rewards (scores -1.1 to -7.1 against 0). The census starter wins 0 of 200, and so do the expert and the wider beam.
- **Against play.** Model-a, model-b, model-c and model-d reached the Act 2 or Act 3 boss by taking cards. `player-cause` reads "trusted" because it widens only the fight search (ask `T5-cause-run-policy`).
- **The fight search also misses plays people make at sight.** These are a decoy car where a named hit lands (moot after finding 3), killing the 28-health Hook Car before laying, a Heat car ahead of its spender, Semaphore on the Company Town, banking Heat for Firebox Blast, and finishing with lay plus highball (model-b F4, model-c 1, first-timer-b 10).
- **Mend.** Fit the game's run policy (`pnpm sim:fit --game last-train --write yard/games/last-train/players/run-policy.json`), so the measuring rung is the reference with a fitted drafter, as delve's is. Or make the prior value cards a module fires. Then read `player-cause` again, put the narrowest trusted beam in `players/search.json`, and run the job and the census again.
- **Test.** "finding 1: the measuring player's run policy takes a card at some card reward of Act 1, not the skip every time."

### 2. The played game never grows the train (worst 3; promise 22, LN213, LN223)

- **Evidence.** `runstate.ts` `pickUp` has no caller but its test and the fork runner. Every seat kept three flatcars all run, and a pack run walked through all three acts did too.
- **Consequences.** The fork job measured trains of up to seven flatcars that the game does not give. The plays-itself state and the full-against-half spread cannot be reached in play. The Third Berth always stands on the rear flatcar, where the hook, Drag and every rear hit take it first (model-a 13, model-b F3, model-d 10, first-timer-a 8). Dead Man's Switch, Double Shift and Coupling Rod "need more than 3 flatcars" (model-a, model-d). `content.counts-explained` faults "free flatcars": "it says a card raises it, and no card did".
- **Mend.** Give the pack's run the growth the job measured: a Pick-up after the first fight won in each act, and after the second in Act 1. Put it in a rule the pack holds now, until A1's stop replaces it (asks `T2-scene-stop` and `T2-herd-count`). Then the fork runner grants no Pick-up of its own.
- **Test.** "finding 2: the pack's own run brings a flatcar before Act 1's boss."

### 3. Any car absorbs a car hit of any size (worst 3; promise 12, LN74, LN180, LN219)

- **Evidence.** `foes.ts` `carHit`: Block takes its share, and the rest falls on the car. Daisy takes none of it under both arms. Every seat laid the cheapest card (Hard's Ear Tag, a Cinder, a spent Brace) where an intent's car hit would land. A 1-energy car took the Brand Inspector's 16 and the Drovers' 20 and 26 whole. Half of first-timer-b's lays were such shields. Model-d did it about 13 times, and cars took 124 of model-b's damage in one run.
- **Theory.** An Alongside or Aboard foe's threat is mostly car hits, so one junk card cancels its biggest move. Its growing Strength then threatens nothing, and waiting behind decoys is cheap.
- **Mend.** A car takes at most what it can hold (`hold`, or a card's own figure no larger). What passes that reaches Daisy, under both arms. Promise 12, its rules text ("you take none of it") and its examples in `test/foes.test.ts` (the promise and its "break" test) change with it.
- **Tests.** "finding 3: under carHit loose …" and "under carHit hold, a 26 on a Brace car at no Block costs Daisy all but what the car can hold."

### 4. No scene plays at either seam between acts (worst 3; gate `content.act-seams`, B5.14-seam-shown)

- **Evidence.** The pack's acts (`content/fights.ts` `ACTS`) have no `closing` and no `opening`. The story has them: `a1-close`, `a2-open`, `a2-close` and `a3-open` in `bible/story.ts` `seams`. First-timer-a and first-timer-b saw only "ACT TWO: THE STEERWORKS."
- **Mend.** Give each act that leads to another its closing, and the next act its opening, from the story's scenes.
- **Test.** "finding 4: each act that leads to another has a closing, or the next act an opening."

### 5. A Dining Car sitting out for Drag still pays (worst 2; promise 6, LN215)

- **Evidence.** `index.ts` `afterDraw` hears `thirdDraw` on a chain outside the run (`newChain(ctx, "hand")`), and `sitsOut` counts Drag only in a run. Model-d run2, line 137, showed "Energy 4/3" beside "Flatcar 3: Dining Car. Sits out: Drag."
- **Mend.** Let the turn's opening draw hear as the run does, so a car the screen says sits out hears nothing.
- **Test.** "finding 5: a coupled Dining Car on the rearmost flatcar under Drag 1 gains no energy from the opening draw."

### 6. The highball is not shown before it is taken (worst 2; promise 16, LN224)

- **Evidence.** The pack exports no `forecastWork`, so `play:session forecast` refuses, though the module has `endTurn.forecast` (model-a 5, model-d 2). The action list says "End turn and highball" with no price and no Cinders. Each seat learned the 2 energy and a Cinder for each car by taking it: first-timer-a's first highball cost about 13 health. A lay's energy is not listed either (first-timer-a 10).
- **Mend.** Export the forecast from the pack, as delve does. Name the highball's energy and its Cinders, and each lay's energy, where the screen lists them.
- **Tests.** "finding 6: the pack exports a forecast, and it forecasts the highball" and "finding 6: the screen names the highball's energy and its Cinders where it lists it."

### 7. The hook's price is hidden (worst 2)

- **Evidence.** The Hook Car's intent says "hooks your rear car". Each card held gives the Hangman +3 Strength, and three seats learned this from "The Hangman Express has Strength +4" (model-d 11, first-timer-a 2, first-timer-b 5).
- **Test.** "finding 7: the hook's words name the Strength each card it holds gives the Hangman."
- **Not mine.** "does nothing now" shown on a turn whose lay the hook then takes is ask `T5-nothing-now-lay`.

### 8. An intent names a car its foe does not stand on (worst 2)

- **Evidence.** "Brand the Car: 18 damage (on the car it stands on)", "Tag the Car" and "Pry the Coupling" were shown while the foe stood on no car. The hit landed on Daisy, and a decoy laid where the words pointed took nothing (model-c 12, model-d 3, first-timer-a 5, first-timer-b 9).
- **Cause.** Core's `hitWords` member sees only the flag, never the foe.
- **Test.** "finding 8: the Brand Inspector's Brand the Car, with no car boarded, does not say it hits the car it stands on."

### 9. Lines a player misreads (worst 2 for the first two, 1 for the rest)

- **"Run" for one pass of the train.** Both first-timers read this twice: Cowbell, Big Stack, Pressure Gauge, Ash Pan, the Drag rule, Bellows and Flywheel say "each run" or "this run" for one pass of the train, and "run" is the whole game. `plan.ts` `SCALES_SAID` changes with the word. Test: "finding 9: no card, fitting or rule calls one pass of the train a 'run' …"
- **"11 taken before Block".** This reads as damage to Daisy, while the code spends Block first (all six seats). The game can set `Words.takenAfterBlock` itself, so ask `T5-car-took-words` is this lane's. Test: "finding 9: a hit on a car says the car took it, after Block …"
- **The tier drops.** "Scalding Jet couples" is printed for Scalding Jet+, because `port.ts` `emit` names `def.name` without the tier mark (model-a 11, model-b F9, model-c 15). Test: "finding 9: a coupling's line names the card at its tier."
- **No Heat line.** A played Coal Shovel, Bellows or Clinker's Rake prints no Heat line, and a Heat car's fire prints "Car 1 fires." (model-c 13, first-timer-a 15). Test: "finding 9: a played Heat card says the Heat it made."
- **"Another" model.** "The Company Town builds another model." is printed for the first model too, beside core's "Model arrives" (first-timer-a, first-timer-b 16). Test: "finding 9: the Town's first model is not 'another'."

### 10. Armour Plate gives less Block than a Cowcatcher where it should give more (worst 2; tuning, fork armour-plate)

- The numbers are in the fork table. Both census players call it a dud (-0.24, -0.92). Retune it until the fork's measure keeps it: more Block than the Cowcatcher Alongside and Aboard, and at least half of it Ahead. The fork chunk's measure holds it; there is no unit test.

### 11. The Ash route's payoff adds nothing over Rivet Guns (worst 2; tuning, fork hopper)

- The Ash deck deals 1.2 to 1.5 less a turn than the Rivet Gun deck under both arms. Clinker's Rake, Ash Hopper, Blowdown and Open Her Up were offered 7 times to model-b and never worth a pick without a Cinder source.
- **Theory.** The route's Cinders come only from highballs, which cost 2 energy, and the payoff pays per Cinder burned.
- **Mend.** Lift the payoff until the Ash deck beats the Rivet Gun deck on the routes measure with `every`. The fork chunk holds it.

### 12. Write the closed forks into the plan and the pack (worst 2; the stage's task)

- `tuning.mech.train.chain: "loop"`, `tuning.mech.train.flyingSwitch: "flatcar"`, and Ash Hopper's coupled `n: "all"` at both tiers.
- Promise 7's second clause, and Flying Switch's and Ash Hopper's words.
- `dining-car` as the variant `past-hand`, copied from its arm's `sets`.
- Promise 12 by finding 3.

### 13. Small screen words (worst 1)

The fixer writes a test with each mend.

- A Berth's card is never named after it is chosen (model-c 16, first-timer-a 8).
- The header says "train: 3 flatcars" with Long Siding's 5, and after the hook takes a flatcar (model-b, first-timer-b 7).
- "Serve Papers: boards your third car" boards the nearest car when no third stands (model-c 11, first-timer-b 10).
- "Incoming: 30, 22 after Block" at Block 0, where the 8 is the car's (first-timer-b 13).
- The Cinder's face says it burns for 2 with Asbestos Gloves bolted on (model-c 14).
- Pressure Gauge's "three paints" names a paint no screen shows (both first-timers).
- "deck 32" counts burned Cinders, Open Her Up's highball lines print under the next End turn, and one Runaway Boiler burn prints twice (model-d 13).

## The job's readings

- **Strength.** No card carries a deck with nothing arranged. Headbutt "does the starter's work" (85% of the damage). It is the starter's only attack, which is the starter LN77 asks for. Nothing moves.
- **Census.** No card moves on it. Its player takes no card, so it plays a starter that never grows, and every run loses (finding 1). Its heat cards score "the same in every run" because a Heat maker has no spender in the bare starter (ask `T5-census-partners`, LN79). The eight cards whose pay changes sign between the two players move by about the same amount as every other card. For example Steam Hammer moves -0.75, Coal Shovel -0.74 and Scalding Jet -0.81. That shift is the expert's lower pay for a place, not the cards.
- **Player cause.** It reads "trusted", wrongly (finding 1, ask `T5-cause-run-policy`). No beam goes in `players/search.json` until the run policy is mended.
- **Growth.** The table drafter beats taking none by +1.56 fights a run, and first and random are level with none. The starter is ten weak basics and the Offer removes cards, so growing is made worth it by design. It is read again with finding 1.
- **Boss.** All five threaten from their first turn, and none idles. The Drovers and the Devil were read only in the lab, since no measured run reached them.
- **Fights that end.** Every fight ended. 39 ended slowly (the Hangman Express in 15 to 16 turns in 24 of them), and none could not end. No rule needs mending.

## Promises play broke

- **Promise 6.** A Dining Car under Drag pays (finding 5).
- **Promise 12.** It holds as written, and is the fault (finding 3).
- **Promise 16.** The highball is not shown before it is blown (finding 6).
- **Promise 22.** No Pick-up is reachable in play (finding 2).
- **Promises 23 and 24.** The Back Car and The Offer have no stop that calls them. That is A1's, behind ask `T2-scene-stop`.

## LN280's four numbers (job, built arms; play beside)

1. **Payback.** The job's turn of payback is 1 for Steam Hammer, Mail Car, Salvage Crew, Double Shift, Dead Man's Switch and Pressure Valve. It is 2 for Coal Shovel, Runaway Boiler and Coupling Rod, and 8 for Headbutt, and never for Brace or Dining Car. In play, a Hammer or a Jet laid behind Heat paid on the turn it was laid, and the starter's cars paid on their third fire.
2. **The train plays itself.** The strict share is 0.11 in Act 1 and 0.29 in Act 2, with Act 3 not read. 20 of 40 runs reach it first in Act 1, and no hard fight is reached by it (0 of 87). In play it was never reached.
3. **Turns that differ from doing nothing.** The job gives 69 of 69, and every turn in play had a better play than doing nothing.
4. **Every flatcar full against half full.** Full saves 8.5 health a fight in Act 1 and 9.2 in Act 3, and wins the same share (0.69 against 0.69 in Act 1, 0.56 against 0.50 in Act 3).

LN287 stays a reading: the job's state is early and on starters, and play never reaches it. Both are read again after
findings 1 and 2.

## Routes each closed arm leaves

- **Firebox.** Coal Shovel or Hot Box ahead of Steam Hammer or Scalding Jet. It comes together with a Heat maker and a spender by the first boss, and two flatcars. It is the strongest route in play: the Town fell on turn 6, and a lay plus highball dealt 24 for 3 energy. Drag fights shut it until a highball.
- **Works.** Double Shift, Coupling Rod and Dead Man's Switch. It needs more than three flatcars (finding 2), and `loop` lifts its best turn.
- **Dining.** Mail Car and Dining Car feeding Whistle Stop. It needs a draw payoff, and gave 36 in one whistle (model-d, first-timer-b). Dining Car's coupled face is the open fork.
- **Ash.** It is below the Rivet Gun deck (finding 11) and needs a Cinder source and a stronger payoff.
- **The hand route.** Rivet Gun and Cowcatcher are the strongest cards in the strength measure (+7.7 excess) and the census (+1.12). It wins without the train, and that is kept.

## Duplicates merged, and what is not this lane's

- Finding 3 merges model-a 2, model-b F1, model-c 3, model-d 6, first-timer-a 6 and first-timer-b 2 and 3.
- Finding 2 merges model-a 1, model-b F2, model-c 2, model-d 5 and first-timer-a's flat list.
- Finding 1 merges model-b F4, model-c 1, model-d 8 and 9, first-timer-b 10 and model-a 9.
- **Harness asks, open, not this lane's:** `T5-lead-id`, `T5-standing-word`, `T5-nothing-now-lay`, `T5-typed-whistle-name` and `T5-cinder-name`. Ask `T5-car-took-words` is this lane's (finding 9).
- **Filed by me:** `T5-cause-run-policy` and `T5-census-partners`.
- **Readings for later stages, not defects here:**
  - The Company Town beat the first-timers and 2 of 7 model attempts, and fell to Semaphore or a coupled AoE car (A4 reads it).
  - Act 3 beat every deck that reached it, 0 of 5, on three-flatcar trains. Read it again after finding 2 (A4).
  - The Brand Inspector costs a starter deck 27 to 51 health.
  - Rares repeat (LN363, A3).
  - The lead board does not show the act ahead (A1's chart).
  - A Mail Car laid at the whistle draws a card that is discarded at once. That is the cost of the `at-coupling` arm, and the card's design at A3.

## Decisions

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Close forks with whole-run measures on play where the job's drafter took no card | Close all on the job's numbers | The drafter took 0 of 87 jade offers, and the runner granted four Pick-ups the game lacks | Run the job again after finding 1 and close on it |
| Keep one fork open (`dining-car`) | Two open, with `highball` too | `highball` separates in play; `dining-car` has no reading at all | Reopen `highball` as the variant `one-energy` |
| `flying-switch: flatcar` | `free`, the built arm, which also passes | All three arms pass; LN139 prices a power by the place it keeps; `free` paid on 30 of about 50 turns in play | Set `flyingSwitch` back to `"free"` |
| `chain: loop` | `none` | Best turn 76 against 40, late growth 1.57 against 1.52, no fight capped; a tie goes to swing | Set `chain` back to `"none"` |
| Car hits pass what a car cannot hold to Daisy | Keep "Daisy takes none" (synthesis 3.7) | Six seats, about half of all lays spent on decoys, a 26 absorbed by a 1-energy car | The owner's word on promise 12 |
| A Pick-up stand-in in the pack before A1's stop | Leave the train at three flatcars until A1 | LN223 cannot be met, and the job measured a train the game lacks | Remove the stand-in, and the runner's `PICK_UPS` with it |
| Rename the train's "run" | Keep the word | Both first-timers read it twice; "run" is the whole game | Keep it, and say the two senses in the rules |

## Late notes

47 rows at my last read, unchanged since the start. Each row's handling is in the result's `late_notes`.

## Done

- Read the six reports, the forks, the job, the lab readings and the T4 reports.
- Checked each defect in the code or by a pack run.
- Ran the six cheap checks.
- Settled eleven forks and left one open.
- Wrote 15 failing tests.
- Filed two asks to the harness.

## Open

- Findings 1 to 13, for the fixer.
- `content.counts-explained` (band; ask `T4-counts-reading`).
- The `dining-car` fork, left open as the variant `past-hand`.
- Every lab reading, to be read again after findings 1 and 2, on the lane's head.
- No confirm seeds were played (LN289).
