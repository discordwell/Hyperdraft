# T5 r9 p0 fixer notes

- Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r9/p0/fixer/.
- Read worker.md, brief, three looker reports (rules 1-8, screen S1-S7, first-timer F1-F7), r8 fixer report and notes.
- Late notes read at start: 115 rows LN6..LN367 plus LN383 (new, placed T7). Placed at T5: LN37 LN41 LN42 LN250-LN255 LN354.
- Gate T5.json (at 29dbca7b6): every gate passes; bands counts-explained (big noise 18 of 31, line 24) and dud-census (Double Dare +0.09) fail; growth-use untrusted (no person's run of this build).
- Done (text, lane): Turn It Up's own idle "fewHype" (R1/S2/F1); Words.plainEnd "if you let the cage burst" (S1); content.narration "marked" (S3/F6);
  Starstruck "its hits next turn are a quarter softer" (S4; "move" trips page.look-alike's fate words); Earplugs, The Crowd Goes Wild,
  Megaphone, Spare Key name themselves (S5: events earplugs, wildHype, megaphoneHit, spareKey; forecast "take 6, 1 a bar under Spare Key");
  Squeeze In refused on an empty cage (S6, canPlay); A Hundred Days "for 100 days" on its face and its line (locked n = hundred; F2);
  big noise line "..., the Loud of your cards of Loud 3 or more" (F3); Padlock clause only where bars are left (F4); Stunt Mat spent line (F5).
  Existing tests updated for the words; beast 22 files 484 pass; tsc clean.
- Late notes re-read: 115 rows, unchanged.
- probes-r9.test.ts: 10 text tests, all fail on head b7bf2483c (old-run.sh), pass on the lane. census-routes.test.ts fails with players/census.ts moved away.
- players/census.ts: censusRoutes show (turn_it_up, hype_man, wait_for_it, double_dare, unboxing, crowd_barrier, big_reveal, cool_down) and volume (encore, jump_scare, lights_out, louder, air_horn, wall_of_sound, make_noise) (R4).
- Asks filed to harness: T5-text-title (S7), T5-hand-header (F7).
- Arms (strongest, 200 Hard dev, Nan's thing forced, natural draft): x = Hello Loud 2 (up 4) + Bullhorn on the first big card. x: popper 109, padlock 115, tin 106, padlock+bull 125, popper+bull 122. base: popper 121 (rest pending).
- Done (lane, tentative on the arms): Hello base face(2) up face(4); state bigPlayed replaces loudPlayed, Bullhorn lifts first printed-big card; relic words; value.ts bigTurns for Bullhorn/Popper worth. 17 older tests updated (Hello as the big card -> Lights Out/Jump Scare; Bullhorn rule). probes-r9 R2, R3 added. beast 24 files 495 pass.
- Running arms-g (x2 snapshot): natural x2, studyUpgrades 2/3, removal base 5 (finding 5); bare TC/LoI/LIH/JS/dead (finding 7).
- Late notes re-read: 115 rows, unchanged.
- Paired (natural, forced): x popper-padlock -3.0 [-7.3,+1.3], popper-tin +1.5, padlock-tin +4.5 [+0.2,+8.8]; base popper-padlock -2.0, padlock-tin +8.0. x vs base: popper -6.0 [-11.5,-0.5], padlock -5.0, tin -1.5. Bullhorn on padlock: base +13.0 [+7.4,+18.6] (151 v 125), x +5.0 [+0.8,+9.2]; on popper x +6.5.
- counts-explained run in the lane on x: PASS (big noise stood 34, showed 27 of 24 line; Hype 84/60; dares 46/24). Gate at head: fail 18 of 31.
- x2 natural: 108 of 200, Popper taken 200/200 (worths: popper 3.1, padlock 1.5, tin 1.3). Study: 9 of 336 days off; studyUpgrades 2: 24 of 346, 110 won.
- Synthesis amended: 2.2 (Turn It Up, Popper), 3.1 (big kinds, Bullhorn, Popper), card table Hello 2 and Selfie, 5 (days as told), 8.2 makers/breaks/count, 20.2 row 17.
- soak 6 pass. probes-r9 12 tests all fail on head. Running arms-b (x3: TC 7, LoI 4+3, LIH 6+2, bare).
- Late notes re-read: 115 rows, unchanged.
- x bare: popper 63, padlock 72, tin 62 (looker head bare 115/97/87): Hello at Loud 2 alone took a quarter of the starter's Fright, -5 to -26 points. Rejected.
- z = Hello "Frighten every loose thing 2. Loud 2." (up: scareLoose 2, Loud 4) + Bullhorn first big. Natural: popper 116, padlock 121, tin 115 (all pairs n.s.); vs base -2.5, -2.0, +3.0 n.s. Bare: popper 77 (-19.0 vs head: the Hello lead gone), padlock 88, tin 76. Bullhorn: bare padlock +1.0, popper -0.5; natural padlock +1.5. Adopted z in the lane; undoBounds counts scareLoose (Hello's Fright on the one thing).
- Study: x2 nat 108; studyUpgrades 2: 110 (+1.0 [-0.2,+2.2]), 24/346 reads; 3: 113 (+2.5 [+0.7,+4.3]), 40/354 reads. Taken 3 (content economy, dayOffAction words, map comment, synthesis). Removal at 5: 0 removals, 109 (+0.5): the player never removes; cause the Surprise! is the starter's Fright (free removal +5.5 n.s.).
- counts-explained on z: fail, big noise stood 24, showed 20 (line 24); on x it passed 34/27. Ratio 58% -> 79-83%; band item.
- Block under x: TC9 vs dead +37.5 [+31.7,+43.3]; TC7 vs dead +23.5; TC7 vs TC9 -17.0. Running arms-zb (z bare TC/LoI/LIH/JS, z3 LoI 4+3, LIH 6+2, Bullhorn 5) and a census of Double Dare, Big Reveal, Cool Down with the routes (z2 snapshot, strongest).
- Late notes re-read: 115 rows, unchanged.
- Census (z2, strongest, --cards double_dare,big_reveal,cool_down, with routes): Double Dare pays +0.16 [+0.03,+0.29] (dud cleared); Big Reveal +0.04, Cool Down +0.04 in the bare starter, partners in the Show deck (+0.22, +0.48). Starter wins 41 of 200: the player opened with Popper (worth 3.1), dead with no big card.
- Padlock worth adds what its spared bars save (holds, bursts): 3.4 vs Popper 3.1. z5 (lane): natural 121, opening Padlock 200/200; bare (shop buys) 96.
- Block under z (bare): TC9 +8.5 over JS, LoI 5/4 +7.5, LIH -1.0 (level). z3 LoI 4/3 -6.5 under JS, LIH 6/2 -11 own; z4 TC8 -0.5 vs JS, LoI 4/4 -3.0: taken (TC 8, LoI 4+4). Bullhorn at 3 or 5: +1.5 natural with padlock, n.s.
- Lane checks: card-words, count-twice, act-seams, board-ways, harder-pays, scales-said, scales, contract pass; counts-explained pass (big noise seldom met 23 fights, showed 20). Running every-fight-ends, safe-wait, boss-threatens, far-stronger.
- beast 24 files 500 tests pass; probes-r9 14 tests all fail on head.
- Late notes re-read: 115 rows, unchanged.
- Report written: run/results/T5/r9/p0/fixer.md. every-fight-ends pass (1,521), boss-threatens pass, far-stronger pass, safe-wait undecided (elite 5 fights). probes-r9 15 fail on head. Late notes at the last read: 115 rows, LN6..LN367 and LN383.
