# T5 r7 p1 player-model-a: three whole runs on Hard

I played three whole Hard runs on the lane's build through `pnpm play:session`, one action per log line. I used dev seeds 1049703, 1049710 and 1049717 (dev pool index 7100 to 7102). Each run's log, turns and checked `report.json` are in the seat's scratch folder as `run1/`, `run2/` and `run3/`. Notes are in `run/notes/T5-r7p1-player-model-a.md`.

| Run | Arms | Deck | Result | Fights ended on turn 1 / 2 / 3+ |
|---|---|---|---|---|
| 1 | built (session, lead, three, tricks) | spin (360 x3, Fakie x2, F180, Inverted 540) with flips; took Again and More | **won**, 32/34 | 7 / 9 / 6 |
| 2 | `bargain:codex` | grind (Long Rail x2, Crooked Grind, Scab Over x2, Hardflip x3); one Fakie, no spin line | **won**, 53/58 | 5 / 13 / 1 |
| 3 | built | flip and Hands (Triple Flip x2, Showboat x2, Nosebone x2, Handplant, Hold Tight x2); no spin card | **lost** at Lord Alabaster (24/125 left, turn 5) | 0 / 1 / 18 |

Mechanic use: run 1 had 40 landings, 5 rides and 20 720s. Run 2 had 28 landings and 6 rides. Run 3 had 70 landings and 2 rides. I took 4 blessings in all, a feat let 2 debts go, and I handed 1 blessing back.

## Findings, worst first

1. **Spin carries the run, and the game is far too easy for a spin deck on Hard (LN558, LN568, LN601, LN296, LN380).**
   - In run 1, every boss and elite died by turn 2 at full or near-full health. The Walking Cathedral died on turn 1 to four commons: "15 × 4 + 6 = 66, a 720. Signature line, a fifth more: 79" (run1 line 51).
   - Lord Alabaster, the last boss, has 125 health. He died on turn 1 to Scout, 360 and Laser Flip for 150 (run1 line 247). Act 2's Huntsman has 120.
   - The job agrees: every fork arm's reference player wins 200 of 200 whole runs. In the 540 census, the starter plus one 540 and no card after wins 199 of 200 (`run/jobs/T5/r7/p0/spin-on-tricks.json`). In `lab/boss.md`, Suet the Cook has 4 turns read after set-up and Lord Alabaster 0 ("not read"): both die inside their first two turns.
   - Theory: four spins multiply every trick point by 4 (4.67 at a spin spot), and two common 360s reach four spins for 2 energy. Bell-Metal Bearings brings it to 1 energy. The act bosses' health was set against decks that do not do this.
2. **On the codex arm, 11 of the 12 blessings and the codex Dark God's Wheels do nothing.** Hunger's text says "Your first landing in each fight deals 60 more". The first landing of the next fight dealt 29, and its Land button showed no 60 (run2 lines 19, 30). Nerve's text says "Start every turn with 4 Block". I had Block 0 at the boss's turns 1 and 2 (run2 lines 55, 59). The codex Wheels text says "Gain 2 more energy on each fight's first turn". I had 3/3 energy on every first turn in Act 3 (run2 line 117 on). In code, only Frenzy is read. Hunger, Spite, Nerve, Shelter, Bone, Luck, Echo, Thorns, Air, Silk and Wings appear only in `mechanics/debt/weigh.ts` and in the counts, and `gods_wheels` is read only on the session arm (`mechanics/line/landing.ts`). So each codex blessing costs 6 health and 6 most health and buys nothing. The job's codex readings (power taken in 200 of 200 runs, always = never = weighed) are readings of dead effects. This needs a regression test per blessing.
3. **Again plus Bell-Metal Bearings turns any spin card played first into a 720 (LN139).** After the debt was paid, 360+ (0 energy) played first printed six spins (run1 line 145), and every fight after that ended on turn 1 or 2. Again lifts the cards the deck already holds and takes no slot: this is the owner's Temper complaint.
4. **On the built arm, a deck without spin loses (LN568, LN576, LN513, LN510).** Run 3 played flips and Hands well and still took 3 to 6 turns a fight. It went from 67 to 8 health across Act 2, won the Cook at 1 health and lost to Alabaster. The session arm's only multiplier besides spin is the signature line, a fifth for each kind and three at most. A Hands or flip landing is the sum of its cards: 20 to 30 a turn against 125 (run3 lines 277 to 293). Showboat and Hold Tight help, but they add points rather than multiply them.
5. **The session debt costs a flat fee and can be dropped for free (LN566, LN567, LN561).**
   - An unpaid debt brings its Bailiff into every fight and costs 4 most health for every fight won. In run 1 I went from 70 to 34 over nine fights.
   - Any rest offers "Hand back More (you lose More): The debt to the Kick goes with it" at no price (run1 line 217).
   - So the debt is never a gamble. You pay as you go, or you hand it back at the next rest. A strong player takes a gift only with the feat already in the deck.
   - Act 2's counter is hidden, because the 4x4 needs 7 symbols and `COUNTER_REACH` is 3 (`mechanics/feats.ts`). The screen never says what clears an Act 2 debt until the bar is within 3 (first shown at run1 line 131, LN615).
