20:37 begun; worktree ~/wt/bosses made from pelagic/screen b78f8c178
- 20:38 pelagic/hunts-2 791ba8f25 (Act 2's five, one frame richer: now, figure, heeds, forms by turn, takenWhole) merged into mine before I build: my three words go on top of it. It lands before me; if not, mine carries it.
- Read together: the three ask three things (Broadbill: who stands LAST in a line and on which turn; Glim: who strikes and when all at once; Carmine: what small thing she lays down each turn). No two the same, none is one of the nineteen (nearest: the Seal's one great blow for Glim, the Swallower's biggest for Carmine). They share one engine piece: a TURNING POINT, from the turn after which other turns come, the last again and again, each 1 stronger. So one mechanism (`then`), three words (sword, mouth, smallest).

## 21:05 where it stands (bosses' builder)
- Built whole on pelagic/bosses (hunts-2 74d996375 and pelagic/screen merged in; three typechecks clean, 1409 of 1410 rules' tests, the one mended after): rule, forecast, plate, log, observe, wiki, value.ts, rules.md, cases in test/own.test.ts.
- Tool: ~/coordinator/boss-tools/real.ts and boss.sh: the bosses against the 78 decks the strongest player's 30 Hard runs brought to them (decks30.json: what was in the fight, 22 cards, by who stayed home as the run ended). `strong` = that same player in a fight (turn search, 50000 steps). The old bosses took 18.5 / 16.8 / 19.6 of her with these decks.
- Running since 20:57: strong on 0dd2ca4b2, boss-1 and 2 on w4, boss-3 on w1; looks on w3 (Hard twice a deck, Regular once).

## 22:15 landed (bosses' builder): pelagic/screen 2871a0047, here and on origin
- Final data (content/foes.ts, Hard's numbers): Broadbill 66 health, three strikes 2-2-1 once the sword is broken, each turn 1 stronger. Auntie Glim 96, light out at 70. Carmine 100, then 130 and 10 for each of his pack, three heavy 5s once risen (each 1 stronger a turn, his meals on top).
- Hard, decks30.json, +- one standard error. Strong (turn search, 50000 steps): Broadbill 16.1 +-1.7 (56 fights, all won, 7.8 turns); Glim 30.2 +-3.1 (52, 50 won, 8.8); Carmine 39.2 +-4.1 (48, 37 won, 9.2). By looks (greedy): 31.4 +-2.5 (56, 53 won); 49.8 +-3.2 (52, 41 won); 67.0 +-3.2 (48, 18 won). The old three with the same decks: strong's own runs 18.5 / 16.8 / 19.6, looks 46.1 / 45.6 / 60.7.
- What moved the numbers: Broadbill's third strike (2-2-2: 23.9; 2-1-1: 13.7), not his health (66, 60, 54 alike). Carmine's second body, not his first (150/90 32.7, 140/110 32.0, 125/125 30.7, 100/130 39.2, 115/140 41.0, 100/150 42.7, 110/160 47.3). Glim's health and where the light goes out (115/85: 51.0).
- All fights begin at 80 health. A run comes to Carmine with less: then he ends more of them than 11 of 48.
- The search breaks Broadbill's sword on turn 3 nearly always; by hand waiting a turn was worth 10 health. So strong's number for him is an upper bound for a player who reads the plate.
- `later` stands on no page yet (view.hunter.own.later). boss.sh and real.ts measure any commit; FOES in the environment works only with a scratch commit that reads it (ae7b3c36f).
- 22:47 after landing: starter against Carmine 0 of 24 (strong, Hard). Builds, three fights each, strong, Hard: Broadbill vent 10 7 5, bones 14 0 5, gulp 10 13 6, shoal 20 3 12, rise 5 0 3; Glim vent 21 22 0, bones 42 1 37, gulp 11 17 39, shoal 73 41 47, rise 13 14 33; Carmine late: vent 0 51 0, bones 52 47 51, gulp 18 31 80L, rise 11 21 7, shoal 68 52 40. No build is shut off; Shoal pays most to Glim and Carmine.
- Regular: strong 13.2 +-3.4 (27 of 28), 18.8 +-3.8 (26 of 26), 24.4 +-5.2 (22 of 24); looks 19.7 +-4.3 (26 of 28), 35.5 +-4.0 (25 of 26), 56.7 +-5.4 (13 of 24).
- The players' first 23 runs on 2871a0047 (lead, 22:41): 13 won, Carmine 48 health and ended 9 of 22, Glim 27 and 1, Broadbill 11 and none. The lead has the numbers of boss-1 and boss-3 now.
- 22:48 pelagic/screen is 74a4d1495 with the mended test of a full water.

# The maker of the three bosses, from 00:18 UTC 23 December (addendum 66)
- 00:20 begun in ~/wt/bosses on c18f6ae2d (= pelagic/screen). Worst first: the players' faults (B1-6, G1-7, C1-7, the page's P1), then numbers and turning points: Broadbill's frenzy is milder than his sword; Glim's mouth never frightens; Carmine's second body is the same turn each time.
