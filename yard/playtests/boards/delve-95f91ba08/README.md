# Delve!, build 95f91ba08: what each run held as each fight opened

Runs of 22 December on Hard by test players that see only what a player sees, played again with the same moves to write down what each run holds as each fight opens. A kind forced is the strongest player held to that kind of deck. The runs of Edges, Cracks, Cairns and Walls that met The King were written first, so while some are still to come this folder holds more of the long runs than the whole does. `turns.jsonl` holds The King, the Great Tor and The Mason a line a fight and in it an entry a turn: `hp` and `foes` as the turn begins, `intents` (what each foe means to do, by its id), `dealt`, `block` as the turn ends, `took` (health lost to `hits`, and to what Block does not stop), `absorbed` (what Block took).

A line a run: `seed`, `result`, `act`, `fights`; a fight: `act`, `day`, `case`, `name`, `tier`, `health`, `maxHealth`, `gold`, `relics` and `deck` as it opens, then `left` (0: it ended the run), `turns`, `won`; `toHits`, `pastBlock` and `healed` say how the health went where they were written: to hits, to a loss Block does not stop, and what came back. In a deck `+` is a better card.

| player | runs | won | lost in act 1, 2, 3 |
|---|---|---|---|
| Edges forced (`edge.jsonl`) | 10 | 2 | 0, 0, 8 |
| Cracks forced (`quarry.jsonl`) | 12 | 5 | 0, 0, 7 |
| Cairns forced (`cairn.jsonl`) | 10 | 5 | 0, 0, 5 |
| Walls forced (`mason.jsonl`) | 7 | 4 | 0, 0, 3 |
| Ore forced (`lode.jsonl`) | 0 | 0 | 0, 0, 0 |
| Light forced (`lamplight.jsonl`) | 0 | 0 | 0, 0, 0 |
| the strongest, free choice (`free.jsonl`) | 0 | 0 | 0, 0, 0 |
| a person's habits (`habits.jsonl`) | 0 | 0 | 0, 0, 0 |

## The rooms asked for

| room | met | ended | health in | cost | to hits | to what Block does not stop | turns |
|---|---|---|---|---|---|---|---|
| The King | 39 | 23 | 63 | 41.2 | 41.6 | 0.0 | 4.4 |
| The Great Tor | 39 | 0 | 69 | 11.6 | 11.6 | 0.0 | 5.5 |
| The Mason | 39 | 0 | 64 | 23.5 | 23.5 | 0.0 | 4.4 |

To hits and to what Block does not stop are known of 489 of the 489 fights, so the two need not add up to the cost. Over all of them:

| kind of room | fights | to hits | to what Block does not stop | of that, to end the fight on turn 1 |
|---|---|---|---|---|
| ordinary | 260 | 1927 | 0 | 0 |
| hard | 112 | 1487 | 0 | 0 |
| last | 117 | 2993 | 0 | 0 |

## The King

