# Delve!, build 7345841d6: the Lode decks as each fight opened

Runs of 22 December on Hard by the strongest test player held to the Lode kind (its cards always taken, the other kinds' never), on starts 2000003 and every seventh seed after it: 44 as it plays, and the first 20 again looking one turn ahead. What each run holds as each fight opens was written as it was played.

A line a run: `seed`, `result`, `act`, `fights`; a fight: `act`, `day`, `case`, `name`, `tier`, `health`, `maxHealth`, `gold`, `relics` and `deck` as it opens, then `left` (0: it ended the run), `turns`, `won`; `toHits`, `pastBlock` and `healed` say how the health went where they were written: to hits, to a loss Block does not stop, and what came back. In a deck each `+` is one tier above the plain card a run begins with.

| player | runs | won | lost in act 1, 2, 3 |
|---|---|---|---|
| Ore forced (`lode.jsonl`) | 44 | 10 | 5, 12, 17 |
| Ore forced, by the player that looks one turn ahead (`lode-ahead.jsonl`) | 20 | 3 | 3, 6, 8 |

## The rooms asked for

| room | met | ended | health in | cost | to hits | to what Block does not stop | turns |
|---|---|---|---|---|---|---|---|
| The Keystone | 32 | 11 | 40 | 21.7 | 21.7 | 0.0 | 3.7 |
| The King | 17 | 4 | 57 | 21.2 | 21.2 | 0.0 | 4.5 |
| The Lamp-thief | 19 | 5 | 42 | 28.0 | 28.0 | 0.0 | 5.4 |

To hits and to what Block does not stop are known of 593 of the 593 fights, so the two need not add up to the cost. Over all of them:

| kind of room | fights | to hits | to what Block does not stop | of that, to end the fight on turn 1 |
|---|---|---|---|---|
| ordinary | 332 | 4740 | 0 | 0 |
| hard | 142 | 2842 | 0 | 0 |
| last | 119 | 2055 | 0 | 0 |

## The Keystone

32 met it; came with 40 of 70 health, left with 18, in 3.7 turns; ended 11; 23 cards, 15.0 of them better, 4.9 trophies, 87 money; 21.7 health to hits and 0.0 to what Block does not stop a fight (32 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Ore forced | 2000087 | 64, **ended** | 64, 0 | 3 | 85 | loudhammer, hobnails, heavypack, frostwedge, crook | 3 brace+, burst, burst+, burst+++, cavein, chisel+++, claimcairn, claimcairn++, crust+++, drill++, echo+, lode+, mattock+++, motherlode, pick+++, 6 rubble, shake+, spit, spit++, swing+++, wall, wall+++ |
| Ore forced | 2000171 | 50, **ended** | 50, 0 | 3 | 88 | mallet, sunstone, crook, gloves, bargain, loudhammer | 2 brace++, burst+, cairn, chisel+++, doubleshift, follow, gad, gap, hail++, hush++, mattock+++, 2 paydirt++, pick+++, prop++, prospector+, rubble, shake++, wall, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000129 | 47, **ended** | 47, 0 | 7 | 74 | crackedbell, ropebell, heavypack, wedgebag, masonplumb | 2 brace++, burst, chisel++, dowsing, drill+++, 2 follow, mattock+++, paydirt, 2 pick++, 5 rubble, shim++, wall++ |
| Ore forced | 2000206 | 44, **ended** | 44, 0 | 3 | 41 | strap, heavyhammer, oresack, sunstone, hobnails | 3 brace++, chisel++, claimcairn+++, dazzle++, getbehind, hush, hush+, 2 hush++, lode, lode+, paydirt+, 3 pick+++, prop++, prospector++, rubble, wall++ |
| Ore forced | 2000094 | 32, **ended** | 32, 0 | 3 | 69 | saddle, heavypack, dovetail, frostwedge | ambush++, 3 brace+++, burst++, burst+++, cavein, chisel+++, 2 dowsing++, lode, motherlode, muffle+, muffle+++, pick+++, prospector+, prospector++, 7 rubble, shake+++, shim, shim++, wall+++ |
| Ore forced, by the player that looks one turn ahead | 2000059 | 28, **ended** | 28, 0 | 3 | 60 | crackedbell, masonplumb, pocketmirror, saltpouch, heavypack, colours, felt | brace, brace+, brace++, chisel++, claimcairn+, drill, follow++, hatchet, mattock+++, muffle++, peg, 3 pick+++, prop++, 3 rubble, spit, temper, 2 wall++ |
| Ore forced, by the player that looks one turn ahead | 2000108 | 26, **ended** | 26, 0 | 2 | 172 | vest, bargain, box, heavypack | 2 brace++, burst++, cavein++, chisel+++, claimcairn++, 2 dowsing++, drill++, lode, mattock+++, paydirt++, 2 pick+++, 3 rubble, shake++, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000038 | 23, **ended** | 23, 0 | 2 | 113 | hardhat, heavypack, bellows, crock | adze, ambush++, auger, barrow+, brace+, 2 brace++, chisel+++, claimcairn, claimcairn+, doubleshift, doubleshift+, drill++, grain+++, mattock+++, 2 pick+++, 7 rubble, shim+, spit, temper, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000094 | 19, **ended** | 19, 0 | 3 | 69 | saddle, heavypack, dovetail, frostwedge | ambush++, 3 brace+++, burst+, burst+++, cavein, chisel+++, 2 dowsing++, lode, motherlode, muffle+, muffle+++, pick+++, prospector+, prospector++, 7 rubble, shake++, shim, shim++, wall+++ |
| Ore forced, by the player that looks one turn ahead | 2000101 | 14, **ended** | 14, 0 | 2 | 62 | mossy, sunstone, heavypack, feltboots | ambush++, 2 brace, brace+, chisel+++, claimcairn++, drawedge, follow, hail++, kit, mattock+++, muffle++, paydirt, peg, pick+++, prospector++, 3 rubble, tailings, temper, wall+++, wind++ |
| Ore forced | 2000136 | 13, **ended** | 13, 0 | 3 | 185 | crackedbell, heavyhammer, gloves, heavypack, plumb | 2 brace, brace+, chisel+++, echo, gap+, hatchet, hush++, lode+++, mattock+++, motherlode, motherlode++, pick+++, 3 rubble, tailings, temper, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000087 | 51, 1 | 50, 0 | 3 | 85 | loudhammer, hobnails, heavypack, frostwedge, crook | 2 brace+, brace++, 2 burst+, burst+++, cavein, chisel+++, claimcairn+, claimcairn++, crust+++, drill+, echo+, lode+, mattock+++, motherlode, pick+++, 6 rubble, shake+, spit, spit++, swing+++, wall, wall+++ |
| Ore forced | 2000255 | 70, 23 | 47, 0 | 5 | 57 | hardhat, heavypack, pocketmirror, listening, frostwedge | auger, 3 brace++, burst, chisel+++, follow, gad, gap++, hush, lode+, longshift, mattock+++, muffle++, muffle+++, peg, prop++, prospector++, 7 rubble, spit, wall++ |
| Ore forced | 2000150 | 62, 21 | 41, 0 | 4 | 100 | bottomless, tooth, felt, sunstone, mallet | auger++, barrow+++, 2 brace++, brace+++, 3 burst++, cairn, chisel+++, claimcairn++, 2 follow++, hail, lode, mattock+++, peg+++, rubble, shim, shim+, tailings+++, wall+++ |
| Ore forced | 2000108 | 50, 20 | 30, 0 | 2 | 172 | vest, bargain, box, heavypack | 2 brace++, burst++, cavein++, chisel++, claimcairn++, 2 dowsing++, drill++, lode, mattock+++, paydirt++, 2 pick+++, 3 rubble, shake++, wall++ |
| Ore forced | 2000192 | 44, 20 | 24, 0 | 4 | 78 | felt, heavyhammer, hobnails, listening, frostwedge | 3 brace++, cart++, chisel++, digin++, doubleshift++, dowsing++, glowworm++, hail++, lightroom++, lode+, luckyfind++, mattock+++, 2 muffle++, peg++, prospector++, rubble, 2 shake+++, wall++ |
| Ore forced | 2000129 | 40, 17 | 23, 0 | 7 | 74 | crackedbell, ropebell, heavypack, wedgebag, masonplumb | brace, brace++, burst, chisel++, dowsing, drill+++, 2 follow, mattock+++, paydirt, 2 pick++, 5 rubble, shim++, wall++ |
| Ore forced | 2000143 | 44, 21 | 23, 0 | 2 | 128 | crock, sunstone, crook, colours, masonplumb, dovetail | ambush+, aside, auger+, 3 brace++, burst++, cavein, chisel+++, claimcairn+++, crust+++, dowsing++, drill++, echo++, gap++, hush+, mattock+++, muffle+++, paydirt, rubble, swing+++, tailings, wall, wall+++, weakspot++ |
| Ore forced | 2000101 | 24, 5 | 19, 0 | 5 | 62 | mossy, sunstone, heavypack, feltboots | ambush++, 2 brace, brace+, chisel+++, claimcairn++, drawedge, follow, hail++, kit, mattock+++, muffle++, paydirt, peg, pick+++, prospector++, 3 rubble, tailings, temper, wall+++, wind++ |
| Ore forced, by the player that looks one turn ahead | 2000031 | 31, 12 | 19, 0 | 2 | 68 | colours, sunstone, annex, oresack | 3 brace+++, 2 burst+++, cart+++, cavein+++, chisel+++, drill+++, 2 follow+++, gap+++, mattock+++, pick+++, prospector+++, rubble, shim+++, tailings+++, wall+++ |
| Ore forced | 2000045 | 70, 52 | 18, 0 | 1 | 67 | hobnails, apron, heavypack, wedgebag, crackedbell, bargain | brace+, 2 brace++, burst+, burst++, chisel++, follow+, gap++, getbehind, grain, lamp+, mattock+++, pick++, pick+++, prospector, prospector++, 7 rubble, wall++, weakspot |
| Ore forced | 2000269 | 45, 27 | 18, 0 | 7 | 57 | cloth, file, oldapron, heavypack, wedgebag | auger, 2 brace+, brace++, chisel+++, dowsing++, echo++, glowworm, lode+, longshift, mattock+++, paydirt, 2 pick+++, prospector, 2 rubble, tailings, wall+++ |
| Ore forced | 2000227 | 18, 7 | 11, 0 | 14 | 55 | colours, ropebell, sunstone, heavypack, coldchisel | auger+++, 3 brace+++, 2 burst+++, 2 cart+++, chisel+++, 2 claimcairn+++, dowsing+++, hush+++, lode++, mattock+++, paydirt+++, pick+++, 3 rubble, shake++, shake+++, tailings+++, wall+++ |
| Ore forced, by the player that looks one turn ahead | 2000136 | 15, 4 | 11, 0 | 8 | 185 | crackedbell, heavyhammer, gloves, heavypack, plumb | 2 brace, brace++, chisel+++, echo, gap+, hatchet, hush++, lode+++, mattock+++, motherlode, motherlode++, pick+++, 3 rubble, tailings, temper, wall++ |
| Ore forced | 2000003 | 55, 55 | 0, 0 | 2 | 81 | apron, doublehook, everlit, feltboots, sunstone, dovetail | auger++, brace++, 2 brace+++, burst++, cavein++, chisel+++, crust+, dowsing++, drill++, follow++, lamp, lode, mattock+++, pick+++, prospector+, prospector+++, rubble, shake++, 2 tailings++, wall+++, weakspot++ |
| Ore forced | 2000010 | 38, 38 | 0, 0 | 2 | 118 | crock, masonplumb, heavypack, apron | brace+, 2 brace+++, cavein, chisel+++, dowsing+, drawedge, lode++, longshift+, muffle++, muffle+++, paydirt+++, pick+++, prospector+++, 3 rubble, spit++, temper, wall+++ |
| Ore forced | 2000157 | 19, 19 | 0, 0 | 3 | 79 | pocketmirror, file, masonplumb, gloves, heavypack, echostone | ambush+++, auger++, 3 brace++, chisel+++, dazzle++, dowsing, gad++, gap, lightroom, mattock+++, muffle, paydirt++, pick+++, prospector, prospector+, 3 rubble, spit, tailings++, tailings+++, wall++ |
| Ore forced | 2000220 | 43, 43 | 0, 0 | 4 | 31 | listening, sunstone, heavypack, crock | ambush, brace, 2 brace++, chisel+++, dazzle+++, dowsing+, follow, lightroom, longshift, mattock+++, motherlode++, paydirt+, prospector++, 3 rubble, shim+, tailings+, wall+++ |
| Ore forced | 2000262 | 38, 38 | 0, 0 | 3 | 69 | mallet, bargain, stamp, oresack, annex, hobnails | 2 brace++, brace+++, burst++, cairn, cart++, chisel+++, 2 claimcairn++, dowsing++, drill++, glowworm++, hail+++, hush+++, lightroom++, lode+, 2 longshift++, mattock+++, muffle++, 2 pick+++, prospector++, rubble, wall+++ |
| Ore forced | 2000304 | 70, 70 | 0, 0 | 2 | 3 | felt, mossy, doublehook, tooth, heavypack | 2 brace++, 2 burst++, chisel+++, drill+++, echo+, longshift, longshift+, prospector, 2 rubble, shake+, shim, shim+++, tailings, tailings++, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000003 | 66, 66 | 0, 0 | 2 | 81 | apron, doublehook, everlit, feltboots, sunstone, dovetail | auger++, 3 brace+++, burst++, cavein++, chisel+++, crust+, dowsing++, drill++, follow++, lamp, lode, mattock+++, pick+++, prospector+, prospector+++, rubble, shake++, 2 tailings++, wall+++, weakspot++ |
| Ore forced, by the player that looks one turn ahead | 2000010 | 17, 17 | 0, 0 | 1 | 118 | crock, masonplumb, heavypack, apron | brace++, 2 brace+++, cavein, chisel+++, dowsing++, drawedge++, lode++, longshift+, muffle++, muffle+++, paydirt+++, pick+++, prospector+++, 3 rubble, spit++, temper, wall+++ |

## The King

17 met it; came with 57 of 70 health, left with 36, in 4.5 turns; ended 4; 24 cards, 17.2 of them better, 5.4 trophies, 65 money; 21.2 health to hits and 0.0 to what Block does not stop a fight (17 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Ore forced | 2000010 | 70, **ended** | 70, 0 | 7 | 30 | crock, masonplumb, heavypack, apron | 3 brace+++, cavein, chisel+++, dowsing+, drawedge, lode++, longshift+, longshift++, muffle++, muffle+++, paydirt+++, prospector+++, 4 rubble, spit++, temper, wall+++ |
| Ore forced | 2000269 | 60, **ended** | 60, 0 | 6 | 74 | cloth, file, oldapron, heavypack, wedgebag | auger, brace++, 2 brace+++, chisel+++, dowsing++, echo++, glowworm, lode+, longshift, mattock+++, paydirt, 2 pick+++, prospector, 3 rubble, tailings, wall+++ |
| Ore forced | 2000108 | 53, **ended** | 53, 0 | 7 | 27 | vest, bargain, box, heavypack | auger+++, 2 brace++, burst++, cavein++, chisel+++, claimcairn++, claimcairn+++, 2 dowsing++, drill++, lode, mattock+++, paydirt++, peg+++, pick+++, 4 rubble, shake++, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000136 | 37, **ended** | 37, 0 | 6 | 40 | crackedbell, heavyhammer, gloves, heavypack, plumb | brace, brace+, brace+++, chisel+++, echo, gap+, hatchet, hush++, lode+++, mattock+++, motherlode, motherlode++, peg+++, prospector+++, 4 rubble, tailings, temper, wall+++ |
| Ore forced | 2000003 | 67, 10 | 57, 0 | 7 | 92 | apron, doublehook, everlit, feltboots, sunstone, dovetail | auger++, 3 brace+++, burst++, cavein++, chisel+++, crust+, dowsing++, drill++, follow++, lamp, lode, mattock+++, pick+++, prospector+, prospector+++, rubble, shake++, swing+++, 2 tailings++, wall+++ |
| Ore forced | 2000255 | 68, 36 | 32, 0 | 7 | 106 | hardhat, heavypack, pocketmirror, listening, frostwedge, apron | auger, barrow+++, 3 brace+++, burst, chisel+++, follow, gad, gap++, hush, lode+, longshift, mattock+++, muffle++, muffle+++, peg, prop++, prospector++, 9 rubble, shake+++, spit, wall+++ |
| Ore forced, by the player that looks one turn ahead | 2000003 | 70, 49 | 21, 0 | 6 | 92 | apron, doublehook, everlit, feltboots, sunstone, dovetail | auger++, 3 brace+++, burst+++, cavein++, chisel+++, crust+, dowsing++, drill++, follow++, lamp, lode, mattock+++, pick+++, prospector+, prospector+++, rubble, shake++, swing+++, 2 tailings++, wall+++ |
| Ore forced | 2000227 | 40, 25 | 15, 0 | 4 | 67 | colours, ropebell, sunstone, heavypack, coldchisel | auger+++, 3 brace+++, 2 burst+++, 2 cart+++, chisel+++, 2 claimcairn+++, dowsing+++, hush+++, lode++, mattock+++, paydirt+++, pick+++, 4 rubble, 2 shake+++, 2 tailings+++, wall+++ |
| Ore forced, by the player that looks one turn ahead | 2000031 | 45, 30 | 15, 0 | 3 | 11 | colours, sunstone, annex, oresack | 3 brace+++, 2 burst+++, cart+++, cavein+++, chisel+++, drill+++, 2 follow+++, gap+++, longshift+++, mattock+++, prospector+++, rubble, salt+++, shim+++, tailings+++, wall+++ |
| Ore forced | 2000045 | 64, 64 | 0, 0 | 2 | 6 | hobnails, apron, heavypack, wedgebag, crackedbell, bargain | brace+, 2 brace++, burst+, burst++, chisel+++, follow+, gap++, getbehind, grain, mattock+++, motherlode+++, 2 pick+++, prospector, prospector++, 8 rubble, wall++, weakspot |
| Ore forced | 2000143 | 70, 70 | 0, 0 | 2 | 182 | crock, sunstone, crook, colours, masonplumb, dovetail, pocketmirror | ambush+, aside, auger+, 3 brace+++, 2 burst++, cavein, chisel+++, claimcairn+++, crust+++, dowsing++, drill++, drill+++, echo++, gap++, hush+, mattock+++, muffle+++, paydirt, rubble, swing+++, tailings, wall, wall+++, weakspot++ |
| Ore forced | 2000150 | 54, 54 | 0, 0 | 2 | 36 | bottomless, tooth, felt, sunstone, mallet | auger++, barrow+++, 3 brace+++, 2 burst++, burst+++, cairn, chisel+++, claimcairn++, drill+++, 2 follow++, hail, lode, peg+++, rubble, shake+++, shim, shim+, tailings+++, wall+++ |
| Ore forced | 2000157 | 34, 34 | 0, 0 | 6 | 125 | pocketmirror, file, masonplumb, gloves, heavypack, echostone, splitting | 2 ambush+++, auger++, 2 brace++, brace+++, chisel+++, dazzle+++, dowsing, gad++, gap, lightroom, mattock+++, muffle, paydirt++, pick+++, prospector, prospector+, 5 rubble, spit, tailings++, tailings+++, wall+++ |
| Ore forced | 2000192 | 51, 51 | 0, 0 | 3 | 126 | felt, heavyhammer, hobnails, listening, frostwedge, wedgebag | 3 brace+++, cart++, chisel+++, digin++, doubleshift++, dowsing++, glowworm+++, hail++, hail+++, lightroom+++, lode+, luckyfind++, mattock+++, 2 muffle++, paydirt++, peg++, prospector++, rubble, 2 shake+++, wall+++ |
| Ore forced | 2000262 | 70, 70 | 0, 0 | 2 | 11 | mallet, bargain, stamp, oresack, annex, hobnails | brace++, 2 brace+++, burst++, burst+++, cairn, cart++, chisel+++, 2 claimcairn++, dowsing++, drill++, glowworm++, hail+++, hush+++, lightroom++, lode+, 2 longshift++, mattock+++, muffle++, peg+++, pick+++, prospector++, rubble, wall+++ |
| Ore forced | 2000304 | 70, 70 | 0, 0 | 2 | 46 | felt, mossy, doublehook, tooth, heavypack, saddle | 2 brace+++, burst++, burst+++, chisel+++, crust++, drill+++, echo+, longshift, longshift+, prospector, 4 rubble, shake+, shim, 2 shim+++, tailings, tailings++, wall+++ |
| Ore forced, by the player that looks one turn ahead | 2000010 | 54, 54 | 0, 0 | 4 | 30 | crock, masonplumb, heavypack, apron | brace++, 2 brace+++, cavein, chisel+++, dowsing++, drawedge++, lode++, longshift+, longshift++, muffle++, muffle+++, paydirt+++, prospector+++, 4 rubble, spit++, temper, wall+++ |

## The Lamp-thief

19 met it; came with 42 of 70 health, left with 14, in 5.4 turns; ended 5; 22 cards, 14.6 of them better, 4.1 trophies, 59 money; 28.0 health to hits and 0.0 to what Block does not stop a fight (19 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Ore forced | 2000220 | 59, **ended** | 59, 0 | 12 | 43 | listening, sunstone, heavypack, crock | ambush, brace, brace++, brace+++, chisel+++, dazzle+++, dowsing+, follow, lightroom, longshift, mattock+++, motherlode++, paydirt+, prospector++, 4 rubble, shim+, tailings+, wall+++ |
| Ore forced | 2000276 | 26, **ended** | 26, 0 | 2 | 69 | splitting, bargain, bottomless | auger, brace, brace+, brace++, chisel+++, claimcairn, claimcairn++, doubleshift, echo++, follow, follow+, lamp, lightroom, mattock+++, paydirt+, peg, 2 pick+++, prospector++, rubble, shake+, wall++, wall+++ |
| Ore forced | 2000031 | 24, **ended** | 24, 0 | 3 | 40 | colours, sunstone, annex | 3 brace+++, 2 burst+++, cart+++, cavein+, chisel+++, drill+++, 2 follow+++, gap, mattock+++, pick+++, prospector+++, rubble, shim+++, tailings++, wall+++ |
| Ore forced | 2000059 | 16, **ended** | 16, 0 | 2 | 27 | crackedbell, masonplumb, pocketmirror, saltpouch, heavypack, colours | 3 brace, chisel++, claimcairn+, drill, follow++, hatchet, mattock+++, muffle++, peg, 2 pick++, pick+++, prop++, 2 rubble, spit, temper, 2 wall++ |
| Ore forced | 2000248 | 15, **ended** | 15, 0 | 3 | 30 | gloves, sunstone, mossy, bellows | barrow++, 3 brace++, chisel++, claimcairn, claimcairn+, claimcairn+++, gad, ineyes, lamp, lightroom, mattock+++, paydirt, pick++, prop++, rubble, tailings, 2 tailings++, tailings+++, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000101 | 66, 2 | 64, 0 | 8 | 27 | mossy, sunstone, heavypack | ambush++, 2 brace, brace+, chisel++, claimcairn++, drawedge, follow, hail++, kit, mattock+++, muffle++, paydirt, peg, pick+++, prospector++, 2 rubble, tailings, temper, wall++, wind++ |
| Ore forced | 2000227 | 60, 6 | 54, 0 | 12 | 30 | colours, ropebell, sunstone, heavypack | auger++, 2 brace++, brace+++, 2 burst++, 2 cart++, chisel+++, 2 claimcairn++, dowsing+++, hush+++, lode++, mattock+++, paydirt++, pick+++, 2 rubble, 2 shake++, tailings+++, wall+++ |
| Ore forced | 2000101 | 65, 12 | 53, 0 | 8 | 27 | mossy, sunstone, heavypack | ambush++, 2 brace, brace+, chisel++, claimcairn++, drawedge, follow, hail++, kit, mattock+++, muffle++, paydirt, peg, pick+++, prospector++, 2 rubble, tailings, temper, wall++, wind++ |
| Ore forced | 2000136 | 47, 1 | 46, 0 | 7 | 154 | crackedbell, heavyhammer, gloves, heavypack | 2 brace, brace+, chisel++, echo, gap+, hatchet, hush++, lode+++, mattock+++, motherlode, motherlode++, pick++, 2 rubble, tailings, temper, wall++ |
| Ore forced | 2000262 | 70, 26 | 44, 0 | 5 | 44 | mallet, bargain, stamp, oresack, annex | 3 brace++, burst++, cairn, cart++, chisel++, 2 claimcairn++, dowsing++, drill++, glowworm++, hush+++, lightroom++, lode+, 2 longshift++, mattock+++, muffle++, pick++, pick+++, prospector++, rubble, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000136 | 47, 3 | 44, 0 | 7 | 154 | crackedbell, heavyhammer, gloves, heavypack | 2 brace, brace++, chisel++, echo, gap+, hatchet, hush++, lode+++, mattock+++, motherlode, motherlode++, pick++, 2 rubble, tailings, temper, wall++ |
| Ore forced | 2000143 | 54, 28 | 26, 0 | 3 | 98 | crock, sunstone, crook, colours, masonplumb | ambush+, aside, auger+, 3 brace++, burst++, cavein, chisel++, claimcairn+++, dowsing++, drill++, echo++, gap++, hush+, mattock+++, muffle+++, paydirt, rubble, swing++, tailings, wall, wall++, weakspot++ |
| Ore forced | 2000157 | 32, 7 | 25, 0 | 8 | 44 | pocketmirror, file, masonplumb, gloves, heavypack | ambush+++, auger++, 3 brace++, chisel++, dazzle++, dowsing, gad++, gap, lightroom, mattock+++, muffle, paydirt++, pick++, prospector, prospector+, 2 rubble, spit, tailings++, tailings+++, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000038 | 32, 11 | 21, 0 | 2 | 83 | hardhat, heavypack, bellows | adze, ambush++, auger, barrow+, brace+, 2 brace++, chisel++, claimcairn, claimcairn+, doubleshift, doubleshift+, drill++, mattock+++, 2 pick++, 6 rubble, shim+, spit, temper, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000031 | 34, 19 | 15, 0 | 13 | 40 | colours, sunstone, annex | 3 brace+++, 2 burst+++, cart+++, cavein, chisel+++, drill++, 2 follow+++, gap, mattock+++, pick+++, prospector+++, rubble, shim+++, tailings++, wall+++ |
| Ore forced | 2000087 | 52, 52 | 0, 0 | 1 | 57 | loudhammer, hobnails, heavypack, frostwedge | 3 brace+, burst, burst+, burst+++, cavein, chisel++, claimcairn, claimcairn++, drill++, echo+, lode+, mattock+++, motherlode, pick+++, 5 rubble, shake+, spit, spit++, swing+++, wall++ |
| Ore forced | 2000150 | 50, 50 | 0, 0 | 1 | 72 | bottomless, tooth, felt, sunstone | auger++, barrow+++, 3 brace++, 3 burst++, chisel++, claimcairn++, 2 follow++, hail, lode, mattock+++, peg+++, rubble, shim, shim+, tailings+++, wall++ |
| Ore forced, by the player that looks one turn ahead | 2000059 | 16, 16 | 0, 0 | 4 | 27 | crackedbell, masonplumb, pocketmirror, saltpouch, heavypack, colours | brace, brace+, brace++, chisel++, claimcairn+, drill, follow++, hatchet, mattock+++, muffle++, peg, 2 pick++, pick+++, prop++, 2 rubble, spit, temper, 2 wall++ |
| Ore forced, by the player that looks one turn ahead | 2000087 | 39, 39 | 0, 0 | 2 | 57 | loudhammer, hobnails, heavypack, frostwedge | 3 brace+, 2 burst+, burst+++, cavein, chisel+++, claimcairn+, claimcairn++, drill+, echo+, lode+, mattock+++, motherlode, pick+++, 5 rubble, shake+, spit, spit++, swing+++, wall++ |

## Every room

| act | room | tier | met | came with | cost | to hits | to what Block does not stop | turns | ended |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Great Tor | boss | 60 | 69 | 17.5 | 17.8 | 0.0 | 5.5 | 4 |
| 1 | The Ice Cave | elite | 35 | 66 | 17.0 | 17.3 | 0.0 | 3.4 | 4 |
| 1 | The Stone Ring | elite | 33 | 67 | 11.5 | 11.5 | 0.0 | 3.4 | 0 |
| 1 | More Rocks | normal | 2 | 70 | 17.5 | 17.5 | 0.0 | 3.0 | 0 |
| 1 | Wolves at the Door | normal | 20 | 70 | 13.5 | 13.5 | 0.0 | 4.0 | 0 |
| 1 | The Burrow | normal | 2 | 70 | 13.0 | 13.0 | 0.0 | 2.0 | 0 |
| 1 | Caught Out | normal | 3 | 70 | 7.3 | 7.3 | 0.0 | 4.0 | 0 |
| 1 | Straight Down | normal | 3 | 63 | 5.7 | 5.7 | 0.0 | 2.7 | 0 |
| 1 | Under the Floor | normal | 25 | 70 | 5.6 | 5.6 | 0.0 | 3.9 | 0 |
| 1 | Walking Rocks | normal | 19 | 70 | 3.6 | 3.6 | 0.0 | 4.1 | 0 |
| 1 | Bluesilver | normal | 1 | 70 | 3.0 | 3.0 | 0.0 | 4.0 | 0 |
| 1 | The Lone Rock | normal | 4 | 69 | 2.8 | 2.8 | 0.0 | 2.0 | 0 |
| 1 | An Old Tunnel | normal | 62 | 63 | 2.7 | 2.7 | 0.0 | 4.0 | 0 |
| 2 | The Mason | boss | 42 | 64 | 14.7 | 15.0 | 0.0 | 4.3 | 4 |
| 2 | The Foreman | elite | 21 | 57 | 28.6 | 29.7 | 0.0 | 4.2 | 4 |
| 2 | The Thing in the Lake | elite | 20 | 58 | 23.3 | 23.9 | 0.0 | 5.7 | 3 |
| 2 | The Horn-blower | normal | 2 | 68 | 46.0 | 46.0 | 0.0 | 5.0 | 1 |
| 2 | The Shell-Beast | normal | 4 | 67 | 35.0 | 35.0 | 0.0 | 3.5 | 2 |
| 2 | Glow Moss | normal | 1 | 60 | 30.0 | 30.0 | 0.0 | 4.0 | 0 |
| 2 | Out of the Lake | normal | 19 | 69 | 28.6 | 29.5 | 0.0 | 4.0 | 1 |
| 2 | The Scaffold | normal | 2 | 56 | 20.5 | 20.5 | 0.0 | 1.5 | 0 |
| 2 | Watch on the Shelf | normal | 14 | 70 | 16.4 | 16.4 | 0.0 | 4.4 | 0 |
| 2 | The Still Lake | normal | 1 | 26 | 15.0 | 15.0 | 0.0 | 4.0 | 0 |
| 2 | Crawlers | normal | 23 | 69 | 11.3 | 11.3 | 0.0 | 4.1 | 1 |
| 2 | Marl's Lamp | normal | 46 | 56 | 8.4 | 8.8 | 0.0 | 3.8 | 2 |
| 2 | Shell and Eel | normal | 3 | 70 | 0.0 | 0.0 | 0.0 | 3.0 | 0 |
| 3 | The King | boss | 17 | 57 | 21.2 | 21.2 | 0.0 | 4.5 | 4 |
| 3 | The Lamp-thief | elite | 19 | 42 | 28.0 | 28.0 | 0.0 | 5.4 | 5 |
| 3 | The Shield-bearer | elite | 14 | 41 | 16.2 | 16.2 | 0.0 | 2.9 | 3 |
| 3 | The Miners | normal | 12 | 69 | 48.1 | 48.1 | 0.0 | 3.8 | 1 |
| 3 | Stone Hounds | normal | 1 | 45 | 45.0 | 45.0 | 0.0 | 2.0 | 1 |
| 3 | A Dry Fountain | normal | 4 | 60 | 40.2 | 40.2 | 0.0 | 6.0 | 0 |
| 3 | A Mender at the Wall | normal | 8 | 68 | 39.9 | 39.9 | 0.0 | 4.5 | 0 |
| 3 | The Horn Hall | normal | 1 | 70 | 38.0 | 38.0 | 0.0 | 3.0 | 0 |
| 3 | The Keystone | normal | 32 | 40 | 21.7 | 21.7 | 0.0 | 3.7 | 11 |
| 3 | Lamp-eaters | normal | 18 | 69 | 20.9 | 20.9 | 0.0 | 2.7 | 0 |
