# Delve!, build 95f91ba08: what each run held as each fight opened

Runs of 22 December on Hard by test players that see only what a player sees, played again with the same moves to write down what each run holds as each fight opens. A kind forced is the strongest player held to that kind of deck. The runs of Edges, Cracks, Cairns and Walls that met The King were written first, so while some are still to come this folder holds more of the long runs than the whole does. `turns.jsonl` holds The King, the Great Tor and The Mason a line a fight and in it an entry a turn: `hp` and `foes` as the turn begins, `intents` (what each foe means to do, by its id), `dealt`, `block` as the turn ends, `took` (health lost to `hits`, and to what Block does not stop), `absorbed` (what Block took).

A line a run: `seed`, `result`, `act`, `fights`; a fight: `act`, `day`, `case`, `name`, `tier`, `health`, `maxHealth`, `gold`, `relics` and `deck` as it opens, then `left` (0: it ended the run), `turns`, `won`; `toHits`, `pastBlock` and `healed` say how the health went where they were written: to hits, to a loss Block does not stop, and what came back. In a deck `+` is a better card.

| player | runs | won | lost in act 1, 2, 3 |
|---|---|---|---|
| Edges forced (`edge.jsonl`) | 21 | 3 | 0, 0, 18 |
| Cracks forced (`quarry.jsonl`) | 17 | 8 | 0, 0, 9 |
| Cairns forced (`cairn.jsonl`) | 12 | 5 | 0, 0, 7 |
| Walls forced (`mason.jsonl`) | 12 | 6 | 0, 0, 6 |
| Ore forced (`lode.jsonl`) | 5 | 3 | 0, 0, 2 |
| Light forced (`lamplight.jsonl`) | 21 | 17 | 0, 0, 4 |
| the strongest, free choice (`free.jsonl`) | 10 | 8 | 0, 0, 2 |
| a person's habits (`habits.jsonl`) | 12 | 9 | 0, 0, 3 |

## The rooms asked for

| room | met | ended | health in | cost | to hits | to what Block does not stop | turns |
|---|---|---|---|---|---|---|---|
| The King | 110 | 51 | 63 | 35.9 | 36.6 | 0.0 | 4.1 |
| The Great Tor | 110 | 0 | 69 | 12.2 | 12.2 | 0.0 | 5.6 |
| The Mason | 110 | 0 | 65 | 20.4 | 20.5 | 0.0 | 4.3 |

To hits and to what Block does not stop are known of 1392 of the 1392 fights, so the two need not add up to the cost. Over all of them:

| kind of room | fights | to hits | to what Block does not stop | of that, to end the fight on turn 1 |
|---|---|---|---|---|
| ordinary | 728 | 5874 | 0 | 0 |
| hard | 334 | 4065 | 0 | 0 |
| last | 330 | 7616 | 0 | 0 |

## The King

