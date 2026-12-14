# T5 r1 p1 player-model-d notes

## 2026-12-14 start
- Read worker.md, brief, late-notes (LN257..LN373, 53 rows; none added since launch list).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/only-skating/gameplay
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/only-skating/scratch/T5/r1/p1/player-model-d

## Run 1: dev seed 1002313 (dev index 330), Hard, built arms (scratch run1/)
- Starter 11: Ollie x5 (+6), Brace x4 (5 Block), Boneless (+4, 4 Block), Pebble (Hard junk).
- Fight 1 Morning Bell (two Sisters, Penance = 3 + 1 a trick played). Won turn 4, 70->65.
  - [12] rode a 6 line under 10 Block to get past the Sister's 9 Block (foe Block is removed when it acts, core enemy-turn.ts rule 52). Riding has one use with plain tricks: a shielded foe. The game never says a foe's Block goes when it acts.
- Stash [17]: Speed listed AFTER "Walk on" (the weighing's order shows on the text screen). Walked on: Speed pays only on ride turns, Winded costs a card on every hit turn.
- Took Kick Turn [18], Shrine Nose [19] (over Slate Grip Tape).
- Fight 2 Holy Stair: same two Sisters. Won turn 4, 65->60. [31] rode 13 under exactly 9 Block vs a 9 hit (no bail at equal).
- Took Kick Turn #2 [34] over Frontside 180 / Hang On. Frontside 180 is Kick Turn without the 3 Block at the same cost and rarity: dominated.
- Display: with two foes, only the first foe's intent says "(counts its Ridden +2 by then)"; the second shows the bare number while Incoming counts both (line 23).
- "Incoming: 6, 6 after Block" reads like two hits of 6; it is total, then after Block.
- Shop [36]: bought Wind Up (75). 4c "Wanted" (Provost's Man + Trooper), won turn 3 at 57. Took Kick Turn #3 [52].
- 5b Sisters again (third time of four fights: the same two Sisters). Won turn 3, 51. Took Late Flip [66].
- 6c Hard "The Unbending" (Captain 60: Wall 14 / Hammer 13 / idle). Rode over the Wall turn [70] and the idle turn [79]; took 9. The idle third of his turns makes the hard fight cheaper than the Sisters. Took Trench Wheels [82], Borrowed Air [83].
- 7b Nave, 8b Spoken For (Attendants) each won turn 2. Took Pressure Flip [92], Wind Up #2 [101].
- 9c Rest [102-103]: the menu listed Grip and Air BEFORE Walk on (the weighing takes both) at the last Rest before the boss. Refused: a gift taken here is collected at the boss's first turn and is off while its Bailiff stands; my deck (19 cards, 7 half turns) holds a one-turn 720 in 8% of 5-card hands (0.6% without Borrowed Air) by exact count, where weigh.ts puts p at 0.6 for any deck of 5 half turns (a step, not a density). Rested 41->62.
- Boss Pay Wagon: T1 land 19, T2 land 34 into 16 armour with Pressure Flip, T3 [112-116] Borrowed Air + Kick Turn + Wind Up + Ollie = 15 x4 = 60, a 720: the debt Borrowed Air opened brought its Bailiff in at once, the 720 sent him off with the owner's line. T4 kill. Boss took 9 health from me. Act 1 done at 53/70.
- Act seam: "ACT TWO: NO MAN'S LAND." and straight into a fight; no closing or opening scene (content has opening: null).
- Act 2 fight 1 [122-124]: 540 + Wind Up + Ollie = 16 x4 = 64, a 720 on turn 1, Greedygut (46) dead turn 1. Took 540 #2 [126].
- 2d Rest [127-131]: took Nerve AND Grip (LN317: more than one). Fixed Wind Up (Wind Up+ draws a card).
- 3c Floating Man (Owing Skaters, Pass It On: a debt unless landed on): one put a no-gift debt on me (3 debts). [136-138] 540 + Kick Turn + Wind Up = a 900 (x4.5) through both: the 720 let Nerve go. Preview said "a 720" for a 900.
- 4b Long Trench [143-147]: 540 + Kick Turn 720 killed Greedygut through his grab: Grip let go. Both gifts mine for good within two fights. Took Scout the Spot.
- 5b Licensed: Scout took Late Flip for me ([154]: the screen never shows the three looked at, and the game picks "the best").
- 6d Crater: 540 + KT 720 on turn 1, let the no-gift debt go. Took 540 #3.
- 7c Shop: removed Ollie (one removal a visit), bought Scout #2.
- 8c Hard "Teeming, Grown" [174]: landed 22 on Crawler 2; the rest went to the Gorged Crawler (leftmost), not Crawler 3 to its right. Rule read twice: "the next foe standing, left to right". The landing preview does not say where the rest goes. Took 12. Turn 2 they summon (no hits): 540+KT+WU 900 for 49 killed all three. Took Cracked Deck, Kick Turn #4.
- Story still names "Gristle the Cook" (LN282 says rename; T7's row).
- 9a Rest [181-184]: took Luck only (weighing listed it first), walked past Speed, rested 42->63.
- Act 2 boss Cook (200): T1 Luck's Bailiff (15 with Receipt) in at once, me Winded; the Cook's grab means next turn I may land only on him, so I beat the Bailiff with a rattled line (Luck gone, debt paid). Then 720 76, 720 80, rattled 33: won turn 4, 46/70. The gift taken at the last Rest cost me a turn and gave nothing: same finding as Act 1's Rest.
- Boss reward again 540 / Everybody Falls / Ask Them (same three rares as Act 1's boss). Took Ask Them [200].
- Act 2 -> 3 seam: straight into Act 3's first fight, no scene.
- Act 3: The Play [201-204] 540+KT 720 76 through both Mummers turn 1. 2b Rest [207-210]: took Air and Luck (third and fourth gifts), fixed 540.
- 3b [211-216]: Ask Them (debt 3), 540+Ollie+Ollie+Pressure Flip = 43 x1.75 x1.5 = 112 through both: turn 1 without a 720. Cracked Deck adds 4 a trick with four gifts held.
- 4b Rest: Speed refused (3 debts open). 5a Hard Oathless (150) [225-228]: rode the pen turn free, then 540+ and Pressure Flip onto the ridden line: 63 x4 x1.25 (Air) x1.5 = 472, turn 2, no damage; the 720 let Air go. Preview "Lands for 472 (line 63 x4, a 720)" names only the spin of the three factors.
- 7a Stairs of Old: 540+KT 720 88. 8a Long Way for a Bag [237-242]: 540+ + Wind Up+ + Pressure Flip = 156, three Troopers dead turn 1; last debt let go. All four gifts mine for good.
- 9a Rest: Speed refused, rested to 70.
- Boss Lord Alabaster (240) [247-257]: T1 three Kick Turns 52; T2 two Scouts (second took all three), Ask Them (its Bailiff in at once), 540+ + 540 + Pressure Flip = 43 x5 x1.5 = 322: boss and Bailiff down, a 1080 shown as "a 720". RUN WON on Hard at 70/70.
- Run 1 tallies: 11 landings of 4+ half turns; debts let go 7 (every debt I opened); fights won on turn 1 in Act 3: 4 of 6. Bosses took 9, 17 and 0 health. Rides: 7 of about 50 turn ends, all on turns with no hit or under full cover, or to carry spin with Air.
- Offers seen 11 (1 stash + 2+2+2+2+1+1 at Rests); I took 5 (Nerve, Grip, Luck, Air, Luck), refused 6. The weighing's order took 5 (Grip, Air at Act 1's last Rest; Nerve; Luck at Act 2's last Rest; Air) and refused 6; we differed on 4.

## Run 2: dev seed 1002320 (dev index 331), Hard, built arms, NO spin by choice (scratch run2/)
- Decision: refuse every spin card to test LN347 (does a route other than the 720 win?). Route: the Long Line (grinds + Pop Out), with flips (Roll Away, Heelflip, Pressure Flip) when offered.
- Act 1: Morning Bell 70->58ish; Pressed Men (2 Troopers + Sergeant) took 15 on turn 1 [23], rode Hold past the Sergeant's Block [33]; Bell Tower, Holy Stair, Wrights' Shrine. Health 70 -> 29 before the shop. Stash gave Bell-Metal or Receipt (took Receipt).
- Order: "Loot: 6 coin taken" printed under the Trooper's fully blocked hit, before the Sergeant's hit whose coin it was ([47] area).
- Attendants' Rope Off: no grinds next turn: my grinds and Pop Out sat dead in hand (Spoken For turn 2).
- Shop [80-81]: Pop Out 75, removed Brace. Last Rest: refused Nerve/Luck (weighing put Walk on first: no spin), rested 28->49.
- Boss Pay Wagon won turn 6 at 35/70: T1 Melon+Boardslide+Pop Out ride, T2 Nosegrind + Pressure Flip ride (Hold took the cannon's bail), T3 + Nosegrind + Heelflip + Ollie = 57 x1.5 = 85 on 0 Block. The Long Line works once a fight when Hold and a Block turn line up.
- Act 2 map of this seed has no Rest before row 9 (no early gift).
- Act 2: Teeming won turn 2; Wire Pads at the stash; Long Trench (Greedygut + Front Trooper) 61->47; Floating Man [~150]: one no-gift debt from Pass It On on turn 1 (one landing a turn cannot reach both Skaters); Roll Away + 2 flips + rattle killed the second Skater (48).
- Intent "Take a Bite: 10 damage and mends 0" at full health; it mended 6 after my landing (the mend is sized on the screen's moment, not when it acts).
- Larder (two Greedyguts) 43->18: two grabs a turn, bites that mend 6, Winded 3 turns from the one debt I could not let go.
- Field Kitchen (Greedygut + Crawlers) 18->12; a crawler's spill goes to the leftmost Greedygut, so the swarm cannot be chained.
- 7a: three Front Troopers (22 each, 8 then 10 each): Braced to 3, dead turn 2. RUN LOST Act 2 row 7 [216].
- Loot order confirmed: each "Loot: N coin taken" line prints under the hit before the one whose coin it is (run 2 day 7 turn 1: 1 coin under a fully blocked hit, 8 under a hit that let 1 through).
- Run 2 theory for LN347: without spin the deck lands 15-35 a turn; Act 2's foes (46-health brutes that mend, three 22-health troopers whose hits grow, Skaters that hand out debts) need ~90 a fight, and a debt with no 720 cannot be let go, so Winded (one card fewer) runs for the rest of the act. The Long Line landed one 85 (Pay Wagon) when a Block turn and two Holds lined up; Attendants' rope and Greedygut's grab switch it off.

## Wrap-up
- run1/report.json and run2/report.json pass `play:session check`.
- Stage report written: run/results/T5/r1/p1/player-model-d.md.
- Late notes at last read: 53 rows (LN257..LN373), unchanged since launch. No open asks to gameplay. No asks filed: none of my findings holds up my own work.
- Model runs: 2 session runs (no other model process started).
