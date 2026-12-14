# The dud census: last-train

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 54995f7faad73ddd, engine 7f69becc6646372e, players 084a08389a675746. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 0 of 200; a place costs +0.06 [-0.12, +0.24] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 200; a place costs -0.09 [-0.31, +0.13] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Salvage Crew | -0.45 [-0.64, -0.26] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays -0.49 [-0.68, -0.30]; it adds -0.4 damage a turn up to turn 6 and -1.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (17 more than with the dead card) |
| Blowdown | -0.42 [-0.63, -0.21] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.36 [-0.58, -0.15]; it adds +0.1 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (19 more than with the dead card) |
| Mail Car | -0.39 [-0.58, -0.19] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays -0.42 [-0.61, -0.24]; it adds -0.4 damage a turn up to turn 6 and -1.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (18 more than with the dead card) |
| Firebox Blast | -0.36 [-0.52, -0.21] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.34 [-0.50, -0.19]; it adds -0.2 damage a turn up to turn 6 and -1.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (18 more than with the dead card) |
| Stoker's Pride | -0.36 [-0.52, -0.21] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.34 [-0.50, -0.19]; it adds -0.2 damage a turn up to turn 6 and -1.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (18 more than with the dead card) |
| Steer Into It | -0.33 [-0.48, -0.17] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.33 [-0.48, -0.17]; it adds -0.0 damage a turn up to turn 6 and -1.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (16 more than with the dead card) |
| Dead Man's Switch | -0.24 [-0.41, -0.08] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays -0.23 [-0.39, -0.06]; it adds +0.1 damage a turn up to turn 6 and -0.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (12 more than with the dead card) |
| Armour Plate | -0.24 [-0.42, -0.06] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.26 [-0.44, -0.08]; it adds -0.7 damage a turn up to turn 6 and -1.7 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (12 more than with the dead card) |
| Coupling Rod | -0.16 [-0.34, +0.02] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.18 [-0.37, +0.01]; it adds +0.1 damage a turn up to turn 6 and -0.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (8 more than with the dead card) |
| Coal Shovel | -0.03 [-0.18, +0.13] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays -0.01 [-0.16, +0.15]; it adds +0.1 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Runaway Boiler | -0.03 [-0.18, +0.13] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays -0.01 [-0.16, +0.15]; it adds +0.1 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Bellows | -0.03 [-0.18, +0.13] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays -0.01 [-0.16, +0.15]; it adds +0.1 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Whistle Stop | -0.03 [-0.18, +0.13] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays -0.01 [-0.16, +0.15]; it adds +0.1 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Spark Shower | -0.03 [-0.18, +0.13] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays -0.01 [-0.16, +0.15]; it adds +0.1 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Double Shift | -0.01 [-0.17, +0.16] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 41% of fights where an even deal gives 41%; dealt as any other card it pays -0.01 [-0.18, +0.17]; it adds +0.1 damage a turn up to turn 6 and -0.6 after, and half the fights are over by turn 6 |
| Open Her Up | +0.00 [-0.17, +0.17] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays +0.01 [-0.15, +0.18]; it adds +0.1 damage a turn up to turn 6 and +0.2 after, and half the fights are over by turn 6 |
| Ash Hopper | +0.01 [-0.15, +0.18] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 41%; dealt as any other card it pays +0.04 [-0.13, +0.20]; it adds +0.1 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Semaphore | +0.07 [-0.02, +0.17] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays +0.12 [-0.01, +0.24]; it adds +0.1 damage a turn up to turn 6 and -2.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (4 more than with the dead card) |
| Clinker's Rake | +0.12 [+0.03, +0.21] | +0.0 [+0.0, +0.0] | pays |  |
| Pressure Valve | +0.12 [+0.03, +0.21] | +0.0 [+0.0, +0.0] | pays |  |
| Hot Box | +0.14 [-0.05, +0.32] | +0.0 [+0.0, +0.0] | pays |  |
| Flywheel | +0.40 [+0.18, +0.62] | +0.0 [+0.0, +0.0] | pays |  |
| Cut Loose | +0.44 [+0.27, +0.61] | +0.0 [+0.0, +0.0] | pays |  |
| Steam Hammer | +0.50 [+0.31, +0.69] | +0.0 [+0.0, +0.0] | pays |  |
| Scalding Jet | +0.66 [+0.44, +0.88] | +0.0 [+0.0, +0.0] | pays |  |
| Dining Car | +0.70 [+0.47, +0.93] | +0.0 [+0.0, +0.0] | pays |  |
| Rivet Gun | +0.74 [+0.42, +1.06] | +0.0 [+0.0, +0.0] | pays |  |
| Cowcatcher | +1.12 [+0.85, +1.39] | +0.0 [+0.0, +0.0] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Salvage Crew | -1.29 [-1.56, -1.02] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (38%); it adds -0.8 damage a turn up to turn 6 and -0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (58 more than with the dead card) |
| Dead Man's Switch | -1.29 [-1.55, -1.03] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (37%); it adds -0.6 damage a turn up to turn 6 and -0.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (65 more than with the dead card) |
| Mail Car | -1.20 [-1.49, -0.91] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 38% of fights, about what an even deal gives (38%); it adds -0.8 damage a turn up to turn 6 and -0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (58 more than with the dead card) |
| Blowdown | -1.13 [-1.40, -0.86] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (37%); it adds -0.2 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (55 more than with the dead card) |
| Armour Plate | -0.92 [-1.21, -0.62] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (36%); it adds -1.0 damage a turn up to turn 6 and -0.4 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (46 more than with the dead card) |
| Firebox Blast | -0.80 [-1.08, -0.51] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and -0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (40 more than with the dead card) |
| Whistle Stop | -0.79 [-1.04, -0.53] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (39 more than with the dead card) |
| Coal Shovel | -0.77 [-1.03, -0.50] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Runaway Boiler | -0.77 [-1.03, -0.50] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Bellows | -0.77 [-1.03, -0.50] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Spark Shower | -0.77 [-1.03, -0.50] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Double Shift | -0.76 [-1.00, -0.52] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.2 damage a turn up to turn 6 and -0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Open Her Up | -0.76 [-1.00, -0.51] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.2 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Steer Into It | -0.76 [-1.03, -0.48] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (37%); it adds -0.1 damage a turn up to turn 6 and -0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Stoker's Pride | -0.76 [-1.05, -0.46] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and -0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (38 more than with the dead card) |
| Coupling Rod | -0.73 [-0.98, -0.48] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.2 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (37 more than with the dead card) |
| Ash Hopper | -0.72 [-0.99, -0.46] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (36 more than with the dead card) |
| Semaphore | -0.52 [-0.73, -0.30] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and -0.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (26 more than with the dead card) |
| Clinker's Rake | -0.49 [-0.70, -0.29] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (25 more than with the dead card) |
| Pressure Valve | -0.49 [-0.70, -0.29] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds -0.3 damage a turn up to turn 6 and +0.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (25 more than with the dead card) |
| Hot Box | -0.34 [-0.59, -0.08] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (34%); it adds -0.6 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (17 more than with the dead card) |
| Steam Hammer | -0.25 [-0.54, +0.04] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds +0.1 damage a turn up to turn 6 and +0.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (13 more than with the dead card) |
| Flywheel | -0.25 [-0.54, +0.04] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (37%); it adds +0.2 damage a turn up to turn 6 and +0.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (13 more than with the dead card) |
| Scalding Jet | -0.15 [-0.43, +0.13] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (37%); it adds +0.2 damage a turn up to turn 6 and +0.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (8 more than with the dead card) |
| Cut Loose | +0.05 [-0.21, +0.31] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 35% of fights, about what an even deal gives (36%); it adds +0.6 damage a turn up to turn 6 and +0.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Rivet Gun | +0.47 [+0.09, +0.85] | +0.0 [+0.0, +0.0] | pays |  |
| Cowcatcher | +0.73 [+0.45, +1.01] | +0.0 [+0.0, +0.0] | pays |  |
| Dining Car | +0.93 [+0.63, +1.23] | +0.0 [+0.0, +0.0] | pays |  |

