# T5 r1 p1: player-model-a

A model player with the engine's tools (module source read, no forecast available), playing to win on Hard, default build. Two whole runs through `pnpm play:session`, each logged turn by turn with its reasons in the run folder's `log.jsonl` and checked `report.json` (scratch `T5/r1/p1/player-model-a/run1`, `run2`; `play:session check` passes both).

## Results

| Run | Seed | Route | Act 1 | Act 2 | Act 3 | End |
|---|---|---|---|---|---|---|
| run1 | 11 | hand-first: Rivet Guns, Cowcatchers; Steam Hammer + Pressure Gauge bought in Act 3 | won, 61/80 | won, Town fell turn 9 at 12/80 | Drovers left 14/80 | lost to the Devil, turn 4, Devil 124/187 (line 260) |
| run2 | 12 | train-first in Act 1, then firebox: Hot Box x2, Bellows, Coal Shovel+, Steam Hammer x2, Scalding Jet x2 | won, 49/80 | won, Town fell turn 6 at 50/80 | Drovers left 3/80 | lost to the Devil, turn 8, Devil 63/187 (line 256) |

Both runs win Acts 1 and 2 on Hard, where the census's strongest player wins 0 of 200 runs (`lab/census.md`). Both lose to the Devil. The Drovers (110, +2 Strength a move, 20-26 a hit by turn 6) took 42 and 66 health; the Devil (187, +2 a move, 44 on turn 8) then ends the run.

## Mechanic actions used

| | run1 | run2 |
|---|---|---|
| Turns ended | 58 | 54 |
| Cards played | 175 | 173 |
| Cards laid (coupled) | 31 on 19 turns | 20 on 12 turns, plus 2 Berth couplings |
| Highballs | 1 | 0 |

Many lays were not engine cars but bumpers: a cheap card (Ear Tag, Brace, Headbutt) laid on the car a foe's next hit names, so that the car takes the hit (run1 lines 32, 56, 116, 133, 235; run2 lines 17, 45, 112, 128, 189, 201, 214).

## Defects and findings

1. **The train never grows past 3 flatcars.** `runstate.ts` `pickUp` (promise 22, LN213 "pick up damned souls") has no caller outside `test/runstate.test.ts`. No stop offers a Pick-up, so both runs kept 3 flatcars for all 18 fights. Only Long Siding adds cars (+2, draw 1 fewer). A 3-car train cannot reach LN223's "so absurdly powerful that the game practically plays itself". Every plays-itself and every-flatcar-against-half reading in this round therefore measures a 3-car train. Measured: grep of the pack, and both runs' top bar. Worst 3.
2. **A car hit never reaches Daisy while a car stands.** `foes.ts` `carHit` returns `pass = min(amount, Block)`, and the rest falls on the car. So any card laid for 1, or for 0 with Flying Switch, absorbs a car-targeted move in full. Hits absorbed this way: the Brand Inspector's Brand the Car 16 (run1 line 40, an Ear Tag), the Drovers' Crack the Whip 20 and 26 (run1 line 220; run2 lines 189 and 201, a Brace), the Rustler's 9, the Coyotes' 10, and the Town's rear-car shell 8. Both car-hit arms keep this, and `hold` makes the bumper last longer. Every "on your car" intent becomes a 1-energy question, never a threat (LN74, LN219). Worst 3.
3. **The highball's price is never shown.** "End turn and highball" took 2 energy and put 3 Cinders on the next draw, which burned 6 health (run1 lines 220-223). Neither the action nor the screen states the energy or the Cinders. Worst 2.
4. **Pressure Gauge pays again on a highball's run** ("You gain 1 energy", run1 line 220), so with the Gauge a highball costs 1 net. Under fork highball's `one-energy` arm it would cost 0. Worst 2.
5. **No forecast for this game.** `play:session forecast` says the pack exports no `forecastWork`, though the module has `endTurn.forecast`. Without it, where a hit lands after the lays is worked out by hand. The Committee's second "Move to Strike (on your front car)" hit Daisy for 7: it reads the car named at the turn's start, which the first hit had knocked loose (run1 line 116). Worst 2.
6. **Car-hit wording reads as damage to Daisy.** "hits for 16: 14 taken before Block, 2 into Block, and you take nothing" (run1 line 40, also 60, 165, 201). Worst 2.
7. **Act 3 ramps past both decks.** The Drovers and the Devil gain +2 Strength a move against Acts 1-2's +1. run2's firebox deck dealt 124 to the Devil in 8 turns and still faced 44 on turn 8. This is tuning: which Act 3 numbers move is for A4, read against stronger builds than these. Worst 2.
8. **The boss rare offers repeat.** run1's Act 1 and Act 2 boss offers were the same three cards (Dead Man's Switch, Steer Into It, Runaway Boiler; lines 91, 177). run2 saw three of the four rares at each boss. The pool has 4 rares (LN363). Worst 2.
9. **The census's dud verdicts on the heat cards are untrusted.** The census lists Coal Shovel and Bellows as duds that "play the same in every run" (`lab/census.md`). In run2, Hot Box + Bellows coupled made 5 Heat a run and fed Scalding Jet+ coupled (8 to every foe) and two hand Hammers. That deck felled the Company Town on turn 6 at 50 health; run1's deck without them took until turn 9 at 12 (run2 lines 147-163). Theory: a heat card pays only beside a spender, and the census's players never pair the two. LN90 says such a measure is untrusted until the players make that play. Worst 2.
10. **A card drawn by a coupling fire is lost.** Mail Car laid at the turn's end draws a card that goes to the discard with the hand at once (run1 lines 212, 242). Worst 1.
11. **Tells drop the tier:** "Scalding Jet couples" for Scalding Jet+ (run2 line 150), "Coal Shovel couples" for Coal Shovel+ (run1 line 251). Worst 1.
12. **"2 stops left" can promise a stop that cannot be taken.** In run1's Act 1 and Act 3, forced leads on days 4 and 5 left one usable stop (lines 29, 207). In run2's boards, both stops were usable. Worst 1.
13. **Third Berth always sits on the rear flatcar.** Drag silences it first, rear-car hits knock it loose, and the Devil's Reach pulls it as the front car when no car hit (run2 lines 231, 235). Worst 1.

