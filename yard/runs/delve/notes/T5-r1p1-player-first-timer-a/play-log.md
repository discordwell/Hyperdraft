# Play log: player-first-timer-a (T5 r1 p1)

Each line: log line, what I sent, why. Run folders beside this file.

## Run 1: seed 1003503, hard

### Fight 1: Wolves at the Fold (2 Starving Wolves)
- [0] First screen. Every card in hand says "[cannot play: a card is laid on the course ...]". The actions list only offers one card per Work. Natural multi-card text was refused ("unknown command"); the key form from the Work line worked.
- [1] T1 `endTurn:9@0,10@1,2@2,8@3` = Wall on 1, Lampstone on 2, Pick on 3, Brace on 4. Why: stand the wall and the light first, since they stay; light the hidden wolf; keep off the face (a Pick there digs, and noise wakes a wolf). Result: Wolf 1 took 5; "A night thing shies from the light and loses its next move" (wolf 2 did nothing). Built things now hold blocks 1-2; only 3 and 4 (the face) are free.
- [2] T2 `endTurn:2@2,7@3` = Pick on 3, Brace on 4. Why: only blocks 3 and 4 were free, and block 4 is the face, where a Pick or Mattock digs in place of its hit; so the only hit I could land was a Pick on 3. Mattock (width 2, offered only on 3) would have reached the face and dug. Result: wall mended to 15, took 15 and lay flat; 3 went into Brace. 0 HP lost.
- [3] T3 `endTurn:1@2,4@3` = Pick on 3 (front wolf 6 to 1), Chisel on 4 (farthest wolf 16 to 11; Chisel has no dig clause, so the face does not eat it). Flat wall stood again at 5, took 5; 3 off my HP (67).
- [4] T4 `endTurn:2@2,7@3` = Pick on 3 kills wolf 1 (1 HP, about to Snap 8x2), Brace on 4. Plainly the only choice. 0 HP lost.
- [5] T5 `endTurn:3@2` = Mattock on 3 (width 2, reaches the face): dug all 4 ore; "the dark heard it", noise level 1; a wolf "stirs past the light ... in a turn or two after its tell". Why: one 11-HP wolf left, so the safest turn to make noise. 3 off HP (64).
- [6] T6 `endTurn:3@2` = Mattock on 3, now a plain block (seam dug out): Hit 12 kills the last wolf. "What stirred past the light never came." Fight won turn 6; healed 6 to 70; +15 gold. The dig cost nothing: the arrival never came because the room was cleared.
- Reward at [6]: Sledge (Hit every foe 8), Topple, Muffle. No width shown on any of them.
- [7] took Sledge (hits every foe; two wolves came at once). Between fights: three "leads", each "Hints: boot. ... Cold: vanishes." and a list of raises, each "4 bluesilver ore". No line says how much ore I hold or what a raise changes. Sledge came in at a tier below the starter ("Raise Sledge #12 to slate"), and reads without the "+".
- [8] Raised Drystone Wall to bluesilver (it stands and fires every turn of every fight). The raise's name as the "Between fights" list prints it was refused; only the actions list's longer name with "(4 bluesilver ore)" works. The wall now reads health 16, mends 8, and still shows only "Drystone Wall+" (same mark as slate).

### Fight 2: Three Wolves
- [9] Three wolves, two hidden. The actions list now calls the raised wall "Drystone Wall++" while the hand calls it "Drystone Wall+".
- [10] T1 `endTurn:9@0,5@1,1@2,10@3` = Wall on 1, Swing Through on 2, Pick on 3, Lampstone on 4 (the face). Why: fight 1 taught that the face eats a Pick's hit; covering it with the lamp keeps both free blocks for hits. Pick fired twice (wolf 1 to 6); both hidden wolves "shy from the light and lose their next move". 0 HP lost (wall took 8).
- After [10] the course shows "4 Lampstone" with no "(the face)" mark, yet the seam line still says "4 ore ... #3, #2 reach it". Sledge (in hand) is not offered at all, and nothing on the screen says why (its width is not shown).
- [11] T2 `endTurn:2@1,4@2` = Pick on 2 (wolf 1 to 1), Chisel on 3 (farthest wolf 3 to 11). Both hit: the Pick on block 2 did not dig although the seam line had said "#2 reaches it". Wall mended to 16, took 16, lay flat; 8 off my HP (62).
- After [11] the seam line says "#2, #1 reach it" with the face under the Lampstone. Sledge is still never offered: with Wall and Lamp standing only 2 blocks are free and Sledge must be wider than 2; the reward screen never said so.
- [12] T3 `endTurn:5@1,2@2` = Swing Through on 2, Pick on 3: first Pick kills wolf 1, the second hits wolf 2 (to 11). 8 off HP (54).
- [13] T4 `endTurn:3@1` = Mattock on 2-3: Hit 12 kills wolf 2. It did not dig, though the seam line said "#3 reaches it": with the face under the Lampstone, the seam line lists cards that cannot reach it. 0 HP lost.
- [14] T5 `endTurn:1@1,2@2` = two Picks, wolf 3 to 1. 0 HP lost.
- [15] T6 `endTurn:4@1` = Chisel finishes wolf 3. Won turn 6; healed 12 to 66 (fight 1 healed 6). The seam's 4 ore stayed under the Lampstone all fight: covering the face cost the dig.
- Reward at [15]: Set a Prop, Struck Lode (rare), Muffle. Struck Lode: "one ore is shaken loose into the pack ... Its ring is that ore falling." I read it twice: "the pack" and "ring" are not words the screen has used before.
- [16] took Struck Lode (rare, grows with no top). Day 3: a new lead "The Ice Cave (red pencil)", "must be followed" on day 5 (rule 132). "red pencil" and "Hints: boot" are never explained.