6. **The codex length rule lets a no-spin grind deck do what spin does on the built arm.** The Huntsman took 520 on turn 2, from one ride and then five grinds with Trench Wheels (run2 line 87). A three-grind line ridden once dealt 228 to Lord Alabaster with no card added (run2 line 173). An unpaid codex debt costs nothing after its price, because no Bailiff, toll or cut is built (asks `T3-judge-line`, `T3-rest-service`, `T3-reward-first`). If the owner picks codex, the length and ride terms need sizing.
7. **Dead Hang's held hit is skipped by a landing that ends the fight (LN644).** "Dead Hang: 2 hanging" (run3 line 99), and then the landing felled the Privateer, so the 2 never landed (run3 line 103). It was small here, but this is the class the T3 referee measured at 473.
8. Wording and story (worst 1):
   - A 4x4 that let the Kick's debt go was announced as "An Ultimate: four flips." (run1 line 144).
   - Bayonet's "(whatever your Block doesn't stop, you lose in coin)" took both health and coin (run2 line 4).
   - "An Attendant: Madam Velvet never leaves any marks" played over the Mummers' fight, The Play, Again (run3, near line 226).
   - The map named 2a "The Wrights' Shrine", and then 3b dealt that same fight (run1 line 24).
9. Variety (worst 1): Act 1 dealt Wrights or Sisters in three of the first four fights of run 1, and Wrights twice and Attendants twice in run 3's first seven. Run 1's Act 2 map had no shop: 223 coin rose to 462 with nothing to buy.

## Forks: the arm my play favours

- **bargain (open for the owner, LN636).** I favour `session`, because it is the only arm whose price and payoff both exist in play. Its debt bit: a Bailiff every fight, 4 most health a fight, and Hook rising 22 to 44 in an Act 3 fight (run1 line 196). Its fault is item 5: the debt is a fee and the hand-back is free. The `codex` arm cannot be judged as built (item 2 and the asks above). Its readings say nothing about the owner's question until its blessings and its Bailiff line exist.
- **god-tricks.** I favour `lead`, with a mend, over `oneshot`.
  - Last Rail kept 20 and then 51 Block across rides (run2 lines 84, 161), and Four Under kept a flip bar. Both made a ride a real choice.
  - Dead Hang's unpaid hold (item 7) is the one fault.
  - By the fork's own direction ("take `oneshot` if a waiter does not pay"), the measure tips to `oneshot` unless the held hit is paid when the fight ends.
- **signature.** I favour `three` (built), but the evidence is weak. The signature added a fifth to three fifths on many landings: 140 vs 116 on the Pay Wagon, 520 vs 434 on the Huntsman. It never decided a fight that spin or length did not already decide. While every arm wins 200 of 200, the fork's measure cannot separate the arms (job: splash less strict +13.5 ±3.2, splash less mix +0.75 ±2.1).
- **spin-on.** I favour `tricks` (built). Ollie's plain 6 was never multiplied, and it did not matter: the starter + one 540 wins 199 of 200 under `tricks`. The carry comes from the 4-spin jump to x4 and from cheap spins (360 x2, Bell-Metal Bearings, Again), not from plain points. Per the fork's direction, the fix belongs to those cards (A3).

## Surprises (quoted)

- "Ride on: you take 2 and wipe out: 4 more, and 2 energy next turn." On the codex arm, the closing-in hit passes Block, so every ride without Grip is a wipe-out (run2 line 47; my error, and the button said so).
- "The gods have seen that one." The grind Ultimate had already let the Carver's debt go, so it could not let the Scab's go (run2 line 60).
- "A Grip covers their turn." A Grip spent on a ride stopped a wipe-out while 4 to 13 health still came through (run3 lines 73, 84).
- Taking Nerve on the map after resting started the boss fight at once (run2 line 54).

## Plain choices and rules read twice

- Plain choices:
  - Every Act 2 and Act 3 turn of run 1 after Again woke: play the spin card first, then land.
  - Every card offer after the deck could make a 720 on turn 1: skip.
  - Every run 3 turn with Triple Flip in hand: play it.
- Rules I read twice:
  - The session decay order (flips spent to save spin, then grind, then Hands). I had to read `mechanics/line/bar.ts`.
  - Whether a foe's Block from its last turn stands on my turn. It does.
  - The Act 2 feat. The screen never says it (item 5).

## Carried from the last result, and dropped

The replaced round (`run/results/T5/r4/`) was a fix round of the fight-ends gate and had no player seat. I carried r1 model-a's readings that still hold: the cruise after the first 720, Bell-Metal Bearings as the 720 enabler, and the unnumbered-landing refusal in the driver, already filed as `T5-land-unnumbered`. I dropped its debt readings (Luck, Speed, Air), because those blessings are gone from the session arm.

## Done and open

Done: three whole runs (two won, one lost), three checked `report.json` files, these findings, and the forks read against play.

Open:
- Items 1 to 7 go to the fixer. I change no code.
- I did not play Act 4, the Last Park or the secret ending: whole runs end at Act 3 (ask `T2-fourth-act`).
- I did not play the arms `oneshot`, `off`, `two` and `all`.
- The codex Bailiff line waits on its asks.