## A card whose pay changes sign between the players

- Steam Hammer: +0.50 [+0.31, +0.69] and -0.25 [-0.54, +0.04]
- Flywheel: +0.40 [+0.18, +0.62] and -0.25 [-0.54, +0.04]
- Ash Hopper: +0.01 [-0.15, +0.18] and -0.72 [-0.99, -0.46]
- Clinker's Rake: +0.12 [+0.03, +0.21] and -0.49 [-0.70, -0.29]
- Semaphore: +0.07 [-0.02, +0.17] and -0.52 [-0.73, -0.30]
- Hot Box: +0.14 [-0.05, +0.32] and -0.34 [-0.59, -0.08]
- Scalding Jet: +0.66 [+0.44, +0.88] and -0.15 [-0.43, +0.13]
- Pressure Valve: +0.12 [+0.03, +0.21] and -0.49 [-0.70, -0.29]

## Cards that play the same in every run

- Coal Shovel, Runaway Boiler, Bellows, Whistle Stop, Spark Shower: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Firebox Blast, Stoker's Pride: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Clinker's Rake, Pressure Valve: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

- Brace (the starter's own): in the first hand in 99% of fights, an even deal 98%; dealt first against dealt as any other card -0.02 [-0.06, +0.02]
- Headbutt (the starter's own): in the first hand in 97% of fights, an even deal 98%; dealt first against dealt as any other card -0.06 [-0.13, +0.01]
- Coal Shovel (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Steam Hammer (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.04 [-0.18, +0.10]
- Salvage Crew (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card +0.04 [-0.02, +0.10]
- Double Shift (one more added): in the first hand in 41% of fights, an even deal 41%; dealt first against dealt as any other card +0.00 [-0.06, +0.06]
- Dead Man's Switch (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Runaway Boiler (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Dining Car (one more added): in the first hand in 38% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-0.08, +0.08]
- Coupling Rod (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.02 [-0.05, +0.09]
- Bellows (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Flywheel (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.04 [-0.18, +0.10]
- Armour Plate (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.02 [-0.02, +0.06]
- Rivet Gun (one more added): in the first hand in 41% of fights, an even deal 40%; dealt first against dealt as any other card -0.08 [-0.16, -0.00]: the rule lowers the deck
- Mail Car (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card +0.04 [-0.02, +0.10]
- Firebox Blast (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card -0.02 [-0.06, +0.02]
- Whistle Stop (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Cut Loose (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card -0.02 [-0.12, +0.08]
- Open Her Up (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card -0.01 [-0.08, +0.05]
- Ash Hopper (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Clinker's Rake (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.08, +0.08]
- Cowcatcher (one more added): in the first hand in 37% of fights, an even deal 37%; dealt first against dealt as any other card +0.14 [+0.04, +0.24]
- Semaphore (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card -0.04 [-0.12, +0.04]
- Steer Into It (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [+0.00, +0.00]
- Hot Box (one more added): in the first hand in 38% of fights, an even deal 39%; dealt first against dealt as any other card +0.01 [-0.07, +0.08]
- Stoker's Pride (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card -0.02 [-0.06, +0.02]
- Scalding Jet (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card -0.08 [-0.19, +0.03]
- Pressure Valve (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.08, +0.08]
- Spark Shower (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Blowdown (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card -0.06 [-0.14, +0.03]