### Fight 3: The Stones Get Up
- [18] T1 `endTurn:9@0,6@1,1@2,4@3` = Wall on 1, Read the Grain on 2, Pick on 3, Chisel on 4. One foe (Risen Stone 36, Crush 14), so I left the Lampstone in hand to keep a block free. A tier turned each Hit 5 into Hit 8. Stone to 20; the wall took the Crush. 0 HP lost.
- [19] T2 `endTurn:3@1,2@3` = Mattock on 2-3 (Stone 20 to 8), Pick on 4 digs 2 ore. Then "A block of the course freezes": the Stone's "Frost Grind 8" froze the face (block 4 now "rime"). The intent named no freeze. Noise gauge went "..." to "oo."; no wake yet. 0 HP lost.
- [20] T3 `endTurn:3@1` = Mattock kills the Stone (8 HP). Won turn 3; healed 4 to 70. Only one choice: the face was frozen and the stone was about to Crush 14.
- Reward at [20]: Dazzle, Light the Room (rare: "... every foe takes 5 for each point of its number. Every foe is lit. Rings."), Muffle. "Rings." is never defined.
- [21] took Light the Room. Day 4: no raise offered (I hold 2 ore; a raise costs 4; the screen does not show the 2). Two leads now say "on day 5 it must be followed" (Ice Cave, rule 132; Woken Bear, rule 120).

### Fight 4: The Ice Cave (red pencil)
- [23] T1 `endTurn:9@0,5@1,1@2,8@3` = Wall, Swing Through, Pick (fires twice), Brace. Ice-Cave Thing (86, Crush 20) to 76; wall and Brace took all 20. Lampstone left in hand: one foe, nothing hidden.
- [24] T2 `endTurn:3@1,14@3` = Mattock on 2-3 (Hit 12), Light the Room on 4 over the face. "A spike rings." Light hit 5; noise gauge "o..". Took 10 (60): Shards 6x3 past a wall of 8.
- [25] T3 `endTurn:13@1,4@2` = Struck Lode on 2, Chisel on 3 (its "next card gains a tier" fell on Light the Room). Lode hit 3, Chisel 5, Light 10 (= number 2 x 5: the tier showed no effect on the spike). Lode's loose ore counted as "1 ore dug this fight" while the seam still held 4. Two rings made noise level 1: a wolf "stirs past the light". Took 12 (48).
- [26] T4 `endTurn:8@2` = Brace on 3 (the only free block). Lode 6, Light 15; Thing to 20. Took 4 (44). The screen then said the Thing's "Crush 20 does nothing now: it will not live to act (rule 155)": the spikes alone will kill it.
- [27] T5 `endTurn:5@2` = Swing Through on 3, just before Light the Room. Light hit 20 (number 4 x 5), once: the doubler showed no second firing of the spike (or it fell after the kill). Won turn 5; noise level 2, but "2 things that stirred past the light never came". Healed 12 to 56; +30 gold.
- [28] took Burst the Vein (Lode shakes ore loose each Work). Day 5. The Ice Cave's lead had promised "30 gold, a relic and a card": no relic came (Relics: none). The day-5 banner says the Woken Bear "must be followed on day 11 if it is still open (rule 120)", while the lead itself says "on day 5 it must be followed". 4 ore now (2 from the seam, 2 shaken loose by the Lode).
- (rejected, no log line) "Raise Light the Room #14 to slate (4 bluesilver ore)": the screen lists eleven raises under "Between fights (does not end the day)", but on this forced day the actions list holds only "follow The Woken Bear", so no raise can be made.

### Fight 5: The Woken Bear (the act's midpoint)
- [29] The Bear fight opens with "Something stirs past the light: Starving Wolf at noise level 1": the noise of the Ice Cave carried over, though its last line had said "2 things that stirred past the light never came".
- [30] T1 `endTurn:9@0,13@1,3@2` = Wall on 1, Struck Lode on 2, Mattock on 3-4 (the face). The Mattock dug 4 and the Lode turned each ore into 3 to every foe: Bear took 3 + 12. Noise level 2. Wall took the Maul (15). 0 HP lost. A wolf arrived ("just in, does not act"), and another stirs; yet the rule line says "The last of them are in: beat the 2 standing".
- [31] T2 `endTurn:1@2,8@3` = Pick on 3, Brace on 4. Lode 6 to all, Pick 5 to the Bear (21). Took 1 (55). The Lode's ring raised noise to level 3: a 21-HP wolf with Rise 2 came in "heavier for the noise", and a 26-HP one stirs. Each ring of the Lode is a mark; the next wake is a 30-HP wolf with 6 more a hit.
- [32] T3 `endTurn:2@2,14@3` = Pick on 3, Light the Room on 4. Lode 9 to all, Pick 5, Light 5 to all: wolf 2 dead, Bear to 2. The light made a night thing lose its move; both wolves now "intend Hesitate". A 26-HP wolf with Rise 4 came in. 0 HP lost.
- [33] T4 `endTurn:15@2` = Burst the Vein on 3, between the Lode (2) and Light the Room (4). Lode 12 to all killed the Bear and wolf 3; Burst hit 8 (8 ore dug this fight); Light 10 killed the 26-HP wolf. Won turn 4, 55 to 67 after the heal. The row going off: Lode, then Burst reading the Lode's ore, then the Light. Noise ended at level 4; "What stirred past the light never came."
- Reward at [33]: Burst the Vein, Set a Prop, Pail of Daylight.
- [34] took Set a Prop (three things stand on a four-block course). The day turned and the boss began at once: "A fight begins: The Great Tor" (143 HP). No between-fights screen came after the midpoint, so about 12 bluesilver ore went into the boss unspent. A wolf "stirs past the light" at the start: noise carried again.

