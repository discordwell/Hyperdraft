# T5 r1 p1 player-model-d: notes

Seat: a model player with the engine's tools, playing to win. Lane: yard-trunk-lanes/gameplay.

## 1. Start (2026-12-09)
- Late notes read: LN1-LN26. None placed at T5. LN23 names the forks' measures; LN17 says go through the harness.
- Job read: runs/delve/jobs/T5/r1/p0/*.json (26 chunks, complete).
- Job headline: fell-turn every arm orderBeatsRandom 13-16% (line: >=44.8%), budgetTurn 25-42% (line: <8%). No arm holds both.
- fell-light: as-decided lamp costs 4.2 hp vs dead control; lamp-free arm -1.19 vs dead, -0.92 vs brace, laid 64.7%.
- spike-bill as-decided: fold and lightroom bills negative (-2.85, -3.25); none of the arms gets all four above zero.

## 2. Run 1 (seed 4401, hard, as-decided tuning), session dir in scratchpad run1
Row syntax: `endTurn:<uid>@<block0>,...` (blocks from 0 in the payload, from 1 on screen).
- [1] F1 Wolves at the Fold T1: Grain@1, Chisel@2 (8 farthest), Pick@3 (t3: 12 front), Wall@4 (t2: health 16). Wall ate 16, flat. Took 0. Wall on the face: covered the seam for the fight.
- [2] T2: Grain, Swing, Pick (t2 x2: 8, 8) kills both. Won T2, 70/70. Seam not dug (face covered by flat wall).
- [3] took Set a Prop over Sledge, Pail.
- [5] F5 Three Wolves T1: Lamp@1, Grain@2, Pick@3 (8), Chisel@4 (8 farthest). Both dark wolves shied. Took 8.
- [6] T2: Swing@2, Mattock@3-4 on face: dig 4 (whole seam), 2nd fire hits 12 (wolf1 dead). Took 16. Tell: wolf at level 1.
- [7] T3: Chisel@2 (5 to w3), Mattock t2 18 kills w2. Took 8.
- [8] T4: Pick kills w3. "What stirred past the light never came." Told arrival dodged by winning first. HP 50 after heal 12.
- [9] took Pail. [10] forge: Mattock to bluesilver (12 -> 18).
Findings so far:
- Seam line says "#3, #2 reach it" while the face is covered by a flat wall (turn 2 of F1).
- "Incoming: 8, 3 after Block" with Block 0: the 5 is the flat wall's coming mend; labelled Block.
- Built wall counted in "Exhausted: 1".
- Forge menu: the name in "Between fights" is refused as a command; only the action's full name with "(4 bluesilver ore)" works.
- Forge offers raises that change nothing: Swing Through, Read the Grain, Lampstone, Set a Prop, Pail (no number a tier moves). 5 of 10 offers.
- Forge shows no before/after numbers; a raised card still reads "Mattock+" (tier name never shown).
- Leads say "Hints: boot." (noir leftover); "(red pencil)"; "0 days off left".
- Told arrival never comes when the room clears first: the dig in F5 cost nothing. won-fight's measure (digs on the winning turn) misses this.
- [12] F2 Stones: Grain, Mattock(blue) 26, Pail 10 = 36 = kill T1. [13] took Muffle.
- [15-16] F4 Bear: T1 Wall, Mattock 18, Prop; T2 Grain, Chisel 8, Pick 12, Pail 10 = kill (30 vs 29). [17] took Temper.
- [17] "must be followed by day 10 (rule 132)" shown on day 5 for the elite that must be followed on day 5.
- [19-21] F6 Ice Cave (elite): Temper, Mattock 26, Pail (stops Breath of Rime); T2 Prop, Pick 12, Pick dig 4 (loud); T3 Mattock t5 = 70 kill. Told wolf never came. No relic, though the lead said "a relic".
- [22] took Light the Room. No forge between the elite and the boss: day 6 opens the boss at once; 4 ore waits.
- [23-26] F7 Tor: Temper+Mattock 26+Pail; Grain,Swing,Chisel 48; Pick 24, Brace, LtR; Mattock t6 = 90 kill. Act 1 done at 70/70.
- [27] boss offer: LtR, Temper, Struck Lode; took 2nd Temper. No forge before Act 2's cold open either.
- Act 2 F8 Eels: Temper,Swing,Chisel x2,Pick 24,Lamp = 40 T1; Mattock 50; Grain+Chisel 34 kill -> wave eel in mid-Work, Pail stoned it at once; Mattock 90. HP 40 -> 52.
- [33] forge Chisel->blue. F10 Crawlers: Lamp,Pail,Pail,Prop (2nd Pail no 2nd lost move); 2 Tempers,Swing,Chisel x2 (24,24 kill 2),Brace; [37] Wall + Mattock dug 6 loud one turn before the kill: 2 told eels never came.
- Act count: F11 opened with a tell on turn 1 (act's count 120 units a level).
- [41-43] F9 Shell: 2 Tempers, Swing, Pick, Prop; Chisel 44, Pick 44, LtR 5 = kill T2 exactly.
- [45-49] F11 Watch: elite never offered in Act 2 (Sea Serpent lead never appeared by day 5).
- [51-57] F12 Shell+Eel: two ringing spikes (Temper, LtR) chained arrivals at levels 2, 3, 4 (65, 80, 95 hp). Won T6 at 44 -> 56.
- [58-63] F14 Maren (413): LtR+Prop T1 (took 28 reach: HP 28); 2 Tempers, Mattock 70, Prop; Swing, Mattock 110 x2, Chisel 44 (eel); Swing, Pick 54 x2 kills Maren, Pick 54 kills Watch, Pail stones eel4; T5 Chisel 84 + Pick 84 clear. Low point HP 14. 3 spikes ring = one told arrival every turn, levels 2..5 (65..110 hp). After Maren died the fight went on against the noise's eels.
- [64] took Raise the Fold. Act 3 F15 Household x3 (94): HP 59 -> 17 by T3; [67] Swing before the Fold: Fold fired twice, number +2, mended 15 then 19 and hit for both. [68] Pick 34 + Fold 23 + Mattock 110 cleared T4; 2 told households (94, 150) never came. HP 29.
- [70-71] F18 Kept Rooms (Tender 250 + 2 Households 94) at HP 29: T1 hidden 47 incoming (Hammer 19 batter, Strike 14 x2); best walls 27 (Swing+Fold 17, Wall 10); batter halves them; took 33. Run lost, Act 3 day 2, gold 479 unspent.
Run 1 summary: lost in Act 3 fight 2. Acts 1-2 cleared. No shop, no rest, no relic seen.

## 3. Run 2 (seed 4402, hard), scratchpad run2
- [1-5] F1 two wolves: Lamp, Swing, Mattock on the face: dug 4 then hit 12. Told wolf came in to the standing Lamp: shied on arrival, then "Hesitate": harmless 2 turns. 0 HP lost.
- [6] Topple. [7] forge Wall -> bluesilver (16/8). F3 Bread Store: Wall, Mattock, Brace; Chisel, Pick, Topple (wall 8 thrown); Swing, Pick x2, Mattock dig 4 on a Stand Firm turn; Wall + Topple 16 kill. Told wolf never came.
- [13] the board shows "Wolves at the Fold" (closed cold open) as a lead on day 3; no Ice Cave elite ever appeared in Act 1 (days 3-5). Same as run 1's Act 2.
- [16-17] F5 Three Wolves: Pail (all 3 stoned), Mattock 18, Wall; Grain, Swing, Chisel x2 kill. 0 lost. Light not laid: the Pail did the light's job.
- [20-21] F2 Stones: LtR, Grain, Pick, Pail; Swing + Mattock on the face: dug 4 then hit 18 = dig on the winning turn.
- [22] Day 5 forced Bear: forge offers listed under "Between fights (does not end the day)" but refused as commands; "must be followed on day 11 (rule 120)" on day 5.
- [24-26] F4 Bear: Swing into LtR: LtR fired twice, number 2 after one Work (15 dmg). Wall t3 24. Told wolf shied on arrival.
- [28-33] F7 Tor: LtR + walls (Chisel's next raised the wall's mend to 24). Act 1 cleared at 70/70 again.
- [34] took Struck Lode. Act 2 F8 Eels: Lode, Lamp, Grain, Brace x2; Pail + Mattock dig 6 under the Lode: 6 ore x 3 = 18 to each eel. Noise treadmill: arrivals at levels 1,2,3 (50, 65, 80). Won T6, 11 ore this fight (6 seam + 5 loose).
- [42-43] forge Mattock -> salt-iron, Chisel -> bluesilver. F10 Crawlers: LtR, Chisel, Wall t3 24, Brace x2 (61 incoming with Ravenous, 40 without, took 4); Pail + Mattock dig 6 loud; LtR 15 cleared 3 crawlers; act-count eel arrived T3; won T4 at 70.

## 4. Turn logs (rows as laid, blocks from 1; generated from each run's log.jsonl)

### Run 1 (seed 4401, hard)
```
[1] A1 F1 T1 HP70: Grain@1, Chisel@2, Pick@3, Wall@4 | took 0 | 
[2] A1 F1 T2 HP70: Grain@1, Swing@2, Pick@3 | took 0 | Starving Wolf 1 is defeated; Starving Wolf 2 is defeated; Fight won on turn 2
[3] take Set a Prop
[4] follow Three Wolves
[5] A1 F5 T1 HP70: Lamp@1, Grain@2, Pick@3, Chisel@4 | took 8 | A night thing shies from the light and loses its next move; A night thing shies from the light and loses its next move
[6] A1 F5 T2 HP62: Swing@2, Mattock@3 | took 16 | Dug 4 ore from the seam; the dark heard it; Starving Wolf 1 is defeated
[7] A1 F5 T3 HP46: Chisel@2, Mattock@3 | took 8 | Starving Wolf 2 is defeated
[8] A1 F5 T4 HP38: Pick@2 | took 0 | Starving Wolf 3 is defeated; What stirred past the light never came; Fight won on turn 4
[9] take Pail of Daylight
[10] Raise Mattock #3 to bluesilver (4 bluesilver ore)
[11] follow The Stones Get Up
[12] A1 F2 T1 HP50: Grain@1, Mattock@2, Pail@4 | took 0 | A foe turns to stone and loses its next move; Risen Stone 1 is defeated; Fight won on turn 1
[13] take Muffle
[14] follow The Woken Bear
[15] A1 F4 T1 HP62: Wall@1, Mattock@2, Prop@4 | took 5 | 
[16] A1 F4 T2 HP57: Grain@2, Chisel@3, Pick@4, Pail@5 | took 0 | A foe turns to stone and loses its next move; Woken Bear 1 is defeated; Fight won on turn 2
[17] take Temper
[18] follow The Ice Cave
[19] A1 F6 T1 HP69: Temper@1, Mattock@2, Pail@4 | took 0 | A foe turns to stone and loses its next move
[20] A1 F6 T2 HP69: Prop@2, Pick@3, Pick@4 | took 6 | Dug 4 ore from the seam; the dark heard it
[21] A1 F6 T3 HP63: Mattock@2 | took 0 | Ice-Cave Thing 1 is defeated; What stirred past the light never came; Fight won on turn 3
[22] take Light the Room
[23] A1 F7 T1 HP70: Temper@1, Mattock@2, Pail@4 | took 0 | A foe turns to stone and loses its next move
[24] A1 F7 T2 HP70: Grain@2, Swing@3, Chisel@4 | took 0 | 
[25] A1 F7 T3 HP70: Pick@2, Brace@3, LtR@4 | took 7 | 
[26] A1 F7 T4 HP63: Mattock@2 | took 0 | The Great Tor 1 is defeated; What stirred past the light never came; Fight won on turn 4
[27] take Temper
[28] A2 F8 T1 HP70: Temper@1, Swing@2, Chisel@3, Pick@4, Lamp@5 | took 24 | 
[29] A2 F8 T2 HP46: Mattock@2, Brace@4 | took 6 | Salt-Eel 1 is defeated
[30] A2 F8 T3 HP40: Grain@2, Chisel@3, Pail@4 | took 0 | Salt-Eel 2 is defeated; A foe turns to stone and loses its next move
[31] A2 F8 T4 HP40: Mattock@2 | took 0 | Salt-Eel 3 is defeated; What stirred past the light never came; Fight won on turn 4
[32] take Pail of Daylight
[33] 5
[34] follow Road-Crawlers
[35] A2 F10 T1 HP52: Lamp@1, Pail@2, Pail@3, Prop@4 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; A foe turns to stone and loses its next move
[36] A2 F10 T2 HP52: Temper@2, Temper@3, Swing@4, Chisel@5, Brace@6 | took 0 | Road-Crawler 3 is defeated; Road-Crawler 2 is defeated
[37] A2 F10 T3 HP52: Wall@4, Mattock@5 | took 5 | Dug 6 ore from the seam; the dark heard it
[38] A2 F10 T4 HP47: Pick@5 | took 0 | Road-Crawler 1 is defeated; 2 things that stirred past the light never came; Fight won on turn 4
[39] skip the card
[40] 3
[41] follow The Shell-Beast
[42] A2 F9 T1 HP59: Temper@1, Temper@2, Swing@3, Pick@4, Prop@5 | took 0 | 
[43] A2 F9 T2 HP59: Chisel@3, Pick@4, LtR@5 | took 0 | Coiled Shell-Beast 1 is defeated; 2 things that stirred past the light never came; Fight won on turn 2
[44] skip the card
[45] follow Watch on the Shelf
[46] A2 F11 T1 HP70: Temper@1, Swing@2, Brace@3, Pick@4, Wall@5 | took 6 | 
[47] A2 F11 T2 HP64: Chisel@2, Mattock@3 | took 16 | Stair Watch 1 is defeated; Something comes in out of the dark
[48] A2 F11 T3 HP48: Grain@2, Chisel@3, Pick@4 | took 0 | Stair Watch 2 is defeated
[49] A2 F11 T4 HP48: Pick@2 | took 0 | Salt-Eel 3 is defeated; What stirred past the light never came; Fight won on turn 4
[50] take Set a Prop
[51] follow Shell and Eel
[52] A2 F12 T1 HP60: Lamp@1, Prop@2, Grain@3, Pick@4, Wall@5 | took 0 | 
[53] A2 F12 T2 HP60: Temper@2, Pail@3, Chisel@4, LtR@6 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; Something comes in out of the dark, heavier for the noise (level 2)
[54] A2 F12 T3 HP60: Mattock@3 | took 16 | 
[55] A2 F12 T4 HP44: Pail@3, Pick@4 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; Coiled Shell-Beast 1 is defeated; Salt-Eel 2 is defeated; Something comes in out of the dark, heavier for the noise (level 3)
[56] A2 F12 T5 HP44: Chisel@3, Pick@4 | took 0 | Salt-Eel 3 is defeated
[57] A2 F12 T6 HP44: Pick@3 | took 0 | Salt-Eel 4 is defeated; 2 things that stirred past the light never came; Fight won on turn 6
[58] skip the card
[59] A2 F14 T1 HP56: LtR@1, Prop@2 | took 28 | 
[60] A2 F14 T2 HP28: Temper@2, Temper@3, Mattock@4, Prop@6 | took 0 | Something comes in out of the dark, heavier for the noise (level 2)
[61] A2 F14 T3 HP28: Swing@4, Mattock@5, Chisel@7 | took 14 | Something comes in out of the dark, heavier for the noise (level 3)
[62] A2 F14 T4 HP14: Swing@4, Pick@5, Pick@6, Pail@7 | took 0 | Salt-Eel 3 is defeated; Maren 1 is defeated; Stair Watch 2 is defeated; A foe turns to stone and loses its next move; Something comes in out of the dark, heavier for the noise (level 4)
[63] A2 F14 T5 HP14: Chisel@4, Pick@5 | took 0 | Salt-Eel 5 is defeated; Salt-Eel 4 is defeated; 2 things that stirred past the light never came; Fight won on turn 5
[64] take Raise the Fold
[65] A3 F15 T1 HP59: Temper@1, Grain@2, Fold@3, Brace@4, Pick@5 | took 23 | 
[66] A3 F15 T2 HP36: Chisel@2, Mattock@4, LtR@6 | took 19 | Household 1 is defeated
[67] A3 F15 T3 HP17: Swing@2, Pick@4, Prop@5 | took 0 | 
[68] A3 F15 T4 HP17: Pick@2, Mattock@4 | took 0 | Household 2 is defeated; Household 3 is defeated; 2 things that stirred past the light never came; Fight won on turn 4
[69] skip the card
[70] follow The Kept Rooms
[71] A3 F18 T1 HP29: Swing@1, Fold@2, Wall@3, Mattock@4, Lamp@6 | took 33 | You go down on turn 1
```

### Run 2 (seed 4402, hard)
```
[1] A1 F1 T1 HP70: Lamp@1, Swing@2, Mattock@3 | took 0 | Dug 4 ore from the seam; the dark heard it; A night thing shies from the light and loses its next move
[2] A1 F1 T2 HP70: Wall@2, Pick@3, Pick@4 | took 0 | Starving Wolf 1 is defeated; Something comes in out of the dark; A night thing shies from the light and loses its next move
[3] A1 F1 T3 HP70: Mattock@3 | took 0 | Starving Wolf 2 is defeated
[4] A1 F1 T4 HP70: Mattock@3 | took 0 | 
[5] A1 F1 T5 HP70: Pick@3 | took 0 | Starving Wolf 3 is defeated; Fight won on turn 5
[6] take Topple
[7] Raise Drystone Wall #9 to bluesilver (4 bluesilver ore)
[8] follow The Bread Store
[9] A1 F3 T1 HP70: Wall@1, Mattock@2, Brace@4 | took 2 | 
[10] A1 F3 T2 HP68: Chisel@2, Pick@3, Topple@4 | took 10 | A wall is thrown down; Noonman 1 is defeated
[11] A1 F3 T3 HP58: Swing@1, Pick@2, Mattock@3 | took 0 | Dug 4 ore from the seam; the dark heard it
[12] A1 F3 T4 HP58: Wall@1, Topple@2 | took 0 | A wall is thrown down; Noonman 2 is defeated; What stirred past the light never came; Fight won on turn 4
[13] take Pail of Daylight
[14] 3
[15] follow Three Wolves
[16] A1 F5 T1 HP70: Pail@1, Mattock@2, Wall@4 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; Starving Wolf 1 is defeated
[17] A1 F5 T2 HP70: Grain@1, Swing@2, Chisel@3 | took 0 | Starving Wolf 3 is defeated; Starving Wolf 2 is defeated; Fight won on turn 2
[18] take Light the Room
[19] follow The Stones Get Up
[20] A1 F2 T1 HP70: LtR@1, Grain@2, Pick@3, Pail@4 | took 0 | A foe turns to stone and loses its next move
[21] A1 F2 T2 HP70: Swing@2, Mattock@3 | took 0 | Dug 4 ore from the seam; the dark heard it; Risen Stone 1 is defeated; What stirred past the light never came; Fight won on turn 2
[22] take Set a Prop
[23] follow The Woken Bear
[24] A1 F4 T1 HP70: Swing@1, LtR@2, Grain@3, Wall@4 | took 0 | 
[25] A1 F4 T2 HP70: Pick@1, Brace@3 | took 0 | Something comes in out of the dark; A night thing shies from the light and loses its next move
[26] A1 F4 T3 HP70: Chisel@1, Pick@3 | took 0 | Woken Bear 1 is defeated; Starving Wolf 2 is defeated; What stirred past the light never came; Fight won on turn 3
[27] skip the card
[28] A1 F7 T1 HP70: LtR@1, Grain@2, Pick@3, Wall@4 | took 0 | Something comes in out of the dark; A night thing shies from the light and loses its next move
[29] A1 F7 T2 HP70: Swing@2, Chisel@3 | took 0 | Starving Wolf 2 is defeated
[30] A1 F7 T3 HP70: Mattock@2 | took 0 | 
[31] A1 F7 T4 HP70: Swing@2, Chisel@3 | took 0 | Something comes in out of the dark, heavier for the noise (level 2); A night thing shies from the light and loses its next move
[32] A1 F7 T5 HP70: Mattock@2 | took 0 | Starving Wolf 3 is defeated
[33] A1 F7 T6 HP70: Chisel@2 | took 0 | The Great Tor 1 is defeated; What stirred past the light never came; Fight won on turn 6
[34] take Struck Lode
[35] A2 F8 T1 HP70: Lode@1, Lamp@2, Grain@3, Brace@4, Brace@5 | took 6 | 
[36] A2 F8 T2 HP64: Pail@3, Mattock@4 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; Dug 6 ore from the seam; the dark heard it
[37] A2 F8 T3 HP64: Chisel@3, Pick@4, LtR@5 | took 0 | Salt-Eel 2 is defeated; Salt-Eel 1 is defeated; Something comes in out of the dark, heavier for the noise (level 2)
[38] A2 F8 T4 HP64: Mattock@3 | took 0 | Something comes in out of the dark, heavier for the noise (level 3)
[39] A2 F8 T5 HP64: Prop@3, Chisel@4 | took 14 | Salt-Eel 3 is defeated
[40] A2 F8 T6 HP50: Mattock@3 | took 0 | Salt-Eel 4 is defeated; Salt-Eel 5 is defeated; 2 things that stirred past the light never came; Fight won on turn 6
[41] take Muffle
[42] 4
[43] Raise Chisel #4 to bluesilver (4 bluesilver ore)
[44] follow Road-Crawlers
[45] A2 F10 T1 HP62: LtR@1, Chisel@2, Wall@3, Brace@4, Brace@5 | took 4 | 
[46] A2 F10 T2 HP58: Pail@2, Mattock@4 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; Dug 6 ore from the seam; the dark heard it; Something comes in out of the dark
[47] A2 F10 T3 HP58: Grain@2, Swing@4, Chisel@5 | took 0 | Road-Crawler 1 is defeated; Road-Crawler 2 is defeated; Road-Crawler 3 is defeated
[48] A2 F10 T4 HP58: Pick@2 | took 0 | Salt-Eel 4 is defeated; 2 things that stirred past the light never came; Fight won on turn 4
[49] take Pail of Daylight
[50] 6
[51] follow The Shell-Beast
[52] A2 F9 T1 HP70: Wall@1, Topple@2, LtR@3, Prop@4, Pail@5 | took 0 | A wall is thrown down; A foe turns to stone and loses its next move
[53] A2 F9 T2 HP70: Grain@1, Swing@2, Mattock@4 | took 0 | Coiled Shell-Beast 1 is defeated; 2 things that stirred past the light never came; Fight won on turn 2
[54] skip the card
[55] follow Shell and Eel
[56] A2 F12 T1 HP70: Swing@1, LtR@2, Mattock@3, Wall@5 | took 0 | Something comes in out of the dark, heavier for the noise (level 2)
[57] A2 F12 T2 HP70: Lode@1, Chisel@3, Pail@4 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move; A foe turns to stone and loses its next move
[58] A2 F12 T3 HP70: Swing@3, Chisel@4 | took 0 | Salt-Eel 2 is defeated; Salt-Eel 3 is defeated
[59] A2 F12 T4 HP70: Mattock@3 | took 0 | Coiled Shell-Beast 1 is defeated; 2 things that stirred past the light never came; Fight won on turn 4
[60] skip the card
[61] follow The Sea Serpent
[62] A2 F13 T1 HP70: Swing@1, Lode@2, Prop@3, Grain@4, Wall@5 | took 0 | Something comes in out of the dark, heavier for the noise (level 3)
[63] A2 F13 T2 HP70: LtR@1, Mattock@3, Pail@6 | took 0 | A foe turns to stone and loses its next move; A foe turns to stone and loses its next move
[64] A2 F13 T3 HP70: Swing@3, Chisel@4, Pail@6 | took 0 | A foe turns to stone and loses its next move
[65] A2 F13 T4 HP70: Swing@3, Chisel@4, Topple@6 | took 0 | Salt-Eel 2 is defeated; A wall is thrown down; Sea Serpent 1 is defeated; 2 things that stirred past the light never came; Fight won on turn 4
[66] skip the card
[67] A2 F14 T1 HP70: Swing@1, Lode@2, Grain@3, Wall@4, Brace@5 | took 19 | 
[68] A2 F14 T2 HP51: LtR@1, Pick@3, Brace@5 | took 0 | Something comes in out of the dark, heavier for the noise (level 3)
[69] A2 F14 T3 HP51: Chisel@3, Pail@5 | took 0 | A foe turns to stone and loses its next move; Something comes in out of the dark, heavier for the noise (level 4)
[70] A2 F14 T4 HP51: Pail@3, Pick@5 | took 16 | Salt-Eel 3 is defeated; A foe turns to stone and loses its next move
[71] A2 F14 T5 HP35: Brace@3, Brace@5 | took 22 | Stair Watch 2 is defeated; Something comes in out of the dark, heavier for the noise (level 5)
[72] A2 F14 T6 HP13: Chisel@3, Brace@5 | took 0 | Salt-Eel 4 is defeated; Something comes in out of the dark, heavier for the noise (level 6)
[73] A2 F14 T7 HP13: Prop@3, Pick@5 | took 0 | 
[74] A2 F14 T8 HP13: Grain@3, Chisel@5, Brace@6 | took 0 | Salt-Eel 5 is defeated; Stair Watch 6 is defeated; Salt-Eel 7 is defeated; Something comes in out of the dark, heavier for the noise (level 7)
[75] A2 F14 T9 HP13: Grain@3, Topple@5, Brace@6 | took 31 | A wall is thrown down; You go down on turn 9
```

Run 2 ended: lost at Maren (Act 2 boss) turn 9, from 70/70 at the fight's start. 14 arrivals came, 14 told never came.

## 5. End
- Late notes re-read at the end: LN1-LN26, no new rows.
- Asks filed to harness: T5-hub-days, T5-must-follow, T5-board-words (runs/delve/asks.jsonl).
- Report: runs/delve/results/T5/r1/p1/player-model-d.md. Model runs: 2 (seeds 4401, 4402, hard).