110 met it; came with 63 of 70 health, left with 27, in 4.1 turns; ended 51; 24 cards, 14.6 of them better, 5.5 trophies, 69 money; 36.6 health to hits and 0.0 to what Block does not stop a fight (110 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Edges forced | 2000010 | 70, **ended** | 70, 0 | 16 | 42 | crock, masonplumb, glowglass, heavypack, apron | adze++, 3 brace++, cavein++, chisel+++, 2 drawedge, 2 heirloom, longshift+, longshift++, mallet++, 3 pick+++, 4 rubble, temper, wall++, walling, walling+, walling++ |
| Edges forced | 2000017 | 70, **ended** | 70, 0 | 3 | 29 | coldchisel, hardhat, heavypack, frostwedge | bar, 2 brace, brace++, cairnhammer++, chisel++, drawedge+, edgeonedge+, hammer++, hammer+++, heirloom, hone+++, longshift, mattock+++, pick+++, 7 rubble, spalling+++, temper, temper++, wall++, walling++ |
| Edges forced | 2000031 | 70, **ended** | 70, 0 | 4 | 51 | colours, sunstone, annex, oresack | adze+++, 2 brace+, brace+++, chisel+++, crust, hatchet, hatchet++, heirloom, longshift++, mallet, pick+++, rubble, spalling+++, temper, temper+++, wall+++, walling++ |
| Edges forced | 2000087 | 70, **ended** | 70, 0 | 4 | 77 | loudhammer, hobnails, heavypack, vest, echostone, bottomless, glowglass | barrow++, 3 brace+, cairnhammer++, chisel+++, crust++, drawedge, findgrain, lamp, mattock+++, 3 pick+++, 8 rubble, spit, swing+++, temper, wall++, wall+++, walling, walling++ |
| Edges forced | 2000269 | 70, **ended** | 70, 0 | 6 | 44 | cloth, oldapron, heavypack | auger, 3 brace, chisel++, crowbar, crust+++, drawedge++, hatchet, hone+, hone+++, 4 rubble, spalling, spalling++, 2 temper, temper++, wall |
| Cracks forced | 2000101 | 70, **ended** | 70, 0 | 6 | 11 | mossy, sunstone, heavypack, vest, feltboots | aside++, brace, brace++, brace+++, cavein, chisel+++, drillline, drillline+++, 2 featherplug, holdsplit+, mattock+++, 4 rubble, scoring, 3 shatter++, spalling, split+++, wall+++, wedge++ |
| Cracks forced | 2000199 | 70, **ended** | 70, 0 | 2 | 31 | strap, saddle, heavyhammer, crock, cloth, heavypack | 3 brace+, cavein+, chisel+, featherplug+, holdsplit++, longshift, mattock+++, pick+++, prop+++, 3 rubble, scoring, shatter, split, split++, wall+, wedge |
| Cairns forced | 2000094 | 70, **ended** | 70, 0 | 6 | 77 | saddle, heavypack, dovetail, bottomless | barrow+++, 3 brace++, cairnhammer, capstone, chisel+++, counting, heaped, heaped++, landslide, 8 rubble, shim, shim+++, wall++, waymark+ |
| Cairns forced | 2000108 | 70, **ended** | 70, 0 | 11 | 12 | vest, bargain, box, heavypack | barrow++, brace+, brace++, cairnhammer++, cavein, cavein++, chisel+++, claimcairn++, drive+, landslide++, mattock+++, peg+++, 2 pick+++, prop+++, 4 rubble, throughstone, wall++, waymark, wedge |
| Cairns forced | 2000171 | 70, **ended** | 70, 0 | 14 | 121 | mallet, sunstone, hobnails, crook, gloves, bargain, loudhammer, glowglass | 2 brace++, cairn, cairnhammer, cairnhammer++, capstone+, chisel+++, doubleshift, gap, hail++, landslide, landslide+, longshift++, mattock+++, 3 pick+++, prop++, rubble, wall, wall+++, wedgecairn |
| Cairns forced | 2000304 | 70, **ended** | 70, 0 | 4 | 96 | felt, mossy, doublehook, tooth, heavypack, gloves, saddle | behindstones++, brace++, brace+++, cairnhammer++, chisel+++, drive++, featherplug, grain, longshift, longshift+, mattock+++, 4 rubble, shim, 2 shim+++, wall+++, wedge |
| Walls forced | 2000003 | 70, **ended** | 70, 0 | 10 | 97 | apron, stamp, doublehook, everlit, feltboots, sunstone, dovetail | behindwall++, 3 brace, cavein+, chisel+++, doubleshift, fold+, fold++, hurdle, hurdle+, lamp, mattock+++, pick+++, prop, 2 rampart+, rubble, tailings, throughstone++, wall+++, walling |
| Walls forced | 2000129 | 70, **ended** | 70, 0 | 6 | 80 | crackedbell, ropebell, heavypack, mossy, masonplumb, wedgebag, crook | behindwall+, brace++, brace+++, breakguard++, chisel+++, 2 fold+++, mattock+++, peg+++, penin+, 2 pick+++, 8 rubble, 2 shim++, tailings, tailings+++, wall, wall+++, walling++ |
| Walls forced | 2000164 | 70, **ended** | 70, 0 | 6 | 99 | dovetail, hardhat, sunstone, crock, masonplumb, mossy, hobnails | brace, 2 brace+, chisel+++, crust+++, 2 fold+, hurdle, mattock+++, 3 pick+++, rampart, rubble, shalewall+++, shim+, staggered, throughstone, throughstone+, turf++, wall+++, weakspot+++ |
| Walls forced | 2000220 | 70, **ended** | 70, 0 | 8 | 82 | listening, sunstone, masonplumb, crock, everlit | 3 brace, buttress+, chisel+++, fold++, grain++, 2 lamp, mattock+++, 2 penin++, raisecourse, rampart, rampart++, rubble, staggered++, tailings+, topple+, topple+++, turf, wall+++, 2 walling++ |
| Walls forced | 2000234 | 70, **ended** | 70, 0 | 4 | 91 | feltboots, heavypack, doublehook, ropebell | 3 brace, chisel+++, doubleshift+, fold, hail+++, hurdle, hurdle+++, mattock+++, niche+, 2 pick+++, raisecourse, rampart, 7 rubble, staggered++, throughstone+, wall, wall+++, walling+, wind |
| Ore forced | 2000010 | 70, **ended** | 70, 0 | 9 | 30 | crock, masonplumb, heavypack, apron | 3 brace+++, cavein+, chisel+++, dowsing+++, hush+++, lode++, longshift+, muffle++, muffle+++, paydirt+++, prospector+++, 4 rubble, spit++, wall+++ |
| Light forced | 2000010 | 70, **ended** | 70, 0 | 13 | 21 | crock, masonplumb, glowglass, heavypack | 2 brace++, brace+++, 2 cavein++, chisel+++, lamp++, lightroom+, mallet++, niche+++, 2 pail+++, prospector+++, 3 rubble, spit++, wall+++ |
| the strongest, free choice | 2000255 | 70, **ended** | 70, 0 | 4 | 91 | hardhat, heavypack, pocketmirror, listening, frostwedge, hobnails, apron | barrow+++, brace++, 2 brace+++, chisel+++, hail, hail++, hurdle+, ineyes, lamp+, lightroom, mallet+, mattock+++, muffle, muffle++, noon+, 2 pick+++, prop++, raisecourse, rampart, rampart+, 9 rubble, shake+++, split, split++, wall+++ |
| Edges forced | 2000199 | 69, **ended** | 69, 0 | 3 | 51 | strap, saddle, heavyhammer, cloth, heavypack | anvil+, auger+, brace+, 2 brace++, burst+, cairnhammer++, cavein+, chisel+++, crowbar+, hammer+, hammer++, longshift+, mattock+++, pick+++, 3 rubble, sledge+++, temper++, wall++, walling+ |
| Edges forced | 2000101 | 68, **ended** | 68, 0 | 4 | 50 | sunstone, heavypack, feltboots | aside++, 3 brace, cairnhammer++, chisel+, 2 drawedge, drawedge+, drillline++, drillline+++, hail++, hatchet+++, mallet++, 2 mark, mark+, mattock+++, pick+++, 4 rubble, sledge+++, spalling, temper, wall |
| Light forced | 2000038 | 68, **ended** | 68, 0 | 17 | 67 | hardhat, heavypack, bellows, crock | barrow+, 3 brace+, chisel+++, dazzle+++, grain+++, lamp, lightroom, lightroom+, pail, prospector++, 8 rubble, shim+, spit+, wall+++ |
| Light forced | 2000136 | 67, **ended** | 67, 0 | 14 | 25 | crackedbell, heavyhammer, gloves, heavypack, plumb | brace, brace+, brace++, cast+++, chisel+++, gap+, glowworm++, grain++, lamp, mallet+, mattock+++, prospector+++, 4 rubble, swing+++, wall++ |
| Cracks forced | 2000038 | 66, **ended** | 66, 0 | 2 | 7 | hardhat, heavypack, bellows, crock | adze, 2 brace, brace++, doubleshift, drill++, drillline++, faultline+++, featherplug+, gap, 8 rubble, shatter++, shim+, spalling++, spit+, wall+++, wedge+++, 2 wedgecairn |
| Cracks forced | 2000094 | 65, **ended** | 65, 0 | 4 | 92 | saddle, heavypack, dovetail, bottomless | barrow+++, 3 brace+++, commission++, drill+++, featherplug, featherplug+++, freezethaw+, prop, 8 rubble, 2 scoring++, 2 shim, shim+++, wall+++ |
| Cracks forced | 2000255 | 64, **ended** | 64, 0 | 3 | 31 | hardhat, heavypack, pocketmirror, listening, frostwedge | bar, barrow+++, 3 brace++, chisel+++, drillline++, faultline+++, flaws++, gap++, longshift, mattock+++, pick+++, 8 rubble, runcrack+, spit++, split, wall+++, wedge++, wedgecairn+, wedgecairn++ |
| Cairns forced | 2000045 | 64, **ended** | 64, 0 | 2 | 19 | apron, heavypack, crackedbell, bargain | 2 brace+, brace++, cairn++, cairnhammer, cairnhammer+, cairnhammer++, chisel++, counting+, heaped+++, landslide, landslide++, mattock+++, pick++, 2 pick+++, 8 rubble, throughstone+, wall++, weakspot, wedgecairn, wedgecairn++ |
| Cairns forced | 2000255 | 64, **ended** | 64, 0 | 2 | 56 | hardhat, heavypack, pocketmirror, listening, frostwedge, hobnails | barrow+++, brace, 2 brace+, cairnhammer+, chisel++, foot+++, hail, landslide++, longshift, mattock+++, peg, 3 pick+++, prop, readstones++, 8 rubble, spit, throughstone, wall+, wedge++, wedgecairn+, wedgecairn++ |
| Edges forced | 2000255 | 63, **ended** | 63, 0 | 2 | 56 | hardhat, heavypack, pocketmirror, listening, frostwedge, hobnails | auger++, bar, 3 brace, cairnhammer+, chisel++, drillline++, gap++, hatchet, hone, hone++, lamp, longshift, mallet+, mattock+++, 2 pick+++, prop, 8 rubble, spit, temper, temper++, wall++ |
| Cracks forced | 2000241 | 63, **ended** | 63, 0 | 9 | 77 | glowglass, heavypack, heavyhammer, listening | adze++, aside+++, barrow++, 3 brace+, brittle, cavein, chisel+++, drill+++, faultline+++, freezethaw+, hail, holdsplit++, 8 rubble, shatter+++, spalling+, wall++ |
| Edges forced | 2000066 | 61, **ended** | 61, 0 | 5 | 61 | toll, oldapron, everlit, bargain, mossy | aside+++, brace, 2 brace+++, 2 cavein, drillline+, gap+, hammer, heirloom, lamp, longshift+++, luckyfind++, mallet++, rubble, scoring++, spalling+, spalling++, 2 temper++, wall+++ |
| Walls forced | 2000017 | 61, **ended** | 61, 0 | 2 | 29 | coldchisel, hardhat, heavypack, frostwedge | behindwall+, 3 brace+, cavein, chisel+++, doubleshift+, getbehind+, hurdle, longshift, mattock+++, pick+++, raisecourse++, 7 rubble, spit++, tailings, topple+, wall++, walling++, walling+++ |
| Edges forced | 2000290 | 59, **ended** | 94, 0 | 7 | 96 | file, doublehook, heavypack, saddle | bar++, 2 brace, brace+++, chisel+++, crowbar, crust, crust+++, drawedge, gap++, hatchet, hone++, mallet+, mattock+++, pick+++, 4 rubble, shim, 2 temper, wall+++ |
| Cracks forced | 2000087 | 58, **ended** | 74, 0 | 4 | 126 | loudhammer, heavypack, bottomless, crook, glowglass | brace, brace+, brace+++, cavein, chisel+++, crust+++, drill, drillline+, faultline, featherplug, freezethaw++, holdsplit++, 8 rubble, runcrack+++, spit++, spit+++, swing+++, wall, wall+++, wedge, wedge+, wedgecairn+ |
| the strongest, free choice | 2000017 | 58, **ended** | 58, 0 | 4 | 66 | coldchisel, hardhat, heavypack, glowglass, frostwedge, splitting | behindwall+, brace, brace+, brace++, cairn+++, cavein, chisel++, drill+, glowworm, hurdle, hush+++, lamp, lightroom, lightroom+, mattock+++, moonstone, penin++, 2 pick+++, 2 prospector++, raisecourse++, readstones, readstones+, 9 rubble, spit++, wall++, walling, walling+++ |
| Light forced | 2000017 | 55, **ended** | 55, 0 | 3 | 34 | coldchisel, hardhat, heavypack, frostwedge | 3 brace++, cast, cavein, chisel+++, getbehind+++, glowworm, ineyes, lamp+, lightroom, lightroom+, longshift, mattock+++, 2 prospector++, 7 rubble, spit++, wall++ |
| Edges forced | 2000297 | 51, **ended** | 51, 0 | 2 | 71 | sunstone, annex, strap, pocketmirror | 3 brace, chisel+++, edgeonedge, hatchet, lamp, mallet++, mark++, mattock+++, peg, pick+++, rubble, scoring+, sledge+++, swing+++, temper, temper+, wall+, walling |
| Edges forced | 2000234 | 50, **ended** | 50, 0 | 2 | 60 | heavypack, doublehook, ropebell | auger, 3 brace, chisel+++, crowbar, drillline, hammer, hatchet, hatchet+++, heirloom+, lamp, mallet++, mark, mattock+++, pick+++, 7 rubble, sledge+++, spalling+++, temper, wall, walling |
| Cairns forced | 2000129 | 50, **ended** | 50, 0 | 3 | 55 | crackedbell, ropebell, heavypack, mossy, masonplumb, crook | 2 brace+++, cairnhammer+++, chisel+++, grain, 2 guide++, heaped++, landslide++, mattock+++, peg+++, 8 rubble, shim++, shim+++, wall, wall+++, wedgecairn+, wedgecairn++ |
| Edges forced | 2000059 | 49, **ended** | 49, 0 | 4 | 88 | crackedbell, masonplumb, pocketmirror, saltpouch, bargain, felt, saddle | 2 anvil, 2 brace, brace+++, chisel+++, edgeonedge, hatchet, heirloom, hone++, mallet+++, mattock+++, pick+++, prop++, rubble, spit, temper, temper+++, 2 wall+++, walling++ |
| Edges forced | 2000108 | 49, **ended** | 49, 0 | 3 | 130 | vest, bargain, box, heavypack, mallet | anvil+++, brace++, brace+++, cairn, cavein, cavein+, cavein++, chisel+++, drillline+, drillline+++, hammer++, hatchet, lamp, mallet+, mallet+++, mark+++, mattock+++, pick+++, prop++, 5 rubble, scoring, scoring+, temper, wall+++ |
| Edges forced | 2000185 | 49, **ended** | 49, 0 | 3 | 93 | plumb, hardhat, sunstone, wedgebag, glowglass, masonplumb, file, everlit | barrow+++, brace+, 2 brace+++, chisel+++, crowbar, digin++, drawedge, drillline++, hail++, hatchet, heirloom, lamp, longshift+, longshift++, mallet, mark+++, mattock+++, pick+++, rubble, scoring++, shim+, spalling+, temper, wall+++, walling+, walling++ |
| Cracks forced | 2000024 | 49, **ended** | 49, 0 | 3 | 201 | saltpouch, doublehook, vest, tooth, coldchisel, sunstone, plumb, apron | bar++, bar+++, brace, 2 brace+++, cavein+, chisel+++, doubleshift+, drill, featherplug, freezethaw, mattock+++, 2 pick+++, prop+, rubble, shim, spit, split, split++, wall+++, wedge+++, wedgecairn+ |
| Edges forced | 2000115 | 47, **ended** | 47, 0 | 4 | 200 | crackedbell, heavypack, cloth, pocketmirror, heavyhammer, mallet | adze, bar+, brace, brace+, brace+++, cairn, cairnhammer, chisel+++, heirloom++, pick+++, prop, 9 rubble, scoring+, 2 spalling+, spit+, 2 temper, temper+, wall+++ |
| Cracks forced | 2000115 | 46, **ended** | 46, 0 | 2 | 140 | crackedbell, heavypack, cloth, pocketmirror, heavyhammer, coldchisel, mallet | adze, bar+, brace+, 2 brace++, cairn, cavein+, chisel+++, freezethaw, freezethaw++, holdsplit+, prop, 9 rubble, runcrack, scoring+, 2 spalling+, spit+, temper, wall+++, wedgecairn+++ |
| Ore forced | 2000101 | 46, **ended** | 46, 0 | 2 | 6 | mossy, sunstone, heavypack, feltboots | ambush++, ambush+++, 2 brace++, brace+++, chisel+++, claimcairn++, dowsing+++, follow, hail++, kit, mattock+++, muffle++, paydirt, peg, prospector++, 4 rubble, tailings+, wall+++, wind++ |
| Edges forced | 2000136 | 41, **ended** | 41, 0 | 3 | 56 | crackedbell, strap, heavyhammer, gloves, heavypack, plumb | adze, adze++, bar++, brace, 2 brace+, cairnhammer++, chisel++, drillline, drillline++, edgeonedge, edgeonedge+, edgeonedge++, gap+, hatchet, mattock+++, 4 rubble, 2 sledge+++, swing+++, 2 temper, wall++, walling |
| Edges forced | 2000213 | 40, **ended** | 40, 0 | 6 | 109 | file, oldapron, stamp, sunstone, masongloves | anvil++, auger+, auger++, barrow+, 3 brace+++, chisel+++, drawedge+, getbehind+, hatchet+, heirloom+++, hone+++, lamp+, mallet++, mark, mattock+++, rubble, shim++, spalling+++, temper+, wall+++, walling+++ |
| a person's habits | 2000038 | 30, **ended** | 30, 0 | 1 | 17 | hardhat, heavypack, bellows, crock | adze++, 3 brace+++, cairn+++, chisel+++, dazzle+++, drill++, faultline+++, hammer++, lightroom, lightroom+, 8 rubble, shake, shake++, spalling+, spit++, wall+++, wedge |
| a person's habits | 2000017 | 26, **ended** | 26, 0 | 2 | 66 | coldchisel, hardhat, heavypack, glowglass, frostwedge, splitting | behindwall+, 3 brace+++, cairn+++, cavein, chisel+++, drill+, glowworm++, hurdle, lamp++, lightroom+, lightroom++, mattock+++, moonstone, penin++, 2 pick+++, 2 prospector++, raisecourse++, readstones+, 9 rubble, spit++, wall+++, walling, walling+++ |
| a person's habits | 2000024 | 13, **ended** | 13, 0 | 2 | 107 | wedgebag, doublehook, vest, tooth, coldchisel, sunstone, plumb, apron | anvil, 3 brace+++, chisel+++, dazzle+++, freezethaw, hush++, lamp, lightroom+++, mallet+++, mattock+++, 2 pick+++, prop+, 2 rampart+, rubble, split, split++, turf+++, wall+++ |
| Edges forced | 2000304 | 64, 11 | 77, 0 | 4 | 92 | felt, doublehook, tooth, heavypack, gloves, saddle | bar, 2 brace, chisel+++, crust++, drillline++, hammer+, hatchet++, hone+, longshift+, mallet, mattock+++, 4 rubble, scoring++, shim+++, sledge+++, spalling, temper, temper++, wall |
| Light forced | 2000206 | 70, 17 | 53, 0 | 3 | 76 | strap, heavyhammer, oresack, sunstone, plumb | 2 brace, brace+, chisel+++, dazzle++, glowworm, ineyes+, ineyes+++, 2 lamp, lightroom, mallet, mallet++, niche++, pail+, pail++, prospector++, rubble, wall+ |
| Light forced | 2000115 | 59, 8 | 51, 0 | 5 | 85 | crackedbell, heavypack, cloth, pocketmirror, heavyhammer, mallet | brace, 2 brace++, cairn, chisel+++, dazzle+++, lamp, 2 lightroom, 2 lightroom++, mallet, moonstone++, niche, noon++, prop, prospector++, 9 rubble, spit+, wall++, waymark+ |
| Light forced | 2000255 | 69, 18 | 51, 0 | 5 | 76 | hardhat, heavypack, pocketmirror, listening, frostwedge, apron | barrow+++, 3 brace++, chisel+++, gap++, glowworm, hail++, ineyes, lamp, lightroom, longshift, mallet, mallet+, mattock+++, noon+, peg, pick+++, prop, prospector++, 9 rubble, spit++, swing+++, wall+++ |
| the strongest, free choice | 2000024 | 62, 14 | 48, 0 | 4 | 71 | saltpouch, doublehook, tooth, coldchisel, sunstone, plumb, apron | anvil, 3 brace, cavein+, chisel+++, dazzle+++, drawedge+++, freezethaw, grain++, hush++, lightroom, mallet+++, mattock+++, penin+++, pick+++, prop+, raisecourse, rampart+, rebuild++, rubble, split, split++, turf, wall+++, waymark++ |
| the strongest, free choice | 2000178 | 47, 1 | 46, 0 | 4 | 84 | gloves, sunstone, cloth, bottomless, wedgebag, hobnails, listening | ambush+++, 3 brace+++, chisel+++, dazzle+++, freezethaw, glowworm, hail, lamp, lightroom, longshift+, mallet+, mattock+++, mirror, 3 pick+++, prop++, prospector, rubble, shake++, split+, split+++, wall+++, waymark++ |
| Cracks forced | 2000059 | 58, 14 | 44, 0 | 4 | 118 | crackedbell, masonplumb, pocketmirror, saltpouch, bargain, colours, felt, saddle | 2 brace, brace++, chisel+++, drill, featherplug, featherplug+, featherplug++, holdsplit+++, mattock+++, 2 pick+++, rubble, runcrack++, scoring, scoring+, shatter+, spit, split, split++, swing+++, 2 wall+++ |
| Cracks forced | 2000192 | 70, 26 | 44, 0 | 4 | 241 | felt, heavyhammer, hobnails, listening, bargain, wedgebag | 3 brace++, chisel+++, doubleshift, doubleshift++, drillline+++, featherplug++, hail, hail+++, luckyfind, mattock+++, peg++, pick+++, rubble, wall+++, wedge, wedge+ |
| Cracks forced | 2000234 | 70, 26 | 44, 0 | 5 | 21 | feltboots, heavypack, doublehook, ropebell | brace+, 2 brace++, cavein, chisel+++, doubleshift+, drill, drillline+, featherplug, hail+++, holdsplit, holdsplit++, prop, 7 rubble, runcrack+, shatter+++, spalling+++, 2 wall+++, wedgecairn+++ |
| Walls forced | 2000283 | 70, 26 | 44, 0 | 4 | 53 | crock, stamp, bargain, hobnails, feltboots, colours, annex | 3 brace, chisel++, fold, fold+, gatepost+, grain++, hurdle, mattock+++, pick+++, prop++, rampart+, 2 rebuild, rubble, spit+++, tailings, tailings++, wall+, walling+++ |
| Light forced | 2000220 | 60, 21 | 39, 0 | 3 | 102 | listening, sunstone, masonplumb, crock, everlit | 2 brace, brace+, chisel+++, dazzle+++, grain++, ineyes++, 3 lamp, lightroom, longshift, mallet, mallet+, mattock+++, moonstone+, pick+++, prospector++, rubble, wall+++ |
| Cracks forced | 2000143 | 51, 14 | 37, 0 | 3 | 197 | crock, sunstone, crook, colours, masonplumb, dovetail, pocketmirror | aside, brace+, 2 brace+++, cavein, chisel+++, doubleshift+, drill++, drill+++, gap++, hail++, mattock+++, peg++, prop+++, rubble, runcrack+++, split++, 2 swing+++, wall, wall+++ |
| Ore forced | 2000297 | 70, 34 | 36, 0 | 2 | 86 | sunstone, annex, pocketmirror | auger+++, 3 brace+++, 2 burst++, burst+++, chisel+++, claimcairn, follow+++, lamp+, mattock+++, paydirt+, prop++, rubble, tailings++, wall+++ |
| a person's habits | 2000178 | 64, 28 | 36, 0 | 4 | 60 | gloves, loudhammer, sunstone, cloth, bottomless, wedgebag, listening | adze+, anvil+++, 3 brace+++, chisel+++, freezethaw, glowworm+++, lightroom+++, longshift+, mallet+++, mirror+++, 2 pick+++, prop++, prospector+++, rubble, shake+++, split+, wall+++ |
| Light forced | 2000003 | 64, 31 | 33, 0 | 4 | 17 | apron, stamp, doublehook, everlit, feltboots, sunstone, dovetail | brace, brace++, brace+++, cavein+, cavein++, chisel+++, crust+, dazzle+++, doubleshift, hail, 2 lamp, mallet+++, mattock+++, 2 noon, peg++, pick+++, prop, prospector, prospector+, prospector+++, rubble, wall+++ |
| Walls forced | 2000248 | 70, 38 | 32, 0 | 4 | 34 | gloves, sunstone, mossy, masonplumb, vest | aside+++, barrow++, behindwall++, 3 brace++, chisel+++, digin++, fold, 2 fold++, gatepost+++, hurdle, prop, prop++, rubble, tailings, 3 tailings++, wall+++, walling+ |
| Walls forced | 2000010 | 70, 40 | 30, 0 | 4 | 72 | crock, masonplumb, glowglass, heavypack, apron | behindwall+++, brace, brace+, brace++, cavein, cavein++, chisel+++, fold+++, longshift+, longshift++, niche++, pick+++, raisecourse, rampart, 4 rubble, tailings+, topple+, wall+++, walling+, walling++ |
| Light forced | 2000234 | 70, 42 | 28, 0 | 5 | 1 | feltboots, heavypack, doublehook, ropebell | 2 brace, brace+++, chisel+++, dazzle+++, doubleshift+, glowworm+, hail+++, lamp, lightroom, 2 mallet++, mattock+++, pick+++, prop, prospector+++, 7 rubble, 2 wall+++, wind |
| Edges forced | 2000276 | 70, 44 | 26, 0 | 6 | 18 | splitting, bargain, feltboots, annex, file | auger, 2 brace, cairnhammer+, cairnhammer++, cavein+++, chisel+++, doubleshift, drillline, drillline++, 2 edgeonedge+++, longshift++, mattock+++, peg+, peg++, rubble, sledge+++, temper++, wall+++ |
| a person's habits | 2000206 | 63, 37 | 26, 0 | 5 | 50 | strap, heavyhammer, oresack, apron, sunstone, plumb | anvil, 3 brace+++, chisel+++, claimcairn+++, dazzle+++, glowworm, hush, ineyes++, ineyes+++, lamp, lightroom++, lode, mallet+, mallet++, pick+++, prop+, prop++, raisecourse+, rampart, rubble, turf++, wall+++ |
| Light forced | 2000157 | 47, 22 | 25, 0 | 5 | 110 | pocketmirror, file, masonplumb, gloves, heavypack, echostone, splitting | 3 brace, cast++, chisel+++, 2 dazzle+++, gap, getbehind+, lamp, lightroom, longshift++, mattock+++, mirror++, noon, pick+++, prospector, prospector+, prospector+++, 5 rubble, spit, wall+++, wind++ |
| Cracks forced | 2000108 | 70, 50 | 20, 0 | 4 | 32 | vest, bargain, box, heavypack | barrow++, 2 brace++, cavein, chisel+++, drill++, drillline+, drillline+++, featherplug, featherplug++, peg, prop+++, 4 rubble, scoring, scoring+, 2 shatter+, wall+++, wedge |
| a person's habits | 2000248 | 70, 51 | 19, 0 | 6 | 2 | gloves, sunstone, masonplumb, vest | behindwall++, 3 brace+++, cairn+++, freezethaw, glowworm+, 2 ineyes, lightroom++, mirror, 2 noon++, prop+, prop++, rubble, tailings++, tailings+++, wall+++ |
| the strongest, free choice | 2000206 | 70, 53 | 17, 0 | 6 | 76 | strap, heavyhammer, oresack, sunstone, plumb | anvil, brace+, 2 brace+++, chisel+++, dazzle+++, glowworm, hush, hush++, ineyes+, ineyes+++, lamp, lightroom, lode, lode+, mallet+, mallet++, niche++, pick+++, prop+, prop++, raisecourse+, rampart, rubble, turf++, wall+++ |
| the strongest, free choice | 2000031 | 70, 55 | 15, 0 | 3 | 35 | colours, sunstone, apron, annex, oresack | adze++, anvil+, 3 brace, cavein, chisel+++, dazzle+++, faultline, freezethaw+, glowworm++, lamp, 2 lightroom, mallet, mallet+++, pail, penin++, pick+++, rampart++, rubble, shim+++, spit, split+++, 2 wall+++, walling++ |
| Light forced | 2000143 | 70, 57 | 13, 0 | 6 | 242 | crock, sunstone, crook, colours, masonplumb, dovetail, pocketmirror | aside, 2 brace, brace+, cavein, chisel++, crust+++, glowworm, hail++, lamp, lightroom++, mallet, mallet+, mattock+++, mirror++, niche++, peg++, pick+++, prop+++, rubble, shim+++, 2 swing+++, wall, wall+, weakspot++ |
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
| Walls forced | 2000157 | 70, 70 | 0, 0 | 2 | 138 | pocketmirror, file, masonplumb, gloves, stamp, heavypack, echostone, splitting | behindwall, behindwall++, 3 brace, buttress, cavein+++, chisel+++, 2 fold+++, lamp, longshift++, mattock+++, pick+++, rampart, 5 rubble, shalewall++, tailings++, topple++, turf, turf+, 2 turf++, wall+++, walling++ |
| Walls forced | 2000262 | 70, 70 | 0, 0 | 2 | 26 | mallet, bargain, stamp, oresack, annex, vest, hobnails | behindwall+, behindwall+++, 2 brace, brace++, cairn, chisel+++, fold++, gatepost++, hail+++, longshift+, mattock+++, 2 pick+++, prop, prop+, raisecourse, rampart, rampart+, rubble, throughstone+, throughstone+++, topple, wall+++ |
| Ore forced | 2000031 | 70, 70 | 0, 0 | 2 | 11 | colours, sunstone, annex, oresack | 2 brace+++, 2 burst+++, cart+++, cavein+++, chisel+++, drill+++, 2 follow+++, gap+++, longshift+++, mattock+++, prospector+++, rubble, salt+++, shim+++, tailings+++, wall+++ |
| Ore forced | 2000045 | 70, 70 | 0, 0 | 1 | 49 | apron, heavypack, wedgebag, crackedbell, bargain | 3 brace++, burst++, burst+++, chisel+++, follow+, gap++, getbehind, grain+, lamp++, mattock+++, motherlode+++, 2 pick+++, prospector+, prospector++, 8 rubble, wall++, weakspot+ |
| Light forced | 2000024 | 67, 67 | 0, 0 | 4 | 171 | saltpouch, doublehook, vest, tooth, coldchisel, sunstone, plumb, apron | 3 brace, cavein+, chisel+++, dazzle+++, doubleshift, doubleshift+, glowworm+, grain++, 2 lamp, lightroom, mallet+++, mattock+++, 2 pick+++, prospector, rubble, shim, wall+++, waymark++, wind |
| Light forced | 2000031 | 70, 70 | 0, 0 | 2 | 21 | colours, sunstone, annex, oresack | 3 brace, cavein, chisel++, crust, dazzle+, glowworm, glowworm+, glowworm+++, lamp, 2 lightroom, longshift++, mallet+++, mattock+++, pail, prospector, rubble, wall |
| Light forced | 2000080 | 70, 70 | 0, 0 | 2 | 91 | bottomless, heavypack, wedgebag, feltboots | 2 brace, brace++, cast++, cavein++, chisel+++, 2 dazzle+++, getbehind, glowworm, glowworm+, ineyes+, lamp, lightroom, lightroom+, longshift, prospector++, 5 rubble, wall+++ |
| Light forced | 2000122 | 70, 70 | 0, 0 | 2 | 0 | coldchisel, wedgebag, bottomless, splitting, annex, feltboots | 3 brace+++, cast++, cavein++, chisel+++, doubleshift+, flaws++, ineyes++, lamp+++, lightroom, longshift++, mallet++, mattock+++, moonstone, pick+++, prospector++, rubble, spit+++, wall+++ |
| Light forced | 2000192 | 46, 46 | 0, 0 | 2 | 151 | felt, heavyhammer, hobnails, listening, bargain, wedgebag | brace, brace+, brace++, chisel+++, dazzle+++, digin, doubleshift, doubleshift++, glowworm, hail, hail+++, lamp, lightroom, lightroom++, luckyfind, mattock+++, noon++, prospector++, rubble, wall++, waymark, waymark+++ |
| Light forced | 2000248 | 70, 70 | 0, 0 | 3 | 34 | gloves, sunstone, vest, mossy, masonplumb, box | aside+++, barrow+++, brace++, 2 brace+++, cavein, chisel+++, glowworm+, 2 ineyes, lamp+, lightroom, luckyfind++, mattock+++, noon, 2 noon++, prop++, prospector++, rubble, salt++, wall+++ |
| Light forced | 2000262 | 67, 67 | 0, 0 | 1 | 26 | mallet, bargain, stamp, oresack, annex, hobnails | 3 brace+, cairn, chisel+++, dazzle+, dazzle++, dazzle+++, glowworm, hail+++, lamp, 2 lightroom, lightroom++, 2 mirror, noon+, peg, prospector+, prospector+++, rubble, wall+, waymark++ |
| Light forced | 2000276 | 68, 68 | 0, 0 | 2 | 8 | splitting, bargain, feltboots, annex, file | 2 brace, cavein+++, glowworm, hail++, lamp, 2 lightroom, longshift++, peg++, prospector++, rubble, wall+++, waymark, 3 waymark+, waymark+++ |
| Light forced | 2000283 | 70, 70 | 0, 0 | 1 | 107 | crock, stamp, bargain, feltboots, colours, annex, glowglass | brace+, 2 brace++, chisel+++, dazzle+++, grain++, lamp, lightroom, mallet++, moonstone, moonstone+, prop++, rubble, spit+++, wall+++, wind+ |
| the strongest, free choice | 2000094 | 64, 64 | 0, 0 | 5 | 112 | saddle, heavypack, dovetail, bottomless, plumb | anvil++, behindwall++, brace+, brace++, brace+++, cavein, chisel+++, freezethaw+, glowworm, glowworm+++, hurdle+, hurdle++, ineyes+++, lamp, lightroom, mallet+, muffle, muffle+++, prop+, raisecourse, 9 rubble, shim, shim+, shim+++, wall+++, waymark |
| the strongest, free choice | 2000122 | 70, 70 | 0, 0 | 2 | 15 | coldchisel, wedgebag, bottomless, splitting, annex, feltboots | adze, adze++, brace, brace++, brace+++, cavein, chisel+++, crowbar++, edgeonedge+++, flaws++, 2 freezethaw, hurdle+, hurdle+++, mattock+++, moonstone, pick+++, raisecourse+, rampart+, rubble, scoring+, 2 spit, tailings++, temper, turf+++, wall+++ |
| the strongest, free choice | 2000262 | 70, 70 | 0, 0 | 3 | 26 | mallet, bargain, stamp, oresack, annex, vest, hobnails | 3 brace++, cairn, chisel+++, 3 dazzle+++, faultline, glowworm, hail+++, hush+++, lamp+, 2 lightroom, lightroom++, lode+, mattock+++, mirror+, muffle, pick+++, 2 prop, prospector+++, raisecourse+, rampart+, rubble, wall++ |
| the strongest, free choice | 2000276 | 58, 58 | 0, 0 | 3 | 28 | splitting, bargain, annex, file | 3 brace, cavein+++, chisel+++, glowworm, guide++, hail, hail++, hush, lamp, 2 lightroom, mallet+++, mattock+++, 2 pick+++, rampart++, rubble, shake, shake+, split++, 2 wall+++, waymark, waymark+, waymark+++ |
| a person's habits | 2000031 | 70, 70 | 0, 0 | 3 | 25 | colours, sunstone, oresack, apron, annex, feltboots | adze++, anvil+, 3 brace+++, cavein, chisel+++, dazzle+++, faultline, freezethaw+, glowworm++, glowworm+++, lamp++, lightroom, lightroom++, mallet++, mallet+++, mattock+++, pail, penin++, rampart++, rubble, shim+++, split+++, wall+++, walling++ |
| a person's habits | 2000080 | 70, 70 | 0, 0 | 3 | 105 | bottomless, loudhammer, heavypack, wedgebag, feltboots | anvil+++, 3 brace+++, chisel+++, dazzle+++, 2 glowworm+++, guide, hurdle+++, ineyes+++, lamp+++, lightroom+, lightroom+++, mattock+++, mirror+++, penin+++, prospector++, 2 rampart+++, 5 rubble, split++, wall+++ |
| a person's habits | 2000094 | 70, 70 | 0, 0 | 4 | 112 | saddle, heavypack, dovetail, bottomless, plumb | anvil++, 3 brace+++, cavein, chisel+++, freezethaw+, 2 glowworm+++, hurdle+, hurdle++, ineyes+++, lamp+++, lightroom+++, mallet+, muffle++, prop+, raisecourse, 9 rubble, shim, shim++, shim+++, wall+++, waymark |
| a person's habits | 2000262 | 64, 64 | 0, 0 | 2 | 144 | mallet, bargain, stamp, oresack, annex, vest, hobnails, crackedbell | 3 brace+++, cairn, chisel+++, 2 dazzle+++, faultline, glowworm, lamp+++, lightroom, lightroom++, lightroom+++, mattock+++, mirror+, muffle+, pick+++, 2 prop, raisecourse+, rampart+, rubble, wall+++ |
| a person's habits | 2000276 | 64, 64 | 0, 0 | 3 | 72 | splitting, bargain, loudhammer, annex, file | 3 brace+++, cavein+++, chisel+++, glowworm, hail, hail++, hush, lightroom, lightroom+++, mattock+++, 2 pick+++, prop++, rampart++, rubble, shake, shake+, split++, 2 wall+++, waymark, waymark+, waymark+++ |
| a person's habits | 2000283 | 70, 70 | 0, 0 | 1 | 146 | crock, oresack, bargain, hobnails, feltboots, colours, annex, glowglass | ambush+++, 3 brace+++, cairn+++, chisel+++, dazzle+++, freezethaw++, grain++, lightroom+++, mallet++, mattock+++, moonstone++, moonstone+++, 2 pick+++, prop++, rampart++, rubble, shake++, tailings+++, wall+++ |

## The Great Tor

110 met it; came with 69 of 70 health, left with 57, in 5.6 turns; ended 0; 15 cards, 6.3 of them better, 1.2 trophies, 79 money; 12.2 health to hits and 0.0 to what Block does not stop a fight (110 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| a person's habits | 2000206 | 70, 6 | 64, 0 | 4 | 126 | strap | anvil, 3 brace, chisel+, dazzle+, glowworm, hush, 2 lamp, lightroom, lode, mattock+, 3 pick+, rubble, wall |
| Cracks forced | 2000143 | 70, 10 | 60, 0 | 7 | 96 | crock | aside, 3 brace, chisel+, mattock+, 3 pick+, rubble, swing, swing+, wall+ |
| Edges forced | 2000276 | 67, 11 | 56, 0 | 8 | 42 | splitting | auger, 3 brace, cairnhammer, chisel, drillline, mattock+, 3 pick+, rubble, wall |
| Edges forced | 2000304 | 67, 11 | 56, 0 | 6 | 41 | felt | bar, 3 brace, chisel, mallet, mattock+, pick, 2 pick+, rubble, sledge+, spalling, wall |
| Cracks forced | 2000255 | 70, 17 | 53, 0 | 8 | 77 | hardhat | 3 brace, chisel+, hail, mattock+, 3 pick+, rubble, runcrack, split, wall+ |
| the strongest, free choice | 2000206 | 70, 20 | 50, 0 | 4 | 116 | strap | anvil, 3 brace, chisel+, dazzle, glowworm, hush, 2 lamp, lightroom, lode, mattock+, 3 pick+, rubble, wall |
| the strongest, free choice | 2000255 | 70, 20 | 50, 0 | 7 | 62 | hardhat | 2 brace, brace+, chisel+, hail, ineyes, lamp, lightroom, mattock+, peg, 3 pick+, raisecourse, rubble, split, wall+ |
| Cairns forced | 2000108 | 70, 21 | 49, 0 | 10 | 36 | vest | 2 brace, chisel, lamp, mattock+, 3 pick+, rubble, throughstone, wall, waymark, wedge |
| Cairns forced | 2000129 | 66, 22 | 44, 0 | 6 | 75 | crackedbell, ropebell | 2 brace, chisel+, lamp, mattock+, 2 pick+, rubble, sap, shim, wall+, wedgecairn+ |
| Light forced | 2000136 | 70, 26 | 44, 0 | 13 | 84 | crackedbell | 3 brace, chisel+, lamp, mattock+, 2 pick+, rubble, wall+ |
| Cracks forced | 2000276 | 67, 25 | 42, 0 | 9 | 57 | splitting | 3 brace, chisel, drillline, holdsplit+, mattock+, 2 pick+, rubble, wall |
| Cairns forced | 2000283 | 70, 29 | 41, 0 | 15 | 107 | crock, stamp | brace, 2 brace+, cairn+, chisel+, claimcairn, 2 drive, hail, lamp, mattock+, 3 pick+, rubble, standing, wall+ |
| Ore forced | 2000297 | 70, 32 | 38, 0 | 7 | 1 |  | auger, 3 brace, burst, burst+, chisel+, claimcairn, 2 lamp, mattock+, 2 pick+, rubble, wall+ |
| Walls forced | 2000129 | 70, 39 | 31, 0 | 9 | 75 | crackedbell, ropebell | behindwall, brace, brace+, chisel+, mattock+, 3 pick+, rubble, shim, tailings, wall+ |
| the strongest, free choice | 2000024 | 70, 40 | 30, 0 | 7 | 105 | saltpouch | 3 brace, chisel+, dazzle, 2 lamp, lightroom, mattock+, 3 pick+, prospector, raisecourse, rubble, split, turf, wall |
| the strongest, free choice | 2000262 | 68, 38 | 30, 0 | 5 | 80 | mallet | behindwall, 2 brace, brace+, cairn, chisel+, faultline, glowworm, grain, lamp, lightroom, mattock+, 2 pick+, prop, rubble, wall+ |
| Edges forced | 2000059 | 70, 42 | 28, 0 | 2 | 53 | crackedbell | 2 anvil, 3 brace, chisel+, edgeonedge, hatchet, lamp, mattock+, 2 pick+, rubble, spit, temper, 2 wall |
| Cairns forced | 2000010 | 70, 42 | 28, 0 | 6 | 40 |  | 3 brace, cairn+, chisel, claimcairn, drive, lamp, landslide, mattock+, 3 pick+, rubble, wall |
| Ore forced | 2000010 | 70, 42 | 28, 0 | 14 | 84 | crock | 2 brace, brace+, cavein, chisel+, dowsing+, lamp, mattock+, 2 pick+, rubble, wall+ |
| a person's habits | 2000017 | 70, 42 | 28, 0 | 13 | 96 | coldchisel, hardhat | brace, 2 brace+, cairn+, chisel+, glowworm, hurdle, lamp, lightroom, mattock+, 3 pick+, readstones, rubble, wall+, walling |
| a person's habits | 2000178 | 62, 36 | 26, 0 | 4 | 148 | gloves, loudhammer | anvil, 2 brace, brace+, chisel+, glowworm, lamp, lightroom, mattock+, mirror, 3 pick+, prospector, rubble, wall+ |
| Edges forced | 2000066 | 70, 50 | 20, 0 | 6 | 14 | toll | 3 brace, cavein, chisel+, drillline+, hammer, heirloom, lamp, mattock+, pick+, rubble, spalling+, wall+ |
| Edges forced | 2000108 | 70, 51 | 19, 0 | 5 | 51 | vest | 2 brace, chisel, drillline+, featherplug, hatchet, lamp, mattock+, 2 pick+, rubble, scoring, wall |
| Cracks forced | 2000101 | 70, 51 | 19, 0 | 4 | 96 | mossy | 2 brace, brace+, chisel+, 2 featherplug, mattock+, peg, 3 pick+, rubble, scoring, spalling, wall+ |
| Light forced | 2000206 | 70, 51 | 19, 0 | 4 | 116 | strap | 3 brace, chisel+, dazzle+, glowworm, 2 lamp, lightroom, mallet, mattock+, 3 pick+, rubble, wall |
| Light forced | 2000220 | 70, 52 | 18, 0 | 4 | 107 | listening | 3 brace, chisel+, dazzle+, 2 lamp, lightroom, mallet, mattock+, 3 pick+, rubble, wall |
| Light forced | 2000010 | 70, 54 | 16, 0 | 13 | 84 | crock | 2 brace, brace+, cavein, chisel+, lamp, mattock+, 2 pick+, rubble, wall+ |
| Light forced | 2000143 | 68, 52 | 16, 0 | 12 | 81 | crock | aside, 3 brace, chisel+, glowworm, lamp, mallet, mattock+, 3 pick+, rubble, 2 swing+, wall |
| Cairns forced | 2000255 | 70, 55 | 15, 0 | 11 | 62 | hardhat | 3 brace, chisel+, grain, hail, lamp, mattock+, peg, 3 pick+, rubble, throughstone, wall+ |
| Light forced | 2000283 | 70, 55 | 15, 0 | 4 | 122 | crock, stamp | 3 brace, chisel+, dazzle+, hail, lamp, lightroom, mattock+, 2 pick+, rubble, wall+ |
| Cracks forced | 2000108 | 70, 56 | 14, 0 | 5 | 51 | vest | 2 brace, chisel, drillline+, featherplug, getbehind, lamp, mattock+, 2 pick+, rubble, scoring, wall, wedge |
| a person's habits | 2000283 | 55, 41 | 14, 0 | 10 | 176 | crock, oresack | ambush+, 2 brace, brace+, chisel+, dazzle+, hail, lamp, lightroom, mattock+, 2 pick+, rubble, tailings, wall+ |
| Cracks forced | 2000234 | 70, 57 | 13, 0 | 5 | 49 | feltboots | 3 brace, chisel+, drill, featherplug, holdsplit, mattock+, 3 pick+, prop, rubble, wall, wall+ |
| Cairns forced | 2000122 | 45, 32 | 13, 0 | 12 | 96 | coldchisel, wedgebag | brace, 2 brace+, cavein, chisel+, claimcairn, heaped, lamp, mattock+, 3 pick+, prop, rubble, wall+ |
| the strongest, free choice | 2000031 | 70, 57 | 13, 0 | 5 | 76 | colours | 3 brace, cavein, chisel+, dazzle, drill, lamp, lightroom, mallet, mattock+, pail, 3 pick+, rubble, spit, wall |
| a person's habits | 2000262 | 68, 55 | 13, 0 | 9 | 80 | mallet | behindwall+, 3 brace+, cairn, chisel+, faultline, glowworm, grain, lamp, lightroom, mattock+, 2 pick+, prop, rubble, wall+ |
| Cracks forced | 2000024 | 70, 58 | 12, 0 | 5 | 120 | saltpouch | 3 brace, chisel+, drill, featherplug, lamp, mattock+, 3 pick+, rubble, shim, spit, split, wall+ |
| Walls forced | 2000017 | 70, 58 | 12, 0 | 5 | 111 | coldchisel, hardhat | 2 brace, brace+, chisel+, doubleshift, hurdle, lamp, mattock+, 2 pick+, rubble, tailings, topple+, wall+ |
| a person's habits | 2000024 | 70, 58 | 12, 0 | 6 | 116 | wedgebag | 3 brace, chisel+, dazzle+, 2 lamp, lightroom, mattock+, 3 pick+, prospector, rampart, rubble, split, turf, wall+ |
| Light forced | 2000017 | 68, 57 | 11, 0 | 5 | 111 | coldchisel, hardhat | 2 brace, brace+, cast, chisel+, doubleshift, glowworm, ineyes, lamp, lightroom, mattock+, 2 pick+, rubble, wall+ |
| Cairns forced | 2000094 | 70, 60 | 10, 0 | 9 | 78 | saddle | 3 brace, cairnhammer, capstone, chisel+, findgrain, heaped, lamp, mattock+, 3 pick+, rubble, shim, wall+ |
| Ore forced | 2000031 | 46, 37 | 9, 0 | 7 | 76 | colours | 3 brace+, burst+, cart, cavein, chisel+, drill, 2 follow+, lamp+, mattock+, 3 pick+, prospector, rubble, wall+ |
| Light forced | 2000031 | 70, 61 | 9, 0 | 4 | 76 | colours | 3 brace, cavein, chisel+, crust, dazzle+, lamp, lightroom, mattock+, pail, 3 pick+, prospector, rubble, spit, wall |
| Cracks forced | 2000087 | 70, 62 | 8, 0 | 5 | 13 | loudhammer | 3 brace, chisel+, drillline+, faultline, featherplug, findgrain, getbehind, mattock+, 2 pick+, rubble, wall+, wedge |
| Cairns forced | 2000045 | 68, 60 | 8, 0 | 8 | 76 | apron | 3 brace, cairn+, cairnhammer, chisel+, lamp, mattock+, 3 pick+, rubble, wall+, weakspot, wedgecairn |
| Light forced | 2000024 | 70, 63 | 7, 0 | 4 | 105 | saltpouch | 3 brace, chisel+, dazzle, 2 lamp, lightroom, mattock+, 3 pick+, prospector, rubble, shim, wall, wind |
| Edges forced | 2000010 | 70, 64 | 6, 0 | 1 | 69 | crock | 3 brace, chisel+, 2 drawedge, heirloom, lamp, mattock+, 3 pick+, rubble, temper, wall+, walling |
| Edges forced | 2000038 | 70, 64 | 6, 0 | 1 | 101 | hardhat | adze, auger, 3 brace, chisel, edgeonedge, mattock+, peg, 3 pick+, rubble, temper, wall |
| Edges forced | 2000115 | 70, 64 | 6, 0 | 1 | 1 | crackedbell | adze, 3 brace, cairnhammer, chisel+, lamp, mattock+, 2 pick+, prop, rubble, scoring+, 2 temper, wall |
| Edges forced | 2000185 | 70, 64 | 6, 0 | 1 | 107 | plumb, hardhat | 2 brace, brace+, chisel+, crowbar, drawedge, hatchet, lamp, mallet, mattock+, 3 pick+, rubble, spalling, temper, wall+ |
| Edges forced | 2000234 | 70, 64 | 6, 0 | 1 | 3 |  | 3 brace, chisel, crowbar, hammer, hatchet, 2 lamp, mattock+, 2 pick, prop, rubble, temper, wall, walling |
| Edges forced | 2000255 | 70, 64 | 6, 0 | 3 | 77 | hardhat | 3 brace, chisel, grain, hail, hatchet, hone, lamp, mattock+, peg, 2 pick+, rubble, temper, wall |
| Edges forced | 2000269 | 70, 64 | 6, 0 | 1 | 12 | cloth | 3 brace, chisel+, crowbar, findgrain, hatchet, hone+, mattock+, 2 pick+, rubble, spalling, temper, wall |
| Cracks forced | 2000038 | 70, 64 | 6, 0 | 1 | 101 | hardhat | adze, 3 brace, chisel, mattock+, 3 pick+, rubble, temper, wall, 2 wedgecairn |
| Cracks forced | 2000059 | 70, 64 | 6, 0 | 4 | 53 | crackedbell | 3 brace, chisel, drill, featherplug, lamp, mattock+, 2 pick+, rubble, scoring, scoring+, spit, split, 2 wall |
| Cracks forced | 2000115 | 70, 64 | 6, 0 | 1 | 16 | crackedbell | adze, 3 brace, chisel+, holdsplit+, lamp, mattock+, pick+, prop, rubble, runcrack, scoring+, temper, wall |
| Cracks forced | 2000199 | 70, 64 | 6, 0 | 4 | 118 | strap, saddle | brace, 2 brace+, chisel+, crust, featherplug, mattock+, 3 pick+, rubble, scoring, split, wall+, wedge |
| Ore forced | 2000101 | 70, 64 | 6, 0 | 9 | 96 | mossy | 2 brace, brace+, chisel+, follow, kit, lamp, mattock+, peg, 2 pick+, rubble, tailings+, wall+ |
| Light forced | 2000080 | 70, 64 | 6, 0 | 2 | 4 |  | 3 brace, chisel, dazzle, getbehind, glowworm, glowworm+, ineyes+, lamp, lightroom, mattock+, pick+, rubble, wall |
| the strongest, free choice | 2000178 | 70, 64 | 6, 0 | 3 | 27 | gloves | 3 brace, chisel, glowworm, hail, lamp, lightroom, mattock+, mirror, pick, 2 pick+, prospector, rubble, wall |
| the strongest, free choice | 2000276 | 64, 58 | 6, 0 | 4 | 27 | splitting | 3 brace, chisel, glowworm, hail, hush, lamp, lightroom, mattock+, 3 pick+, rubble, shake, wall, waymark |
| a person's habits | 2000038 | 70, 64 | 6, 0 | 1 | 101 | hardhat | adze, 3 brace, cairn+, chisel+, dazzle+, edgeonedge, mattock+, pail, 3 pick+, rubble, temper, wall |
| a person's habits | 2000276 | 64, 58 | 6, 0 | 4 | 27 | splitting | 3 brace, chisel+, glowworm, hail, hush, lamp, lightroom, mattock+, 3 pick+, rubble, shake, wall, waymark |
| Light forced | 2000234 | 70, 65 | 5, 0 | 12 | 49 | feltboots | 3 brace, chisel+, getbehind, glowworm+, lamp, mattock+, 2 pick+, prop, rubble, wall, wall+ |
| Light forced | 2000276 | 67, 62 | 5, 0 | 8 | 57 | splitting | 3 brace, chisel, glowworm, lamp, lightroom, mattock+, pick+, rubble, wall, waymark, waymark+ |
| Walls forced | 2000262 | 70, 66 | 4, 0 | 6 | 80 | mallet | behindwall+, 3 brace, cairn, chisel+, fold+, lamp, mattock+, 2 pick+, prop, raisecourse, rubble, topple, wall+ |
| the strongest, free choice | 2000017 | 70, 66 | 4, 0 | 5 | 96 | coldchisel, hardhat | 3 brace, cairn+, chisel+, glowworm, hurdle, lamp, lightroom, mattock+, 3 pick+, readstones, rubble, shatter, wall, walling |
| Cairns forced | 2000136 | 70, 67 | 3, 0 | 5 | 69 | crackedbell | 3 brace, capstone, chisel+, counting, featherplug, lamp, mattock+, 3 pick+, rubble, throughstone, wall+, wedge |
| Ore forced | 2000045 | 70, 67 | 3, 0 | 8 | 76 | apron | 3 brace+, burst, chisel+, follow, grain, lamp, mattock+, 3 pick+, prospector, rubble, salt, wall+, weakspot |
| Cracks forced | 2000094 | 70, 68 | 2, 0 | 6 | 93 | saddle | 3 brace, chisel+, featherplug, findgrain, mattock+, 3 pick+, rubble, scoring, 2 shim, wall+ |
| Cairns forced | 2000304 | 70, 68 | 2, 0 | 4 | 85 | felt, mossy | 3 brace, chisel+, featherplug, grain, mattock+, 2 pick+, rubble, shim, wall, wedge |
| Light forced | 2000255 | 64, 63 | 1, 0 | 4 | 62 | hardhat | 2 brace, brace+, chisel+, glowworm, hail, ineyes, lamp, lightroom, mallet, mattock+, peg, 3 pick+, rubble, wall+ |
| Edges forced | 2000017 | 70, 70 | 0, 0 | 1 | 111 | coldchisel, hardhat | bar, 3 brace, chisel+, doubleshift, edgeonedge+, lamp, mattock+, 2 pick+, rubble, temper, wall+ |
| Edges forced | 2000031 | 68, 68 | 0, 0 | 6 | 76 | colours | brace, 2 brace+, chisel+, crust, hatchet, heirloom, lamp, mallet, mattock+, 3 pick+, rubble, wall+ |
| Edges forced | 2000087 | 66, 66 | 0, 0 | 10 | 101 | loudhammer, hobnails | brace, 2 brace+, chisel+, drawedge, findgrain, getbehind, lamp, mattock+, 3 pick+, rubble, swing+, wall+, walling |
| Edges forced | 2000101 | 70, 70 | 0, 0 | 4 | 65 |  | 3 brace, chisel, 2 drawedge, lamp, mark, mattock+, 2 pick, rubble, sledge, spalling, temper, wall |
| Edges forced | 2000136 | 70, 70 | 0, 0 | 3 | 100 | crackedbell, strap | adze, 3 brace, chisel+, drillline, hatchet, lamp, luckyfind, mattock+, 3 pick+, rubble, temper, wall+, walling |
| Edges forced | 2000199 | 66, 66 | 0, 0 | 6 | 118 | strap, saddle | auger+, 3 brace+, burst+, chisel+, crowbar, hammer+, mattock+, 3 pick+, rubble, sledge+, wall+ |
| Edges forced | 2000213 | 65, 65 | 0, 0 | 8 | 83 | file | auger, barrow, 3 brace+, burst, chisel+, drawedge+, lamp+, mattock+, 2 pick+, rubble, wall+ |
| Edges forced | 2000290 | 70, 70 | 0, 0 | 4 | 89 | file | 3 brace, chisel+, 2 crust, drawedge, getbehind, hatchet, lamp, mattock+, 2 pick+, rubble, temper, wall+ |
| Edges forced | 2000297 | 70, 70 | 0, 0 | 4 | 1 |  | 3 brace, chisel, hatchet, lamp, mattock+, peg, 3 pick, rubble, sledge, temper, wall, walling |
| Cracks forced | 2000136 | 70, 70 | 0, 0 | 4 | 84 | crackedbell | 3 brace, chisel+, drillline, featherplug, mattock+, 3 pick+, rubble, runcrack, wall+, wedge |
| Cracks forced | 2000192 | 70, 70 | 0, 0 | 3 | 97 | felt | brace, 2 brace+, chisel+, featherplug, hail, luckyfind, mattock+, 3 pick+, rubble, wall+, 2 wedge |
| Cracks forced | 2000241 | 67, 67 | 0, 0 | 6 | 82 | glowglass | 2 brace, brace+, brittle, chisel+, hail, lamp, mattock+, 2 pick+, rubble, spalling+, wall+ |
| Cracks forced | 2000262 | 70, 70 | 0, 0 | 5 | 80 | mallet | 2 brace, brace+, cairn, chisel+, drill, faultline, mattock+, peg, 3 pick+, prop, rubble, wall+ |
| Cairns forced | 2000031 | 70, 70 | 0, 0 | 5 | 91 | colours | 2 brace, brace+, cairn+, capstone, cavein, chisel+, drive, mattock+, peg, 3 pick+, rubble, spit, wall+ |
| Cairns forced | 2000171 | 68, 68 | 0, 0 | 4 | 86 | mallet | brace, 2 brace+, cairn, cairnhammer, chisel+, doubleshift, lamp, landslide, mattock+, 3 pick+, rubble, wall+, wedgecairn |
| Walls forced | 2000003 | 70, 70 | 0, 0 | 4 | 100 | apron, stamp | 3 brace, chisel+, fold, fold+, hurdle, lamp, mattock+, 3 pick+, prop, rubble, tailings, wall+, walling |
| Walls forced | 2000010 | 70, 70 | 0, 0 | 6 | 84 | crock | 3 brace, cavein, chisel+, fold+, lamp, mattock+, 2 pick+, raisecourse, rubble, topple+, wall+ |
| Walls forced | 2000122 | 70, 70 | 0, 0 | 4 | 111 | coldchisel, wedgebag | 2 brace, brace+, cavein, chisel+, fold+, mattock+, 3 pick+, prop, rebuild, rubble, spit, turf, wall+ |
| Walls forced | 2000157 | 70, 70 | 0, 0 | 6 | 96 | pocketmirror, file | behindwall, 3 brace, buttress, chisel+, fold, lamp, mattock+, 3 pick+, rubble, turf, wall+, walling |
| Walls forced | 2000164 | 70, 70 | 0, 0 | 7 | 100 | dovetail, hardhat | 3 brace, chisel+, findgrain, fold+, hurdle, lamp, mattock+, 3 pick+, rubble, throughstone, wall+ |
| Walls forced | 2000220 | 70, 70 | 0, 0 | 2 | 122 | listening | 3 brace, chisel+, fold, 2 lamp, mattock+, 2 pick+, raisecourse, rubble, topple+, turf, wall+ |
| Walls forced | 2000234 | 70, 70 | 0, 0 | 4 | 49 | feltboots | 3 brace, chisel, fold, getbehind, lamp, mattock+, niche+, 2 pick+, prop, raisecourse, rubble, 2 wall |
| Walls forced | 2000248 | 70, 70 | 0, 0 | 6 | 92 | gloves | 3 brace, chisel+, fold+, grain, hurdle, mattock+, 3 pick+, rubble, tailings, wall+ |
| Walls forced | 2000283 | 70, 70 | 0, 0 | 4 | 122 | crock, stamp | 3 brace, chisel+, fold+, gatepost+, hail, hurdle, lamp, mattock+, 2 pick+, rebuild, rubble, tailings, wall+ |
| Light forced | 2000003 | 70, 70 | 0, 0 | 5 | 100 | apron, stamp | brace, 2 brace+, chisel+, hail, lamp, mattock+, 2 noon, 3 pick+, prop, prospector, rubble, wall+ |
| Light forced | 2000038 | 70, 70 | 0, 0 | 12 | 101 | hardhat | brace, 2 brace+, chisel+, dazzle+, lamp, mattock+, pail, 2 pick+, rubble, wall+ |
| Light forced | 2000115 | 70, 70 | 0, 0 | 3 | 1 | crackedbell | 3 brace, chisel+, dazzle+, lamp, 2 lightroom, mallet, mattock+, niche, 2 pick+, prop, rubble, wall |
| Light forced | 2000122 | 70, 70 | 0, 0 | 5 | 111 | coldchisel, wedgebag | brace, 2 brace+, cavein, chisel+, lamp, mattock+, 2 pick+, prop, rubble, spit+, wall+ |
| Light forced | 2000157 | 65, 65 | 0, 0 | 3 | 96 | pocketmirror, file | 3 brace, chisel+, 2 dazzle+, lamp, lightroom, mattock+, noon, 3 pick+, prospector, rubble, spit, wall |
| Light forced | 2000192 | 70, 70 | 0, 0 | 3 | 97 | felt | 2 brace, brace+, chisel+, digin, glowworm, hail, lamp, lightroom, luckyfind, mattock+, 2 pick+, rubble, wall+, waymark |
| Light forced | 2000248 | 70, 70 | 0, 0 | 3 | 92 | gloves | 2 brace, brace+, chisel+, glowworm+, 2 ineyes, lamp, lightroom, mattock+, noon, 2 pick+, rubble, wall+ |
| Light forced | 2000262 | 69, 69 | 0, 0 | 11 | 80 | mallet | brace, 2 brace+, cairn, chisel+, glowworm, grain, lamp, lightroom, mattock+, mirror, peg, 2 pick+, rubble, wall+ |
| the strongest, free choice | 2000094 | 70, 70 | 0, 0 | 3 | 93 | saddle | 3 brace, chisel+, glowworm, hammer, lamp, lightroom, mattock+, muffle, pail, 2 pick+, rubble, shim, shim+, wall+ |
| the strongest, free choice | 2000122 | 70, 70 | 0, 0 | 1 | 111 | coldchisel, wedgebag | adze, 3 brace, cavein, chisel+, follow, freezethaw, mattock+, 3 pick+, prop, rubble, spit, temper, wall |
| a person's habits | 2000031 | 70, 70 | 0, 0 | 5 | 76 | colours | brace, 2 brace+, cavein, chisel+, dazzle+, drill, lamp, lightroom, mallet, mattock+, pail, 3 pick+, rubble, spit, wall+ |
| a person's habits | 2000080 | 70, 70 | 0, 0 | 4 | 4 |  | anvil, brace, 2 brace+, chisel+, 2 glowworm+, ineyes, lamp, lightroom, mattock+, pick+, 2 rampart, rubble, wall+ |
| a person's habits | 2000094 | 70, 70 | 0, 0 | 3 | 93 | saddle | 3 brace+, chisel+, glowworm, hammer, lamp+, lightroom, mattock+, muffle, pail, 2 pick+, rubble, shim, shim+, wall+ |
| a person's habits | 2000248 | 70, 70 | 0, 0 | 5 | 92 | gloves | 3 brace+, cairn+, chisel+, glowworm+, 2 ineyes, lamp+, lightroom, mattock+, mirror, 2 pick+, rubble, wall+ |

## The Mason

110 met it; came with 65 of 70 health, left with 45, in 4.3 turns; ended 0; 19 cards, 10.6 of them better, 3.3 trophies, 76 money; 20.5 health to hits and 0.0 to what Block does not stop a fight (110 of them).

| player | seed | health in, left | to hits, to what Block does not stop | turns | money | trophies | deck |
|---|---|---|---|---|---|---|---|
| Cracks forced | 2000241 | 69, 2 | 67, 0 | 6 | 58 | glowglass, heavypack | barrow++, 3 brace+, brittle, cavein, chisel++, hail, mattock++, pick++, 3 rubble, spalling+, wall+ |
| Edges forced | 2000276 | 70, 8 | 62, 0 | 6 | 28 | splitting, bargain, feltboots | auger, 2 brace, cairnhammer, chisel+, digin+, digin++, doubleshift, drillline, drillline++, mattock++, pick+, rubble, sledge++, wall |
| Edges forced | 2000010 | 70, 11 | 59, 0 | 8 | 54 | crock, masonplumb, glowglass | adze++, 2 brace, brace+, cavein++, chisel++, 2 drawedge, 2 heirloom, lamp, mallet++, 3 pick++, rubble, temper, wall++, walling, walling+ |
| Ore forced | 2000101 | 67, 12 | 55, 0 | 8 | 8 | mossy, sunstone | ambush++, brace, 2 brace+, chisel++, follow, hail++, kit, mattock++, muffle++, paydirt, peg, pick++, prospector++, rubble, tailings+, wall++, wind++ |
| Edges forced | 2000101 | 70, 17 | 53, 0 | 4 | 52 | sunstone | 3 brace, cairnhammer++, chisel, 2 drawedge, drawedge+, drillline++, hail++, 2 mark, mattock++, pick, pick++, rubble, sledge++, spalling, temper, wall |
| Cairns forced | 2000255 | 58, 5 | 53, 0 | 5 | 78 | hardhat, heavypack, pocketmirror, listening | brace, 2 brace+, cairnhammer+, chisel+, grain, hail, longshift, mattock++, peg, 3 pick++, readstones++, 5 rubble, spit, throughstone, wall+, wedge++, wedgecairn+, wedgecairn++ |
| Light forced | 2000010 | 55, 2 | 53, 0 | 12 | 59 | crock, masonplumb, glowglass | 3 brace++, cavein, cavein++, chisel++, lamp, mallet++, pick++, rubble, spit++, wall++ |
| Edges forced | 2000255 | 51, 1 | 50, 0 | 5 | 78 | hardhat, heavypack, pocketmirror, listening | 3 brace, cairnhammer+, chisel+, drillline++, grain, hail, hail++, hatchet, hone, hone++, lamp, longshift, mallet+, mattock++, pick+, pick++, 5 rubble, spit, temper, wall+ |
| Cracks forced | 2000262 | 70, 20 | 50, 0 | 3 | 203 | mallet, bargain, stamp, oresack | 3 brace++, brittle++, cairn, chisel++, drill, faultline, faultline++, longshift, mattock++, peg, 2 pick++, prop, rubble, runcrack+, wall++ |
| Cairns forced | 2000045 | 67, 17 | 50, 0 | 5 | 61 | apron, heavypack, crackedbell | 3 brace+, cairn++, cairnhammer, cairnhammer+, chisel+, counting+, lamp, landslide, mattock++, 3 pick++, 5 rubble, throughstone+, wall+, weakspot, wedgecairn, wedgecairn++ |
| Cairns forced | 2000031 | 70, 22 | 48, 0 | 7 | 27 | colours, sunstone | brace, 2 brace+, cairn+, capstone, cavein, chisel+, drive, gap, mattock++, peg, pick+, pick++, rubble, spit, throughstone++, wall+ |
| Cairns forced | 2000122 | 70, 22 | 48, 0 | 6 | 3 | coldchisel, wedgebag, bottomless, splitting | brace+, 2 brace++, cairnhammer+, cairnhammer++, cast++, cavein, chisel++, claimcairn, heaped, lamp, landslide, mattock++, 2 pick++, readstones, rubble, wall++, wedge+ |
| Walls forced | 2000017 | 70, 23 | 47, 0 | 6 | 55 | coldchisel, hardhat, heavypack | behindwall+, 3 brace+, cavein, chisel+, getbehind+, hurdle, longshift, mattock++, pick++, 3 rubble, spit++, tailings, topple+, wall+ |
| Light forced | 2000136 | 70, 23 | 47, 0 | 7 | 77 | crackedbell, heavyhammer, gloves | 2 brace, brace+, chisel++, grain++, lamp, mallet+, mattock++, pick++, rubble, swing++, wall++ |
| Edges forced | 2000066 | 44, 1 | 43, 0 | 6 | 89 | toll, oldapron, everlit | brace, 2 brace+, 2 cavein, chisel++, drillline+, gap+, hammer, heirloom, lamp, luckyfind++, mattock+++, rubble, scoring++, spalling+, temper++, wall++ |
| Light forced | 2000143 | 46, 3 | 43, 0 | 6 | 117 | crock, sunstone, crook, colours | aside, 2 brace, brace+, cavein, chisel+, glowworm, hail++, lamp, mallet, mallet+, mattock++, mirror++, niche++, peg++, 2 pick++, rubble, swing+, swing++, wall, wall+, weakspot++ |
| Light forced | 2000255 | 70, 27 | 43, 0 | 4 | 78 | hardhat, heavypack, pocketmirror, listening | 3 brace+, chisel++, glowworm, hail, hail++, ineyes, lamp, lightroom, longshift, mallet, mallet+, mattock++, noon+, peg, 2 pick++, 5 rubble, spit++, wall+ |
| Cairns forced | 2000171 | 46, 5 | 41, 0 | 8 | 94 | mallet, sunstone, hobnails, crook, gloves | 2 brace+, cairn, cairnhammer, capstone+, chisel+, doubleshift, gap, grain++, lamp, landslide, mattock++, 3 pick++, rubble, wall, wall+, wedgecairn |
| the strongest, free choice | 2000024 | 67, 26 | 41, 0 | 3 | 145 | saltpouch, doublehook, tooth, coldchisel | anvil, 3 brace, chisel++, dazzle++, doubleshift+, freezethaw, grain++, hush++, lamp, lightroom, mattock++, 2 pick++, prop+, raisecourse, rubble, split, split++, turf, wall |
| Cracks forced | 2000255 | 56, 16 | 40, 0 | 6 | 83 | hardhat, heavypack, pocketmirror, listening | brace, 2 brace++, chisel++, drillline++, hail, longshift, mattock++, pick++, 5 rubble, runcrack, spit++, split, wall++, wedge++, wedgecairn+, wedgecairn++ |
| Cairns forced | 2000136 | 70, 30 | 40, 0 | 6 | 87 | crackedbell, heavyhammer, gloves | brace, 2 brace+, cairnhammer++, capstone, chisel++, counting, featherplug, grain++, landslide, mattock++, 3 pick++, rubble, swing++, throughstone, wall+, wedge |
| Light forced | 2000157 | 61, 21 | 40, 0 | 5 | 10 | pocketmirror, file, masonplumb, gloves | 3 brace, chisel++, 2 dazzle++, gap, getbehind+, lamp, lightroom, mattock++, noon, pick++, prospector, prospector+, rubble, spit, wall, wind++ |
| Cracks forced | 2000038 | 70, 31 | 39, 0 | 3 | 2 | hardhat, heavypack | adze, 3 brace, chisel+, drillline++, gap, mattock++, 4 rubble, shim+, spalling++, spit+, temper, wall, 2 wedgecairn |
| Cracks forced | 2000234 | 70, 32 | 38, 0 | 7 | 31 | feltboots, heavypack | 2 brace, brace+, cavein, chisel++, drill, drillline+, featherplug, holdsplit, holdsplit++, mattock++, pick++, prop, 3 rubble, runcrack+, wall+, wall++ |
| Walls forced | 2000220 | 70, 32 | 38, 0 | 9 | 65 | listening, sunstone | 3 brace, buttress+, chisel+, fold, lamp, mattock++, penin++, pick+, raisecourse, rampart, rubble, tailings+, topple+, turf, wall+, walling++ |
| Ore forced | 2000031 | 70, 33 | 37, 0 | 6 | 2 | colours, sunstone | brace+, 2 brace++, burst+, cart+, cavein+, chisel++, drill+, 2 follow+, gap, mattock++, 2 pick++, prospector+, rubble, tailings++, wall++ |
| Edges forced | 2000234 | 70, 34 | 36, 0 | 4 | 60 | heavypack | 3 brace, cavein, chisel, crowbar, drillline, hammer, hatchet, 2 lamp, mattock++, pick+, prop, 3 rubble, sledge++, temper, wall, walling |
| Cracks forced | 2000101 | 70, 34 | 36, 0 | 4 | 73 | mossy, sunstone | brace, 2 brace+, cavein, chisel++, drillline, 2 featherplug, holdsplit+, mattock++, pick++, rubble, scoring, 2 shatter++, spalling, wall+, wedge++ |
| the strongest, free choice | 2000178 | 70, 34 | 36, 0 | 4 | 66 | gloves, sunstone, cloth | 3 brace, chisel++, freezethaw, glowworm, hail, lamp, lightroom, mallet+, mattock++, mirror, 3 pick++, prop++, prospector, rubble, shake++, split+, wall |
| a person's habits | 2000038 | 65, 29 | 36, 0 | 4 | 27 | hardhat, heavypack | adze, 3 brace, cairn++, chisel++, dazzle++, edgeonedge, hammer++, lightroom, mattock++, 4 rubble, shake, spalling+, spit++, wall++ |
| Light forced | 2000038 | 70, 36 | 34, 0 | 5 | 12 | hardhat, heavypack | barrow+, 3 brace+, chisel++, dazzle+, lamp, lightroom, mattock++, pail, prospector++, 4 rubble, shim+, spit+, wall+ |
| Walls forced | 2000164 | 70, 38 | 32, 0 | 8 | 88 | dovetail, hardhat, sunstone, crock | brace, 2 brace+, chisel++, findgrain, fold+, hurdle, mattock++, 3 pick++, rampart, rubble, spit+, throughstone, throughstone+, turf++, wall+ |
| Walls forced | 2000122 | 70, 39 | 31, 0 | 8 | 48 | coldchisel, wedgebag, bottomless, vest, splitting | brace, 2 brace+, buttress+, cavein, chisel++, fold++, mattock++, penin+, 2 pick++, prop, rebuild, rubble, spit, tailings++, turf, wall++ |
| the strongest, free choice | 2000017 | 66, 35 | 31, 0 | 4 | 59 | coldchisel, hardhat, heavypack, glowglass | ambush+, behindwall+, 3 brace, cairn++, cavein, chisel+, echo, glowworm, hurdle, lamp, lightroom, mattock++, 2 pick++, prospector++, readstones, readstones+, 4 rubble, spit++, wall+, walling |
| Edges forced | 2000185 | 70, 42 | 28, 0 | 4 | 148 | plumb, hardhat, sunstone, wedgebag, glowglass | 2 brace, brace+, chisel++, crowbar, drawedge, hatchet, heirloom, longshift+, mallet, mattock++, 3 pick++, rubble, shim+, spalling, swing++, temper, wall+, walling+ |
| Edges forced | 2000199 | 70, 44 | 26, 0 | 4 | 1 | strap, saddle, heavyhammer, cloth | auger+, 3 brace+, burst+, cairnhammer++, chisel++, crowbar+, hammer+, longshift+, mattock++, 2 pick++, rubble, sledge++, wall+, walling+, weakspot+ |
| Edges forced | 2000297 | 70, 45 | 25, 0 | 3 | 3 | sunstone | 3 brace, chisel, edgeonedge, hatchet, lamp, mattock++, peg, pick+, rubble, scoring+, sledge++, temper, temper+, wall, walling |
| Cracks forced | 2000192 | 34, 9 | 25, 0 | 6 | 189 | felt, heavyhammer, hobnails, listening | 3 brace+, chisel++, doubleshift, featherplug+, hail, luckyfind, mattock++, peg++, 2 pick++, rubble, wall++, 2 wedge |
| the strongest, free choice | 2000122 | 70, 46 | 24, 0 | 4 | 3 | coldchisel, wedgebag, bottomless, splitting | adze, 3 brace, cavein, chisel+, flaws++, 2 freezethaw, hurdle+, mattock++, moonstone, 3 pick++, raisecourse+, readstones++, rubble, scoring+, spit, tailings, temper, wall |
| Cracks forced | 2000136 | 67, 44 | 23, 0 | 4 | 167 | crackedbell, heavyhammer, gloves | brace, 2 brace+, chisel++, drillline, drillline++, featherplug, freezethaw+, mattock++, 2 pick++, rubble, runcrack, runcrack++, swing++, wall++, wedge |
| Cairns forced | 2000108 | 35, 12 | 23, 0 | 7 | 101 | vest, bargain, box | 2 brace, cavein, cavein++, chisel++, claimcairn++, drive+, lamp, mattock++, 3 pick++, rubble, throughstone, wall++, waymark, wedge |
| Light forced | 2000276 | 65, 42 | 23, 0 | 4 | 28 | splitting, bargain, feltboots | 2 brace, chisel+, digin++, doubleshift, glowworm, lamp, lightroom, mattock++, prospector++, rubble, wall, waymark, 3 waymark+ |
| Walls forced | 2000248 | 70, 48 | 22, 0 | 7 | 96 | gloves, sunstone, mossy | 2 brace, brace++, cavein, chisel++, digin++, fold++, grain, hurdle, mattock++, 2 pick++, prop++, rubble, salt++, tailings, 2 tailings++, wall++, walling+ |
| Ore forced | 2000045 | 43, 23 | 20, 0 | 4 | 91 | apron, heavypack, wedgebag, crackedbell | 2 brace+, brace++, burst+, chisel++, follow+, gap++, getbehind, grain+, lamp+, mattock++, 3 pick++, prospector+, 5 rubble, wall++, weakspot+ |
| a person's habits | 2000206 | 46, 26 | 20, 0 | 5 | 152 | strap, heavyhammer, oresack, apron | anvil, brace, 2 brace++, chisel++, dazzle++, glowworm, hush, ineyes++, lamp, lightroom, lode, mallet+, mattock++, pail+, 2 pick++, prop++, raisecourse+, rampart, rubble, wall++ |
| Cairns forced | 2000129 | 65, 46 | 19, 0 | 4 | 81 | crackedbell, ropebell, heavypack, mossy | 2 brace++, chisel++, gap++, grain, guide, mattock++, pick++, 4 rubble, shim+, shim++, wall++, 2 wedgecairn+ |
| Ore forced | 2000010 | 64, 45 | 19, 0 | 6 | 67 | crock, masonplumb | brace, brace+, brace++, cavein, chisel++, dowsing+, lode++, muffle++, pick++, rubble, spit++, wall++ |
| Cracks forced | 2000059 | 62, 44 | 18, 0 | 4 | 170 | crackedbell, masonplumb, pocketmirror, saltpouch | 2 brace, brace+, chisel++, drill, featherplug, mattock++, 2 pick++, prop++, rubble, scoring, scoring+, shatter+, spit, split, 2 wall++ |
| Cracks forced | 2000087 | 70, 52 | 18, 0 | 4 | 23 | loudhammer, heavypack | brace, 2 brace+, cavein, chisel++, drill, drillline+, faultline, featherplug, holdsplit++, mattock++, 3 rubble, spit++, swing+, wall+, wedge, wedge+, wedgecairn+ |
| Cracks forced | 2000276 | 70, 52 | 18, 0 | 4 | 72 | splitting, bargain, feltboots, loudhammer | brace, brace++, chisel++, digin++, drillline, drillline+, featherplug, 2 holdsplit+, mattock++, prop++, rubble, wall++, wedgecairn++ |
| Walls forced | 2000129 | 70, 52 | 18, 0 | 7 | 66 | crackedbell, ropebell, heavypack, mossy | behindwall, 2 brace+, breakguard++, chisel++, fold+, fold++, mattock++, penin+, 2 pick++, 4 rubble, shim+, shim++, tailings, wall++, walling++ |
| Walls forced | 2000157 | 70, 52 | 18, 0 | 4 | 98 | pocketmirror, file, masonplumb, gloves, stamp | behindwall, 3 brace, buttress, chisel++, 2 fold++, lamp, mattock++, 3 pick++, rampart, rubble, shalewall++, turf, turf+, turf++, wall++, walling+ |
| Walls forced | 2000283 | 70, 52 | 18, 0 | 6 | 98 | crock, stamp, bargain, hobnails, feltboots, colours | 3 brace, chisel+, fold, fold+, gatepost+, grain++, hail, hurdle, mattock++, 2 pick++, prop++, rampart+, rebuild, rubble, tailings, tailings++, wall+ |
| Light forced | 2000031 | 70, 52 | 18, 0 | 3 | 27 | colours, sunstone | 3 brace, cavein, chisel+, crust, dazzle+, glowworm, glowworm+, lamp, 2 lightroom, mattock++, pail, pick+, prospector, rubble, wall |
| Cracks forced | 2000094 | 37, 21 | 16, 0 | 5 | 190 | saddle, heavypack, dovetail | brace+, 2 brace++, chisel++, commission++, 2 featherplug, 2 pick++, prop, 4 rubble, scoring, scoring++, 2 shim, wall++ |
| Cracks forced | 2000143 | 63, 48 | 15, 0 | 4 | 122 | crock, sunstone, crook, colours | aside, 2 brace, brace+, cavein, chisel++, doubleshift+, drill++, hail++, mattock++, peg++, pick++, rubble, split++, 2 swing++, wall, wall++ |
| Cairns forced | 2000010 | 70, 56 | 14, 0 | 3 | 23 | masonplumb | behindstones++, 3 brace, cairn++, chisel++, claimcairn, drive, heaped+, landslide, 2 pick++, rubble, spit++, wall |
| Edges forced | 2000290 | 70, 57 | 23, 0 | 3 | 20 | file, doublehook | bar++, 2 brace, brace+, chisel+, crowbar, crust, drawedge, hatchet, mallet+, mattock++, 2 pick++, rubble, shim, 2 temper, wall+ |
| the strongest, free choice | 2000031 | 70, 57 | 13, 0 | 2 | 76 | colours, sunstone, apron | anvil+, 3 brace, cavein, chisel++, dazzle++, faultline, freezethaw+, glowworm++, lamp, 2 lightroom, mallet, pail, 2 pick++, rubble, spit, tailings++, wall+, walling++ |
| a person's habits | 2000017 | 61, 48 | 13, 0 | 5 | 59 | coldchisel, hardhat, heavypack, glowglass | ambush+, behindwall+, 3 brace+, cairn++, cavein, chisel++, glowworm, hurdle, lamp+, lightroom, mattock++, 2 pick++, prospector++, readstones, readstones+, 4 rubble, spit++, wall++, walling |
| a person's habits | 2000031 | 70, 57 | 13, 0 | 2 | 106 | colours, sunstone, oresack, apron | anvil+, 3 brace++, cavein, chisel++, dazzle++, faultline, freezethaw+, glowworm++, lamp++, lightroom, lightroom++, mallet, mattock++, pail, 2 pick++, rubble, spit+, wall++, walling++ |
| Edges forced | 2000304 | 70, 58 | 12, 0 | 2 | 12 | felt, doublehook, tooth | bar, 2 brace, chisel, drillline++, hammer+, hone+, mallet, mattock++, pick++, rubble, scoring++, sledge++, spalling, temper, wall |
| Cracks forced | 2000115 | 47, 35 | 12, 0 | 3 | 126 | crackedbell, heavypack, cloth, pocketmirror | adze, bar+, 2 brace, brace+, chisel++, freezethaw, holdsplit+, lamp, mattock++, prop, 5 rubble, runcrack, scoring+, 2 spalling+, spit+, temper, wall++ |
| Cairns forced | 2000304 | 70, 58 | 12, 0 | 3 | 16 | felt, mossy, doublehook, tooth | brace, brace+, cairnhammer++, chisel++, featherplug, grain, longshift, mattock++, pick++, rubble, shim, wall+, wedge |
| Light forced | 2000080 | 70, 58 | 12, 0 | 3 | 46 | bottomless | 3 brace, cast++, chisel++, dazzle+, getbehind, glowworm, glowworm+, ineyes+, lamp, lightroom, longshift, mattock++, pick++, prospector++, rubble, wall |
| Light forced | 2000234 | 70, 58 | 12, 0 | 4 | 16 | feltboots, heavypack | 2 brace, brace+, chisel++, dazzle++, getbehind, glowworm+, lamp, lightroom, mallet++, mattock++, pick++, prop, 3 rubble, 2 wall+ |
| Light forced | 2000262 | 35, 23 | 12, 0 | 3 | 113 | mallet, bargain, stamp, oresack | 3 brace+, cairn, chisel++, dazzle+, dazzle++, glowworm, kit+, lamp, 2 lightroom, mattock++, 2 mirror, peg, pick++, prospector+, rubble, wall+ |
| the strongest, free choice | 2000255 | 59, 47 | 12, 0 | 5 | 78 | hardhat, heavypack, pocketmirror, listening | 2 brace+, brace++, chisel++, hail, hail++, hurdle+, ineyes, lamp, lightroom, mallet+, mattock++, muffle++, noon+, 2 pick++, raisecourse, rampart, readstones++, 5 rubble, spit, split, wall++ |
| the strongest, free choice | 2000262 | 70, 58 | 12, 0 | 4 | 113 | mallet, bargain, stamp, oresack | 3 brace+, cairn, chisel++, 2 dazzle++, faultline, glowworm, grain, lamp, 2 lightroom, lode+, mattock++, mirror+, muffle, pick++, prop, raisecourse+, rampart+, rubble, wall++ |
| a person's habits | 2000262 | 70, 58 | 12, 0 | 2 | 113 | mallet, bargain, stamp, oresack | 3 brace++, cairn, chisel++, 2 dazzle++, faultline, glowworm, grain, lamp++, lightroom, lightroom++, mattock++, mirror+, muffle+, pick++, prop, raisecourse+, rampart+, rubble, wall++ |
| Edges forced | 2000059 | 47, 36 | 11, 0 | 3 | 170 | crackedbell, masonplumb, pocketmirror, saltpouch | 2 anvil, 3 brace, chisel++, edgeonedge, hatchet, heirloom, mattock++, 2 pick++, prop++, rubble, spit, temper, 2 wall++ |
| the strongest, free choice | 2000094 | 70, 60 | 10, 0 | 4 | 85 | saddle, heavypack, dovetail | behindwall++, brace, 2 brace++, cavein, chisel++, glowworm, hurdle+, lamp, lightroom, mallet+, muffle, pail, 2 pick++, prop+, 4 rubble, shim, shim+, wall++, waymark |
| a person's habits | 2000024 | 70, 60 | 10, 0 | 5 | 81 | wedgebag, doublehook, vest, tooth, coldchisel | anvil, 3 brace++, chisel++, dazzle++, freezethaw, hush++, 2 lamp, lightroom, mattock++, 2 pick++, prop+, rampart, rubble, split, split++, turf, wall++ |
| a person's habits | 2000178 | 70, 60 | 10, 0 | 4 | 67 | gloves, loudhammer, sunstone, cloth | adze+, anvil, 3 brace++, chisel++, freezethaw, glowworm++, lightroom++, mallet+, mirror, 2 pick++, prop++, prospector, rubble, shake++, split+, wall++ |
| Edges forced | 2000017 | 70, 61 | 9, 0 | 2 | 40 | coldchisel, hardhat, heavypack | bar, 3 brace, cairnhammer++, chisel++, drawedge+, edgeonedge+, hammer++, heirloom, longshift, mattock++, 2 pick++, 3 rubble, temper, wall+ |
| Edges forced | 2000038 | 70, 61 | 9, 0 | 2 | 2 | hardhat, heavypack | adze, auger, auger++, barrow+, 3 brace, chisel+, drillline++, edgeonedge, gap, hammer++, mattock++, 4 rubble, spalling++, spit, temper, wall |
| Edges forced | 2000031 | 70, 62 | 8, 0 | 3 | 42 | colours, sunstone | 3 brace+, chisel+, crust, hatchet, heirloom, mallet, 3 pick++, rubble, temper, wall+, walling++ |
| Light forced | 2000122 | 70, 62 | 8, 0 | 3 | 18 | coldchisel, wedgebag, bottomless, splitting | brace+, 2 brace++, cast++, cavein, chisel++, flaws++, lamp, lightroom, mattock++, moonstone, pick++, rubble, spit+, wall++ |
| a person's habits | 2000080 | 70, 62 | 8, 0 | 2 | 75 | bottomless, loudhammer | anvil, 3 brace++, chisel++, glowworm+, glowworm++, ineyes++, lamp++, lightroom++, longshift, mattock++, mirror++, penin++, pick++, rampart, rampart++, rubble, split++, wall++ |
| Light forced | 2000283 | 70, 63 | 7, 0 | 3 | 148 | crock, stamp, bargain, feltboots, colours | 2 brace, brace++, chisel++, dazzle++, grain++, hail, lamp, lightroom, mattock++, moonstone+, prop++, rubble, wall++, wind+ |
| a person's habits | 2000283 | 70, 63 | 7, 0 | 3 | 152 | crock, oresack, bargain, hobnails, feltboots, colours | ambush++, 3 brace++, chisel++, dazzle++, grain++, lightroom++, mattock++, moonstone+, 2 pick++, prop++, rampart+, rubble, shake, tailings++, wall++ |
| Edges forced | 2000087 | 70, 65 | 5, 0 | 4 | 52 | loudhammer, hobnails, heavypack, vest, echostone | barrow++, 3 brace+, cairnhammer++, chisel+, crust++, drawedge, findgrain, getbehind, lamp, mattock++, 3 pick++, 4 rubble, swing+, temper, wall+, walling |
| Light forced | 2000017 | 70, 65 | 5, 0 | 4 | 45 | coldchisel, hardhat, heavypack | brace, 2 brace+, cast, cavein, chisel++, glowworm, ineyes, lamp, lightroom, longshift, mattock++, pick++, prospector++, 3 rubble, spit++, wall+ |
| Cracks forced | 2000024 | 41, 39 | 2, 0 | 2 | 85 | saltpouch, doublehook, vest, tooth, coldchisel | bar++, brace, brace+, brace++, chisel++, doubleshift+, drill, featherplug, freezethaw, lamp, mattock++, 2 pick++, prop+, rubble, shim, spit, split, split++, wall++, wedgecairn+ |
| Cracks forced | 2000108 | 66, 64 | 2, 0 | 3 | 56 | vest, bargain, box | brace, brace++, cavein, chisel++, drill++, drillline+, featherplug, getbehind, mattock++, pick++, rubble, scoring, scoring+, 2 shatter+, wall++, wedge |
| Light forced | 2000024 | 70, 68 | 2, 0 | 2 | 145 | saltpouch, doublehook, vest, tooth, coldchisel | 3 brace, chisel++, dazzle++, doubleshift, doubleshift+, glowworm+, grain++, 2 lamp, lightroom, mattock++, 3 pick++, prospector, rubble, shim, wall++, wind |
| the strongest, free choice | 2000206 | 70, 68 | 2, 0 | 4 | 163 | strap, heavyhammer, oresack | anvil, 2 brace, brace++, chisel++, dazzle++, glowworm, hush, ineyes+, 2 lamp, lightroom, lode, mallet+, mattock++, pail+, 2 pick++, prop++, raisecourse+, rampart, rubble, wall++ |
| Edges forced | 2000108 | 70, 70 | 0, 0 | 3 | 116 | vest, bargain, box | 2 brace, cavein, cavein+, cavein++, chisel++, drillline+, featherplug, hatchet, lamp, mallet+, mattock++, 2 pick++, rubble, scoring, scoring+, wall+ |
| Edges forced | 2000115 | 69, 69 | 0, 0 | 1 | 111 | crackedbell, heavypack, cloth, pocketmirror | adze, bar+, 2 brace, brace++, cairnhammer, chisel++, lamp, mattock++, pick++, prop, 5 rubble, scoring+, 2 spalling+, spit+, 2 temper, wall++ |
| Edges forced | 2000136 | 70, 70 | 0, 0 | 2 | 118 | crackedbell, strap, heavyhammer, gloves | adze, bar++, brace, 2 brace+, cairnhammer++, chisel+, drillline, drillline++, edgeonedge+, hatchet, lamp, luckyfind, mattock++, 2 pick++, rubble, sledge++, swing++, 2 temper, wall+, walling |
| Edges forced | 2000213 | 70, 70 | 0, 0 | 1 | 93 | file, oldapron, stamp | anvil++, auger+, auger++, barrow+, 2 brace+, brace++, burst+, chisel+++, drawedge+, hatchet+, lamp+, mallet++, mark, mattock+++, pick+++, rubble, wall++ |
| Edges forced | 2000269 | 70, 70 | 0, 0 | 2 | 70 | cloth, oldapron | auger, 3 brace, chisel+, crowbar, hatchet, hone+, mattock++, pick++, rubble, spalling, spalling++, 2 temper, wall |
| Cracks forced | 2000199 | 70, 70 | 0, 0 | 3 | 31 | strap, saddle, heavyhammer, crock, cloth | 3 brace+, chisel+, featherplug+, holdsplit++, longshift, mattock++, pick+, pick++, rubble, scoring, shatter, split, wall+, wedge |
| Cairns forced | 2000094 | 70, 70 | 0, 0 | 3 | 100 | saddle, heavypack, dovetail | brace, brace+, brace++, cairnhammer, capstone, chisel++, heaped, heaped++, landslide, 2 pick++, prop, 4 rubble, shim, wall++, waymark+ |
| Cairns forced | 2000283 | 70, 70 | 0, 0 | 3 | 128 | crock, stamp, bargain, feltboots, colours | 2 brace+, brace++, cairn++, cairnhammer++, chisel++, claimcairn, claimcairn++, 2 drive, hail, heaped+, lamp, mattock++, 3 pick++, prop++, readstones++, rubble, standing, wall++ |
| Walls forced | 2000003 | 70, 70 | 0, 0 | 3 | 123 | apron, stamp, doublehook, everlit, feltboots | behindwall++, 3 brace, cavein+, chisel++, doubleshift, fold, fold+, hurdle, hurdle+, 2 lamp, mattock++, 2 pick++, prop, rampart+, rubble, tailings, throughstone++, wall++, walling |
| Walls forced | 2000010 | 65, 65 | 0, 0 | 3 | 84 | crock, masonplumb, glowglass | brace, brace+, brace++, cavein, cavein++, chisel++, fold++, 2 pick++, raisecourse, rampart, rubble, spit++, tailings+, topple+, wall++, walling+ |
| Walls forced | 2000234 | 70, 70 | 0, 0 | 5 | 1 | feltboots, heavypack | 3 brace, chisel++, fold, getbehind, hurdle, lamp, mattock++, niche+, 2 pick++, raisecourse, rampart, 3 rubble, staggered++, throughstone+, 2 wall, walling+ |
| Walls forced | 2000262 | 70, 70 | 0, 0 | 3 | 113 | mallet, bargain, stamp, oresack | behindwall+, 2 brace, brace+, cairn, chisel++, fold+, gatepost++, kit+, mattock++, 2 pick++, prop, raisecourse, rampart, rampart+, rubble, throughstone+, topple, wall++ |
| Ore forced | 2000297 | 70, 70 | 0, 0 | 3 | 3 | sunstone | auger, 3 brace++, 2 burst+, burst++, chisel++, claimcairn, hail++, lamp, mattock++, pick++, rubble, wall++ |
| Light forced | 2000003 | 53, 53 | 0, 0 | 3 | 123 | apron, stamp, doublehook, everlit, feltboots | brace, 2 brace+, cavein+, chisel++, crust+, dazzle++, doubleshift, hail, 2 lamp, mattock++, 2 noon, peg++, 2 pick++, prop, prospector, prospector+, rubble, wall++ |
| Light forced | 2000115 | 68, 68 | 0, 0 | 2 | 111 | crackedbell, heavypack, cloth, pocketmirror | 2 brace, brace+, chisel++, dazzle++, lamp, 2 lightroom, lightroom++, mallet, mattock++, moonstone++, niche, pick++, prop, 5 rubble, spit+, wall++, waymark+ |
| Light forced | 2000192 | 64, 64 | 0, 0 | 4 | 99 | felt, heavyhammer, hobnails, listening | 2 brace, brace+, chisel++, dazzle++, digin, doubleshift, glowworm, hail, lamp, lightroom, lightroom++, luckyfind, mattock++, noon++, pick++, prospector++, rubble, wall+, waymark |
| Light forced | 2000206 | 70, 70 | 0, 0 | 3 | 163 | strap, heavyhammer, oresack | 2 brace, brace+, chisel+, dazzle+, glowworm, ineyes+, 2 lamp, lightroom, mallet, mattock++, pail+, pail++, 2 pick++, prospector++, rubble, wall+ |
| Light forced | 2000220 | 70, 70 | 0, 0 | 3 | 10 | listening, sunstone | 2 brace, brace+, chisel+, dazzle+, 2 lamp, lightroom, longshift, mallet, mallet+, mattock++, moonstone+, pick+, rubble, wall+ |
| Light forced | 2000248 | 70, 70 | 0, 0 | 4 | 111 | gloves, sunstone, vest, mossy | 2 brace+, brace++, cavein, chisel++, glowworm+, 2 ineyes, lamp, lightroom, luckyfind++, mattock++, noon, noon++, 2 pick++, prop++, rubble, salt++, wall++ |
| the strongest, free choice | 2000276 | 70, 70 | 0, 0 | 4 | 38 | splitting, bargain | 3 brace, chisel+, glowworm, hail, hush, lamp, lightroom, mattock++, 2 pick+, pick++, prospector++, rampart, rubble, shake, shake+, 2 wall+, waymark, waymark+ |
| a person's habits | 2000094 | 70, 70 | 0, 0 | 6 | 85 | saddle, heavypack, dovetail | 3 brace++, cavein, chisel++, glowworm+, hurdle+, lamp++, lightroom++, mallet+, muffle, pail, 2 pick++, prop+, 4 rubble, shim, shim+, wall++, waymark |
| a person's habits | 2000248 | 70, 70 | 0, 0 | 2 | 64 | gloves, sunstone | 3 brace++, cairn++, chisel++, freezethaw, glowworm+, 2 ineyes, lamp++, lightroom, mirror, noon++, pick++, prop++, rubble, tailings++, wall++, walling+ |
| a person's habits | 2000276 | 70, 70 | 0, 0 | 4 | 67 | splitting, bargain, loudhammer | 2 brace, brace++, chisel++, glowworm, hail, hush, lamp, lightroom, mattock++, 3 pick++, prop++, prospector++, rampart, rubble, shake, shake+, 2 wall++, waymark, waymark+ |

## Every room

| act | room | tier | met | came with | cost | to hits | to what Block does not stop | turns | ended |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Great Tor | boss | 110 | 69 | 12.2 | 12.2 | 0.0 | 5.6 | 0 |
| 1 | The Stone Ring | elite | 45 | 69 | 8.2 | 8.2 | 0.0 | 4.4 | 0 |
| 1 | The Ice Cave | elite | 70 | 69 | 7.2 | 7.3 | 0.0 | 2.8 | 0 |
| 1 | Bluesilver | normal | 2 | 70 | 18.0 | 18.0 | 0.0 | 4.0 | 0 |
| 1 | More Rocks | normal | 3 | 70 | 12.7 | 12.7 | 0.0 | 6.3 | 0 |
| 1 | Caught Out | normal | 2 | 68 | 11.5 | 11.5 | 0.0 | 3.0 | 0 |
| 1 | The Burrow | normal | 6 | 70 | 7.2 | 7.2 | 0.0 | 3.0 | 0 |
| 1 | The Lone Rock | normal | 7 | 70 | 6.0 | 6.0 | 0.0 | 2.1 | 0 |
| 1 | Wolves at the Door | normal | 35 | 70 | 3.5 | 3.5 | 0.0 | 3.9 | 0 |
| 1 | Walking Rocks | normal | 41 | 70 | 3.0 | 3.0 | 0.0 | 5.0 | 0 |
| 1 | Under the Floor | normal | 34 | 70 | 2.7 | 2.7 | 0.0 | 3.9 | 0 |
| 1 | An Old Tunnel | normal | 110 | 67 | 1.3 | 1.3 | 0.0 | 4.1 | 0 |
| 1 | Straight Down | normal | 7 | 70 | 1.1 | 1.1 | 0.0 | 2.6 | 0 |
| 2 | The Mason | boss | 110 | 65 | 20.4 | 20.5 | 0.0 | 4.3 | 0 |
| 2 | The Foreman | elite | 46 | 64 | 21.1 | 21.2 | 0.0 | 4.0 | 0 |
| 2 | The Thing in the Lake | elite | 61 | 62 | 12.0 | 12.0 | 0.0 | 4.2 | 0 |
| 2 | The Horn-blower | normal | 2 | 70 | 36.0 | 36.0 | 0.0 | 6.0 | 0 |
| 2 | The Scaffold | normal | 4 | 67 | 17.5 | 17.5 | 0.0 | 1.2 | 0 |
| 2 | The Still Lake | normal | 2 | 70 | 15.5 | 15.5 | 0.0 | 3.0 | 0 |
| 2 | Watch on the Shelf | normal | 21 | 70 | 13.1 | 13.1 | 0.0 | 6.3 | 0 |
| 2 | Out of the Lake | normal | 36 | 69 | 12.0 | 12.0 | 0.0 | 3.2 | 0 |
| 2 | Marl's Lamp | normal | 110 | 63 | 8.6 | 8.7 | 0.0 | 4.5 | 0 |
| 2 | The Shell-Beast | normal | 4 | 61 | 5.0 | 5.0 | 0.0 | 3.5 | 0 |
| 2 | Crawlers | normal | 53 | 69 | 4.9 | 4.9 | 0.0 | 5.5 | 0 |
| 2 | Shell and Eel | normal | 7 | 70 | 1.3 | 1.3 | 0.0 | 3.4 | 0 |
| 2 | Glow Moss | normal | 1 | 60 | 0.0 | 0.0 | 0.0 | 3.0 | 0 |
| 3 | The King | boss | 110 | 63 | 35.9 | 36.6 | 0.0 | 4.1 | 51 |
| 3 | The Lamp-thief | elite | 63 | 58 | 16.0 | 16.0 | 0.0 | 3.1 | 0 |
| 3 | The Shield-bearer | elite | 49 | 54 | 9.5 | 9.7 | 0.0 | 2.7 | 0 |
| 3 | A Dry Fountain | normal | 9 | 65 | 17.9 | 17.9 | 0.0 | 4.0 | 0 |
| 3 | The Miners | normal | 24 | 68 | 17.8 | 17.8 | 0.0 | 3.0 | 0 |
| 3 | The Horn Hall | normal | 11 | 59 | 15.8 | 15.8 | 0.0 | 1.9 | 0 |
| 3 | A Mender at the Wall | normal | 48 | 69 | 15.5 | 15.5 | 0.0 | 3.2 | 0 |
| 3 | The Keystone | normal | 110 | 57 | 10.8 | 10.8 | 0.0 | 3.0 | 0 |
| 3 | Lamp-eaters | normal | 38 | 68 | 10.0 | 10.0 | 0.0 | 2.4 | 0 |
| 3 | Stone Hounds | normal | 1 | 40 | 0.0 | 0.0 | 0.0 | 2.0 | 0 |