### Fight 6: The Great Tor (act boss)
- [35] T1 `endTurn:13@0,6@1,4@2,8@3` = Struck Lode on 1, Read the Grain on 2, Chisel on 3, Brace on 4. Read the Grain and Chisel stacked two tiers on the Brace: Guard 13. Chisel (one tier) hit 8. Tor to 132; 5 off HP (62). A 16-HP wolf came in.
- [36] T2 `endTurn:16@1,5@2,1@3` = Set a Prop on 2, Swing Through on 3, Pick on 4 (the face). The Pick dug twice (4 ore); with the Lode standing each dig of 2 hit every foe for 6: the wolf died, Tor to 114 (it gathered 10 Block and 2 Rise). The prop took no block itself: the course is now 5 blocks, and 7 cards came the next turn. 0 HP lost.
- [37] T3 `endTurn:9@1,3@2,14@4` = Wall on 2, Mattock on 3-4, Light the Room on 5. Tor's 10 Block ate the Lode's 9 and 1 of the Mattock; Tor to 98. Wall took 16; 5 off HP (57). A 26-HP wolf (Rise 4) came in and shied from the light.
- [38] T4 `endTurn:5@2,8@3` = Swing Through on 3, Brace on 4: Guard 12. Spikes 12 + 10 to all; Tor to 76, the wolf to 4. 2 off HP (55). Noise level 4: next stir is a 30-HP wolf with 6 more a hit, then 35 with 8 more.
- [39] T5 `endTurn:5@2,7@3` = Swing Through on 3, Brace on 4 again. Spikes 15 + 15; wolf dead, Tor to 46. 0 HP lost. Two wolves now stir at once (30 and 35 HP).
- [40] T6 `endTurn:3@2` = Mattock on 3-4: Lode 18 + Mattock 12 + Light 20 = 50 into a 46-HP Tor. Act 1 boss won turn 6 at 55 HP, healed to 69. +100 gold (289 held, none ever spent: no shop came in Act 1).
- Boss reward at [40]: Struck Lode, Light the Room, Temper ("every edge to the right fires that many tiers higher"). "edge" is a word the screen never defined.
- [41] took a second Light the Room. "ACT TWO: THE SALT" and the first Salt fight began on the same line: no stop between acts, so the Act 1 ore (bluesilver) was never spent, and the Salt's seam is a new ore (salt-iron).

### Act 2, fight 1: Salt-Eels
- [41] Two 50-HP eels, Ravenous 3, "unlit in the Salt's dark: each hit deals 1 more a stack". Incoming 33 with no wall in hand. "Clear the room and 1 Salt-Eel comes in (rule 180)".
- [42] T1 `endTurn:13@0,14@1,1@2,2@3,8@4` = Lode, Light the Room, Pick, Pick, Brace on the face (no dig: a woken eel is 50 HP). The light took away both eels' Ravenous. Took 18 (51).
- [43] T2 `endTurn:9@2,17@3,7@4` = Wall on 3, second Light the Room on 4, Brace on 5. Spikes 6 + 10 + 5 to all; eels to 11 and 21, both forecast to die before acting. 2 off HP (49). Only block 5 (the face) is free now.
- [44] T3 `endTurn:16@4` = Set a Prop on 5. The first two eels died mid-row; "The room is cleared: more come in": the third eel arrived inside the Work and the rest of the row hit it (10). Course now 6 blocks; 8 cards drawn. 0 HP lost.
- [45] T4 `endTurn:6@4,2@5` = Read the Grain on 5, Pick on 6 (the face), meant as a free dig on the winning turn. The second Light (block 4) killed the eel first and the fight ended there, so the Pick never dug. Won turn 4; healed 12 to 61. 3 stirred eels "never came".
- [46] took a third Light the Room. Day 2 of Act 2: the forge list is back.
- [47]-[48] Raised Struck Lode and Light the Room #14 to slate. Both texts read exactly as before ("3 for each point", "5 for each point"); only a "+" was added. The wall's raise had changed its numbers; these show no change at all.
- [49]-[51] Raised Mattock (Hit 12 to 18, dig 4 to 6), Brace #7 (Guard 6 to 9), Pick #1 (Hit 5 to 8, dig 2 to 3). Then the raises vanished from the actions: the ore ran out (28 bluesilver in all over the run). The raised Pick and the plain one both read "Pick+".

### Act 2, fight 2: Road-Crawlers
- [52] Three Road-Crawlers, 38 HP, Ravenous 3: "Incoming: 61" against my 61 HP.
- [53] T1 `endTurn:14@0,18@1,5@2,7@3,8@4` = Light+ on 1, Light on 2, Swing Through on 3, Brace (9) on 4, Brace (6) on 5. Swing doubled the Brace: Guard 24. The lights took the Ravenous; 40 came, 16 off HP (45). The raised Light hit 5 like the plain one. Now 45 incoming against 45 HP, with only a wall to block.
- [54] T2 `endTurn:6@2,9@3,17@4` = Read the Grain on 3, Wall on 4 (one tier up: health 24), third Light on 5 (over the face). Spikes 10 + 10 + 5 to all: crawlers to 3 each. The wall took 24 of 45; 21 off HP (24). The Read the Grain tier showed no effect on the Light.
- [55] T3 `endTurn:4@2` = Chisel on 3; the first Light killed all three. Won turn 3; healed 12 to 36.
- [56] took Pail of Daylight (a turn's stun on every night thing would have saved most of the crawlers' 61). Day 3 at 36 HP: no rest, no shop; 319 gold with nothing to spend it on.

### Act 2, fight 3: The Shell-Beast
- [57] Coiled Shell-Beast, 100 HP; an eel already "stirs past the light" at the start (noise carried from the last fight).
- [58] T1 `endTurn:13@0,17@1,9@2,15@3` = Lode, Light, Wall, Burst (1 ore = 1). Beast to 91, then it gained 16 Block. 0 HP lost.
- [59] T2 `endTurn:14@3,18@4` = Light+ on 4, Light on 5: all five blocks now hold standing things. The Beast's 16 Block ate the Lode and first Light. Wall took the Snap 20. 0 HP lost. Four rings a Work: noise level 3; a 50-HP eel came in, an 80-HP one stirs.
- After [59] the only action is "Work an empty course". The course is full, not empty; my whole hand (two Braces, Set a Prop, Pail of Daylight) is dead, and Set a Prop cannot be laid to make room because it needs a free block itself.
- [60] T3 "Work an empty course" (the only action). Spikes 9 + 15 + 10 + 10 to all. 9 off HP (27). An 80-HP eel with Rise 4 came in.
- [61] T4 "Work an empty course" (the only action). Beast and the first eel dead; the 80-HP eel at 18. Two more eels stir (95, 110). Noise level 5.
- [62] T5 "Work an empty course": the last eel dead. Won turn 5; healed 12 to 39. Noise ended at level 6 (the next stir would have been a 125-HP eel, 10 more a hit). Three turns in a row had one action only.
- [63] took a second Pail of Daylight. Day 4: raises now cost 6 salt-iron ore each.
- [64] Raised the wall to salt-iron: health 24, mends 12. That used the salt-iron.
- Day 4 choice: the elite (Sea Serpent) gave nothing extra in Act 1 (its relic never came) and I am at 39 HP, so I take the plain fight.