39 met it; came with 63 of 70 health, left with 22, in 4.4 turns; ended 23; 23 cards, 13.9 of them better, 5.4 trophies, 61 money; 41.6 health to hits and 0.0 to what Block does not stop a fight (39 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Edges forced | 2000010 | 70, **ended** | 70, 0 | 16 | 42 | crock, masonplumb, glowglass, heavypack, apron | adze++, 3 brace++, cavein++, chisel+++, 2 drawedge, 2 heirloom, longshift+, longshift++, mallet++, 3 pick+++, 4 rubble, temper, wall++, walling, walling+, walling++ |
| Edges forced | 2000017 | 70, **ended** | 70, 0 | 3 | 29 | coldchisel, hardhat, heavypack, frostwedge | bar, 2 brace, brace++, cairnhammer++, chisel++, drawedge+, edgeonedge+, hammer++, hammer+++, heirloom, hone+++, longshift, mattock+++, pick+++, 7 rubble, spalling+++, temper, temper++, wall++, walling++ |
| Edges forced | 2000031 | 70, **ended** | 70, 0 | 4 | 51 | colours, sunstone, annex, oresack | adze+++, 2 brace+, brace+++, chisel+++, crust, hatchet, hatchet++, heirloom, longshift++, mallet, pick+++, rubble, spalling+++, temper, temper+++, wall+++, walling++ |
| Edges forced | 2000087 | 70, **ended** | 70, 0 | 4 | 77 | loudhammer, hobnails, heavypack, vest, echostone, bottomless, glowglass | barrow++, 3 brace+, cairnhammer++, chisel+++, crust++, drawedge, findgrain, lamp, mattock+++, 3 pick+++, 8 rubble, spit, swing+++, temper, wall++, wall+++, walling, walling++ |
| Cracks forced | 2000101 | 70, **ended** | 70, 0 | 6 | 11 | mossy, sunstone, heavypack, vest, feltboots | aside++, brace, brace++, brace+++, cavein, chisel+++, drillline, drillline+++, 2 featherplug, holdsplit+, mattock+++, 4 rubble, scoring, 3 shatter++, spalling, split+++, wall+++, wedge++ |
| Cairns forced | 2000094 | 70, **ended** | 70, 0 | 6 | 77 | saddle, heavypack, dovetail, bottomless | barrow+++, 3 brace++, cairnhammer, capstone, chisel+++, counting, heaped, heaped++, landslide, 8 rubble, shim, shim+++, wall++, waymark+ |
| Cairns forced | 2000108 | 70, **ended** | 70, 0 | 11 | 12 | vest, bargain, box, heavypack | barrow++, brace+, brace++, cairnhammer++, cavein, cavein++, chisel+++, claimcairn++, drive+, landslide++, mattock+++, peg+++, 2 pick+++, prop+++, 4 rubble, throughstone, wall++, waymark, wedge |
| Cairns forced | 2000171 | 70, **ended** | 70, 0 | 14 | 121 | mallet, sunstone, hobnails, crook, gloves, bargain, loudhammer, glowglass | 2 brace++, cairn, cairnhammer, cairnhammer++, capstone+, chisel+++, doubleshift, gap, hail++, landslide, landslide+, longshift++, mattock+++, 3 pick+++, prop++, rubble, wall, wall+++, wedgecairn |
| Cairns forced | 2000304 | 70, **ended** | 70, 0 | 4 | 96 | felt, mossy, doublehook, tooth, heavypack, gloves, saddle | behindstones++, brace++, brace+++, cairnhammer++, chisel+++, drive++, featherplug, grain, longshift, longshift+, mattock+++, 4 rubble, shim, 2 shim+++, wall+++, wedge |
| Walls forced | 2000003 | 70, **ended** | 70, 0 | 10 | 97 | apron, stamp, doublehook, everlit, feltboots, sunstone, dovetail | behindwall++, 3 brace, cavein+, chisel+++, doubleshift, fold+, fold++, hurdle, hurdle+, lamp, mattock+++, pick+++, prop, 2 rampart+, rubble, tailings, throughstone++, wall+++, walling |
| Walls forced | 2000220 | 70, **ended** | 70, 0 | 8 | 82 | listening, sunstone, masonplumb, crock, everlit | 3 brace, buttress+, chisel+++, fold++, grain++, 2 lamp, mattock+++, 2 penin++, raisecourse, rampart, rampart++, rubble, staggered++, tailings+, topple+, topple+++, turf, wall+++, 2 walling++ |
| Cracks forced | 2000038 | 66, **ended** | 66, 0 | 2 | 7 | hardhat, heavypack, bellows, crock | adze, 2 brace, brace++, doubleshift, drill++, drillline++, faultline+++, featherplug+, gap, 8 rubble, shatter++, shim+, spalling++, spit+, wall+++, wedge+++, 2 wedgecairn |
| Cracks forced | 2000094 | 65, **ended** | 65, 0 | 4 | 92 | saddle, heavypack, dovetail, bottomless | barrow+++, 3 brace+++, commission++, drill+++, featherplug, featherplug+++, freezethaw+, prop, 8 rubble, 2 scoring++, 2 shim, shim+++, wall+++ |
| Cracks forced | 2000255 | 64, **ended** | 64, 0 | 3 | 31 | hardhat, heavypack, pocketmirror, listening, frostwedge | bar, barrow+++, 3 brace++, chisel+++, drillline++, faultline+++, flaws++, gap++, longshift, mattock+++, pick+++, 8 rubble, runcrack+, spit++, split, wall+++, wedge++, wedgecairn+, wedgecairn++ |
| Cairns forced | 2000045 | 64, **ended** | 64, 0 | 2 | 19 | apron, heavypack, crackedbell, bargain | 2 brace+, brace++, cairn++, cairnhammer, cairnhammer+, cairnhammer++, chisel++, counting+, heaped+++, landslide, landslide++, mattock+++, pick++, 2 pick+++, 8 rubble, throughstone+, wall++, weakspot, wedgecairn, wedgecairn++ |
| Edges forced | 2000066 | 61, **ended** | 61, 0 | 5 | 61 | toll, oldapron, everlit, bargain, mossy | aside+++, brace, 2 brace+++, 2 cavein, drillline+, gap+, hammer, heirloom, lamp, longshift+++, luckyfind++, mallet++, rubble, scoring++, spalling+, spalling++, 2 temper++, wall+++ |
| Walls forced | 2000017 | 61, **ended** | 61, 0 | 2 | 29 | coldchisel, hardhat, heavypack, frostwedge | behindwall+, 3 brace+, cavein, chisel+++, doubleshift+, getbehind+, hurdle, longshift, mattock+++, pick+++, raisecourse++, 7 rubble, spit++, tailings, topple+, wall++, walling++, walling+++ |
| Cracks forced | 2000087 | 58, **ended** | 74, 0 | 4 | 126 | loudhammer, heavypack, bottomless, crook, glowglass | brace, brace+, brace+++, cavein, chisel+++, crust+++, drill, drillline+, faultline, featherplug, freezethaw++, holdsplit++, 8 rubble, runcrack+++, spit++, spit+++, swing+++, wall, wall+++, wedge, wedge+, wedgecairn+ |
| Edges forced | 2000297 | 51, **ended** | 51, 0 | 2 | 71 | sunstone, annex, strap, pocketmirror | 3 brace, chisel+++, edgeonedge, hatchet, lamp, mallet++, mark++, mattock+++, peg, pick+++, rubble, scoring+, sledge+++, swing+++, temper, temper+, wall+, walling |
| Edges forced | 2000059 | 49, **ended** | 49, 0 | 4 | 88 | crackedbell, masonplumb, pocketmirror, saltpouch, bargain, felt, saddle | 2 anvil, 2 brace, brace+++, chisel+++, edgeonedge, hatchet, heirloom, hone++, mallet+++, mattock+++, pick+++, prop++, rubble, spit, temper, temper+++, 2 wall+++, walling++ |
| Cracks forced | 2000024 | 49, **ended** | 49, 0 | 3 | 201 | saltpouch, doublehook, vest, tooth, coldchisel, sunstone, plumb, apron | bar++, bar+++, brace, 2 brace+++, cavein+, chisel+++, doubleshift+, drill, featherplug, freezethaw, mattock+++, 2 pick+++, prop+, rubble, shim, spit, split, split++, wall+++, wedge+++, wedgecairn+ |
| Cracks forced | 2000115 | 46, **ended** | 46, 0 | 2 | 140 | crackedbell, heavypack, cloth, pocketmirror, heavyhammer, coldchisel, mallet | adze, bar+, brace+, 2 brace++, cairn, cavein+, chisel+++, freezethaw, freezethaw++, holdsplit+, prop, 9 rubble, runcrack, scoring+, 2 spalling+, spit+, temper, wall+++, wedgecairn+++ |
| Edges forced | 2000213 | 40, **ended** | 40, 0 | 6 | 109 | file, oldapron, stamp, sunstone, masongloves | anvil++, auger+, auger++, barrow+, 3 brace+++, chisel+++, drawedge+, getbehind+, hatchet+, heirloom+++, hone+++, lamp+, mallet++, mark, mattock+++, rubble, shim++, spalling+++, temper+, wall+++, walling+++ |
| Cracks forced | 2000059 | 58, 14 | 44, 0 | 4 | 118 | crackedbell, masonplumb, pocketmirror, saltpouch, bargain, colours, felt, saddle | 2 brace, brace++, chisel+++, drill, featherplug, featherplug+, featherplug++, holdsplit+++, mattock+++, 2 pick+++, rubble, runcrack++, scoring, scoring+, shatter+, spit, split, split++, swing+++, 2 wall+++ |
| Walls forced | 2000283 | 70, 26 | 44, 0 | 4 | 53 | crock, stamp, bargain, hobnails, feltboots, colours, annex | 3 brace, chisel++, fold, fold+, gatepost+, grain++, hurdle, mattock+++, pick+++, prop++, rampart+, 2 rebuild, rubble, spit+++, tailings, tailings++, wall+, walling+++ |
| Walls forced | 2000010 | 70, 40 | 30, 0 | 4 | 72 | crock, masonplumb, glowglass, heavypack, apron | behindwall+++, brace, brace+, brace++, cavein, cavein++, chisel+++, fold+++, longshift+, longshift++, niche++, pick+++, raisecourse, rampart, 4 rubble, tailings+, topple+, wall+++, walling+, walling++ |
| Edges forced | 2000276 | 70, 44 | 26, 0 | 6 | 18 | splitting, bargain, feltboots, annex, file | auger, 2 brace, cairnhammer+, cairnhammer++, cavein+++, chisel+++, doubleshift, drillline, drillline++, 2 edgeonedge+++, longshift++, mattock+++, peg+, peg++, rubble, sledge+++, temper++, wall+++ |
| Cracks forced | 2000108 | 70, 50 | 20, 0 | 4 | 32 | vest, bargain, box, heavypack | barrow++, 2 brace++, cavein, chisel+++, drill++, drillline+, drillline+++, featherplug, featherplug++, peg, prop+++, 4 rubble, scoring, scoring+, 2 shatter+, wall+++, wedge |
| Edges forced | 2000038 | 59, 59 | 0, 0 | 1 | 7 | hardhat, heavypack, bellows, crock, wedgebag | adze, auger, auger++, barrow+, 3 brace, chisel+++, doubleshift, doubleshift+, drillline++, edgeonedge, grain+++, hammer++, 2 hatchet++, mattock+++, 8 rubble, spalling++, spit, temper, wall+ |
| Cracks forced | 2000136 | 38, 38 | 0, 0 | 1 | 55 | crackedbell, heavyhammer, gloves, heavypack, plumb | adze++, brace, 2 brace++, chisel+++, drillline, drillline++, drillline+++, faultline++, featherplug, freezethaw+, gap+, 4 rubble, runcrack, runcrack++, swing+++, wall++, wedge |
| Cracks forced | 2000262 | 44, 44 | 0, 0 | 3 | 56 | mallet, bargain, stamp, oresack, annex, vest, hobnails | 2 brace++, brace+++, brittle++, cairn, chisel+++, drill, drillline++, drillline+++, faultline, faultline++, featherplug, holdsplit+++, longshift+, mattock+++, peg, prop, rubble, runcrack+, wall+++ |
| Cracks forced | 2000276 | 70, 70 | 0, 0 | 7 | 52 | splitting, bargain, feltboots, loudhammer, annex, file | brace++, brace+++, cavein+++, drillline, drillline+, featherplug, hail++, 2 holdsplit+, longshift++, peg++, peg+++, rubble, split++, wall+++, wedgecairn++ |
| Cairns forced | 2000010 | 63, 63 | 0, 0 | 1 | 26 | masonplumb, heavypack, apron | behindstones++, 2 brace, brace+++, cairn+++, chisel+++, claimcairn, drive, heaped+, heaped+++, landslide, longshift+, longshift++, 4 rubble, spit++, wall+++, waymark+++, wedgecairn+++ |
| Cairns forced | 2000031 | 70, 70 | 0, 0 | 2 | 36 | colours, sunstone, annex, oresack | brace, 2 brace+, cairn+++, capstone, cavein, chisel+++, drive, foot+++, gap, mattock+++, peg, rubble, shim+++, spit, throughstone++, wall+++, wedgecairn++ |
| Cairns forced | 2000122 | 70, 70 | 0, 0 | 1 | 15 | coldchisel, wedgebag, bottomless, splitting, annex, feltboots | 3 brace+++, cairn++, cairnhammer+, cairnhammer++, cast++, cavein, chisel+++, claimcairn+++, doubleshift+, drive++, heaped++, landslide, longshift++, mattock+++, pick+++, readstones, rubble, spit++, wall+++, wedge+, wedgecairn+++ |
| Cairns forced | 2000136 | 70, 70 | 0, 0 | 1 | 60 | crackedbell, heavyhammer, gloves, heavypack, plumb | brace, brace+, brace++, cairn++, cairn+++, cairnhammer++, capstone, cast+++, chisel++, counting, counting++, featherplug, gap+, landslide, mattock+++, 2 pick+++, readstones++, 4 rubble, throughstone, throughstone++, wall++, wedge |
| Cairns forced | 2000283 | 70, 70 | 0, 0 | 1 | 23 | crock, stamp, bargain, feltboots, colours, annex | 3 brace++, cairn++, cairn+++, cairnhammer++, chisel++, claimcairn, claimcairn++, drive, drive++, hail+, heaped+, luckyfind+++, mattock+++, pick+++, prop++, readstones++, rubble, spit+++, standing, wall++ |
| Walls forced | 2000122 | 70, 70 | 0, 0 | 3 | 45 | coldchisel, wedgebag, bottomless, vest, splitting, annex, feltboots | 2 brace++, brace+++, buttress+, cavein, chisel+++, 2 fold+++, longshift++, mattock+++, penin+, pick+++, prop, rebuild, rubble, spit, 3 tailings++, turf, turf+++, wall+++, walling++ |
| Walls forced | 2000262 | 70, 70 | 0, 0 | 2 | 26 | mallet, bargain, stamp, oresack, annex, vest, hobnails | behindwall+, behindwall+++, 2 brace, brace++, cairn, chisel+++, fold++, gatepost++, hail+++, longshift+, mattock+++, 2 pick+++, prop, prop+, raisecourse, rampart, rampart+, rubble, throughstone+, throughstone+++, topple, wall+++ |

## The Great Tor

39 met it; came with 69 of 70 health, left with 57, in 5.5 turns; ended 0; 15 cards, 6.1 of them better, 1.2 trophies, 77 money; 11.6 health to hits and 0.0 to what Block does not stop a fight (39 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Edges forced | 2000276 | 67, 11 | 56, 0 | 8 | 42 | splitting | auger, 3 brace, cairnhammer, chisel, drillline, mattock+, 3 pick+, rubble, wall |
| Cracks forced | 2000255 | 70, 17 | 53, 0 | 8 | 77 | hardhat | 3 brace, chisel+, hail, mattock+, 3 pick+, rubble, runcrack, split, wall+ |
| Cairns forced | 2000108 | 70, 21 | 49, 0 | 10 | 36 | vest | 2 brace, chisel, lamp, mattock+, 3 pick+, rubble, throughstone, wall, waymark, wedge |
| Cracks forced | 2000276 | 67, 25 | 42, 0 | 9 | 57 | splitting | 3 brace, chisel, drillline, holdsplit+, mattock+, 2 pick+, rubble, wall |
| Cairns forced | 2000283 | 70, 29 | 41, 0 | 15 | 107 | crock, stamp | brace, 2 brace+, cairn+, chisel+, claimcairn, 2 drive, hail, lamp, mattock+, 3 pick+, rubble, standing, wall+ |
| Edges forced | 2000059 | 70, 42 | 28, 0 | 2 | 53 | crackedbell | 2 anvil, 3 brace, chisel+, edgeonedge, hatchet, lamp, mattock+, 2 pick+, rubble, spit, temper, 2 wall |
| Cairns forced | 2000010 | 70, 42 | 28, 0 | 6 | 40 |  | 3 brace, cairn+, chisel, claimcairn, drive, lamp, landslide, mattock+, 3 pick+, rubble, wall |
| Edges forced | 2000066 | 70, 50 | 20, 0 | 6 | 14 | toll | 3 brace, cavein, chisel+, drillline+, hammer, heirloom, lamp, mattock+, pick+, rubble, spalling+, wall+ |
| Cracks forced | 2000101 | 70, 51 | 19, 0 | 4 | 96 | mossy | 2 brace, brace+, chisel+, 2 featherplug, mattock+, peg, 3 pick+, rubble, scoring, spalling, wall+ |
| Cracks forced | 2000108 | 70, 56 | 14, 0 | 5 | 51 | vest | 2 brace, chisel, drillline+, featherplug, getbehind, lamp, mattock+, 2 pick+, rubble, scoring, wall, wedge |
| Cairns forced | 2000122 | 45, 32 | 13, 0 | 12 | 96 | coldchisel, wedgebag | brace, 2 brace+, cavein, chisel+, claimcairn, heaped, lamp, mattock+, 3 pick+, prop, rubble, wall+ |
| Cracks forced | 2000024 | 70, 58 | 12, 0 | 5 | 120 | saltpouch | 3 brace, chisel+, drill, featherplug, lamp, mattock+, 3 pick+, rubble, shim, spit, split, wall+ |
| Walls forced | 2000017 | 70, 58 | 12, 0 | 5 | 111 | coldchisel, hardhat | 2 brace, brace+, chisel+, doubleshift, hurdle, lamp, mattock+, 2 pick+, rubble, tailings, topple+, wall+ |
| Cairns forced | 2000094 | 70, 60 | 10, 0 | 9 | 78 | saddle | 3 brace, cairnhammer, capstone, chisel+, findgrain, heaped, lamp, mattock+, 3 pick+, rubble, shim, wall+ |
| Cracks forced | 2000087 | 70, 62 | 8, 0 | 5 | 13 | loudhammer | 3 brace, chisel+, drillline+, faultline, featherplug, findgrain, getbehind, mattock+, 2 pick+, rubble, wall+, wedge |
| Cairns forced | 2000045 | 68, 60 | 8, 0 | 8 | 76 | apron | 3 brace, cairn+, cairnhammer, chisel+, lamp, mattock+, 3 pick+, rubble, wall+, weakspot, wedgecairn |
| Edges forced | 2000010 | 70, 64 | 6, 0 | 1 | 69 | crock | 3 brace, chisel+, 2 drawedge, heirloom, lamp, mattock+, 3 pick+, rubble, temper, wall+, walling |
| Edges forced | 2000038 | 70, 64 | 6, 0 | 1 | 101 | hardhat | adze, auger, 3 brace, chisel, edgeonedge, mattock+, peg, 3 pick+, rubble, temper, wall |
| Cracks forced | 2000038 | 70, 64 | 6, 0 | 1 | 101 | hardhat | adze, 3 brace, chisel, mattock+, 3 pick+, rubble, temper, wall, 2 wedgecairn |
| Cracks forced | 2000059 | 70, 64 | 6, 0 | 4 | 53 | crackedbell | 3 brace, chisel, drill, featherplug, lamp, mattock+, 2 pick+, rubble, scoring, scoring+, spit, split, 2 wall |
| Cracks forced | 2000115 | 70, 64 | 6, 0 | 1 | 16 | crackedbell | adze, 3 brace, chisel+, holdsplit+, lamp, mattock+, pick+, prop, rubble, runcrack, scoring+, temper, wall |
| Walls forced | 2000262 | 70, 66 | 4, 0 | 6 | 80 | mallet | behindwall+, 3 brace, cairn, chisel+, fold+, lamp, mattock+, 2 pick+, prop, raisecourse, rubble, topple, wall+ |
| Cairns forced | 2000136 | 70, 67 | 3, 0 | 5 | 69 | crackedbell | 3 brace, capstone, chisel+, counting, featherplug, lamp, mattock+, 3 pick+, rubble, throughstone, wall+, wedge |
| Cracks forced | 2000094 | 70, 68 | 2, 0 | 6 | 93 | saddle | 3 brace, chisel+, featherplug, findgrain, mattock+, 3 pick+, rubble, scoring, 2 shim, wall+ |
| Cairns forced | 2000304 | 70, 68 | 2, 0 | 4 | 85 | felt, mossy | 3 brace, chisel+, featherplug, grain, mattock+, 2 pick+, rubble, shim, wall, wedge |
| Edges forced | 2000017 | 70, 70 | 0, 0 | 1 | 111 | coldchisel, hardhat | bar, 3 brace, chisel+, doubleshift, edgeonedge+, lamp, mattock+, 2 pick+, rubble, temper, wall+ |
| Edges forced | 2000031 | 68, 68 | 0, 0 | 6 | 76 | colours | brace, 2 brace+, chisel+, crust, hatchet, heirloom, lamp, mallet, mattock+, 3 pick+, rubble, wall+ |
| Edges forced | 2000087 | 66, 66 | 0, 0 | 10 | 101 | loudhammer, hobnails | brace, 2 brace+, chisel+, drawedge, findgrain, getbehind, lamp, mattock+, 3 pick+, rubble, swing+, wall+, walling |
| Edges forced | 2000213 | 65, 65 | 0, 0 | 8 | 83 | file | auger, barrow, 3 brace+, burst, chisel+, drawedge+, lamp+, mattock+, 2 pick+, rubble, wall+ |
| Edges forced | 2000297 | 70, 70 | 0, 0 | 4 | 1 |  | 3 brace, chisel, hatchet, lamp, mattock+, peg, 3 pick, rubble, sledge, temper, wall, walling |
| Cracks forced | 2000136 | 70, 70 | 0, 0 | 4 | 84 | crackedbell | 3 brace, chisel+, drillline, featherplug, mattock+, 3 pick+, rubble, runcrack, wall+, wedge |
| Cracks forced | 2000262 | 70, 70 | 0, 0 | 5 | 80 | mallet | 2 brace, brace+, cairn, chisel+, drill, faultline, mattock+, peg, 3 pick+, prop, rubble, wall+ |
| Cairns forced | 2000031 | 70, 70 | 0, 0 | 5 | 91 | colours | 2 brace, brace+, cairn+, capstone, cavein, chisel+, drive, mattock+, peg, 3 pick+, rubble, spit, wall+ |
| Cairns forced | 2000171 | 68, 68 | 0, 0 | 4 | 86 | mallet | brace, 2 brace+, cairn, cairnhammer, chisel+, doubleshift, lamp, landslide, mattock+, 3 pick+, rubble, wall+, wedgecairn |
| Walls forced | 2000003 | 70, 70 | 0, 0 | 4 | 100 | apron, stamp | 3 brace, chisel+, fold, fold+, hurdle, lamp, mattock+, 3 pick+, prop, rubble, tailings, wall+, walling |
| Walls forced | 2000010 | 70, 70 | 0, 0 | 6 | 84 | crock | 3 brace, cavein, chisel+, fold+, lamp, mattock+, 2 pick+, raisecourse, rubble, topple+, wall+ |
| Walls forced | 2000122 | 70, 70 | 0, 0 | 4 | 111 | coldchisel, wedgebag | 2 brace, brace+, cavein, chisel+, fold+, mattock+, 3 pick+, prop, rebuild, rubble, spit, turf, wall+ |
| Walls forced | 2000220 | 70, 70 | 0, 0 | 2 | 122 | listening | 3 brace, chisel+, fold, 2 lamp, mattock+, 2 pick+, raisecourse, rubble, topple+, turf, wall+ |
| Walls forced | 2000283 | 70, 70 | 0, 0 | 4 | 122 | crock, stamp | 3 brace, chisel+, fold+, gatepost+, hail, hurdle, lamp, mattock+, 2 pick+, rebuild, rubble, tailings, wall+ |

## The Mason

39 met it; came with 64 of 70 health, left with 41, in 4.4 turns; ended 0; 19 cards, 10.1 of them better, 3.3 trophies, 78 money; 23.5 health to hits and 0.0 to what Block does not stop a fight (39 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Edges forced | 2000276 | 70, 8 | 62, 0 | 6 | 28 | splitting, bargain, feltboots | auger, 2 brace, cairnhammer, chisel+, digin+, digin++, doubleshift, drillline, drillline++, mattock++, pick+, rubble, sledge++, wall |
| Edges forced | 2000010 | 70, 11 | 59, 0 | 8 | 54 | crock, masonplumb, glowglass | adze++, 2 brace, brace+, cavein++, chisel++, 2 drawedge, 2 heirloom, lamp, mallet++, 3 pick++, rubble, temper, wall++, walling, walling+ |
| Cracks forced | 2000262 | 70, 20 | 50, 0 | 3 | 203 | mallet, bargain, stamp, oresack | 3 brace++, brittle++, cairn, chisel++, drill, faultline, faultline++, longshift, mattock++, peg, 2 pick++, prop, rubble, runcrack+, wall++ |
| Cairns forced | 2000045 | 67, 17 | 50, 0 | 5 | 61 | apron, heavypack, crackedbell | 3 brace+, cairn++, cairnhammer, cairnhammer+, chisel+, counting+, lamp, landslide, mattock++, 3 pick++, 5 rubble, throughstone+, wall+, weakspot, wedgecairn, wedgecairn++ |
| Cairns forced | 2000031 | 70, 22 | 48, 0 | 7 | 27 | colours, sunstone | brace, 2 brace+, cairn+, capstone, cavein, chisel+, drive, gap, mattock++, peg, pick+, pick++, rubble, spit, throughstone++, wall+ |
| Cairns forced | 2000122 | 70, 22 | 48, 0 | 6 | 3 | coldchisel, wedgebag, bottomless, splitting | brace+, 2 brace++, cairnhammer+, cairnhammer++, cast++, cavein, chisel++, claimcairn, heaped, lamp, landslide, mattock++, 2 pick++, readstones, rubble, wall++, wedge+ |
| Walls forced | 2000017 | 70, 23 | 47, 0 | 6 | 55 | coldchisel, hardhat, heavypack | behindwall+, 3 brace+, cavein, chisel+, getbehind+, hurdle, longshift, mattock++, pick++, 3 rubble, spit++, tailings, topple+, wall+ |
| Edges forced | 2000066 | 44, 1 | 43, 0 | 6 | 89 | toll, oldapron, everlit | brace, 2 brace+, 2 cavein, chisel++, drillline+, gap+, hammer, heirloom, lamp, luckyfind++, mattock+++, rubble, scoring++, spalling+, temper++, wall++ |
| Cairns forced | 2000171 | 46, 5 | 41, 0 | 8 | 94 | mallet, sunstone, hobnails, crook, gloves | 2 brace+, cairn, cairnhammer, capstone+, chisel+, doubleshift, gap, grain++, lamp, landslide, mattock++, 3 pick++, rubble, wall, wall+, wedgecairn |
| Cracks forced | 2000255 | 56, 16 | 40, 0 | 6 | 83 | hardhat, heavypack, pocketmirror, listening | brace, 2 brace++, chisel++, drillline++, hail, longshift, mattock++, pick++, 5 rubble, runcrack, spit++, split, wall++, wedge++, wedgecairn+, wedgecairn++ |
| Cairns forced | 2000136 | 70, 30 | 40, 0 | 6 | 87 | crackedbell, heavyhammer, gloves | brace, 2 brace+, cairnhammer++, capstone, chisel++, counting, featherplug, grain++, landslide, mattock++, 3 pick++, rubble, swing++, throughstone, wall+, wedge |
| Cracks forced | 2000038 | 70, 31 | 39, 0 | 3 | 2 | hardhat, heavypack | adze, 3 brace, chisel+, drillline++, gap, mattock++, 4 rubble, shim+, spalling++, spit+, temper, wall, 2 wedgecairn |
| Walls forced | 2000220 | 70, 32 | 38, 0 | 9 | 65 | listening, sunstone | 3 brace, buttress+, chisel+, fold, lamp, mattock++, penin++, pick+, raisecourse, rampart, rubble, tailings+, topple+, turf, wall+, walling++ |
| Cracks forced | 2000101 | 70, 34 | 36, 0 | 4 | 73 | mossy, sunstone | brace, 2 brace+, cavein, chisel++, drillline, 2 featherplug, holdsplit+, mattock++, pick++, rubble, scoring, 2 shatter++, spalling, wall+, wedge++ |
| Walls forced | 2000122 | 70, 39 | 31, 0 | 8 | 48 | coldchisel, wedgebag, bottomless, vest, splitting | brace, 2 brace+, buttress+, cavein, chisel++, fold++, mattock++, penin+, 2 pick++, prop, rebuild, rubble, spit, tailings++, turf, wall++ |
| Edges forced | 2000297 | 70, 45 | 25, 0 | 3 | 3 | sunstone | 3 brace, chisel, edgeonedge, hatchet, lamp, mattock++, peg, pick+, rubble, scoring+, sledge++, temper, temper+, wall, walling |
| Cracks forced | 2000136 | 67, 44 | 23, 0 | 4 | 167 | crackedbell, heavyhammer, gloves | brace, 2 brace+, chisel++, drillline, drillline++, featherplug, freezethaw+, mattock++, 2 pick++, rubble, runcrack, runcrack++, swing++, wall++, wedge |
| Cairns forced | 2000108 | 35, 12 | 23, 0 | 7 | 101 | vest, bargain, box | 2 brace, cavein, cavein++, chisel++, claimcairn++, drive+, lamp, mattock++, 3 pick++, rubble, throughstone, wall++, waymark, wedge |
| Cracks forced | 2000059 | 62, 44 | 18, 0 | 4 | 170 | crackedbell, masonplumb, pocketmirror, saltpouch | 2 brace, brace+, chisel++, drill, featherplug, mattock++, 2 pick++, prop++, rubble, scoring, scoring+, shatter+, spit, split, 2 wall++ |
| Cracks forced | 2000087 | 70, 52 | 18, 0 | 4 | 23 | loudhammer, heavypack | brace, 2 brace+, cavein, chisel++, drill, drillline+, faultline, featherplug, holdsplit++, mattock++, 3 rubble, spit++, swing+, wall+, wedge, wedge+, wedgecairn+ |
| Cracks forced | 2000276 | 70, 52 | 18, 0 | 4 | 72 | splitting, bargain, feltboots, loudhammer | brace, brace++, chisel++, digin++, drillline, drillline+, featherplug, 2 holdsplit+, mattock++, prop++, rubble, wall++, wedgecairn++ |
| Walls forced | 2000283 | 70, 52 | 18, 0 | 6 | 98 | crock, stamp, bargain, hobnails, feltboots, colours | 3 brace, chisel+, fold, fold+, gatepost+, grain++, hail, hurdle, mattock++, 2 pick++, prop++, rampart+, rebuild, rubble, tailings, tailings++, wall+ |
| Cracks forced | 2000094 | 37, 21 | 16, 0 | 5 | 190 | saddle, heavypack, dovetail | brace+, 2 brace++, chisel++, commission++, 2 featherplug, 2 pick++, prop, 4 rubble, scoring, scoring++, 2 shim, wall++ |
| Cairns forced | 2000010 | 70, 56 | 14, 0 | 3 | 23 | masonplumb | behindstones++, 3 brace, cairn++, chisel++, claimcairn, drive, heaped+, landslide, 2 pick++, rubble, spit++, wall |
| Cracks forced | 2000115 | 47, 35 | 12, 0 | 3 | 126 | crackedbell, heavypack, cloth, pocketmirror | adze, bar+, 2 brace, brace+, chisel++, freezethaw, holdsplit+, lamp, mattock++, prop, 5 rubble, runcrack, scoring+, 2 spalling+, spit+, temper, wall++ |
| Cairns forced | 2000304 | 70, 58 | 12, 0 | 3 | 16 | felt, mossy, doublehook, tooth | brace, brace+, cairnhammer++, chisel++, featherplug, grain, longshift, mattock++, pick++, rubble, shim, wall+, wedge |
| Edges forced | 2000059 | 47, 36 | 11, 0 | 3 | 170 | crackedbell, masonplumb, pocketmirror, saltpouch | 2 anvil, 3 brace, chisel++, edgeonedge, hatchet, heirloom, mattock++, 2 pick++, prop++, rubble, spit, temper, 2 wall++ |
| Edges forced | 2000017 | 70, 61 | 9, 0 | 2 | 40 | coldchisel, hardhat, heavypack | bar, 3 brace, cairnhammer++, chisel++, drawedge+, edgeonedge+, hammer++, heirloom, longshift, mattock++, 2 pick++, 3 rubble, temper, wall+ |
| Edges forced | 2000038 | 70, 61 | 9, 0 | 2 | 2 | hardhat, heavypack | adze, auger, auger++, barrow+, 3 brace, chisel+, drillline++, edgeonedge, gap, hammer++, mattock++, 4 rubble, spalling++, spit, temper, wall |
| Edges forced | 2000031 | 70, 62 | 8, 0 | 3 | 42 | colours, sunstone | 3 brace+, chisel+, crust, hatchet, heirloom, mallet, 3 pick++, rubble, temper, wall+, walling++ |
| Edges forced | 2000087 | 70, 65 | 5, 0 | 4 | 52 | loudhammer, hobnails, heavypack, vest, echostone | barrow++, 3 brace+, cairnhammer++, chisel+, crust++, drawedge, findgrain, getbehind, lamp, mattock++, 3 pick++, 4 rubble, swing+, temper, wall+, walling |
| Cracks forced | 2000024 | 41, 39 | 2, 0 | 2 | 85 | saltpouch, doublehook, vest, tooth, coldchisel | bar++, brace, brace+, brace++, chisel++, doubleshift+, drill, featherplug, freezethaw, lamp, mattock++, 2 pick++, prop+, rubble, shim, spit, split, split++, wall++, wedgecairn+ |
| Cracks forced | 2000108 | 66, 64 | 2, 0 | 3 | 56 | vest, bargain, box | brace, brace++, cavein, chisel++, drill++, drillline+, featherplug, getbehind, mattock++, pick++, rubble, scoring, scoring+, 2 shatter+, wall++, wedge |
| Edges forced | 2000213 | 70, 70 | 0, 0 | 1 | 93 | file, oldapron, stamp | anvil++, auger+, auger++, barrow+, 2 brace+, brace++, burst+, chisel+++, drawedge+, hatchet+, lamp+, mallet++, mark, mattock+++, pick+++, rubble, wall++ |
| Cairns forced | 2000094 | 70, 70 | 0, 0 | 3 | 100 | saddle, heavypack, dovetail | brace, brace+, brace++, cairnhammer, capstone, chisel++, heaped, heaped++, landslide, 2 pick++, prop, 4 rubble, shim, wall++, waymark+ |
| Cairns forced | 2000283 | 70, 70 | 0, 0 | 3 | 128 | crock, stamp, bargain, feltboots, colours | 2 brace+, brace++, cairn++, cairnhammer++, chisel++, claimcairn, claimcairn++, 2 drive, hail, heaped+, lamp, mattock++, 3 pick++, prop++, readstones++, rubble, standing, wall++ |
| Walls forced | 2000003 | 70, 70 | 0, 0 | 3 | 123 | apron, stamp, doublehook, everlit, feltboots | behindwall++, 3 brace, cavein+, chisel++, doubleshift, fold, fold+, hurdle, hurdle+, 2 lamp, mattock++, 2 pick++, prop, rampart+, rubble, tailings, throughstone++, wall++, walling |
| Walls forced | 2000010 | 65, 65 | 0, 0 | 3 | 84 | crock, masonplumb, glowglass | brace, brace+, brace++, cavein, cavein++, chisel++, fold++, 2 pick++, raisecourse, rampart, rubble, spit++, tailings+, topple+, wall++, walling+ |
| Walls forced | 2000262 | 70, 70 | 0, 0 | 3 | 113 | mallet, bargain, stamp, oresack | behindwall+, 2 brace, brace+, cairn, chisel++, fold+, gatepost++, kit+, mattock++, 2 pick++, prop, raisecourse, rampart, rampart+, rubble, throughstone+, topple, wall++ |

## Every room

| act | room | tier | met | came with | cost | to hits | to what Block does not stop | turns | ended |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Great Tor | boss | 39 | 69 | 11.6 | 11.6 | 0.0 | 5.5 | 0 |
| 1 | The Stone Ring | elite | 17 | 68 | 10.5 | 10.5 | 0.0 | 4.6 | 0 |
| 1 | The Ice Cave | elite | 24 | 69 | 7.2 | 7.2 | 0.0 | 3.0 | 0 |
| 1 | More Rocks | normal | 1 | 70 | 9.0 | 9.0 | 0.0 | 6.0 | 0 |
| 1 | Wolves at the Door | normal | 9 | 70 | 4.4 | 4.4 | 0.0 | 4.9 | 0 |
| 1 | Walking Rocks | normal | 13 | 70 | 3.7 | 3.7 | 0.0 | 6.4 | 0 |
| 1 | The Lone Rock | normal | 3 | 70 | 3.3 | 3.3 | 0.0 | 2.3 | 0 |
| 1 | The Burrow | normal | 2 | 70 | 3.0 | 3.0 | 0.0 | 3.0 | 0 |
| 1 | An Old Tunnel | normal | 39 | 66 | 1.5 | 1.5 | 0.0 | 4.0 | 0 |
| 1 | Under the Floor | normal | 17 | 70 | 0.8 | 0.8 | 0.0 | 3.6 | 0 |
| 1 | Straight Down | normal | 2 | 70 | 0.0 | 0.0 | 0.0 | 1.0 | 0 |
| 2 | The Mason | boss | 39 | 64 | 23.5 | 23.5 | 0.0 | 4.4 | 0 |
| 2 | The Foreman | elite | 17 | 65 | 22.6 | 22.6 | 0.0 | 4.2 | 0 |
| 2 | The Thing in the Lake | elite | 19 | 59 | 13.2 | 13.2 | 0.0 | 3.7 | 0 |
| 2 | Watch on the Shelf | normal | 9 | 70 | 16.1 | 16.1 | 0.0 | 6.9 | 0 |
| 2 | The Still Lake | normal | 1 | 70 | 14.0 | 14.0 | 0.0 | 1.0 | 0 |
| 2 | The Scaffold | normal | 2 | 70 | 12.0 | 12.0 | 0.0 | 1.0 | 0 |
| 2 | The Horn-blower | normal | 1 | 70 | 12.0 | 12.0 | 0.0 | 2.0 | 0 |
| 2 | Out of the Lake | normal | 11 | 69 | 10.8 | 10.8 | 0.0 | 3.7 | 0 |
| 2 | Marl's Lamp | normal | 39 | 64 | 9.5 | 9.5 | 0.0 | 4.5 | 0 |
| 2 | Crawlers | normal | 19 | 69 | 4.7 | 4.7 | 0.0 | 5.4 | 0 |
| 2 | The Shell-Beast | normal | 2 | 60 | 3.5 | 3.5 | 0.0 | 4.5 | 0 |
| 2 | Shell and Eel | normal | 2 | 70 | 2.5 | 2.5 | 0.0 | 5.0 | 0 |
| 2 | Glow Moss | normal | 1 | 60 | 0.0 | 0.0 | 0.0 | 3.0 | 0 |
| 3 | The King | boss | 39 | 63 | 41.2 | 41.6 | 0.0 | 4.4 | 23 |
| 3 | The Lamp-thief | elite | 20 | 52 | 19.1 | 19.1 | 0.0 | 2.8 | 0 |
| 3 | The Shield-bearer | elite | 15 | 58 | 7.9 | 7.9 | 0.0 | 2.3 | 0 |
| 3 | The Miners | normal | 10 | 67 | 20.9 | 20.9 | 0.0 | 2.7 | 0 |
| 3 | A Dry Fountain | normal | 5 | 63 | 17.2 | 17.2 | 0.0 | 4.6 | 0 |
| 3 | A Mender at the Wall | normal | 13 | 68 | 12.0 | 12.0 | 0.0 | 3.5 | 0 |
| 3 | Lamp-eaters | normal | 16 | 68 | 11.6 | 11.6 | 0.0 | 2.4 | 0 |
| 3 | The Keystone | normal | 39 | 55 | 8.3 | 8.3 | 0.0 | 3.0 | 0 |
| 3 | The Horn Hall | normal | 4 | 56 | 0.0 | 0.0 | 0.0 | 1.5 | 0 |