## What felt strong, what felt flat

- Strong: the firebox route once two Heat cars are coupled ahead of a spender (run2 Act 2). Pressure Gauge on any three-paint train of starter cards: +1 energy a turn for 3 cheap cars (run1 lines 212-223, run2 lines 71-89). Rivet Gun, whose hits roll on to the next foe when the first falls (run1 line 121). Mail Car+ at 0.
- Flat: coupled starters (2 damage or 2 Block a turn). The train against any Drag foe: Yard Bull, Rail Gang, Tie Burner, the Drovers and the Devil all lay Drag that sits the rear cars out, so train-first cost 13 more health at the Yard Gate (run2 62 against run1 75). Steer Into It (2 cost, spends the Block it needs; never played well). Dead Man's Switch, Double Shift and Coupling Rod need more than 3 flatcars.
- Every turn had a decision. Turns with one plain choice: the all-Block hands (run2 lines 21, 33), and the final blows.

## Rules read twice

- Which car a second "on your front car" or "on your rear car" hit names (the lineup rule, `flatcarNamed`).
- Whether Block meets a car hit first: it does, and the car is knocked loose only by what passes it.
- When Drag clears: only by a highball or when no foe Ahead or Alongside stands.
- That a smoked intent shows once the foe is hit that turn (run2 line 179).

## Forks: the arm my play favours

- **first-fire:** `at-coupling`. A lay pays the turn it is made: a Brace bumper's 2 Block, Scalding Jet+'s 8 to every foe as it couples (run2 line 150). Without it, every lay is a pure investment against foes that already punish coupling with Drag.
- **highball:** keep it priced (`two-and-cinders`). One highball in two runs, taken only to clear Drag, cost 6 health (run1 line 220). `one-energy` with the Gauge is a free highball.
- **plays-itself:** no reading. No fight in either run reached "end the turn with nothing played and still win", in any act; finding 1 is the cause.
- **car-hit:** neither arm as built. `hold` makes bumpers stronger. Both need the overflow past a car to reach Daisy (finding 2).
- **hook:** the hook as built asks nothing. It never took a card in either run: kill the 28-health Hook Car by turn 2-3 and couple after (run1 lines 65-71, run2 line 69). An arm whose hook bites without a car, or a sturdier Hook Car, would make it ask something.
- **flying-switch:** a priced arm (`flatcar` or `idle`). Under `free`, a bumper costs nothing (run1 line 235).
- **town:** `none` is fine when the deck has a coupled AoE car. Scalding Jet+ coupled kept the Town building rather than shelling (run2). A single-target train cannot reach the Town (run1, turn 9).
- **dining-car, stacking, chain, hopper, armour-plate:** no reading. Dining Car was never offered; the others' cards were offered and not taken, for the reasons in each `report.json`.

## Done and open

Done: two whole Hard runs, each with a checked `report.json`, and the notes file `run/notes/T5-r1p1-player-model-a.md`. No code changed. No ask filed: every finding is in the gameplay lane, for the fixer.

Open: findings 1 to 13 above, for the fixer and the referee. No fork arm was played with `--arm`: both runs used the default build.