### Act 2, fight 4: Shell and Eel
- [65] Shell-Beast (100) and an eel (50); the act's noise carried, so the first stir is already a 65-HP eel and the next an 80.
- [66] T1 `endTurn:9@0,17@1,18@2,2@3` = Wall (24), Light, Light, Pick. Light took the Ravenous; the wall took the eel's 12. 0 HP lost. A 65-HP eel (Rise 2) came in.
- [67] T2 `endTurn:5@3,19@4` = Swing Through on 4, Pail of Daylight on 5: the Pail fired twice, 20 to every foe, and all three "turn to stone and lose their next move". Eel 2 dead; 0 HP lost against 32 incoming.
- [68] T3 `endTurn:14@3,13@4` = Light+ and Lode fill the course. Eel 3 dead; the wall took the Spines. 0 HP lost. An 80-HP eel came in.
- [69]-[70] T4-T5 "Work an empty course" twice (the only action): Beast, then the eel. Won turn 5; healed 12 to 51.
- [71] skipped the card (Muffle, Pail, Topple): the hand is already mostly dead once the course fills. Day 5: "Today you can only follow The Sea Serpent: on Hard the act's first elite lead must be followed by day 10 (rule 132)", while the lead says "on day 5 it must be followed". Day 5 against day 10 again.

### Act 2, fight 5: The Sea Serpent (red pencil)
- [72] Sea Serpent, 248 HP; an 80-HP eel stirring from the start. No spike in the first hand (Lampstone and Wall were the built things dealt).
- [73] T1 `endTurn:9@0,6@1,3@2,10@4` = Wall on 1, Read the Grain on 2, Mattock on 3-4 (one tier: Hit 26), Lampstone on 5 over the face. Serpent to 222, then it coiled (12 Block, 3 Rise). The 80-HP eel came in with Rise 4. 0 HP lost. The Lampstone now holds a block for the fight and does nothing the Lights will not.
- [74] T2 `endTurn:13@1,14@2,17@3` = Lode, Light+, Light fill the course. The Serpent's Block ate most of the first spikes. Wall took the Strike 32. 0 HP lost. Now "Incoming: 46, 38 after Block" with the wall at 4 (it mends 12 at the Work), the Pail of Daylight in hand and no block to lay it on.
- [75] T3 "Work an empty course" (the only action). Spikes 6 + 10 + 10 to all. The wall stopped 16; 38 off HP (13). The log said "A wall took 16" but the hit line beside it said "8 taken before Block": I read it twice and could not square them. A 95-HP eel (Rise 6) came in. "Incoming: 35, 23 after Block" at 13 HP, the course full, nothing to lay.
- [76] T4 "Work an empty course" (the only action). The wall stood again at 12, and the Serpent's "Lunge 19" went past it straight to me ("you take 19", no "A wall took" line): dead on turn 4. The wall's text says "Hits on you strike walls first"; the intent said only "Lunge 19". Run lost, Act 2 day 5, at the forced elite.
- After the run (verification, not play): the pack marks Lunge as a "reach" hit, and the course module lets a reach hit pass every wall (games/delve/mechanics/course/index.ts beforeBlock); Thrash is a "batter" hit, which takes a wall's health at double (the 16-for-8 at [75]); Frost Grind is "rime" (the freeze at [19]). None of the three words appears on any intent line. The Incoming line at [75] was right (19 past the wall + 4 past it from the bite = 23); only the intent hid why.

## Run 2: seed 1003510, hard

Plan from run 1: dig more (the forge was the only power I could buy), keep the face free on the Fell, keep a block free for a Pail later, and do not lay the Lampstone once a Light the Room is in the deck.

### Fight 1: Wolves at the Fold
- [1] T1 `endTurn:10@0,9@1,3@2` = Lampstone on 1, Wall on 2, Mattock on 3-4 (the face): dug all 4 ore on turn 1; noise level 1; the hidden wolf shied. Wall took 8. 0 HP lost.
- (rejected) `endTurn:5@2,2@3`: Pick #2 was not in hand (it was #1 this run). The driver said only "rejected by the game: illegal", with no reason.
- [2] T2 `endTurn:5@2,1@3` = Swing Through, Pick: wolf 1 to 6. Both wolves howled. 0 HP lost.
- [3] T3 `endTurn:4@2,1@3` = Chisel (wolf 2 to 11), tiered Pick 8 kills wolf 1. Wall took 12. 0 HP lost. The wolf woken by my turn-1 dig came in and shied from the lamp.
- [4] T4 `endTurn:3@2` = Mattock on 3-4 kills wolf 2. [5] T5 `endTurn:4@2,2@3` = Chisel then tiered Pick: wolf 3 to 3. 0 HP lost.
- [6] T6 `endTurn:1@2` = Pick kills wolf 3. Won turn 6, 0 HP lost, 4 ore dug (the dig cost me one extra wolf).
- [7] took Set a Prop. [8] raised Mattock (Hit 18, dig 6).

### Fight 2: The Bread Store (2 Noonmen, 23 HP)
- [9] Noise shows "..." again at level 1: fight 1's noise did not carry here, while in run 1 it carried into the Bear fight. The screen never says what of the noise carries.
- [10] T1 `endTurn:12@0,9@1,3@2` = Set a Prop on 1 (the prop takes no block: the course became 5 and block 1 is free again), Wall on 2, Mattock on 3-4: dug all 4 ore. Both Noonmen hit for 9; the wall stopped 10; 8 off HP (62).
- [11] T2 `endTurn:6@0,3@2,4@4` = Read the Grain on 1, Mattock on 3-4 (one tier: Hit 26) kills Noonman 1, Chisel on 5 (one tier: 8) to Noonman 2. The tiered flat wall stood again at 8. 2 off HP (60).
- [12] T3 `endTurn:3@2` = Mattock kills Noonman 2. Won turn 3; healed 10 to 70. 4 ore dug; the dig's wolf never came. The action echoed as "Mattock++ #3" while the hand calls it "Mattock+".
- [13] took Pail of Daylight.

