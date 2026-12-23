# Delve!, build c6684d0e7: the strongest player's decks as each fight opened

Thirty runs of 23 December on Hard by the strongest test player on the build c6684d0e7, on starts 2003643 and every seventh seed after it. It looks ahead before it ends a turn (`--bot t2 --ahead 8,8,300,3 --draft trials`) and sees only what a player sees. 15 of the 30 were won. The rooms listed first are the ones being tuned.

A line a run: `seed`, `result`, `act`, `fights`; a fight: `act`, `day`, `case`, `name`, `tier`, `health`, `maxHealth`, `gold`, `relics` and `deck` as it opens, then `left` (0: it ended the run), `turns`, `won`; `toHits`, `pastBlock` and `healed` say how the health went where they were written: to hits, to a loss Block does not stop, and what came back. In a deck `+` is a better card.

| player | runs | won | lost in act 1, 2, 3 |
|---|---|---|---|
| cards by trial fights, looking ahead (`strongest.jsonl`) | 30 | 15 | 0, 7, 8 |

## The rooms asked for

| room | met | ended | health in | cost | to hits | to what Block does not stop | turns |
|---|---|---|---|---|---|---|---|
| Out of the Lake | 13 | 2 | 70 | 33.6 | 33.6 | 0.0 | 5.2 |
| Crawlers | 7 | 1 | 70 | 31.3 | 31.3 | 0.0 | 5.9 |
| Watch on the Shelf | 10 | 0 | 70 | 22.0 | 22.0 | 0.0 | 5.5 |
| The Mason | 24 | 1 | 56 | 16.2 | 16.2 | 0.0 | 4.8 |
| Miner, Hound and Mender | 20 | 2 | 49 | 8.6 | 8.6 | 0.0 | 3.5 |
| The King | 18 | 3 | 54 | 16.7 | 17.4 | 0.0 | 5.2 |

To hits and to what Block does not stop are known of 333 of the 333 fights, so the two need not add up to the cost. Over all of them:

| kind of room | fights | to hits | to what Block does not stop | of that, to end the fight on turn 1 |
|---|---|---|---|---|
| ordinary | 176 | 2534 | 0 | 0 |
| hard | 85 | 1264 | 0 | 0 |
| last | 72 | 808 | 0 | 0 |

## Out of the Lake

