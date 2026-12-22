# Boards of the forced decks: Delve! 53ce9b604, Hard

Every run of `players` with one kind of deck forced (its cards taken first, the other kinds' own cards left), the same 44 starts for each kind, played again with the same moves to write down what it holds as each fight opens. `KIND.jsonl`: a line a run: `seed`, `result`, `act`, `fights` (`act`, `day`, `case`, `name`, `tier`, `health`, `maxHealth`, `gold`, `relics`, `deck`, and after it `left`, `turns`, `won`). In a deck `+` is a step of tier above the first.

| kind | runs | won | lost in act 1, 2, 3 | the Great Tor: met, came with, left with, ended | first ordinary fight of Act 2: met, came with, left with, ended | the Mason: met, came with, left with, ended |
|---|---|---|---|---|---|---|
| Ore (`lode`) | 44 | 3 | 16, 19, 6 | 42, 68, 41, 14 | 23, 56, 42, 3 | 16, 59, 16, 7 |
| Walls (`mason`) | 44 | 7 | 10, 20, 7 | 42, 68, 53, 8 | 23, 64, 50, 4 | 16, 66, 44, 2 |
| Cracks (`quarry`) | 44 | 4 | 2, 28, 10 | 44, 68, 58, 2 | 37, 53, 32, 9 | 25, 55, 27, 11 |
| Edges (`edge`) | 44 | 8 | 2, 20, 14 | 44, 69, 61, 2 | 37, 60, 52, 3 | 33, 63, 35, 11 |
| Cairns (`cairn`) | 44 | 2 | 20, 19, 3 | 40, 69, 37, 16 | 20, 63, 47, 1 | 15, 56, 18, 10 |
| Light (`lamplight`) | 44 | 23 | 10, 5, 6 | 41, 70, 52, 7 | 30, 65, 58, 0 | 30, 64, 54, 1 |

Cards of the kind itself in the deck, the first deck's own cards not counted:

| kind | own cards at the Great Tor | of those boards with none or one | own cards at the Mason | won by runs with 0-1 own cards at the Great Tor | with 2 | with 3 or more |
|---|---|---|---|---|---|---|
| Ore | 3.3 | 4 of 42 | 6.0 | 1 of 4 | 0 of 8 | 2 of 30 |
| Walls | 2.9 | 9 of 42 | 6.9 | 0 of 9 | 1 of 6 | 6 of 27 |
| Cracks | 2.9 | 7 of 44 | 5.7 | 1 of 7 | 0 of 10 | 3 of 27 |
| Edges | 3.6 | 3 of 44 | 6.8 | 0 of 3 | 1 of 8 | 7 of 33 |
| Cairns | 3.0 | 8 of 40 | 5.5 | 0 of 8 | 0 of 7 | 2 of 25 |
| Light | 2.6 | 9 of 41 | 5.0 | 4 of 9 | 4 of 10 | 15 of 22 |

- **Ore at the Great Tor** (42 boards, 15 cards, 6.1 of them raised, 1.1 keepsakes): in how many of 10 decks: rubble 10, brace 10, pick 10, chisel 10, wall 10, mattock 10, lamp 8, burst 5, follow 3, auger 3, muffle 2, dowsing 2, drill 2, prospector 2, tailings 2, claimcairn 2, ambush 2, peg 1
- **Ore at the Mason** (16 boards, 18 cards, 11.2 of them raised, 2.8 keepsakes): in how many of 10 decks: rubble 10, brace 10, chisel 10, wall 10, pick 10, mattock 9, muffle 5, prospector 5, lode 4, tailings 4, dowsing 4, burst 4, ambush 4, cavein 3, drill 3, follow 3, claimcairn 3, hush 2
- **Walls at the Great Tor** (42 boards, 15 cards, 5.8 of them raised, 1.2 keepsakes): in how many of 10 decks: rubble 10, brace 10, pick 10, chisel 10, wall 10, mattock 10, lamp 6, fold 5, raisecourse 3, turf 3, hurdle 3, tailings 2, topple 2, peg 2, throughstone 2, behindwall 2, shim 1, walling 1
- **Walls at the Mason** (16 boards, 19 cards, 10.2 of them raised, 3.7 keepsakes): in how many of 10 decks: rubble 10, brace 10, pick 10, chisel 10, wall 10, fold 9, mattock 9, rampart 6, tailings 6, hurdle 6, walling 4, raisecourse 4, turf 4, throughstone 3, behindwall 3, cavein 3, prop 3, lamp 3
- **Cracks at the Great Tor** (44 boards, 14 cards, 5.6 of them raised, 1.1 keepsakes): in how many of 10 decks: rubble 10, brace 10, pick 10, chisel 10, wall 10, mattock 10, lamp 4, featherplug 4, adze 3, wedge 2, drill 2, scoring 2, temper 2, holdsplit 2, faultline 2, spalling 2, wedgecairn 1, shatter 1
- **Cracks at the Mason** (25 boards, 18 cards, 9.2 of them raised, 3.4 keepsakes): in how many of 10 decks: rubble 10, brace 10, chisel 10, wall 10, mattock 10, pick 8, holdsplit 4, adze 4, featherplug 4, drillline 4, wedge 4, cavein 3, scoring 3, faultline 3, drill 3, freezethaw 3, wedgecairn 3, spalling 3
- **Edges at the Great Tor** (44 boards, 15 cards, 4.7 of them raised, 1.1 keepsakes): in how many of 10 decks: rubble 10, brace 10, pick 10, chisel 10, wall 10, mattock 10, lamp 7, temper 6, adze 3, hatchet 3, drawedge 3, cairnhammer 2, auger 2, sledge 2, spalling 2, heirloom 1, peg 1, hone 1
- **Edges at the Mason** (33 boards, 19 cards, 9.0 of them raised, 3.2 keepsakes): in how many of 10 decks: rubble 10, brace 10, chisel 10, wall 10, pick 9, mattock 9, temper 8, adze 4, lamp 4, drillline 4, cairnhammer 4, hatchet 4, mallet 4, sledge 4, walling 3, drawedge 3, spalling 3, scoring 3
- **Cairns at the Great Tor** (40 boards, 15 cards, 5.7 of them raised, 1.0 keepsakes): in how many of 10 decks: rubble 10, brace 10, chisel 10, wall 10, mattock 10, pick 10, lamp 8, drive 4, heaped 3, wedge 3, cairnhammer 2, waymark 2, claimcairn 2, throughstone 2, cairn 2, hail 2, wedgecairn 2, peg 2
- **Cairns at the Mason** (15 boards, 19 cards, 9.7 of them raised, 3.2 keepsakes): in how many of 10 decks: rubble 10, brace 10, chisel 10, wall 10, pick 10, mattock 9, wedge 5, wedgecairn 5, throughstone 5, cairnhammer 5, landslide 4, longshift 3, cairn 3, drive 3, capstone 3, peg 3, lamp 3, grain 3
- **Light at the Great Tor** (41 boards, 15 cards, 5.9 of them raised, 1.1 keepsakes): in how many of 10 decks: rubble 10, brace 10, pick 10, chisel 10, wall 10, mattock 10, lamp 10, lightroom 5, glowworm 5, dazzle 3, prospector 2, waymark 2, hail 1, ineyes 1, prop 1, shim 1, moonstone 1, mallet 1
- **Light at the Mason** (30 boards, 18 cards, 9.5 of them raised, 3.5 keepsakes): in how many of 10 decks: rubble 10, brace 10, chisel 10, wall 10, lamp 10, mattock 9, pick 9, lightroom 8, glowworm 7, dazzle 6, prospector 5, cavein 4, mallet 3, prop 3, spit 3, ineyes 3, longshift 3, shim 2