### Fight 3: The Ice Cave (elite, day 3 at full HP)
- [14] raised the wall (16/8). [16] T1 `endTurn:9@0,5@1,4@2,8@3` = Wall, Swing Through, Chisel (twice: 10, and two tiers onto the Brace), Brace (Guard 13). The Thing's "Breath of Rime 6" then froze 2 blocks (3 and 4, the face). The seam line still lists "#3, #2, #1 reach it" with the face frozen. 0 HP lost.
- [17] T2 `endTurn:12@1` = Set a Prop on the one free block (the only card that fit and did something lasting). Rime thawed; the course is 5 blocks. Wall took 18. 0 HP lost.
- [18] T3 `endTurn:10@1,5@2,4@3,8@4` = Lampstone, Swing Through, Chisel (10), Brace (13). The Thing did not shy: it is not a "night thing", and nothing on the screen says which foes are. The Lampstone now holds block 2 for nothing. 0 HP lost.
- [19] T4 `endTurn:3@2,7@4` = Mattock on 3-4 (18), Brace on 5. Thing to 48. 4 off HP (66).
- [20] T5 `endTurn:3@2,4@4` = Mattock 18 + Chisel 5: Thing to 25. Its rime froze blocks 4 and 5 again. 0 HP lost.
- [21] T6 `endTurn:7@2` = Brace on 3, the only free block (4 and 5 frozen). 4 off HP (62).
- Before [22]: the face is always the course's rightmost block, so a dig there fires last; when a hit to its left kills the last foe the fight ends first. A dig "on the winning turn" cannot happen with a Pick or Mattock unless the dig itself kills.
- [22] T7 `endTurn:3@2,1@4` = Mattock 18 (Thing to 7), Pick on the face digs 2. Rime froze 4 and 5 again. 0 HP lost.
- [23] T8 `endTurn:7@2` = Brace on the only free block; nothing in hand dealt 7 alone. 4 off HP (58).
- [24] T9 `endTurn:3@2` = Mattock kills. Ice Cave won on turn 9 (a 9-turn fight with four turns where one block was free); healed 12 to 70; +30 gold.
- [25] took Raise the Fold (a wall that grows and hits). The Ice Cave's relic did not come in this run either (Relics: none).

### Fight 4: Three Wolves (light on a several-foe Fell fight)
- [27] T1 `endTurn:10@0,12@1,14@2,7@3` = Lampstone on 1, Set a Prop on 2, Raise the Fold on 3, Brace on 4. Two hidden wolves shied and lost their moves. The Fold stood as a 6-health wall and took the one Bite. 0 HP lost.
- [28] T2 `endTurn:13@1,3@3` = Pail of Daylight on 2: all three wolves "turn to stone" and take 10. The Fold (number 2) stood again at 11 and hit the front wolf for 11: dead. Mattock on 4-5 dug all 4 ore. 0 HP lost; noise level 2.
- [29] T3 `endTurn:6@1,3@3` = Read the Grain on 2 (tiers onto the Fold and the Mattock): the Fold mended 17 and hit the front wolf for 17; Mattock 26 killed the last. Won turn 3, 0 HP lost, 4 ore.
- [30] took Pail of Daylight. Day 5 again lists raises "Between fights (does not end the day)" while the actions hold only "follow The Woken Bear": my 6 ore cannot be spent (seen in both runs). One raise reads "Raise Raise the Fold #14 to slate".

### Fight 5: The Woken Bear (midpoint)
- [32] T1 `endTurn:5@0,3@1,9@3` = Swing Through, Mattock (18 twice: Bear 47 to 11), Wall on 4 over the face. Wall took the Maul. 0 HP lost. The carried stir came in as a 16-HP wolf.
- [33] T2 `endTurn:15@0,2@1,1@2` = Pail (10 to both, both stoned), Pick kills the Bear, Pick takes the wolf to 1. 0 HP lost.
- [34] T3 `endTurn:4@0` = Chisel kills the wolf. Midpoint won turn 3 at 70/70.

### Fight 6: The Great Tor (Act 1 boss)
- [36] T1 `endTurn:16@0,9@1,4@2` = Set a Prop, Wall (16), Chisel 5. Tor to 138. 2 off HP (68). The carried stir came in as a wolf.
- [37] T2 `endTurn:12@0,14@2,5@3,2@4` = Set a Prop, Raise the Fold, Swing Through, Pick on the face: dug 2 twice (all 4 ore) while the Tor gathered. Course now 6 blocks, 8 cards a hand. 0 HP lost.
- [38] T3 `endTurn:6@0,3@3,10@5` = Read the Grain on 1, Mattock on 4-5, Lampstone on 6. The Fold made the Drystone Wall mend 16 and hit the Tor for 16, then mended itself 13 and hit for 13; Mattock 26. Tor 138 to 93. The wolf shied. 0 HP lost.
- [39] T4 `endTurn:5@0,3@3` = Swing Through before the Drystone Wall: the Fold's mend-and-hit fired twice (16, 16), the Fold 15, Mattock 18: Tor 93 to 28. The wall's health climbed to 35 (it mends past its first height). 0 HP lost. Two more wolves (21 and 26 HP) came in from the noise and shied.
- [40] T5 `endTurn:15@0,3@3` = Pail (10 to all), the wall's mend-hit 20 killed the Tor, the Fold's 19 and Mattock's 18 killed two wolves. The boss is dead but the fight goes on: one 16-HP wolf stands. 0 HP lost. Drystone Wall at health 55.
- [41] T6 `endTurn:8@0` = Brace on 1; the wall's mend-hit 24 killed the last wolf. Act 1 boss won turn 6 at 68/70. Act 1 cost me 12 HP in all this run.
- [42] took a second Raise the Fold. Straight into Act 2 again, 10 bluesilver ore unspent.

