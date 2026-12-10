# T5 r6 p1 player-model-c: notes

- 2026-12-10: started. Read worker.md, brief, late-notes (LN1-LN69). Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/T5/r6/p1/player-model-c.
- Job r6 p0 read (run/jobs/T5/r6/p0). as-decided now = the pack's picked arms.
  - fell-turn: as-decided (a) 49.96% (b) 4.52% free 3.21; five-blocks 58.1%/2.34%/4.25; first-hand-one 48.4/5.3; none 47.8/5.4; flat-wall-keeps 44.7/7.1/2.85; open 45.4/6.9. All hold both lines; five-blocks highest (a) by 8.2pt (past ~7pt interval).
  - fell-light: as-decided lowerThanDead -0.03, lowerThanBrace +6.41 (light 10.20 vs dead 10.23 vs brace 3.79), laid 61%; lamp-keeps -0.44/+6.0 laid 44%; lit-tier -0.34/+2.76 laid 49% (hp 4.23). No arm meets direction.
  - spike-bill: every bill below zero in every arm; Pick deck clears 0.55 of Fell acts. ring-and-a-half bills -1.45 temper, -0.85 fold, -2.05 lightroom, -0.95 lode; lode vs silent +2.15.
  - walls: as-decided wallStands 38.0%, mason turns 5.67; walls-first 32.8%, 5.84. wall fights by deck identical.
  - won-fight: 10.4% digs on winning turn; 0.096 hp to arrivals per ore.
  - seam-pay: as-decided part 17.7 whole 28.5 none 53.8; pays-whole 11.7/28.75/59.6.
  - course-length: as-decided salt budget 2.4% order 23.8% draw 7.0 beam 80%; hall 0.6%/43.3%/8.0/53%. 445: salt 3.2/17.8/6.0/90; hall 2.1/37.4/7.0/65.
  - draw: as-decided bind 64.6/52.5/54.1 at 4/5/6; fixed-five 51.8/27.6/16.4, handShort 2% at 6.
  - dig-price: as-decided best fell ore-twice 80% (+0.21 acts), salt ore-twice 54% (+0.025), hall ore-none 4.7%. Acts cleared Salt ~0.14-0.16, Hall ~0.14-0.19 for reference player.

## Play log (run 1004343 = dev pool index 620, Hard; session dir in scratch: run-1004343/)

Blocks are counted from 1 as the screen counts them. [N] is the driver's log line.

### Fight 1, Wolves at the Door (two wolves 16; a third comes after enemy turn 1)
- [1] T1 hand Wall, Lamp, Rubble, Pick, Chisel, Mattock. Laid Wall 1, Lamp 2, Pick 3, Chisel 4. Why: wall left of the hits turns every snap; Lamp makes hidden Wolf 2 shy (its move lost) and the incoming third wolf shied on arrival too; no dig yet (a dig now wakes a 4th wolf for a long fight). 10 dmg, 0 lost.
- [2] T2 Cairn 2, Swing 3, Drive Home 4: Drive counts wall+Cairn (3M), Cairn lifts it to bluesilver: 24, twice. Killed wolves 1 and 2. 0 lost.
- [3] T3 Chisel 3 (8 to wolf 3), Pick 4 at lake-iron (Cairn + Chisel) dug the whole seam (4). Dig on the turn before the win: told wolf never came.
- [4] T4 Drive Home 3: 24, won T4. 0 health lost, 4 ore.
- [5] Forged Drive Home to bluesilver (3 ore). [6] Took Drystone Wall (Muffle, Brace offered): a third standing thing for Drive Home.
- Seen: "Exhausted: 3" for wall, Cairn and the Lampstone beside the course (chassis word, LN40/A1 owns it). Lead board days still the first game's (A1, LN28).

