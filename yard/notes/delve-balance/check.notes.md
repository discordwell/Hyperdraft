# check.notes.md: the independent check of READ.md

Progress log for the check of yard/notes/delve-balance/READ.md (page part, sections 1 to 6). Continue from here if it exists.

## Status
- [x] Read READ.md, BRIEF 5.10-5.12, 5.16, 5.23-5.26 (big-fluffy BRIEF is newer: has 5.23-5.26)
- [x] Runlog folder at start: 5 delve runs (r-ff54ee30, r-533aafbe, r-dc17964d, r-23b58354, r-dec59f9b), same as READ
- [x] Replay his runs by my own route (own parser over runlog.ts output / raw jsonl)
- [x] Sim players on unused seeds (readers: dev 0-499 sim players, dev 0-199 strong)
- [x] Strong player arms on unused seeds
- [x] Solved lines played in text game, 3 seeds each
- [x] Hidden-intent paired run
- [x] Recommendations vs owner's words
- [x] Correct READ.md, write check.md, commit, push (70869157d pushed; p4 Regular and a beam-10 arm still to add)

## Log
- 23:12 replayed his 5 runs (check/replay.ts -> scratchpad own.jsonl, 11 s); check/his_runs.py reads observations + narration.
  - DH share all-hits 74.3/36.6/68.4/69.2/74.0 (page 69-74 in 4 of 5: run 3 is 68.4 by mine, 68.8 theirs). Capped at foe Guard+HP: 62.9/22.1/43.6/43.8/59.7 -> half of DH's "damage" in runs 3-4 is overkill.
  - Work 1 health: obs 621 of 1,021 (60.8%), narr 622 of 1,029. Act1 fights 30 by mine (page D3: 25), costing 17 match.
  - First fights 58/22/0/36/22 holds. Act 1 run 5 = 60 least holds. Run 5 Act 3 84/0 holds.
  - DH rows: 7, 6, 27, 29, 33 -> page "29 to 33 in runs 3 to 5" wrong for run 3 (27). Raises 4/12/21/21/24 holds. Prop 11/14 holds.
  - Snaps Act 1: 24/24/30/48/18 holds (18 to 48). Lights laid: Lampstone 1 each, + Light the Room 1 in run 4.
  - Run 5 own time 24.4 min (wall 32.8); fight time per Work median 15.7 s, mean 18.0 s.
  - Hall: foe turns hidden 50 of 60 (mine, visible action) vs 50 of 64; all 250 narr (249 obs) to hidden; 190/189 on Work 1. Hall Works with hidden 40, light laid 2. Holds.
  - Lifts 390, undo 0, decisions 2,090 holds.
  - Stowe: run 4 608 -> 512+576 Work 3; run 5 791 -> 43 Work 2, dead Work 3; 0 dealt; all 4 kit flags. Holds.
- whatif.ts (own brute force): run 1 Tor Work 4 at hp 5: 43 rows, 12 live, ALL 12 hold Drive Home (any DH row kills Tor, hp 5, wolves remain; fight not won). Run 2 Watch Work 2: 44 rows (page 50), 1 lives = Swing Through 4 + Pick 5 (hp 16, 2 eels 80/110 arrive). He staged it twice and lifted Swing Through. Watch Work 1: all 5,411 rows leave 32.
- Run 3: took elite (Two Cage-Tenders) over Kept Rooms at 15 hp; Hall first two fights cost 70, all to hidden foes. Holds.
- Sim players confirm[0..500) Hard: expert 63.4 [59.1,67.5] a1 / 0 a2; careless=newcomer 59.8 [55.4,64.0] / 2.0; random 0; greedy=mid=c3=expert exact runs (500/500 identical) holds.
- 23:25-00:05 hand play, text game (play:session via check/play.sh), Hard, confirm seeds 2000003 (s1), 2000010 (s2), 2000017 (s3), Act 1 only, the line: DH raised at first forge, DH last behind Swing/Grain/Chisel when held, dig when a digger is held, no card.
  - s1: Wolves 3W -14; Stones 2W (row C-G-S-DH 96) 0; Ice Cave 2W (96+120) -8; Bread Store 4W -22 (noise wolves); Bear 1W 0; Tor 2W (W1 120 incl snaps -44, W2 96). Cleared at 38/70.
  - s2: Wolves 2W -6; Three Wolves 2W 0; Ice Cave 2W (96+120) -8; Bread Store 3W -23; Bear 1W (136) 0; Tor 1W (24+136) -6. Cleared at 70/70.
  - s3: Wolves 3W -22; Stones 2W (C-G-S-DH 96) 0; Ice Cave 1W (170) 0; Three Wolves 3W -14; Bear 3W (no DH W1) -14; Tor 4W (no DH in W2, a noise wolf) -34. Cleared at 36/70.
  - The C-G-S-DH row came together 4 times in 18 fights and killed every time. Single-foe fights died the first Work DH had 3+ fires before it. "In one Work" holds per Work; the hand often lacks the parts (Tor took 2 and 4 Works on s1, s3).