### Act 2, fight 1: Salt-Eels
- [43] T1 `endTurn:14@0,17@1,4@2,1@3,7@4` = two Raise the Folds, Chisel, tiered Pick, Brace. Pail kept: the two 6-health Fold walls and the Brace covered the one Bite 15. 0 HP lost. The screen now carries two notes with the same words, "each hit deals 1 more a stack", one for Rise and one for Ravenous, neither naming its status.
- [44] T2 `endTurn:12@2,9@3,10@4` = Set a Prop, Drystone Wall, Lampstone (the light took both eels' Ravenous). The two Folds stood again at 15 and 19 and hit for 15 and 19. 0 HP lost. Both eels now forecast to die before they act.
- [45] T3 `endTurn:6@2` = Read the Grain on 3 (tier onto the Drystone Wall). Walls mended 23, 27, 36 and hit for the same: both eels dead; "The room is cleared: more come in": two more 50-HP eels. Walls now at 38, 46 and 40 health. 0 HP lost.
- [46] T4 `endTurn:4@2,2@5` = Chisel on 3, Pick on 6. The screen at [45] marked "6 free (the face)" while the seam line said "no card in hand reaches it" with two Picks in hand. The Pick on block 6 hit a foe for 5 and did not dig. My Lampstone had been laid on block 5 when block 5 was the face; the prop's new block then took the "(the face)" mark although the seam stayed under the lamp. Won turn 4 at 70/70.
- [47] skipped the card. Act 2 day 2: the first forge stop since Act 1 day 4.
- [48]-[49] Raised Raise the Fold #14 (its wall part went 6/3 to 10/5; "4 more for each point" unchanged) and Pail of Daylight #13 (text unchanged: "takes 10"). With run 1's Light the Room and Struck Lode, four raises have now changed no number a spike or a Pail shows.

### Act 2, fight 2: Road-Crawlers
- [51] T1 `endTurn:13@0,14@1,10@2,3@3` = Pail of Daylight+ on 1 (all three crawlers stoned, 10 each: the 61 incoming became 0), Fold+ on 2, Lampstone on 3 (Ravenous gone), Mattock on 4-5 dug all 6 salt-iron. Noise level 2: a 65-HP eel stirs. 0 HP lost.
- [52] T2 `endTurn:17@0,12@3,8@4` = second Fold on 1, Set a Prop, Brace. Fold+ mended 17 and hit for 17. The walls took all 35. 0 HP lost. Two eels now stir (65 and 80): each Fold rings every Work.
- [53] T3 `endTurn:9@3,15@4,1@5` = Drystone Wall on 4, Pail on 5, Pick on 6. The Folds' mend-hits (19, 25) and the Pail killed two crawlers; the third was stoned at 13. Two eels came in (65, 80). 0 HP lost. A forecast line read: "just in, does not act this turn (rule 54); next turn: “Bite 12” does nothing now: it will not live to act (rule 155)".
- [54] T4 `endTurn:3@4` = Mattock on 5-6. Wall mend-hits 27, 33, 36 killed the crawler and the 65-HP eel; Mattock 18 on the 80-HP eel. 0 HP lost.
- [55] T5 `endTurn:3@4` = Mattock; the walls (35, 41) killed the last eel. Won turn 5 at 70/70. Noise level 5 at the end.
- [56] took Topple (throws the walls to its left at the front foe for their health; mine stand at 46-58). Day 3 shows three leads, but the actions offer only two: "Salt-Eels" is listed and cannot be followed, and nothing says why.

### Act 2, fight 3: The Shell-Beast
- [57] raised the wall to salt-iron (24/12). [59] Beast T1 `endTurn:17@0,14@1,16@2,3@3` = two Folds, Set a Prop, Mattock dug all 6 salt-iron while the Beast closed up. Noise level 3; a 50-HP eel came in, an 80 stirs. 0 HP lost.
- [60] T2 `endTurn:10@2,12@3,4@4,1@5` = Lampstone, Set a Prop, Chisel, tiered Pick. Fold mend-hits 15 (into the Beast's Block) and 21; Beast to 72. Walls took the Snap. Course now 7 blocks, 9 cards a hand. 0 HP lost. An 80-HP eel came in.
- [61] T3 `endTurn:9@3,6@4,4@5,2@6` = Drystone Wall, Read the Grain, Chisel, Pick. Fold hits 23 and 29 plus 12: Beast to 8. The new Drystone Wall took the first 24 of the hits and lay flat in its first turn. 0 HP lost.
- [62] T4 `endTurn:13@4,3@5` = Pail+, Mattock. Wall mend-hits 31, 37, 44 killed the Beast and the 50-HP eel; the 80-HP eel stoned and down to 44. Then a 95-HP eel (Rise 6) and a 110-HP eel (Rise 8) came in together. 0 HP lost.
- Topple in hand: "Throw down every drystone wall to the left". I read it twice and could not tell whether my two Raise the Folds (which "stand as a wall") are drystone walls; throwing them would discard my engine, so I left it.
- [63] T5 `endTurn:6@4,3@5` = Read the Grain, Mattock (26). Walls hit 39, 45, 52: the 80-HP eel dead, the 95 down to 17. Walls now 114, 113, 96 health. 0 HP lost.
- [64] T6 `endTurn:1@4` = Pick; walls (47, 53, 60) killed both eels. Won turn 6 at 70/70. Noise ended at level 7 (next would be a 140-HP eel, 12 more a hit).
- [65] skipped the card. "“Salt-Eels” is gone: its case is already closed": the lead listed since day 3 had never been followable. No elite lead appeared in this run's Act 2.

### Act 2, fight 4: Watch on the Shelf (midpoint, taken on day 4)
- [66] raised Mattock to salt-iron. [67] Two Stair Watches (65 HP, Strike 14 each); an 80-HP eel already stirs (the act's noise carried).
- [68] T1 `endTurn:17@0,14@1,7@2,1@3,18@4` = two Folds, Brace, Pick, and Topple on 5 as a test of its words. Topple printed no line and threw nothing: the Folds are not "drystone walls". 6 off HP (64).
- After [68]: "Thrust 8x2" from each Watch shows "Incoming: 32, 32 after Block" with two walls up: Thrust passes walls. The intent does not say so; only the after-Block number does.
- [69] T2 `endTurn:3@2,4@4` = Mattock on 3-4 (26) after the Fold hits (15, 21): Watch 1 dead; Chisel on Watch 2. Watch 2's Thrust passed the walls: 16 off HP (48). An 80-HP eel came in.
- [70] T3 `endTurn:10@2,5@3,1@4` = Lampstone, Swing Through, Pick on the face (5): the Pick hit twice for 5 and did not dig. Watch 2 dead. 0 HP lost.
- Verification after [70] (reading the module, not play): "#N reach it" on the seam line is a material check, not a placement check: a digging card reaches a seam only if its tier is at least the seam's metal less one (games/delve/mechanics/course/tiers.ts reachesSeam). A slate Pick cannot dig the Salt's salt-iron; on the face it hits instead. That also explains [46] (the "(the face)" mark there was right) and run 1's "#3, #2 reach it" with the face under the Lampstone (the line lists cards able to dig this metal, wherever they are laid). No screen line says a tool's tier gates the seam.
- [71] T4 `endTurn:6@3,4@4` = Read the Grain, Chisel (8): eel to 4. Walls took the Lash. 0 HP lost. A 95-HP eel came in.
- [72] T5 `endTurn:3@3` = Mattock (salt-iron) on 4-5 dug all 6 salt-iron. Fold hits 39, 45: eel 3 dead, eel 4 to 50. Noise jumped to level 8: a 110-HP eel came in, a 155-HP one stirs, the next would be 170 with 16 more a hit. 0 HP lost.
- [73] T6 `endTurn:9@3,13@4` = Drystone Wall, Pail+: eel 4 dead, eel 5 stoned at 100. Noise level 9. 0 HP lost.
- (rejected) `endTurn:7@4`: Brace #7 was not in hand (#8 was); again only "rejected by the game: illegal".
- [74] T7 `endTurn:8@4` = Brace; the Folds (55, 61) killed the last eel. Midpoint won turn 7; healed 12 to 60. Two stirred eels (155, 170) never came.
- [75] skipped the card. Day 5: no forced lead this time (the midpoint was done on day 4).

### Act 2, fight 5: Shell and Eel
- [76] raised Pick #1 to bluesilver (so it can dig salt-iron). [77] Beast and eel; the act's noise carried in: a 110-HP eel already stirs, the next is 125. No Fold in the first hand.
- [78] T1 `endTurn:9@0,10@1,3@2,16@4` = Drystone Wall, Lampstone, Mattock on 3-4 (26 to the Beast), Set a Prop. No dig: a dig would wake a 125-HP eel before any Fold was out. 0 HP lost.
- [79] T2 `endTurn:14@2,12@3,6@4,4@5` = Fold+, Set a Prop, Read the Grain, Chisel (8, into the eel's Block). Walls took all 34. 0 HP lost. A 110-HP eel (Rise 8) came in. Course 7 blocks, 9 cards.
- [80] T3 `endTurn:17@3,3@4,15@6` = second Fold on 4, Mattock on 5-6 (26), Pail of Daylight on 7 (the face; the Pail does not dig): all three stoned, Beast to 9. 0 HP lost.
- [81] T4 `endTurn:18@4,6@5,4@6` = Topple on 5, Read the Grain, Chisel. The wall mend-hits (24, 21, 23) killed the Beast and the 50-HP eel; then "A wall is thrown down. Salt-Eel 3 takes 52": Topple threw the Drystone Wall (block 1) at the 110-HP eel and freed its block. 0 HP lost.
- [82] T5 `endTurn:7@0` = Brace; the Folds (29, 31) killed the last eel. Won turn 5 at 70/70.

### Act 2 boss
- [83] skipped the card. Day 6: "Maren on the Salt Stair", 413 HP, "Spear 14x2" with "Incoming: 28, 28 after Block" (Spear passes walls). A 110-HP eel already stirs.
- [84] T1 `endTurn:14@0,9@1,6@2,5@3,7@4` = Fold+, Drystone Wall, Read the Grain, Swing Through, Brace (9, twice: 18). The Spear passed the walls: 10 off HP (60). A 110-HP eel came in.
- [85] T2 `endTurn:12@2,15@3,4@4` = Set a Prop, Pail (eel stoned), Chisel. Walls hit Maren 13 + 20 (to 380). She called a Stair Watch. 0 HP lost.
- [86] T3 `endTurn:17@2,16@3,10@4,13@5` = second Fold, Set a Prop, Lampstone, Pail+ on the face. The Pail hit the eel for 10 but printed no "turns to stone" this time (the eel was hesitating). Maren to 339, then Stand (24 Block, Rise 3). 0 HP lost. Next: "Incoming: 70, 16 after Block" (Break 34, Bite 20, Thrust 8x2 that passes walls).
- [87] T4 `endTurn:7@3,6@5,4@6` = Brace, Read the Grain, Chisel. Walls hit 25 (into Maren's Block), 32, 27; Maren to 279. The walls took the Break and the Bite; the Thrust passed them: 10 off HP (50). A 125-HP eel (Rise 10) came in. Next: Spear 17x2, "34 after Block".
- [88] T5 `endTurn:8@3,5@5,7@6` = Brace, Swing Through, Brace: Guard 18 against the Spear. Walls hit 33, 40, 35: Maren to 171. 16 off HP (34).
- [89] T6 `endTurn:6@3,1@5,4@6` = Read the Grain, Pick, Chisel. Walls hit 41, 48, 43: Maren to 27. She called a second Watch; a 140-HP eel (Rise 12) came in. Six foes now. Walls took 68. 0 HP lost.
- [90] T7 `endTurn:7@3,5@5,8@6` = Brace, Swing Through, Brace (Guard 18 against the Thrust). Walls hit 49, 56, 51: Maren dead, the 85-HP eel dead. The fight goes on with four foes. 0 HP lost.
- [91] T8 `endTurn:7@3,5@5,8@6` = Brace, Swing Through, Brace again. Walls hit 57, 64, 59: a Watch and the 117-HP eel dead. Then two more eels came in at once: 155 (Rise 14) and 170 (Rise 16). Boss dead since turn 7, fight still going on turn 9. 0 HP lost.
- [92] T9 `endTurn:6@3,1@5,4@6` = Read the Grain, Pick (12), Chisel. Walls hit 65, 72, 67: the second Watch and the 140-HP eel dead. 0 HP lost. Noise level 10 (next eel 200 HP, 20 more a hit).
- [93] T10 `endTurn:18@3` = Topple on 4. Walls hit 73, 80, 75 (the 155-HP eel dead); "A wall is thrown down. Salt-Eel 8 takes 392." Act 2 boss fight won on turn 10 at 34 HP, healed to 64. The fight ran 3 turns past Maren's death because each Fold's ring kept waking eels (noise level 11 at the end).
- [94] took a third Raise the Fold. "ACT THREE: THE NOON HALL" began on the same line with its first fight: no forge between acts again.

### Act 3, fight 1: The Household (3 x 94 HP)
- [94] "Dark: the glare hides every intent": all three intents hidden.
- [95] T1 `endTurn:9@0,17@1,10@2,3@3,12@5` = Drystone, Fold, Lampstone, Mattock (26), Set a Prop. The lamp lit them, and lit foes show their intents in the glare. Three Two Blows 8x2 hit (14 each with the glare's bonus); walls took 30; 12 off HP (52).
- [96] T2 `endTurn:14@3,19@4,16@5,8@6` = two more Folds, Set a Prop, Brace. Walls hit 16, 11; Household 1 to 41. The walls and Brace took all 48. 0 HP lost. Course 8 blocks, 10 cards a hand.
- [97] T3 `endTurn:3@5,2@7` = Mattock (26), slate Pick on the face (hit 5: cannot reach roots-metal). Walls hit 28, 23, 29, 31: Household 1 dead, Household 2 to 3. A fourth Household came in. 0 HP lost.
- [98] T4 `endTurn:5@5,3@6` = Swing Through, Mattock on 7-8 (the face): its first firing dug all 8 roots-metal, its second hit for 26 (the seam was then dug out). Walls killed Households 2 and 3. The 8-ore dig took noise from level 2 to 6: a 122-HP Household came in and a 235-HP one stirs. 0 HP lost.
- [99] T5 `endTurn:5@5,3@6` = Swing Through, Mattock: walls and Mattock killed the last two. Won turn 5; healed 12 to 64. 479 gold held, still nothing to spend it on.
- [100] skipped the card. [101] Raised the Drystone Wall to roots-metal: health 48, mends 24. The wall's ladder over the run: slate 10/5, bluesilver 16/8, salt-iron 24/12, roots-metal 48/24: the last step doubles, the steps before it add half.

### Act 3, fight 2: The Kept Rooms
- [103] T1 `endTurn:17@0,19@1,13@2,5@3,7@4,4@5` = two Folds, Pail of Daylight+ (as a test), Swing Through, Brace (12), Chisel. Every intent was hidden by the glare. The Pail did nothing and printed nothing: no Noon Hall foe here is a "night thing". Two 6-health Fold walls and 12 Guard met 47: 29 off HP (35). A fourth foe came in.
- [104] T2 `endTurn:9@2,10@3,14@4,12@5` = Drystone Wall, Lampstone, third Fold, Set a Prop. Fold hits 15, 19 on the Tender. Lit, the Households' hits fell from 14 to 8, and the intents showed. Walls took all 32. 0 HP lost.
- [105] T3 `endTurn:16@5,4@6` = Set a Prop, Chisel. Four wall hits (27, 31, 52, 37): Tender 216 to 89. Walls took all 56. 0 HP lost. A 122-HP Household came in; five foes stand.
- [106] T4 `endTurn:3@5,4@7` = Mattock (26), Chisel. Wall hits 39, 43, 64 killed the Cage-Tender; 49 and 26 into Household 2. Walls took all 44. 0 HP lost.
- [107] T5 `endTurn:18@5` = Topple on 6: three wall hits killed Households 2 and 3, a fourth took Household 4 to 28, then "A wall is thrown down. Household 4 takes 199". Household 5 lived (the Topple only hits the front foe) and two more came in (150, 179 HP). 0 HP lost.
- [108] T6 `endTurn:6@2,3@5,4@7` = Read the Grain, Mattock (34), Chisel. Folds hit 63, 67, 76: Household 5 dead, 6 to 24. A 207-HP Household came in (Rise 8). 0 HP lost. The three Folds ring every Work, so a larger Household wakes every turn or so.
- [109] T7 `endTurn:9@2,3@5,4@7` = Drystone Wall back on 3, Mattock, Chisel. Wall hits 75, 79, 85 plus 26: Households 6 and 7 dead. 0 HP lost.
- [110] T8 `endTurn:7@5` = Brace; walls 87, 91, 112 killed the last. Won turn 8; healed to 47. A line appeared: "Flag set: *delve_colour*: The kit holds colour: every foe of the last fight is lit, as if a lampstone stood, and it takes no block." The screen does not say what the kit is.
- [111] skipped the card. Day 3 lists "The Household" as a new lead; the actions do not offer it (its case closed on day 1): the same unfollowable lead as Act 2's "Salt-Eels".

### Act 3, fight 3: The Heat-Hungry
- [113] T1 `endTurn:14@0,9@1,6@2,7@3,4@4` = Fold+, Drystone Wall (48), Read the Grain, Brace (9), Chisel. Both Heat-Hungry hit for 20 and both hits went past 58 health of walls ("you take 20: 9 into Block, 11 off"; "you take 20"): 31 off HP (16). The intents were hidden by the glare, so I could not see these were wall-passing hits; the wall's own text says "Hits on you strike walls first".
- [114] T2 `endTurn:10@2,5@3,8@4,12@5` = Lampstone (now the intents show), Swing Through, Brace (12), Set a Prop. One Hungry fed; the other's Grasp 10x2 went past the walls into the Brace: 8 off HP (8). A 150-HP Household came in. Next: "Reach 20", "Incoming: 20, 20 after Block" at 8 HP, one Brace in hand.
- (rejected) `endTurn:6@3,7@4,17@5,16@6`: the Brace in hand was #8 (slate, Guard 6), not the raised #7, and the Fold was #19. "illegal" again, no reason given. With Brace #8 the best guard is 9 (Read the Grain's tier), against a Reach 20 that passes walls, at 8 HP. No card reaches Heat-Hungry 2: walls, Mattock and Topple all hit the front foe.