13 met it; came with 70 of 70 health, left with 36, in 5.2 turns; ended 2; 16 cards, 9.3 of them better, 2.2 trophies, 179 money; 33.6 health to hits and 0.0 to what Block does not stop a fight (13 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| cards by trial fights, looking ahead | 2003797 | 70, **ended** | 70, 0 | 6 | 190 | colours, heavypack | 3 brace+, chisel+, fold, foot, ineyes, lamp+, lightroom, mattock+, muffle, 2 pick+, readstones, rubble, split, wall+ |
| cards by trial fights, looking ahead | 2003818 | 70, **ended** | 70, 0 | 6 | 147 | wedgebag, bottomless | barrow+, 3 brace, chisel+, fold, mattock+, pail, peg, 2 pick+, prop, rubble, wall+ |
| cards by trial fights, looking ahead | 2003713 | 70, 18 | 52, 0 | 5 | 173 | vest, doublehook | ambush, 3 brace+, chisel+, dazzle+, glowworm, ineyes, lamp, lightroom, mattock+, 2 pick+, rampart, rubble, wall+ |
| cards by trial fights, looking ahead | 2003832 | 70, 25 | 45, 0 | 5 | 106 | wedgebag, bottomless | brace, 2 brace+, chisel+, glowworm, hurdle, lamp, lightroom, mattock+, pick+, rampart, rubble, shim+, spit+, wall+ |
| cards by trial fights, looking ahead | 2003804 | 70, 32 | 38, 0 | 6 | 195 | hobnails, bargain | 3 brace+, chisel+, featherplug+, foot+, mattock+, 3 pick+, rampart, rubble, scoring+, tailings, wall+ |
| cards by trial fights, looking ahead | 2003769 | 70, 42 | 28, 0 | 9 | 208 | loudhammer, oldapron | 3 brace+, burst, chisel+, drill, drill+, featherplug+, getbehind, hurdle+, mattock+, 3 pick+, rampart, rubble, wall+ |
| cards by trial fights, looking ahead | 2003664 | 70, 44 | 26, 0 | 4 | 180 | oresack, frostwedge | 3 brace+, chisel+, glowworm, hurdle, lamp+, 2 lightroom, mattock+, 2 pick+, raisecourse+, rubble, wall+ |
| cards by trial fights, looking ahead | 2003720 | 70, 44 | 26, 0 | 7 | 179 | feltboots, bottomless | 3 brace+, cavein, chisel+, featherplug, follow, guide, hurdle, mattock+, 3 pick+, rubble, tailings, wall+, wedge |
| cards by trial fights, looking ahead | 2003783 | 69, 43 | 26, 0 | 4 | 180 | everlit, heavypack | 3 brace, chisel+, dazzle+, hammer, lamp, 2 lightroom, mattock+, peg+, 2 pick+, rubble, tailings, wall+ |
| cards by trial fights, looking ahead | 2003741 | 70, 49 | 21, 0 | 4 | 207 | coldchisel, toll, frostwedge | 3 brace+, chisel+, fold+, hurdle, mattock+, niche, 3 pick+, rubble, spit, turf, turf+, wall+ |
| cards by trial fights, looking ahead | 2003755 | 70, 52 | 18, 0 | 5 | 119 | dovetail, heavypack | 2 brace, brace+, chisel+, fold+, hurdle, mattock+, muffle, pail, penin, 2 pick+, rubble, swing+, turf+, wall+ |
| cards by trial fights, looking ahead | 2003699 | 70, 53 | 17, 0 | 4 | 219 | saddle, glowglass, annex | adze+, 2 brace, brace+, chisel+, clear, dazzle+, fold+, lamp, 2 lightroom, mattock+, 2 pick+, rampart, rubble, spit, wall+ |
| cards by trial fights, looking ahead | 2003825 | 70, 70 | 0, 0 | 3 | 218 | loudhammer, crook, bargain | brace, 2 brace+, chisel+, dazzle+, fold+, hurdle, lamp, lightroom, mattock+, 2 pick+, prop, rubble, tailings+, wall+ |

## Crawlers

7 met it; came with 70 of 70 health, left with 39, in 5.9 turns; ended 1; 16 cards, 9.9 of them better, 2.6 trophies, 183 money; 31.3 health to hits and 0.0 to what Block does not stop a fight (7 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| cards by trial fights, looking ahead | 2003776 | 70, **ended** | 70, 0 | 9 | 183 | oresack, sunstone | behindstones, 3 brace+, chisel+, fold+, foot, mattock+, 3 pick+, rampart, rubble, staggered, turf, wall+ |
| cards by trial fights, looking ahead | 2003671 | 70, 24 | 46, 0 | 9 | 152 | apron, sunstone | adze+, 2 brace, brace+, cavein, chisel+, ineyes, lamp, 2 lightroom, mattock+, 2 pick+, rebuild, rubble, runcrack, 2 wall+ |
| cards by trial fights, looking ahead | 2003839 | 70, 34 | 36, 0 | 7 | 219 | pocketmirror, coldchisel, heavypack | 3 brace+, chisel+, fold+, foot, hurdle+, mattock+, 3 pick+, rubble, tailings, wall+ |
| cards by trial fights, looking ahead | 2003727 | 70, 43 | 27, 0 | 5 | 224 | glowglass, masongloves, bellows | 3 brace+, chisel+, drive, findgrain, fold+, luckyfind, mattock+, muffle, 3 pick+, rampart, rubble, staggered, turf, wall+ |
| cards by trial fights, looking ahead | 2003846 | 70, 43 | 27, 0 | 4 | 218 | ropebell, splitting, frostwedge | 3 brace+, cast, chisel+, 2 glowworm+, hurdle, lamp+, lightroom+, mattock+, 2 pick+, 2 rampart, rubble, wall+ |
| cards by trial fights, looking ahead | 2003811 | 70, 57 | 13, 0 | 3 | 176 | masongloves, echostone, heavypack | brace, 2 brace+, chisel+, dazzle+, faultline, mattock+, 3 pick+, rampart, rubble, temper, wall+ |
| cards by trial fights, looking ahead | 2003734 | 70, 70 | 0, 0 | 4 | 110 | vest, masonplumb | ambush+, brace, 2 brace+, burst, chisel+, clear+, dazzle+, lamp, mattock+, pick+, rampart, rubble, spit, wall+ |

## Watch on the Shelf

10 met it; came with 70 of 70 health, left with 48, in 5.5 turns; ended 0; 16 cards, 8.5 of them better, 1.8 trophies, 161 money; 22.0 health to hits and 0.0 to what Block does not stop a fight (10 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| cards by trial fights, looking ahead | 2003678 | 70, 5 | 65, 0 | 7 | 183 | toll, heavypack | 3 brace, chisel+, fold, fold+, ineyes, lamp, lightroom, mattock+, 2 pick+, readstones, rubble, tailings+, wall+ |
| cards by trial fights, looking ahead | 2003657 | 70, 22 | 48, 0 | 6 | 157 | hobnails, frostwedge | 2 brace, brace+, chisel+, featherplug, fold+, hurdle, hush, mattock+, 3 pick+, rubble, 2 wall+ |
| cards by trial fights, looking ahead | 2003706 | 70, 35 | 35, 0 | 11 | 189 | splitting, heavypack | brace, 2 brace+, burst, chisel+, fold+, foot, mattock+, pail, 3 pick+, raisecourse, rubble, wall+ |
| cards by trial fights, looking ahead | 2003762 | 70, 39 | 31, 0 | 7 | 113 | mossy, sunstone | ambush, brace, 2 brace+, chisel+, clear, faultline, 2 featherplug, fold+, mattock+, 2 pick+, raisecourse, rubble, wall+ |
| cards by trial fights, looking ahead | 2003650 | 70, 41 | 29, 0 | 8 | 117 | heavypack | 3 brace, chisel+, drill, featherplug, mattock+, 3 pick+, rampart, rubble, sap, wall+, wedge |
| cards by trial fights, looking ahead | 2003748 | 70, 62 | 8, 0 | 3 | 166 | heavypack | 3 brace+, chisel+, hush+, ineyes, lamp, 3 lightroom, mattock+, 2 pick+, prop, rubble, wall+ |
| cards by trial fights, looking ahead | 2003790 | 70, 66 | 4, 0 | 3 | 222 | apron, glowglass, frostwedge | brace, 2 brace+, burst+, cairn+, cavein, chisel+, glowworm, lamp, lightroom, mattock+, 2 pick+, rubble, tailings, temper, wall+ |
| cards by trial fights, looking ahead | 2003643 | 68, 68 | 0, 0 | 3 | 169 | bargain | 3 brace+, cavein, chisel+, dazzle+, ineyes, lamp, 2 lightroom, mattock+, 2 pick+, rubble, wall+ |
| cards by trial fights, looking ahead | 2003685 | 70, 70 | 0, 0 | 3 | 201 | hobnails, sunstone | 3 brace+, cavein, chisel+, gap, glowworm, ineyes+, lamp+, lightroom+, mattock+, 2 pick+, rampart, rubble, turf+, wall+, wedge |
| cards by trial fights, looking ahead | 2003692 | 69, 69 | 0, 0 | 4 | 96 | feltboots, frostwedge | 2 brace, brace+, chisel+, glowworm, lamp, 2 lightroom, mattock+, pick+, prop, 2 raisecourse+, rampart, rubble, wall+ |

## The Mason

24 met it; came with 56 of 70 health, left with 40, in 4.8 turns; ended 1; 19 cards, 12.6 of them better, 3.4 trophies, 84 money; 16.2 health to hits and 0.0 to what Block does not stop a fight (24 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| cards by trial fights, looking ahead | 2003769 | 70, **ended** | 70, 0 | 6 | 14 | loudhammer, oldapron | barrow+, 3 brace+, burst, chisel+, clear+, drill, drill+, featherplug+, getbehind, glowworm+, hurdle+, mattock+++, rampart, rubble, spalling++, wall+ |
| cards by trial fights, looking ahead | 2003664 | 70, 32 | 38, 0 | 6 | 57 | oresack, frostwedge | 2 brace+, brace++, chisel++, commission+, getbehind+, glowworm, glowworm+, hurdle, lamp+, 2 lightroom, mattock++, raisecourse+, rubble, tailings+, wall++ |
| cards by trial fights, looking ahead | 2003643 | 44, 9 | 35, 0 | 5 | 119 | bargain, splitting, gloves | behindstones++, 3 brace+, cavein, chisel++, 2 dazzle+, ineyes, 2 lightroom, mattock++, pick++, prop+, rubble, scoring+, wall+, wind++ |
| cards by trial fights, looking ahead | 2003650 | 68, 35 | 33, 0 | 8 | 73 | heavypack, file | auger, 3 brace, burst++, cavein, chisel++, drill, mattock++, 2 pick++, rampart, 4 rubble, sap++, staggered+, wall+, wedge |
| cards by trial fights, looking ahead | 2003657 | 34, 8 | 26, 0 | 9 | 149 | hobnails, frostwedge, vest | 2 brace, brace+, capstone++, chisel++, featherplug, fold+, hurdle, hurdle+, hush, mattock++, 2 pick++, rubble, 2 wall+ |
| cards by trial fights, looking ahead | 2003734 | 61, 37 | 24, 0 | 4 | 3 | vest, masonplumb, strap | ambush+, behindstones++, behindwall+, brace, 2 brace+, burst, chisel++, dazzle++, grain++, hail+, mattock++, pick++, prop++, rampart, rubble, spit, tailings, wall+ |
| cards by trial fights, looking ahead | 2003692 | 45, 22 | 23, 0 | 8 | 91 | feltboots, frostwedge, wedgebag | behindstones+, brace+, 2 brace++, chisel++, glowworm, hurdle++, lamp, 2 lightroom, mattock++, prop, 2 raisecourse+, rampart, rubble, wall++, waymark++ |
| cards by trial fights, looking ahead | 2003811 | 53, 30 | 23, 0 | 4 | 106 | masongloves, echostone, heavypack, splitting, wedgebag | adze+, ambush+, brace, 2 brace+, chisel++, dazzle++, faultline, hone+, mattock++, pick++, prop++, raisecourse++, rampart, 5 rubble, temper, wall++ |
| cards by trial fights, looking ahead | 2003671 | 37, 19 | 18, 0 | 4 | 74 | apron, sunstone, hobnails | adze+, 2 brace, brace+, cavein, chisel++, commission++, counterweight++, drive+, echo, ineyes, 2 lightroom, mattock++, moonstone+, pick++, rubble, shim+, swing++, 2 wall+ |
| cards by trial fights, looking ahead | 2003727 | 67, 49 | 18, 0 | 4 | 35 | glowglass, masongloves, bellows, vest | 3 brace+, chisel+, fold+, mattock++, muffle, 3 pick++, rampart, readstones, rubble, spalling+, spit+, staggered, swing, turf, wall+ |
| cards by trial fights, looking ahead | 2003846 | 63, 46 | 17, 0 | 7 | 72 | ropebell, splitting, frostwedge, everlit | adze+, 3 brace++, cast, chisel++, dazzle++, 2 glowworm+, holdsplit+, hurdle, lightroom+, mattock++, 2 rampart, rubble, standing++, turf++, wall++ |
| cards by trial fights, looking ahead | 2003755 | 52, 40 | 12, 0 | 6 | 110 | dovetail, heavypack, hobnails, mossy | 2 brace, brace+, capstone+, chisel++, drill++, fold+, hurdle, longshift++, mattock++, muffle, pail, penin, 2 pick++, 5 rubble, swing++, turf+, wall++, walling++, weakspot++ |
| cards by trial fights, looking ahead | 2003804 | 67, 55 | 12, 0 | 4 | 105 | hobnails, bargain, tooth | 2 brace+, brace++, chisel++, featherplug+, foot+, getbehind+, glowworm++, holdsplit+, mattock++, pick++, rampart, rubble, scoring+, split+, tailings, wall++ |
| cards by trial fights, looking ahead | 2003783 | 33, 22 | 11, 0 | 3 | 95 | everlit, heavypack, colours | 3 brace, chisel++, dazzle++, hammer, ineyes++, 2 lightroom, mattock++, mirror+, peg+, pick++, 4 rubble, shim+, tailings, wall+ |
| cards by trial fights, looking ahead | 2003790 | 70, 61 | 9, 0 | 4 | 220 | apron, glowglass, frostwedge, file | brace, 2 brace+, cairn++, cavein, chisel++, faultline++, glowworm, glowworm++, hush++, lightroom, mattock++, niche+, 2 pick++, rubble, tailings, temper, wall+ |
| cards by trial fights, looking ahead | 2003748 | 63, 55 | 8, 0 | 3 | 81 | heavypack, everlit | 2 brace+, brace++, chisel++, hatchet+, hush+, hush++, ineyes, lamp+, 3 lightroom, mattock++, prop, 5 rubble, scoring++, wall++, wedge+ |
| cards by trial fights, looking ahead | 2003762 | 32, 27 | 5, 0 | 5 | 107 | mossy, sunstone, vest, loudhammer | ambush, anvil++, brace, brace+, brace++, cavein++, chisel++, clear, clear+, faultline, 2 featherplug, featherplug++, fold++, mattock++, pick++, raisecourse, rubble, wall++ |
| cards by trial fights, looking ahead | 2003685 | 70, 66 | 4, 0 | 4 | 4 | hobnails, sunstone, wedgebag | 2 brace+, brace++, cavein, chisel++, gap, glowworm, hatchet++, ineyes+, lamp+, lightroom+, mallet++, mattock++, muffle, 2 pick++, rampart, rubble, turf+, wall++ |
| cards by trial fights, looking ahead | 2003699 | 70, 68 | 2, 0 | 4 | 137 | saddle, glowglass, annex, loudhammer | adze+, 3 brace+, chisel++, clear, dazzle++, dowsing+, fold+, follow++, hammer+, lamp+, 2 lightroom, mallet++, mattock++, moonstone++, pick++, rampart, rubble, spit, wall++ |
| cards by trial fights, looking ahead | 2003839 | 64, 62 | 2, 0 | 4 | 56 | pocketmirror, coldchisel, heavypack, masongloves | 2 brace+, brace++, burst+, chisel++, drill+, fold++, foot, hone+, hurdle+, mattock++, rampart+, 4 rubble, spalling+, tailings, temper++, wall++ |
| cards by trial fights, looking ahead | 2003720 | 32, 32 | 0, 0 | 5 | 81 | feltboots, bottomless, dovetail, saltpouch | barrow+, 3 brace+, cavein, chisel+, featherplug, fold++, follow, getbehind+, hurdle, mallet+, mattock++, 2 pick++, readstones++, rubble, tailings, wall+, wedge |
| cards by trial fights, looking ahead | 2003741 | 70, 70 | 0, 0 | 1 | 37 | coldchisel, toll, frostwedge, hobnails | 3 brace+, chisel++, fold+, hurdle, hush++, mattock++, niche, pail+, paydirt+, rubble, shim+, shim++, spit, turf, turf+, wall+ |
| cards by trial fights, looking ahead | 2003825 | 69, 69 | 0, 0 | 4 | 72 | loudhammer, crook, bargain, saltpouch | ambush++, brace, 2 brace+, cairn+, chisel++, dazzle++, dowsing+, fold+, hurdle, lightroom, mattock++, prop, rampart++, rubble, shim+, spalling+, tailings+, wall+ |
| cards by trial fights, looking ahead | 2003832 | 48, 48 | 0, 0 | 4 | 130 | wedgebag, bottomless, box, splitting | 3 brace++, chisel++, drive++, featherplug++, glowworm, hurdle, lamp++, lightroom++, mattock++, niche++, rampart, rampart+, rubble, shim+, spit+, standing++, wall++ |

## Miner, Hound and Mender

20 met it; came with 49 of 70 health, left with 40, in 3.5 turns; ended 2; 22 cards, 14.9 of them better, 5.2 trophies, 74 money; 8.6 health to hits and 0.0 to what Block does not stop a fight (20 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| cards by trial fights, looking ahead | 2003657 | 17, **ended** | 17, 0 | 6 | 114 | hobnails, frostwedge, vest, sunstone, crock | 2 brace, brace++, chisel+++, featherplug, featherplug++, fold++, grain++, holdsplit++, hurdle, hurdle+, hush, mattock+++, muffle+++, rampart+, rubble, 2 wall++ |
| cards by trial fights, looking ahead | 2003720 | 15, **ended** | 15, 0 | 4 | 75 | feltboots, bottomless, dovetail, saltpouch, heavyhammer, listening | barrow+, brace+, 2 brace++, cavein, cavein++, chisel+++, featherplug, fold++, follow, getbehind+, hurdle, mallet+, mattock+++, peg++, penin++, pick+++, rubble, tailings, wall++, wedge |
| cards by trial fights, looking ahead | 2003671 | 36, 6 | 30, 0 | 3 | 42 | apron, sunstone, hobnails, annex | adze+, 2 brace, brace+, cavein, chisel+++, commission++, counterweight++, crust+, dazzle+++, echo, ineyes, 2 lightroom, moonstone+, rubble, shim+, spit+++, wall+, wall+++ |
| cards by trial fights, looking ahead | 2003846 | 62, 38 | 24, 0 | 5 | 55 | ropebell, splitting, frostwedge, everlit, sunstone, vest | adze+, 3 brace++, chisel+++, crust+++, dazzle+++, door++, echo, glowworm+, glowworm++, hurdle++, lightroom++, mattock+++, prop++, 2 rampart, rubble, tailings+, turf++, wall+++ |
| cards by trial fights, looking ahead | 2003790 | 41, 19 | 22, 0 | 4 | 23 | apron, glowglass, frostwedge, file, masonplumb, vest | 3 brace++, cairn+++, cavein, chisel++, faultline++, glowworm, glowworm++, hush++, lightroom, longshift++, mattock+++, niche+, rubble, tailings, temper, wall++, wedge++ |
| cards by trial fights, looking ahead | 2003664 | 53, 35 | 18, 0 | 5 | 90 | oresack, frostwedge, bottomless | 3 brace++, cavein++, chisel+++, getbehind+, glowworm, glowworm+, hurdle, lightroom, lightroom++, mattock+++, prop+, raisecourse+, rubble, tailings+, wall+++ |
| cards by trial fights, looking ahead | 2003762 | 70, 55 | 15, 0 | 4 | 100 | mossy, sunstone, vest, loudhammer, heavypack, echostone | ambush, anvil++, barrow+++, 3 brace++, cavein++, chisel+++, clear, clear+, drill+++, faultline, featherplug, featherplug++, fold++, lightroom++, raisecourse, rampart, 2 rampart++, 3 rubble, wall++ |
| cards by trial fights, looking ahead | 2003811 | 70, 55 | 15, 0 | 3 | 35 | masongloves, echostone, heavypack, splitting, wedgebag, masonplumb | adze+, ambush+, 3 brace++, cavein+, chisel++, dazzle++, faultline, fold, fold+++, hone+, prop++, raisecourse++, rampart, 7 rubble, tailings++, wall++, wall+++ |
| cards by trial fights, looking ahead | 2003748 | 16, 8 | 8, 0 | 3 | 77 | heavypack, everlit, masonplumb, hobnails, vest | 2 brace+, brace++, chisel+++, faultline++, hatchet+, hush+, hush++, ineyes, lamp+, 3 lightroom, mattock+++, paydirt++, prop, 8 rubble, wall++, waymark++, wedge+ |
| cards by trial fights, looking ahead | 2003727 | 47, 41 | 6, 0 | 2 | 107 | glowglass, masongloves, bellows, vest, frostwedge, coldchisel | behindwall++, 3 brace+, chisel++, fold+, mattock+++, muffle, niche+, 2 pick+++, rampart, readstones, readstones+++, rubble, spit+, staggered, swing+++, turf, wall++ |
| cards by trial fights, looking ahead | 2003643 | 54, 53 | 1, 0 | 4 | 111 | bargain, splitting, gloves, sunstone, wedgebag, hobnails | behindstones++, 3 brace+, cairn+++, cavein, chisel+++, 2 dazzle++, freezethaw++, ineyes, 2 lightroom, mattock+++, pick+++, prop+, rampart+++, rubble, scoring+, wall++, wind++ |
| cards by trial fights, looking ahead | 2003650 | 70, 70 | 0, 0 | 4 | 36 | heavypack, file, frostwedge | auger, 2 brace, brace++, burst++, cavein, chisel+++, clear++, drill, fold++, glowworm++, kit++, mattock+++, rampart, 6 rubble, shim++, staggered+, wall++, wedge |
| cards by trial fights, looking ahead | 2003692 | 67, 67 | 0, 0 | 4 | 62 | feltboots, frostwedge, wedgebag, heavypack | behindstones+, 3 brace++, chisel++, clear+++, dazzle++, glowworm, hurdle++, 2 lightroom, prop, 2 raisecourse+, rampart, rampart+, 2 rubble, wall++, waymark++ |
| cards by trial fights, looking ahead | 2003699 | 70, 70 | 0, 0 | 3 | 62 | saddle, glowglass, annex, loudhammer, sunstone, hobnails, oresack | adze+, aside++, brace+, 2 brace++, cavein+, cavein+++, chisel+++, clear, clear+, dazzle++, fold++, glowworm++, hammer+, ineyes++, lamp+, 2 lightroom, mallet++, mattock+++, moonstone++, rampart, rubble, spit, wall++ |
| cards by trial fights, looking ahead | 2003734 | 34, 34 | 0, 0 | 2 | 71 | vest, masonplumb, strap, heavypack, oresack | ambush+, barrow++, barrow+++, behindstones++, behindwall+, brace+, 2 brace++, burst, chisel+++, dazzle++, grain++, hail+, mattock+++, paydirt++, prop++, rampart, 3 rubble, spit, tailings, wall++ |
| cards by trial fights, looking ahead | 2003741 | 70, 70 | 0, 0 | 4 | 84 | coldchisel, toll, frostwedge, hobnails, masonplumb | 3 brace+, cavein+, chisel+++, drill+++, fold+, hurdle, hush++, niche, pail+, rampart+, rubble, shim+, shim++, spit, turf, turf+, turf++, wall+ |
| cards by trial fights, looking ahead | 2003804 | 20, 20 | 0, 0 | 3 | 106 | hobnails, bargain, tooth, frostwedge, glowglass | 3 brace++, chisel+++, featherplug++, fold+, foot+, getbehind+, glowworm++, holdsplit+, mattock+++, paydirt+++, rampart, rubble, scoring+, split+, tailings, wall++, wedgecairn++ |
| cards by trial fights, looking ahead | 2003825 | 70, 70 | 0, 0 | 2 | 115 | loudhammer, crook, bargain, saltpouch, heavypack, glowglass | ambush++, brace, 2 brace+, cairn+++, chisel++, dazzle++, dowsing+, fold+, fold++, hurdle, hurdle+++, lightroom, mattock+++, prop, prop++, rampart++, 3 rubble, shim+, spalling+, tailings+, wall+, walling+++ |
| cards by trial fights, looking ahead | 2003832 | 70, 70 | 0, 0 | 3 | 104 | wedgebag, bottomless, box, splitting, sunstone | 3 brace++, chisel+++, featherplug++, foot+++, glowworm++, hurdle++, lightroom++, longshift++, mirror++, niche++, rampart, rampart+, rubble, shim++, spit++, split++, wall+++ |
| cards by trial fights, looking ahead | 2003839 | 27, 27 | 0, 0 | 3 | 19 | pocketmirror, coldchisel, heavypack, masongloves, doublehook | 3 brace++, chisel+++, drill+, fold+++, follow+++, foot, hone+, hurdle++, muffle+, penin++, prop++, rampart+, 7 rubble, spalling+, tailings+, temper++, wall+++, walling+++ |

## The King

18 met it; came with 54 of 70 health, left with 37, in 5.2 turns; ended 3; 24 cards, 16.5 of them better, 5.9 trophies, 102 money; 17.4 health to hits and 0.0 to what Block does not stop a fight (18 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| cards by trial fights, looking ahead | 2003762 | 51, **ended** | 51, 0 | 9 | 146 | mossy, sunstone, vest, loudhammer, heavypack, echostone, hobnails | ambush, anvil++, barrow+++, brace++, 2 brace+++, cavein++, chisel+++, clear, clear+, drill+++, faultline, featherplug, featherplug++, fold+++, lightroom++, raisecourse, rampart, 2 rampart++, 5 rubble, shim+++, tailings++, wall+++ |
| cards by trial fights, looking ahead | 2003790 | 46, **ended** | 46, 0 | 5 | 35 | apron, glowglass, frostwedge, file, masonplumb, vest | 3 brace++, cairn+++, cavein, chisel+++, faultline++, glowworm, glowworm++, hush++, lightroom, longshift++, mattock+++, penin+++, rubble, shim++, spit+, tailings, temper, wall+++ |
| cards by trial fights, looking ahead | 2003650 | 31, **ended** | 31, 0 | 3 | 79 | heavypack, file, frostwedge, hardhat | auger, 2 brace, brace++, burst++, cavein, chisel+++, clear++, drill, fold+++, glowworm++, hail+++, holdsplit+++, kit++, mattock+++, rampart, 8 rubble, shim++, staggered+, wall+++, wedge |
| cards by trial fights, looking ahead | 2003734 | 51, 1 | 50, 0 | 6 | 119 | vest, masonplumb, strap, heavypack, oresack, tooth | ambush+, barrow++, barrow+++, behindstones++, behindwall+, brace+, 2 brace++, burst, chisel+++, dazzle+++, fold+++, grain++, hail+, mattock+++, paydirt++, prop++, rampart, 5 rubble, spit, tailings, wall+++ |
| cards by trial fights, looking ahead | 2003846 | 60, 25 | 35, 0 | 5 | 101 | ropebell, splitting, frostwedge, everlit, sunstone, vest, dovetail | adze+, brace++, 2 brace+++, chisel+++, crust+++, dazzle+++, door++, echo, glowworm+, glowworm++, hurdle++, lightroom++, mattock+++, prop++, 2 rampart, rubble, tailings+, turf++, wall+++ |
| cards by trial fights, looking ahead | 2003811 | 67, 33 | 34, 0 | 5 | 87 | masongloves, echostone, heavypack, splitting, wedgebag, masonplumb, mossy | adze+, ambush+, 3 brace++, cavein+, chisel+++, dazzle+++, faultline, fold, fold+++, hail++, hone+, prop++, raisecourse++, rampart, 9 rubble, tailings++, 2 wall+++ |
| cards by trial fights, looking ahead | 2003825 | 70, 37 | 33, 0 | 7 | 36 | loudhammer, crook, bargain, saltpouch, heavypack, glowglass | ambush++, brace, 2 brace+, cairn+++, chisel+++, dazzle+++, drawedge+, fold+, fold++, hurdle, hurdle+++, lightroom, mattock+++, prop, prop++, rampart++, 4 rubble, shim+, spalling+, tailings+, throughstone+++, wall+, walling+++ |
| cards by trial fights, looking ahead | 2003643 | 65, 45 | 20, 0 | 9 | 158 | bargain, splitting, gloves, sunstone, wedgebag, hobnails, colours | behindstones++, 2 brace+, brace+++, cairn+++, cavein, chisel+++, 2 dazzle+++, freezethaw++, gap+++, ineyes, 2 lightroom, mattock+++, pick+++, prop+, rampart+++, rubble, scoring+, wall+++, weakspot+++, wind++ |
| cards by trial fights, looking ahead | 2003664 | 32, 31 | 1, 0 | 4 | 135 | oresack, frostwedge, bottomless, glowglass | 3 brace+++, cavein++, chisel+++, getbehind+, glowworm+, glowworm++, hurdle, lightroom, lightroom+++, mattock+++, prop+, raisecourse+, rubble, tailings+, wall+++ |
| cards by trial fights, looking ahead | 2003671 | 33, 33 | 12, 0 | 4 | 60 | apron, sunstone, hobnails, annex | adze+, 2 brace, brace+, cavein, chisel+++, commission++, crust+, dazzle+++, echo, glowworm, 2 lightroom, moonstone+, penin++, rubble, shim+, spit+++, turf+++, 2 wall+++ |
| cards by trial fights, looking ahead | 2003692 | 65, 65 | 0, 0 | 4 | 110 | feltboots, frostwedge, wedgebag, heavypack, everlit | behindstones+, 3 brace++, chisel+++, clear+++, dazzle+++, glowworm, hurdle++, 2 lightroom, prop, prop++, 2 raisecourse+, rampart, rampart+, rampart++, 4 rubble, wall++, waymark++ |
| cards by trial fights, looking ahead | 2003699 | 70, 70 | 0, 0 | 3 | 104 | saddle, glowglass, annex, loudhammer, sunstone, hobnails, oresack, dovetail | adze+, aside++, brace+, brace++, brace+++, breakguard++, cavein+, cavein+++, chisel+++, clear, clear+, dazzle+++, fold+++, glowworm++, hammer+, ineyes++, lamp+, 2 lightroom, mallet++, mattock+++, moonstone++, rampart, rubble, spit, wall+++ |
| cards by trial fights, looking ahead | 2003727 | 45, 45 | 0, 0 | 10 | 155 | glowglass, masongloves, bellows, vest, frostwedge, coldchisel, splitting | behindwall++, 3 brace+, chisel+++, fold+++, hail+++, mattock+++, muffle, niche+, 2 pick+++, rampart, readstones, readstones+++, rubble, spit+, staggered, swing+++, turf, wall+++ |
| cards by trial fights, looking ahead | 2003741 | 70, 70 | 0, 0 | 4 | 143 | coldchisel, toll, frostwedge, hobnails, masonplumb, splitting | 3 brace+, cavein+, chisel+++, drill+++, faultline++, fold+++, hurdle, hush++, kit++, niche, pail+, rampart+, rubble, shim+, shim++, spit, turf, turf+, turf++, wall+++ |
| cards by trial fights, looking ahead | 2003748 | 35, 35 | 0, 0 | 2 | 18 | heavypack, everlit, masonplumb, hobnails, vest | 2 brace+, brace++, chisel+++, clear++, faultline++, glowworm+++, hatchet+, hush+, hush++, ineyes, lamp+, 3 lightroom, paydirt++, prop, 9 rubble, wall+++, waymark++, wedge+ |
| cards by trial fights, looking ahead | 2003804 | 53, 53 | 0, 0 | 5 | 153 | hobnails, bargain, tooth, frostwedge, glowglass, box | 3 brace++, chisel+++, featherplug++, fold+++, foot+, getbehind+, getbehind++, glowworm++, holdsplit+, luckyfind++, mattock+++, paydirt+++, rampart, rubble, scoring+, split+, tailings, wall+++, wedgecairn++ |
| cards by trial fights, looking ahead | 2003832 | 70, 70 | 0, 0 | 4 | 147 | wedgebag, bottomless, box, splitting, sunstone, masongloves | 3 brace+++, chisel+++, featherplug++, foot+++, glowworm++, hurdle++, lightroom+++, longshift++, mirror++, niche++, rampart, rampart+, rubble, shim++, spit++, split++, standing+++, wall+++, weakspot++ |
| cards by trial fights, looking ahead | 2003839 | 60, 60 | 0, 0 | 4 | 55 | pocketmirror, coldchisel, heavypack, masongloves, doublehook, hardhat | 3 brace+++, chisel+++, drill+, fold+++, follow+++, foot, hone+, hurdle++, lode++, muffle+, penin++, prop++, rampart+, 9 rubble, shatter+++, spalling+, tailings+, temper++, wall+++, walling+++ |

## Every room

| act | room | tier | met | came with | cost | to hits | to what Block does not stop | turns | ended |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Great Tor | boss | 30 | 68 | 3.5 | 3.5 | 0.0 | 6.0 | 0 |
| 1 | The Stone Ring | elite | 15 | 68 | 10.8 | 10.8 | 0.0 | 4.4 | 0 |
| 1 | The Ice Cave | elite | 18 | 64 | 4.3 | 4.3 | 0.0 | 3.3 | 0 |
| 1 | The Burrow | normal | 1 | 46 | 32.0 | 32.0 | 0.0 | 3.0 | 0 |
| 1 | Wolves at the Door | normal | 18 | 70 | 12.9 | 12.9 | 0.0 | 4.9 | 0 |
| 1 | The Cave-In | normal | 12 | 62 | 10.5 | 10.5 | 0.0 | 3.9 | 0 |
| 1 | Bear and Digger | normal | 10 | 66 | 9.7 | 9.7 | 0.0 | 4.2 | 0 |
| 1 | Walking Rocks | normal | 6 | 70 | 8.0 | 8.0 | 0.0 | 4.2 | 0 |
| 1 | Under the Floor | normal | 6 | 70 | 7.7 | 7.7 | 0.0 | 4.3 | 0 |
| 1 | Straight Down | normal | 1 | 70 | 7.0 | 7.0 | 0.0 | 3.0 | 0 |
| 1 | The Orchard | normal | 1 | 64 | 6.0 | 6.0 | 0.0 | 5.0 | 0 |
| 1 | An Old Tunnel | normal | 8 | 66 | 3.2 | 3.2 | 0.0 | 4.1 | 0 |
| 1 | Caught Out | normal | 2 | 67 | 2.5 | 2.5 | 0.0 | 3.5 | 0 |
| 2 | The Mason | boss | 24 | 56 | 16.2 | 16.2 | 0.0 | 4.8 | 1 |
| 2 | The Thing in the Lake | elite | 13 | 51 | 25.7 | 25.7 | 0.0 | 6.3 | 2 |
| 2 | The Foreman | elite | 14 | 43 | 14.2 | 14.2 | 0.0 | 4.1 | 0 |
| 2 | Out of the Lake | normal | 13 | 70 | 33.6 | 33.6 | 0.0 | 5.2 | 2 |
| 2 | Crawlers | normal | 7 | 70 | 31.3 | 31.3 | 0.0 | 5.9 | 1 |
| 2 | The Still Lake | normal | 2 | 51 | 27.5 | 27.5 | 0.0 | 7.5 | 0 |
| 2 | Watch on the Shelf | normal | 10 | 70 | 22.0 | 22.0 | 0.0 | 5.5 | 0 |
| 2 | Shell and Climber | normal | 5 | 50 | 14.8 | 14.8 | 0.0 | 3.8 | 0 |
| 2 | A Lamp on the Stair | normal | 9 | 62 | 14.8 | 14.8 | 0.0 | 5.0 | 1 |
| 2 | The Flooded Stair | normal | 12 | 44 | 9.8 | 9.8 | 0.0 | 3.1 | 0 |
| 2 | The Scaffold | normal | 2 | 60 | 5.5 | 5.5 | 0.0 | 4.0 | 0 |
| 2 | The Horn-blower | normal | 2 | 66 | 4.0 | 4.0 | 0.0 | 2.5 | 0 |
| 2 | The Shell-Beast | normal | 1 | 51 | 0.0 | 0.0 | 0.0 | 2.0 | 0 |
| 2 | Shell and Eel | normal | 2 | 70 | 0.0 | 0.0 | 0.0 | 3.0 | 0 |
| 3 | The King | boss | 18 | 54 | 16.7 | 17.4 | 0.0 | 5.2 | 3 |
| 3 | The Shield-bearer | elite | 15 | 55 | 25.9 | 25.9 | 0.0 | 3.7 | 1 |
| 3 | The Lamp-thief | elite | 10 | 60 | 10.2 | 10.2 | 0.0 | 5.5 | 0 |
| 3 | The Menders' Yard | normal | 1 | 52 | 31.0 | 31.0 | 0.0 | 5.0 | 0 |
| 3 | The Miners | normal | 4 | 68 | 26.8 | 26.8 | 0.0 | 5.2 | 0 |
| 3 | A Mender at the Wall | normal | 7 | 67 | 18.1 | 18.1 | 0.0 | 4.4 | 0 |
| 3 | Lamp-eaters | normal | 12 | 68 | 14.2 | 14.2 | 0.0 | 4.1 | 2 |
| 3 | The Horn Hall | normal | 1 | 49 | 14.0 | 14.0 | 0.0 | 4.0 | 0 |
| 3 | Stone Hounds | normal | 1 | 70 | 14.0 | 14.0 | 0.0 | 3.0 | 0 |
| 3 | Miner, Hound and Mender | normal | 20 | 49 | 8.6 | 8.6 | 0.0 | 3.5 | 2 |