### Fight 2, Walking Rocks (Risen Stone 36), day 2
- [8] T1 hand Wall, Wall, Chisel, Mattock, Rubble, Grain; stone intends Frost Grind 9. Laid Wall 1, Chisel 2 (5), Mattock 3 (on the face, dug the whole seam, 4). Why: the draw pile held exactly the six cards of next turn, Cairn and Drive Home among them, so a T2 kill was sure and the told wolf could not come. Wall took 9. Rime froze block 4.
- [9] T2 Cairn 2, Drive Home 3: count 2 (wall, Cairn), lake-iron: 36. Won T2, 0 lost, 4 ore.
- [10]-[11] Forged wall #9 to bluesilver; took a second Drive Home (Wall, Grain offered).

### Fight 3, Under the Floor (two Diggers 23), day 3
- [13] T1 Wall 1, Grain 2, Chisel 3 (8 on Digger 2), Pick 4 at lake-iron dug the seam (4). Two Strikes of 10: the wall took one and broke, the unseen one hit me (10).
- [14] T2 Wall(blue) 1, Cairn 2, Swing 3, Drive(blue) 4: 36 twice, both dead. Won T2, 10 lost, 4 ore. Told wolf never came.
- [15]-[17] Forged Drive Home #13 and Wall #12 to bluesilver; took Temper (Muffle, Set a Prop offered).
- Day 4: "Today you can only follow The Ice Cave": a page with one real choice (LN34 rule 8, LN46; the chassis's board, A1).

### Fight 4, The Ice Cave (elite, The Thaw 86), day 4 (forced)
- Opened with a told wolf: the act's count carried ("The noise of your earlier fights in this act still carries here").
- [19] T1 hand Temper, Wall, Cairn, Swing, Drive, Wall: Wall 1, Cairn 2, Wall 3 (Cairn lifts it to lake-iron: 24 health, mends 12), Drive 4: count 3, lake-iron, 6M = 72. Thaw 86 -> 14. Crush 23 into the lake-iron wall (1 left). 0 lost.
- [20] T2 one free block (three built on four): Drive Home 72 killed the Thaw. Wolf came in. 
- [21] T3 Pick on the face dug 3 (Cairn: bluesilver). The draw pile held Drive #8 for next turn, so the told wolf could not land first.
- [22] T4 Drive 72, won T4, 0 lost, 3 ore. The elite died in two Works to one card a turn.
- [23]-[24] Forged Mattock to bluesilver (it can dig the caves' lake-iron seam); took Struck Lode (Drive Home, Chisel offered).
- Day 5: "Today you can only follow Bear in the Hill": the second one-choice page this act.

### Fight 5, Bear in the Hill (Woken Bear 47; a told wolf from the act's count), day 5 (forced)
- [26] T1 hand Wall, Temper, Mattock, Chisel, Wall, Pick. Wall 1, Temper 2, Chisel 3 (8), Pick 4 at lake-iron dug 4. Maul 17 broke the fresh bluesilver wall (16) by one: 1 lost.
- [27] T2 Lode 1, (Temper 2), Swing 3, Drive 4: count 2 (Lode, Temper) = 24 twice + Lode 3: bear dead. Won T2. 3 told arrivals never came.
- Forecast/Work line: "Temper on block 2: nothing is to its right for it to change." Swing Through and Drive Home were to its right; neither is an edge. The words say there is nothing there.
- [28] Took a third Drive Home (Topple, Muffle offered); kept the ore.

### Fight 6, The Great Tor (136), day 6
- [29] T1 Cairn 1, Wall 2 (lake-iron, 24), Lamp 3, Drive 4: count 3 (Cairn, wall, Lamp in its Work): 72. Tor 64. Slam 22 into the wall. 0 lost. The told wolf came into the standing light and shied.
- [30] T2 Wall 3 (lake-iron), Drive(stone->bluesilver) 4: count 3, 48. Tor 16 (+10 Guard from Gather).
- [31] T3 Drive 4: 72 through the Guard. Tor dead on turn 3.
- [32] T4 Pick dug 3 with only the wolf left (walls at 26 and 36). [33] T5 Drive killed the wolf. Won T5, 0 lost, 3 ore + 1 loose? (8 bluesilver held).
- Act 1 over at 70/70: lost 11 health in six fights, all on turn 1 (10 to an unseen Strike, 1 to a Maul). Boss reward offered a forge after the boss (r1's finding of no forge there is fixed).
- [34]-[36] Forged Drive #16 and Chisel to bluesilver; took Raise the Fold (Temper, Struck Lode offered). Act 2 opened straight on its first fight.

### Act 2 fight 1, Out of the Lake (two Lake Eels 50, Ravenous 3; a third written), day 1
- [37] T1 Lamp 1, Wall 2, Lode 3, Temper 4, Drive 5: count 4 (the Lamp counts in its Work) = 10M = 80. Eel 1 dead; the light settled Eel 2's Ravenous (said only after the Drive's line). 0 lost.
- [38] T2 Cairn 1 (block the Lamp left), Drive 5: count 4, lake-iron: 120. Eel 2 dead, Eel 3 came in.
- [39] T3 the seam line said "no digging card in your hand is a high enough tier for lake-iron"; the forecast showed a stone Pick on block 5 fires 4 tiers up (Cairn 1, Temper 3), roots-metal +1, and digs all 6. Dug 6: Lode hit the eel 18 for the ore. Noise jumped two marks: the next arrival was told at 95 health, +6 a hit.
- [40] T4 Drive 120, won T4, 0 lost, 9 lake-iron dug (6 + 3 loose) + ... = 10 lake-iron held. Two told eels never came.
- [41]-[43] Forged Drive #8 and #13 to lake-iron; skipped Brace, Read the Grain, False Dawn.
- Gold 304 and nothing to spend it on (LN28, A1).

### Act 2 fight 2, Shell and Eel (Shell-Beast 100, Lake Eel 50), day 2
- [45] T1 Cairn 1, Wall 2, Fold 3, Temper 4, Drive(blue) 5: count 4, lake-iron: 120 killed the Shell-Beast on turn 1, before its Close Up.
- [46] T2 the seam line again said no card could dig; Pick on 5 fired 3 tiers up and dug all 6. The walls' mends hit the eel 16 and 16 through the Fold. Eel bite 17 into the Fold.
- [47] T3 the screen said of Eel 2: "Coil ... does nothing now: it will not live to act". Wall and Fold mends (20, 20) killed it; Drive(lake-iron) at roots-metal through the Cairn: 240 into the arrived eel. Won T3, 0 lost, 6 lake-iron.
- [48]-[50] Forged Drive #16 and Wall #9 to lake-iron; skipped Burst the Vein, Read the Grain, Mattock.

### Act 2 fight 3, The Thing in the Lake (elite, Lake Serpent 248), day 3
- [52] T1 hand Temper, Cairn, Swing, Pick, Wall(lake-iron), Grain, Drive(lake-iron). Cairn 1, Wall 2, Temper 3, Swing 4, Drive 5: count 3, roots-metal through the Cairn, 6M = 144, twice = 288. The elite died on turn 1, before its first move. 0 lost.
- Chose the kill over a dig (Coil turn): a dig now leaves 260 to take on turn 2 with Swing in the discard.
- [53] Took a second Struck Lode (False Dawn, Read the Grain offered). No forge offered: 2 bluesilver held, a raise costs 3.

### Act 2 fight 4, Crawlers (three Crawlers 38, Ravenous), day 4
- [55] T1 Cairn 1, Fold 2, Swing 3, Drive 4 (count 2, roots-metal: 72 twice: two crawlers dead), Pick 5 dug 3. Crawler 3's Skitter 8x3 laid the Fold flat after 16 and 8 reached me. A 65-health eel came in, "heavier for all the noise".
- [56] T2 Wall(lake-iron) 3 (roots through the Cairn), Lode 4, Drive 5: the flat Fold stood again (mend 16 hit the crawler), count 4, 240. Crawler dead.
- [57] T3 the screen said the eel "will not live to act". An empty Work won: Fold mend 20, wall mend 36, Lode 6. Won T3, 8 lost (healed 8). Two told eels (80, 95) never came.
- [58]-[59] Forged Wall #12 to lake-iron; skipped Pick, Dazzle, Burst the Vein.

### Act 2 fight 5, Watch on the Shelf (two Stair Watches 65; midpoint, forced), day 5
- [61] T1 Cairn 1, Fold 2, Lode 3, Chisel 4 (12 on Watch 2, +1 tier on the next), Drive 5 at roots +1: count 3, 204. Watch 1 dead. Strike 14 into the Fold.
- [62] T2 Lode 4, Drive 5: count 4, 240. Won T2, 0 lost (the owner's run 2 died here).
- [63] Took a second Lampstone for the Old Country (Muffle, Brace offered). No forge: no raise affordable.

### Act 2 boss, The Mason (413), day 6
- [64] T1 hand Wall, Lamp, Drive x3, Mattock, Fold (no Cairn): Wall 1, Fold 2, Lamp 3, Drive 4, Drive 5: count 3, lake-iron: 72 + 72. Mason 269. Spear 14x2 reach passed the walls: 28 lost. No card in the deck answers reach.
- [65] T2 no Drive in hand. Lode 3, Grain 4, Pick 5 dug 3 (Lode 9 for the ore): wall and Fold mends 16 + 13. Mason 228. He called a Watch; an 80-health eel came in.
- [66] T3 Cairn 4, Drive 5: count 4, roots-metal: 240. The Mason died on turn 3 before his Stand. A 110-health eel (Rise 8) came in.
- [67] T4 Pick on 5 dug the last 3: Lode's 9 a ore killed the Watch (5 left after the mends). [68] T5 Drive 240; won T5. 28 lost in all. Two told eels (140, 155) never came.
- [69]-[72] Forged Fold to bluesilver, Chisel and Mattock to lake-iron; took Light the Room (Temper, Struck Lode offered). Healed 12 at the boss and 12 at the seam: 66.

### Act 3 fight 1, His Folk (three King's Folk 94; Old Country, every intent hidden), day 1
- Plates said "which is next is not seen" on turn 1. The rule says a foe that cycles opens on its first move (Strike); the screen never says so.
- [73] T1 Cairn 1, Wall 2 (roots, 48), Light the Room 3 (lights all, 5 each), Swing 4, Mattock 5 on the face: first fire dug all 8 roots-metal, second hit 50 (face gone). Three Strikes of 14 into the wall.
- [74] T2 Fold 4, Drive 5, Drive 6: count 4, roots: 240 and 240. Two folk dead. Two Blows into the Fold.
- [75] T3 Drive 5: 240. Won T3, 0 lost. Told folk (150, 179) never came.
- [76]-[77] Forged Drive #8 to roots-metal; skipped Read the Grain, Dazzle, Topple.

### Act 3 fight 2, Lamp-eaters (two, 138, reach), day 2
- Day 2's board listed three leads; one was "His Folk", the act's opening fight already won. Probe copy (scratch probe-folk, replayed to line 77): "follow His Folk" is refused, not on the Actions list. Day 3: "“His Folk” is gone: its case is already closed." A dead lead shown with an end day and a reward, then the first game's word "case". Cause read in content/acts.ts: the Old Country's pool holds two fights (Lamp-eaters, the Menders' Yard); the board deals three on day 2, so the street lead (the cold open) fills the third place.
- [79] T1 Wall 1, Wall 2, Lode 3, Lamp 4, Drive(roots) 5: count 4, 240. Eater 1 dead. Pick 6 on a roots seam it cannot dig hit 5. Eater 2's Reach 20 passed the walls: 20 lost.
- [80] T2 Cairn 4, Swing 5, Drive(lake-iron) 6: count 4, roots-metal: 240 twice. Eater 2 and the arrived folk dead. Won T2, 20 lost. Kit: the lamp-thief's sack ("The lamp-thief's sack: You have the lamp-thief's sack, and ...": its name twice in one line).
- [81] Took a second Swing Through (Wall, Dazzle offered).

### Act 3 fight 3, The Menders' Yard (Mender 250, two Folk 94), day 3
- [83] T1 no Drive, no Cairn in hand. Wall 1, Light the Room 2, Lode 3, Grain 4, Chisel 5 (24 on Folk 3), Pick 6 at lake-iron dug 4 roots (Lode 12 each). The hidden turn-1 moves were the cycles' first (Hammer batter 19, Strike 14, Strike 14), as the rule says: Hammer broke the wall ("a battering hit of 12 strikes a wall twice as hard") and 7 passed; the two Strikes 28. 35 lost: 62 -> 27.
- [84] T2 Cairn 1, Wall 4 (roots, 48), Swing 5, Drive(lake-iron) 6: count 4, 240 twice: the Mender and Folk 2 dead. Forecast of two Swings in a row: the Drive fires three times, not four.
- [85] T3 Swing 5, Drive(roots) 6 at roots +1: 340 twice. Two folk dead. [86] T4 Drive 240 into the 150-health arrival. Won T4, 35 lost (healed 12: 39). Kit: the menders' bucket.
- [87]-[89] Forged Drive #13 and #16 to roots-metal; took Hone (Burst the Vein, Swing offered).

### Act 3 fight 4, The Shield-bearer (elite, two Menders 317), day 4 (forced)
- [91] T1 no Drive in hand. Cairn 1, Fold 2, Light the Room 3, Hone 4, Swing 5, Chisel 6 (24 twice on Mender 2). Kept blocks 5 and 6 free for two Drives next turn. Both opened on Hammer (batter 19): the Fold took 12 of one and lay flat, 7 + 19 reached me. 39 -> 13.
- [92] T2 drew two roots Drives: Drive 5 (Hone's next, roots +2: count 4, 440) and Drive 6 (roots +1: 340). Both Menders dead on turn 2, during their Tend.
- [93] T3 Drive 440 on the 122-health arrival. Chose not to dig the 8 roots ore at 13 health: the act's count carries into the King's fight. Won T3, 26 lost (healed 12: 25). Kit: the shield-bearer's shield.
- [94] Took a fourth Drive Home (Temper, Read the Grain offered). Day 5: one lead on the board ("Today you can only follow A Mender at the Wall"): a page with one choice.

### Act 3 fight 5, A Mender at the Wall (midpoint, Mender 250), day 5 (forced)
- [96] T1 Grain 1, Fold 2 (lake-iron), Lode 3, Chisel 4 (24), Drive(roots) 5 at roots +2: count 2, 132; Pick 6 cannot dig roots, hit 8. Mender 83. Hammer: 7 through the flat Fold. 25 -> 18.
- [97] T2 (his Tend: the plate said "which is next is not seen"; the cycle said Tend): Light the Room 1, Wall 4, Swing 5, Drive 6: count 4. Mender dead. Won T2, 7 lost (healed 12: 30). Kit: the horn. Skipped Pick, Struck Lode, Sledge.

### Act 3 boss, The King (825), day 6
- With the whole kit his plate read, turn 1: “Blow: 19 damage twice, unless you have the shield ... and mends 12, unless you have the bucket ...” does nothing now: it would change nothing. Turn 2, the same for Call Up His Folk.
- [99] T1 Grain 1, Fold 2, Light the Room 3, Lamp 4, Swing 5, Drive(roots) 6 at roots +1: count 3, 204 twice. King 412.
- [100] T2 Cairn 1, Wall 4, Swing 5, Drive(roots) 6: count 4, 340 twice. The King died on turn 2. He dealt 0. The run is won at 30/70.

## Run summary and report
- Run won on Hard at 30/70: 18 fights, 37 Works, 135 health lost, all on first Works (98 to hidden intents). Replay checks every hash.
- Counted by scratch tools/count.py and tools/damage.py: Drive Home 77.8% of damage with overkill off; 13 digs, 55 seam ore; 66 rings; 10 arrivals in, 29 cancelled; 0 health to arrivals.
- Source checked: seam line (words.ts faceLine; index.ts reach uses the card's own tier); Temper "alone" (work.ts:240, words.ts:248); board's dead lead (acts.ts street lead; narrate.ts "case").
- Report written: run/results/T5/r6/p1/player-model-c.md. Late notes re-read at the end: LN1-LN69, no new row.