- 23:33 killed my own batch shell (pid 97478) so later arms wait; p4-hard (pid 15794) left running. chain.sh (bg) waits for it, then: dark/salthand 2-seed tests, strong arms base..silent, dark 200, salthand 200, single cards + owner picks. Still to run after: sim players Regular (+p4 Regular), expert single-card --prefer arms, expert/newcomer firstHand=3.
- Owner's first fight: walls on Work 1 of fight 1 in runs 2-3 only; but walls on first Works overall: run1 2/6, run2 4/10, run3 12/15, run4 15/18, run5 13/18 -> "you dropped it in runs 4 and 5" true only for the first fight.
- DH: Works with DH laid 7/6/27/29/33; DH first-fires 7/6/30/26/31; DH lay actions 7/7/37/34/42. Page "29 to 33 in runs 3 to 5" -> 27 to 33 rows.
- DH capped share: run1 62.9 (next Mattock 15.7), run2 22.1 (Pick 26.8 top), run3 43.6 (Lode 25.7), run4 43.8 (Lode 13.5), run5 59.7 (Lode 10.9). 43-70% of DH's hits were overkill. DH still top card in runs 1,3,4,5.
- First-Work loss by wall: 46 first Works with a wall laid lost 289; 17 with no wall in hand lost 288; 4 wall-in-hand-not-laid lost 44. "before a wall could stand" is wrong: half came with a wall standing. Act 1 has 30 fights (D3 says 25).
- Change 2 wording: "holds every built thing" != firstHand 3 for a drafted deck with spikes (kind stands|spike).
- whatif --first: run 1 after Swing+DH (hp 5), next turn 2 of 22 rows win the Tor fight (Mattock on 3, or Chisel+Pick) at 17 after heal: run 1 saved past the Tor, holds. Run 2 after Swing+Pick (hp 16), next turn all 32 rows live, none wins; two eels (71, 101 left) remain: "saved" not shown, only alive one Work longer.
- 23:39 p4 Hard confirm[0..500): a1 88.0 [84.9,90.6], a2 10.4 [8.0,13.4], win 0, 4 capped; 1138.6 s on 2 threads (page dev: 84/9/0). Times: random 0 s, careless 38, newcomer 36, greedy 15, expert 15, mid 16, c3 85, p4 1139 s.
- dark.ts / salthand.ts 2-seed tests ran (1.4 s, 0.9 s). In 7 forked Hall fights asis == shown exactly (the counting player reads cycling foes); forget +1.0, light +7.1.
- 23:40-23:44 strong arms confirm[0..200) (drive.ts, beam 60, ore 3, DF, no card), 2 threads: base 34 s 65.5 [58.7,71.7] a1 95.0 a2 90.0 (3 stalls); ore1 23 s 7.5 (+3/-119); drivelast 46 s 3.0 (+2/-127; 126 STALLED at fight 18, 68 lost, 6 won); hand3 35 s 79.5 (+47/-19); regular 37 s 90.5 (a1 99, a2 97); norubble 36 s 79.5 (+43/-15) -> Rubble 14 pts not 20.5; silent 28 s 79.0 (+34/-7) -> noise 13.5 pts.
- Stowe (base): 133/133 with all 4 kit fights won before; mean 1.75 health lost; 2 deaths. Regular 0.04. Ends: Kept Rooms 19/171, Two Cage-Tenders 19/152, Maren 10/190, Heat-Hungry 9/180.
- 23:45 dark.ts confirm[0..200) strong player, 816 Hall fights forked (fights 15-19), 71 s on 2 threads; main line 131 won (= drive.ts base, the driver replicates). Paired by fight: shown-asis -0.17 +-0.27 health (2 vs 1 fights); forget-shown +2.72 +-0.78 (43 vs 4 fights lost); light-asis +1.00 +-0.73, fights won 777 vs 769 (11 vs 3). asis lays a light in 32/816 (3.9%). First Works hold 94.4% of the Hall health lost.
- WHY shown==asis: core intents.ts nextAction: a cycle starts at order[0] (no opener for Hall foes) -> a cycling foe's FIRST move is always its first listed move. Publicsample gets it right. Only the Heat-Hungry (weighted pick) is random. So "hides the one turn nothing can read" is false: turn 1 is fixed; what's missing is the screen never showing the order.
- 23:45 salthand (firstHand 3 from Act 2 only, as change 2 is written) 77.5% [71.2,82.7] vs base 65.5 (+41/-17), a1 unchanged (0/0). 34 s.
- 23:53 single cards (strong, confirm[0..200)), each 26-43 s: brace 67.5 (+30/-26), drive 63.0, swing 59.0, wall 52.5 (+23/-49, 19 stalls); never-worth: topple 43.5, sledge 51.0, muffle 36.5, lamp 47.0, mattock 32.5, pick 35.5, dazzle 47.0, hone 35.5 (22 stalls), chisel 28.0, burst 42.5, all p<1e-4. Owner picks (confirm[0..100)) 2/100 (+0/-64), 4 stalls, 12 s.
- 23:53 chain2 started (expert single-card, hand3 expert/newcomer, Regular players incl p4).
- 23:55 expert always-take (sim:runs --prefer, Hard, confirm[0..500)), 10-12 s each: Act 1 topple 45.4, sledge 42.8, muffle 38.8, lamp 42.6, mattock 49.6, pick 44.4, dazzle 47.2, hone 47.0, chisel 56.8 (p=0.0025), burst 45.2 vs 63.4. firstHand 3: expert a1 88.2 (+146/-22), newcomer a1 76.8 (+135/-50) vs 59.8; 16 s each.
- 00:02 killed my own p4-regular (pid 98536, 139 s in) so chain3 runs first; rerun p4-regular last.
- 00:03 forge orders (strong, confirm[0..200)): chisel first 60.5 (+3/-13 p=0.02) 32 s; dig first (DH third) 58.5 (+14/-28 p=0.04) 43 s. DH first best tried; dev seeds had them level.
- READ.md corrected in place, marked *(check)*: §1.1 overkill, §1.3 wall, §1 footnote confirm numbers, §2 wall-first-fight, DH rows 27-33, lights, footnote run 2, §3 Regular gap/Rubble + footnote, §4 drivelast + footnote, §5 light cost, verdict rewritten + footnote, §6 change 1/2/3/4 notes, Noise 13.5-16, Hard 64-65.5.
- 00:04 owner-line (sim expert + his picks, players-run.ts, Hard, confirm[0..500), 60 s): 2 capped of 500 (page 5), 3 won. Arrivals >4 a fight: strong+owner picks 93/1130 (8.2%), sim expert owner-line 1.8%, strong no-card 0 (max 3).
- 00:05 p4-regular rerun started (bg).
- 00:10 READ.md: Act 1 hand-play note, Stowe 1.75-2.7. To do after p4 Regular: beam-10 strong arm (is the wider search part of the gap?), fill p4 Regular row, re-read runlog folder, commit, push.
- 00:25 p4 Regular confirm[0..500): 97.6 / 35.0 / 0.4 (2 wins), 6 capped, 1221.6 s on 2 threads. beam10 strong (default beam, ore 3, DF, no card): 4.0% (+2/-125), 8 s.
- 00:26 runlog folder re-read: same five delve runs. Final commit + push.
