# T5 r6 p1: player-model-d (a model player with the engine's tools, playing to win)

## What was played

I read the job first (`results/T5/r6/p0.json`, 26 chunks at 20 dev seeds, in `jobs/T5/r6/p0/`). Then I played two runs of the renamed pack (The King Below) on Hard through `pnpm play:session` in the gameplay lane. I used `session forecast` to check rows before I paid for them. I changed no code.

| Run | Seed | Tuning | Result | Where it ended |
|---|---|---|---|---|
| 1 | 6401 | as decided | lost, 90 actions | Act 3 day 5, Lamp-eaters, turn 1, at 19 health. Act 1 left at 70/70, Act 2 at 52/70. |
| 2 | 6402 | ring-and-a-half (the open fork's variant) | unfinished, 31 actions | Stopped at the Great Tor's reward, 47/70, to report the variant's bill in Act 1. |

The turn-by-turn log, with the reason for each row, is in `run/notes/T5-r6p1-player-model-d.md`. The session folders are in my scratch folder (`yard-trunk-lanes/delve/scratch/T5/r6/p1/player-model-d/run1`, `run2`), with `report.json` checked by `play:session check` (14 and 5 observations).

## Mechanic actions used

| | Run 1 (48 Works) | Run 2 (20 Works) |
|---|---|---|
| Cards laid, most first | Drive Home 33, Cairn 23, Pick 15, Hone 12, Light the Room 9, Wall 8, Mattock 8, Chisel 7, Lampstone 6, Swing Through 6, False Dawn 6, Fold 4, Grain 2, Prop 2, Dazzle 1 | Pick 12, Wall 10, Drive Home 7, Chisel 6, Cairn 5, Temper 5, Lampstone 3, Mattock 2, Swing 1 |
| Turn 1 built something | 17 of 17 fights | 6 of 6 |
| Digs, ore | 15 digs, 68 ore | 3 digs, 11 ore |
| Spike rings | 34 | 17, at 1.5 noise each |
| Arrivals that came, told and never came | 11, 19 | 5, 8 |
| Shies, False Dawn stops, snaps taken | 2, 11, 1 | 7, 0, 1 |
| Damage dealt, by card (overkill counted) | Drive Home 88%, Light the Room 5%, the rest 7% | Pick 45%, Drive Home 36%, Chisel 16% |
| Forge tiers bought | 13 | 2 |

## The forks: the job, my play, and the arm my play favours

The job read every fork at 20 dev seeds. Its numbers are in the first column. I am a player seat: I close no fork.

1. **fell-turn** (closed: the wall leaves). Job: as decided (a) 49.96%, (b) 4.5%, free blocks 3.21. fell-five-blocks reads (a) 58.1%, (b) 2.3%, 4.25 free blocks. That is 8.1 points over as decided, against an interval of about 7. The other arms read 44.7% to 48.4%. In my play no meadow turn was a budget turn: in 36 meadow turns something stood or was built. I judge that order decided a kill, a dig or 5 or more health on 13 of run 1's 16 meadow turns. Examples: line 1 (the wall left of the hits stops every snap), line 3 (Swing before Drive Home makes the second kill), line 13 (Cairn, Grain and Hone left of Drive Home: 102 against at most 72) and line 9 (killing left of the face loses the dig). Order did not matter on line 26 (both orders forecast 46 damage and a snap) or on the one-card turns 27 and 29. **My play favours four blocks, as decided.** At four blocks, Drive Home already killed the Act 1 elite on turn 1 (line 13). A fifth block lets a deck stand a third thing on the first turn. By the measure as written, five blocks wins. The referee weighs that against LN43, which says Act 1's curve is right as it stands. Routes: four blocks leaves Drive Home and Temper (Temper carried run 2's meadow: by its fifth Work a stone Pick hit 54) and asks the player to give up a block for each standing thing. Five blocks leaves the same routes and asks less.
2. **fell-light** (closed: the lamp keeps its block only for the Work it is laid). Job: no arm meets the direction. As decided is −0.03 against never laid and +6.41 against a Brace. lamp-keeps-its-block is −0.44 and +6.00. lit-takes-a-tier is −0.34 and +2.76. I laid a light in 4 of the 7 several-foe meadow fights where one was in my hand. It shied every dark wolf it reached (run 1 line 1, run 2 lines 2, 7 and 26). Arrivals that came in to the standing light shied too (run 1 line 1, run 2 lines 27 and 29). With a light standing, a told wolf cost nothing. **My play favours lit-takes-a-tier**: every hit I made after a light was against lit foes, so the arm would raise the whole row. In the job it is also the closest to the Brace. All arms leave the same routes. lit-takes-a-tier rewards laying the light left of the hits.
3. **spike-bill** (open as the variant ring-and-a-half). Job: every bill is below zero in every arm. The Pick's deck clears 0.55 of meadow acts, and every spike clears 0.7 to 1.0 under as decided. In play, the bill is paid in Works and in tells, not in meadow health. Run 1 (as decided, two Light the Rooms and a Fold from Act 2) won most fights before the arrivals acted. 19 told arrivals never came. The act's count still opened every fight with a tell from Act 2's third fight and from Act 3's second. Act 3's arrivals grew to 122 health with +2 Rise, then 179 with +6 told and 207 with +8 at the next mark. Each Act 3 fight spent one Drive Home on an arrival. Run 2 (ring-and-a-half, Temper from fight 2) opened every fight from day 4 with a tell. In run 1 the first act-count tell came only at the boss. The Great Tor fight ran to turn 7. Its last two Works were spent only on arrivals (wolves of 16 and 30 health, the second with +6 Rise; a 35-health wolf with +8 was told). Arrival wolves bit me for 16. **My play favours ring-and-a-half**, the larger bill, which already shows in Act 1. The fork's own population (health to arrivals on the meadow against a Pick) will stay below zero in every arm, because a spike ends fights before arrivals act. Two findings bear on any arm. The variant's words still say "1 noise" (finding 4). A kill to the left of a spike ends the Work before it rings (run 1 line 35). Routes: as decided leaves Drive Home's route and the spikes standing for its count. ring-and-a-half makes each spike a choice the player arranges around short fights.
4. **walls** (closed: Guard first). Job: as decided 38.0% of turns with a wall standing and 5.67 turns for the mason deck, against 32.8% and 5.84. My decks held no Guard card in either run (I passed the one Brace offered, run 1 line 36), so my play does not separate the arms. **Neutral.** The job favours as decided on both numbers.
5. **won-fight** (one arm). Job: 10.4% of digs fall on the winning turn, and arrivals cost 0.096 health an ore. In my play no dig was on the winning Work. The face is the last block, and "The fight is over, so the card to the right does not fire" (run 1 line 9). Every free dig came one or two Works before the win, and the win cancelled its tell. Run 1 lines 2, 22, 53, 59, 68 and 74 dug and the next Work won. Lines 7, 27 and 38 dug two Works before the win. **As decided, with the measure counting digs whose tell the win cancels**, as round 1's players also said.
6. **seam-pay** (closed: as decided). Job: part 17.7%, whole 28.5%, none 53.8%, against 11.7%, 28.75% and 59.6% when only a whole seam pays. I dug in 13 fights in run 1. Three were part digs that paid: line 7 (3 of 4), line 33 (3 of 6) and line 74 (7 of 8). **As decided.** A raised Pick takes 3 to 7 ore, so a part seam is common, and paying it makes the dig a choice on more turns.
7. **course-length** (closed: as decided). Job: Hall order beats a random order 43.3% under as decided against 37.4% under 4-4-5, and budget turns 0.6% against 2.1%. The beam's share falls (53.3% against 64.6%). **As decided.** The Old Country's six blocks (seven with a prop) let me stand four or five things. That is where Drive Home reached 660 and 924 (run 1 lines 80 to 82).
8. **draw** (closed: as decided). Job: blocks bind in 64.6%, 52.5% and 54.1% of turns at four, five and six blocks, against 51.8%, 27.6% and 16.4% under fixed-five, where the hand ran short in 2% of turns at six. My hand never ran short. **As decided.**
9. **dig-price** (closed: forge-cheaper, now the pack's own). Job: under as decided, the best policy takes 80% of the meadow's ore and 54% of the caves' (0.025 more acts cleared than taking none), and in the Hall takes none (4.7%). In run 1 I forged 13 tiers. Drive Home was raised after the first fight, then raised to lake-iron and roots-metal. That forging made every act's scaler. In the Old Country I refused two digs (lines 78 and 84), because the noise fed the King's fight and lake-iron ore buys no roots-metal tier. I took the free ones (lines 67 and 74). **As decided**: the dig was sometimes right and sometimes refused in every act.

At most two forks stay open by my play's reading: spike-bill, which is already open, and fell-turn, if the referee holds the job's 8.1 points as past the interval.

## Each time the game surprised me

- I expected the Pick on the face to dig the last ore: "The fight is over, so the card to the right does not fire." (run 1 line 9)
- I expected the Act 1 elite to take turns: "Drive Home fires 3 tiers up, at roots-metal +1. The Thaw 1 takes 102." on turn 1 (run 1 line 13).
- I expected a cleared room to call off what was told. The written eel came in, and the told eel still came the next turn (run 1 line 34).
- I expected a spike to ring at every Work. When the kill came left of it, Light the Room never fired (run 1 line 35).
- The seam line said "no digging card in your hand is a high enough tier for lake-iron" while my bluesilver Mattock could dig. Block 4 was taken (run 1 line 34).
- "which is next is not seen" on turn 1, and all three King's Folk struck with Strike, their first move (run 1 lines 66 and 67).
- A lead listed as "Open until day 5" could not be followed (run 1 line 77). Then: "'His Folk' is gone: its case is already closed." (line 83).
- On ring-and-a-half: "Temper on block 1 rings: 1 noise." Two rings then made a mark (run 2 lines 7 and 8).
- "Temper on block 1: nothing is to its right for it to change." A Cairn and Drive Home stood to its right (run 2 line 8).
- Rime froze both free blocks, and the screen offered to lay over a standing thing. That rule (course.full) did what it says (run 2 lines 13 and 14).

## Turns where one choice was plainly the only one

Run 1 line 13 (the only kill: Cairn, Grain, Hone, Drive Home), line 28 (Cairn left of Drive Home: 144 against 100), line 64 (Drive Home on the one free block: 440 against 369), line 80 (at 14 health, a Fold and a wall or death), lines 82 and 87 (one free block: Drive Home), line 90 (no row survives). Run 2 line 14 (the course full: a Pick laid over the Cairn).

## Rules I had to read twice

- Drive Home's count. I needed the forecast to learn that the Lampstone counts in the Work it is laid and a thing built to Drive Home's right does not.
- Raise the Fold: "each time a wall gains health, it gains 4 more for each point of this number and hits the front foe for all it gained". The forecast showed that the Fold standing again counts as a gain (run 1 line 68).
- The dig's tier rule, "no more than one below the seam's metal". No card's words say it (ask T7-dig-words is open).
- The forge price "Forge Raise the Fold #20 to bluesilver (6 roots-metal ore)". It pays with the lowest metal held at its price, so a stone card costs a roots-metal tier's ore (run 1 line 69).

## Defects and findings, worst first

1. **Act 3's first turn kills a run that won everything before it (design; A2, A4; LN45 (2), LN52, LN53).** Act 3 has no rest, and a won fight heals 12. The first hand deals two built things in shuffle order. My deck held nine, so no wall was dealt. The Menders' Yard took 47 on turn 1 (61 to 14, line 79), and A Mender at the Wall took 19 (line 85). The forced day-5 Lamp-eaters, whose reach moves pass walls, killed me at 19 health before any card could answer (line 90). I had left Act 1 at 70/70 and Act 2 at 52/70.
2. **Drive Home is still the one route (A3; LN44, LN58, LN63).** It dealt 88% of run 1's damage. With Cairns and Hones it killed the Act 1 elite on turn 1 (102), the Great Tor on turn 3 (144), the Mason on turn 2 before he ever called his watch (440), and most Act 3 foes in one hit (660, 924). It is arranged: it needs things standing and raisers to its left. But its partners are cheap commons, and in-fight raises stack past roots-metal (roots +2 is 44). Temper is a real second route: in run 2 a stone Pick fired at roots-metal +3 for 54 by the fifth Work. It is slower and louder.
3. **Nothing a player is shown says a foe opens on its first move (this lane's words; LN53).** On turn 1 every hidden foe reads "which is next is not seen" (the harness's text, `packages/protocol/src/text.ts`). Delve's rule makes the first move known. The dark lines in `games/delve/mechanics/course/words.ts` could say "each foe starts on the first move of its list". Evidence: run 1 lines 66 and 67, lines 15 and 16 (the dark Digger struck 10, its first move).
4. **The variant's ring is told as 1 noise (this lane).** Under ring-and-a-half the ring is 15 units (1.5 noise). `words.ts` line 115 ("It makes 1 noise at every Work") and line 230 ("rings: 1 noise.") are hard-coded, and the noise line floors to "1 of 3". Run 2 lines 7 and 8.
5. **The seam line gives the wrong reason (this lane).** `faceLine` in `words.ts` (line 335) says "no digging card in your hand is a high enough tier" whenever no card reaches the face, including when a width-2 digger cannot fit because the block before the face is built on. Run 1 line 34.
6. **"nothing is to its right" for Temper when non-edge cards stand there (this lane, words).** Run 2 line 8.
7. **The board's stand-ins (A1, LN28; ask T5-chassis-words-r6).** A lead listed "Open until day 5" offers no action (line 77). "its case is already closed" (line 83). There is a page with one choice on every day 5 (lines 19, 57, 88). "The Shield-bearer (elite): Mender x2" names a fight after a kit piece (line 71). The harder lead pays as a plain one: Shell and Eel, two foes, 15 gold and a card, the same as The Shell-Beast alone (line 36; LN45 (3)).
8. **A won boss fight runs on against arrivals (A3; LN30).** The Great Tor fell on turn 3 and the fight went on a turn (run 1 line 28). On ring-and-a-half it went on two turns (run 2 lines 30 and 31).
9. **"Exhausted: 2" counts the wall on the course and the Lampstone beside it** (run 1 line 1; LN40, A1).

## What felt strong, and what felt flat

Strong: the row's order on the meadow. The wall goes left of the hits, the light goes before the dark wolves act, and the kill has to come before the dig. False Dawn against night things. Walls laid right of a Cairn and a Hone (68 health, mending 34 a Work). Laying over a standing thing when rime filled the course. The screen line "does nothing now: it will not live to act" read the standing spike correctly.

Flat: the Mason and the Great Tor, which fell before most of their moves. The forge offering a stone Fold for 6 roots-metal ore. Light the Room's pulse next to Drive Home. Every Act 3 first turn with no wall in hand.

## What I kept from the last result, and why

My base is `results/T5/r5/` (the fixer's test-only round) and the forks it left: nine with a measure and a direction, spike-bill open. I kept every fork's pick as it stands. This round changed names and Drive Home's count, not a fork's switch. My play moves no closed fork except fell-turn, where the job itself reads five blocks 8.1 points ahead. That one goes to the referee.

## The gate, part by part

- "Each fork has a named measure and direction": all nine forks in `games/delve/bible/forks.json` carry both, written before measuring. Above, I hold the job's numbers and my play against each one by name.
- "At most two forks stay open": spike-bill stays open as the variant ring-and-a-half. My play favours keeping it, as the larger bill. fell-turn is the only closed fork my play and the job put in question. That is two at most.

## Done, and open

Done: the job read, one whole run on Hard as decided (lost in Act 3), Act 1 on Hard on the open variant, every fork answered from play by line number, and both `report.json` files checked. No ask filed: the "case" line is already ask T5-chassis-words-r6.

Open in this lane: findings 3 to 6 (words in `games/delve/mechanics/course/words.ts`), for the fixer, with a regression test each. Left to later stages: findings 1, 2, 7, 8 and 9 (A1 to A4, as LN28, LN30, LN44, LN45 and LN52 place them). Not played: Act 2 and Act 3 on the variant, and the King.
