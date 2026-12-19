# T5 r1 p1: player-model-d

A model player with the engine's tools, playing to win. Three whole runs on Hard through `pnpm play:session`, in the
gameplay lane at `f4a2596dd`. One run on the built arms and one on each of two other arms. Logs, `report.json` files and
replays are in this seat's scratch folder (`pnpm yard stage scratch T5 --game last-train --round r1 --part p1 --seat
player-model-d`), `run1` to `run3`. Every `report.json` passes `play:session check`, and every log replays.

## Results

| Run | Seed | Arm | Route | Act 1 | Act 2 | Act 3 | End |
|---|---|---|---|---|---|---|---|
| run1 | 23 | as built | Dining: 4 Mail Car, Whistle Stop on Third Berth, Ash Hopper+ | won, Hangman fell turn 6 | Town killed me, turn 11, Town 54/132 | not reached | lost (line 155) |
| run2 | 31 | `town:carry` | Firebox: Coal Shovel, then Steam Hammer on Second Berth, Double Shift, Big Stack, Semaphore | won, Hangman turn 6, me at 19 | won, Town turn 5, me at **1** (line 120) | Outriders and Burning Ties won, Drovers killed me (Drovers 26/110) | lost (line 142) |
| run3 | 47 | `highball:cinders-stay` | Hand plus Ash: Rivet Guns, Open Her Up, Ash Hopper, Semaphore, Pressure Gauge | won, Hangman turn 8 | Town killed me, turn 5, Town 32/132 | not reached | lost (line 156) |

I won 0 of 3 runs. One run in 3 beat the Company Town. The census's strongest player wins 0 of 200 runs (`lab/census.md`), and
the fork job's reference player never reached Act 3 on any arm.

## Mechanic actions used

| | Turns | Highballs | Cards laid | Cards played |
|---|---|---|---|---|
| run1 | 44 | 7 (16%) | 15 | 99 |
| run2 | 50 | 19 (38%) | 24 | 79 |
| run3 | 45 | 5 (11%) | 15 | 101 |

- **Lay as a decoy.** I laid a cheap car (an Ear Tag, a Cinder or a starter) on the car a foe's intent named, about 13
  times. It took the whole hit and Daisy took none: 9 at run1 line 22, 7 at run1 line 106, and 20 from the Drovers at
  run2 line 139.
- **Lay as an engine.** Coal Shovel ahead of the berthed Steam Hammer gave 12 a turn from turn 2 of every fight in run2.
  Mail Car ahead of Whistle Stop gave 6 for each card the train drew past the hand.
- **Highball.** In run2 I highballed on 16 of the last 18 turns, and on 9 of 10 turns in Act 3. Highballing was the only
  answer to Drag 3 (Burning Ties) and the only way to fire the Hammer twice.
- **Semaphore on the Company Town** on turn 1 (run2 line 114, run3 line 145) sent every car's hit to the Town.

## Surprises

- run1 line 59: "Hook Car: The Hangman Express has Strength +4." One hooked card added 3 Strength, and the intent had
  said only "hooks your rear car".
- run2 line 137: "Energy 4/3", while the train panel showed "Flatcar 3: Dining Car. Sits out: Drag."
- run3 line 69: "You draw Cinder, Cinder, Cinder, Cinder, Cinder." This is the `cinders-stay` arm with a coupled
  Open Her Up.
- run2 line 120: "The Company Town falls, and its models go with it. Model 2 flees." Felling the Town ends the fight.
- run2 line 93: "Committee Man 1 is defeated. Committee Man 2 is hit for 6". Under `carry`, overflow moves on to the next
  foe in every fight, not only the Town fight.

## Turns with one plain choice

- **The Yard Gate.** It is every Hard run's first fight: all 13 turns across three runs. The Yard Bull lays 2 Drag every
  other turn, so any car sits out. Each turn I played two attacks and a Brace.
- **Turns after a highball.** After the highball, the hand held 3 to 5 Cinders and 0 to 2 live cards (run1 line 133,
  run2 lines 125 and 139, run3 line 69).
- **Days with one way on.** On days 1, 2 and 4 to 6 of each act, the board sent me straight to the fight.

## Rules I read twice

- A "rear car" is the rearmost *coupled* car. With flatcar 3 empty, the berthed Steam Hammer on flatcar 2 is the rear car
  that the Town's shell targets.
- The Repossessor's "third car" means flatcar 3, not the third coupled car (run1 line 106).
- A played Double Shift fires the rearmost car. Anything laid behind the Hammer stops it from firing the Hammer.
- A coupling fire is not a run. Big Stack's +1 and Drag do not apply to it.
- "Brand the Car: 18 damage (on the car it stands on)" still names a car after the foe's car was knocked loose. The hit
  lands on Daisy (run3 line 39).

## Forks: the arm my play favours

| Fork | Arm | The turns that show it |
|---|---|---|
| first-fire | `at-coupling` | The Town finish (run2 line 120) was 36 damage into a Town at 36 health: 12 came from Double Shift's coupling fire. Under `next-run` the Town lives and I die at 1 health. The Brand Inspector finish (run1 line 73) also rests on a coupling fire. No starter train carried a fight. |
| highball | `two-and-cinders` | The price is real. The Cinders cost me 24 health in Act 3 (run2 lines 123 to 139). `cinders-stay` is not a cheaper highball: it swaps the burn for a clogged deck. In run3 that left a hand of 5 Cinders (line 69) and 8 Cinders in 24 cards (line 79), and I stopped highballing (line 70). By the fork's direction, the built arm drifts to "most turns" once a train has a heat engine (run2: 9 of 10 Act 3 turns). |
| plays-itself | no reading | No fight in 37 reached "end the turn with nothing played and still win". Berths came as the Brand Inspector's fitting in 2 of 3 runs. Second Berth with the Hammer made Act 1 smooth, but it never made a fight play itself. |
| car-hit | `loose`, with what passes Block going to Daisy | Deciding what stands at the back was a real choice on every Alongside and Aboard turn. Daisy taking none of the hit makes a 1-energy junk car the cheapest Block in the game: it absorbed 20 at run2 line 139. |
| dining-car | `past-hand` | As worded, a coupled Dining Car is a flat +1 energy every turn, and it needs no draw card (run2 lines 134 to 139). Laying it whenever it is drawn is always right (LN319). Under `past-hand` it becomes the payoff for Mail Car and Salvage Crew. |
| hook | `for-fight` | The bait has a price: two Headbutts took the Hangman to +10 Strength and me to 19 health (run2 lines 55 to 66). The hook took my berthed Whistle Stop in run1 (line 59). In run3 I laid nothing until the Hook Car fell (line 64), and then the hook did nothing. |
| stacking | second copy saves more (L26) | With Whistle Stop, Mail Cars two to four each added 6 a card to the highball turn: 24 at run1 line 36, 36 at line 75. |
| chain | `none` | Laying Double Shift behind the Hammer and highballing fired the Hammer three times in one whistle (run2 line 120). The burst exists without `loop`. |
| hopper | `one` | Coupled Ash Hopper+ burned one Cinder per fire: 10, or 20 on a highball turn (run1 lines 133 to 137). |
| town | `none` | `carry` changed nothing in my Town fight, because Semaphore sent every car's hit to the Town. The job agrees: dining 7 against 8 and firebox 10 against 9 of 40. The Town's problem is finding 5. |
| flying-switch, armour-plate | no reading | Flying Switch was never offered. I played Armour Plate+ for 16 Block (run3 line 137) and never laid it. |

## Findings

1. **Dining Car gives energy while it sits out under Drag** (worst 2, gameplay lane). The cause is in
   `mechanics/train/index.ts` `afterDraw`, which calls `hear(ctx, "thirdDraw", null)` with the default chain
   `newChain(ctx, "hand")`. `sitsOut` counts Drag only when `how` is `"run"`, so the turn's opening draw ignores Drag,
   although `hear` says "a car sitting out a run hears nothing". To reproduce: put Dining Car on the rearmost flatcar,
   start a turn with Drag 1 or more, and read the energy. Needed test: no energy in that case (run2 line 137).
2. **Highballs are not forecast** (worst 2, gameplay). The pack exports no `forecastWork`. "End turn and highball" does not
   say what it deals or how many Cinders it throws, although synthesis 3.4 promises that "the highball's run" is shown.
   I worked out the 24 and the 36 by hand. Seen at run1 line 35 and run2 line 125.
3. **"(on the car it stands on)" when the foe stands on no car** (worst 2, gameplay words). A Brand Inspector,
   Repossessor or Rustler whose car was knocked loose stands nowhere, and the hit lands on Daisy. I laid a decoy where
   the words pointed and took 18 (run3 line 39). The same words appear at run3 line 136 ("Tag the Car" for 12).
4. **The Company Town is a wall on Hard** (worst 3, tuning). It has 132 health. From turn 3 two models stand, and the
   shell plus two model hits deal 22 a turn. Every model scrapped is replaced by one 6 bigger, and train hits land on
   models first. The results: run1 never touched the Town in 11 turns, run2 won at 1 health with exact lethal, and
   run3 left it at 32. The job's reference player wins 0 to 10 of 40 by route. It is the reason no measuring player
   wins through (`players.wins-through`).
5. **Act 3 with three flatcars** (worst 2, tuning). The probe's lead board has no Pick-ups, so the train stays at 3
   flatcars all run. Every highball's Cinders then land on a hand that cannot lay them, and the burns cost 24 health
   over Burning Ties and the Drovers (run2). The Drovers, at 110 health and +2 Strength a turn, killed run2 at 47 health
   coming in.
6. **A 1-energy decoy absorbs any car hit whole** (worst 2, tuning, fork `car-hit`). This happened about 13 times in
   three runs, absorbing 7 to 20 a time.
7. **Dining Car as worded is +1 energy every turn** (worst 2, owner's wording LN217, fork `dining-car`). The job's
   drafter picked it 0 of 11 times on both arms, so its numbers say nothing about the card (LN323).
8. **The highball measure reads its player** (worst 2, LN90, LN288). The job's player takes a highball that does not end
   the fight on 0.1% of Act 1 turns and 2% of Act 2 turns. I took one on 22% of turns overall, and on 9 of 10 Act 3 turns
   in run2.
9. **The census's Mail Car "dud" is measured without its partner** (worst 1, `content.dud-census`). Alone in the starter,
   Mail Car's 2 cards are not playable with 3 energy. With Whistle Stop, it was my best Act 1 engine (the Brand
   Inspector died on turn 4, and the Hangman fell to a 36-damage turn). The theory: Mail Car pays only through a
   drawn-past payoff or extra energy.
10. **Third Berth is the rear car of a three-flatcar train** (worst 1, tuning). Every rear and third-car act hit the
   berthed Whistle Stop: the Rustler boarded it, the Heeler knocked it loose, the hook took it, Drag sat it out and the
   Repossessor boarded it (run1 lines 46, 50, 59, 79, 106).
11. **The hook's Strength is not on its intent** (worst 1). It adds +3 per card held (run1 line 59).
12. **The day-3 board in Act 1 reads "2 stops left"** (worst 1). The Brand Inspector's and the Rustlers' deadlines leave
   room for one stop. Only day 4 says "the days left allow 1" (run3 line 46).
13. **Small text faults** (worst 1):
   - Cinders print as "Card #20" and "card #39" when they arrive and leave in one step: run1 line 88, run2 line 123,
     ask `T5-cinder-name`.
   - The top line's "deck 32" counts burned Cinders (run1 line 143).
   - Open Her Up's highball lines print under the next End turn (run3 lines 149 and 150).
   - "You lose 2 health." is printed and then "The Runaway Boiler burns Daisy for 2" for the same burn (run2 line 142).
   - The shop closes itself after the last affordable buy and refuses "leave the shop" (run2 line 34).
   - The car-hit line's "9 taken before Block" is already ask `T5-car-took-words`.
14. **The same rares repeat.** Every boss reward offered Dead Man's Switch, Runaway Boiler and one of Steer Into It or
   Stoker's Pride. Clinker's Rake came three times in run3 (lines 16, 24 and 57). This is LN363's pool, placed in A3.

## What felt strong, what felt flat

- **Strong:**
  - Semaphore against the Town.
  - Laying Double Shift and highballing on a banked heat (36 in one whistle).
  - Mail Car feeding Whistle Stop on a highball.
  - A coupled Dining Car.
  - Pressure Gauge, which pays again on the highball's run, so a three-paint train's highball costs 1.
  - Decoy cars.
- **Flat:**
  - Starter cars at 2 a turn. The three-Headbutt train did 36 of the Brand Inspector's 80 over 7 turns, a long grind.
  - Clinker's Rake with no Heat payoff.
  - Spark Shower with too few Cinders.
  - Steer Into It, Stoker's Pride and Dead Man's Switch on a three-flatcar train. No flatcar was ever free for them.

## LN280's four numbers, from play (direction, not size)

1. **Payback of a lay.** Steam Hammer (berthed) and Whistle Stop behind a Mail Car pay on the turn they couple. Coal
   Shovel pays on its first run. Dining Car pays the next turn. A Headbutt pays on its third fire, two turns after the
   lay.
2. **"Ending the turn with nothing played still wins."** Never reached in 37 fights, in any act.
3. **Best play against doing nothing.** No reading, because number 2 never held.
4. **Every flatcar full against half full.** The train was full (3 of 3) on most turns after turn 2. With no Pick-up,
   it never had more than 3 flatcars.

## Done and open

- **Done:** three whole runs on Hard, on the built arms and on `town:carry` and `highball:cinders-stay`. Each run has a
  checked `report.json` and a replaying log. I filed ask `T5-cinder-name` to the harness. I changed no code.
- **Open:** findings 1 to 13 for the fixer and the referee. Each real defect needs its regression test in the gameplay
  lane: Dining Car under Drag, the highball forecast, and the "stands on" words.
