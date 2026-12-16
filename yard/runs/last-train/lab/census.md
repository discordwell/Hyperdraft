# The dud census: last-train

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 48bbeb8a158dce89, engine 6eff4424353470e1, players 808f12c4c54bc30f. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 0 of 200; a place costs -0.01 [-0.16, +0.15] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 200; a place costs -0.18 [-0.31, -0.05] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Dead Man's Switch | -0.39 [-0.57, -0.21] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 39%; dealt as any other card it pays -0.35 [-0.53, -0.17]; it adds -0.1 damage a turn up to turn 6 and +7.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (21 more than with the dead card) |
| Mail Car | -0.22 [-0.38, -0.06] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.16 [-0.32, -0.00]; it adds -0.3 damage a turn up to turn 6 and +5.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (12 more than with the dead card) |
| Coal Shovel | -0.20 [-0.36, -0.05] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 38% of fights where an even deal gives 39%; dealt as any other card it pays -0.17 [-0.32, -0.01]; it adds -0.1 damage a turn up to turn 6 and -0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (11 more than with the dead card) |
| Bellows | -0.18 [-0.34, -0.03] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 39% of fights where an even deal gives 39%; dealt as any other card it pays -0.10 [-0.26, +0.05]; it adds -0.1 damage a turn up to turn 6 and -0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (10 more than with the dead card) |
| Firebox Blast | -0.17 [-0.33, -0.01] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 39%; dealt as any other card it pays -0.21 [-0.37, -0.05]; it adds -0.1 damage a turn up to turn 6 and +5.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (10 more than with the dead card) |
| Stoker's Pride | -0.17 [-0.34, -0.00] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays -0.17 [-0.34, -0.00]; it adds -0.1 damage a turn up to turn 6 and +4.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (10 more than with the dead card) |
| Runaway Boiler | -0.17 [-0.31, -0.02] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays -0.18 [-0.34, -0.03]; it adds -0.1 damage a turn up to turn 6 and -0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (9 more than with the dead card) |
| Spark Shower | -0.17 [-0.31, -0.02] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays -0.18 [-0.34, -0.03]; it adds -0.1 damage a turn up to turn 6 and -0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (9 more than with the dead card) |
| Steer Into It | -0.13 [-0.29, +0.03] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 39%; dealt as any other card it pays -0.15 [-0.30, +0.00]; it adds +0.1 damage a turn up to turn 6 and +6.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (8 more than with the dead card) |
| Whistle Stop | -0.13 [-0.27, +0.02] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays -0.13 [-0.27, +0.02]; it adds -0.0 damage a turn up to turn 6 and -0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (7 more than with the dead card) |
| Blowdown | -0.12 [-0.34, +0.11] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 38% of fights where an even deal gives 39%; dealt as any other card it pays -0.21 [-0.44, +0.01]; it adds -0.0 damage a turn up to turn 6 and +5.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (7 more than with the dead card) |
| Salvage Crew | -0.06 [-0.24, +0.12] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.12 [-0.31, +0.07]; it adds -0.1 damage a turn up to turn 6 and +5.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (3 more than with the dead card) |
| Ash Hopper | -0.03 [-0.16, +0.11] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.03 [-0.16, +0.11]; it adds +0.3 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Armour Plate | -0.01 [-0.20, +0.18] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 38% of fights where an even deal gives 39%; dealt as any other card it pays +0.07 [-0.10, +0.24]; it adds -0.2 damage a turn up to turn 6 and +5.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Cut Loose | +0.01 [-0.16, +0.18] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays +0.01 [-0.16, +0.18]; it adds +0.8 damage a turn up to turn 6 and +5.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Open Her Up | +0.04 [-0.10, +0.17] | +0.0 [+0.0, +0.0] | dud | a rule deals it into the first hand in 39% of fights where an even deal gives 39%; dealt as any other card it pays -0.04 [-0.18, +0.09]; it adds +0.1 damage a turn up to turn 6 and -0.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Dining Car | +0.07 [-0.15, +0.29] | +0.0 [+0.0, +0.0] | grown | a rule deals it into the first hand in 37% of fights where an even deal gives 38%; dealt as any other card it pays -0.01 [-0.25, +0.23]; it adds +0.5 damage a turn up to turn 6 and +6.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Coupling Rod | +0.11 [-0.04, +0.26] | +0.0 [+0.0, +0.0] | pays |  |
| Double Shift | +0.15 [-0.02, +0.32] | +0.0 [+0.0, +0.0] | pays |  |
| Hot Box | +0.15 [-0.03, +0.33] | +0.0 [+0.0, +0.0] | pays |  |
| Pressure Valve | +0.16 [+0.04, +0.28] | +0.0 [+0.0, +0.0] | pays |  |
| Clinker's Rake | +0.20 [+0.08, +0.32] | +0.0 [+0.0, +0.0] | pays |  |
| Semaphore | +0.30 [+0.14, +0.46] | +0.0 [+0.0, +0.0] | pays |  |
| Scalding Jet | +0.64 [+0.43, +0.84] | +0.0 [+0.0, +0.0] | pays |  |
| Flywheel | +0.69 [+0.46, +0.92] | +0.0 [+0.0, +0.0] | pays |  |
| Rivet Gun | +0.71 [+0.44, +0.98] | +0.0 [+0.0, +0.0] | pays |  |
| Steam Hammer | +0.75 [+0.53, +0.97] | +0.0 [+0.0, +0.0] | pays |  |
| Cowcatcher | +1.10 [+0.85, +1.35] | +0.0 [+0.0, +0.0] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Mail Car | -0.78 [-1.03, -0.53] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (38%); it adds -0.7 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (39 more than with the dead card) |
| Salvage Crew | -0.66 [-0.89, -0.43] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (38%); it adds -0.6 damage a turn up to turn 6 and +0.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (33 more than with the dead card) |
| Dead Man's Switch | -0.50 [-0.69, -0.31] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.1 damage a turn up to turn 6 and +0.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (25 more than with the dead card) |
| Cut Loose | -0.30 [-0.51, -0.09] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 35% of fights, about what an even deal gives (36%); it adds +0.3 damage a turn up to turn 6 and -2.7 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (15 more than with the dead card) |
| Armour Plate | -0.26 [-0.43, -0.09] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (34%); it adds -0.4 damage a turn up to turn 6 and -1.4 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (13 more than with the dead card) |
| Clinker's Rake | -0.20 [-0.36, -0.04] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.2 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (10 more than with the dead card) |
| Pressure Valve | -0.20 [-0.36, -0.04] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.2 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (10 more than with the dead card) |
| Whistle Stop | -0.17 [-0.34, -0.01] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (34%); it adds -0.2 damage a turn up to turn 6 and -4.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (8 more than with the dead card) |
| Double Shift | -0.14 [-0.31, +0.03] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (34%); it adds +0.1 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (7 more than with the dead card) |
| Open Her Up | -0.14 [-0.33, +0.05] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 35% of fights, about what an even deal gives (35%); it adds -0.1 damage a turn up to turn 6 and +0.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (7 more than with the dead card) |
| Coal Shovel | -0.12 [-0.30, +0.07] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.1 damage a turn up to turn 6 and -4.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Runaway Boiler | -0.12 [-0.30, +0.07] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.1 damage a turn up to turn 6 and -4.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Bellows | -0.12 [-0.30, +0.07] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.1 damage a turn up to turn 6 and -4.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Blowdown | -0.10 [-0.36, +0.15] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 35% of fights, about what an even deal gives (35%); it adds +0.0 damage a turn up to turn 6 and -0.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Firebox Blast | -0.10 [-0.30, +0.10] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.1 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Ash Hopper | -0.10 [-0.30, +0.10] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 33% of fights, about what an even deal gives (35%); it adds +0.5 damage a turn up to turn 6 and +15.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Stoker's Pride | -0.10 [-0.30, +0.10] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds -0.1 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Spark Shower | -0.07 [-0.25, +0.10] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 33% of fights, about what an even deal gives (34%); it adds -0.1 damage a turn up to turn 6 and -4.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (3 more than with the dead card) |
| Hot Box | -0.02 [-0.19, +0.15] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (34%); it adds -0.2 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Coupling Rod | +0.00 [-0.14, +0.14] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 33% of fights, about what an even deal gives (33%); it adds +0.3 damage a turn up to turn 6 and -0.4 after, and half the fights are over by turn 6 |
| Steer Into It | +0.00 [-0.22, +0.22] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 34% of fights, about what an even deal gives (35%); it adds +0.1 damage a turn up to turn 6 and +1.8 after, and half the fights are over by turn 6 |
| Flywheel | +0.12 [-0.11, +0.35] | +0.0 [+0.0, +0.0] | pays |  |
| Semaphore | +0.14 [-0.01, +0.30] | +0.0 [+0.0, +0.0] | pays |  |
| Steam Hammer | +0.20 [-0.04, +0.44] | +0.0 [+0.0, +0.0] | pays |  |
| Scalding Jet | +0.27 [+0.00, +0.53] | +0.0 [+0.0, +0.0] | pays |  |
| Rivet Gun | +0.34 [+0.02, +0.66] | +0.0 [+0.0, +0.0] | pays |  |
| Dining Car | +0.38 [+0.15, +0.61] | +0.0 [+0.0, +0.0] | pays |  |
| Cowcatcher | +0.70 [+0.45, +0.95] | +0.0 [+0.0, +0.0] | pays |  |

## A card whose pay changes sign between the players

- Cut Loose: +0.01 [-0.16, +0.18] and -0.30 [-0.51, -0.09]
- Clinker's Rake: +0.20 [+0.08, +0.32] and -0.20 [-0.36, -0.04]
- Pressure Valve: +0.16 [+0.04, +0.28] and -0.20 [-0.36, -0.04]

## Cards that play the same in every run

- Runaway Boiler, Spark Shower: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

- Brace (the starter's own): in the first hand in 98% of fights, an even deal 98%; dealt first against dealt as any other card +0.40 [+0.24, +0.56]
- Headbutt (the starter's own): in the first hand in 98% of fights, an even deal 98%; dealt first against dealt as any other card +0.10 [+0.01, +0.18]
- Coal Shovel (one more added): in the first hand in 38% of fights, an even deal 39%; dealt first against dealt as any other card -0.04 [-0.16, +0.08]
- Steam Hammer (one more added): in the first hand in 39% of fights, an even deal 41%; dealt first against dealt as any other card +0.06 [-0.03, +0.15]
- Salvage Crew (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.06 [-0.01, +0.13]
- Double Shift (one more added): in the first hand in 38% of fights, an even deal 38%; dealt first against dealt as any other card +0.06 [-0.03, +0.15]
- Dead Man's Switch (one more added): in the first hand in 39% of fights, an even deal 39%; dealt first against dealt as any other card -0.04 [-0.15, +0.07]
- Runaway Boiler (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.02 [-0.08, +0.12]
- Dining Car (one more added): in the first hand in 37% of fights, an even deal 38%; dealt first against dealt as any other card +0.08 [-0.06, +0.22]
- Coupling Rod (one more added): in the first hand in 39% of fights, an even deal 39%; dealt first against dealt as any other card -0.02 [-0.11, +0.07]
- Bellows (one more added): in the first hand in 39% of fights, an even deal 39%; dealt first against dealt as any other card -0.08 [-0.18, +0.02]
- Flywheel (one more added): in the first hand in 39% of fights, an even deal 41%; dealt first against dealt as any other card +0.06 [-0.03, +0.15]
- Armour Plate (one more added): in the first hand in 38% of fights, an even deal 39%; dealt first against dealt as any other card -0.08 [-0.18, +0.02]
- Rivet Gun (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.10 [+0.01, +0.19]
- Mail Car (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card -0.06 [-0.15, +0.03]
- Firebox Blast (one more added): in the first hand in 39% of fights, an even deal 39%; dealt first against dealt as any other card +0.04 [-0.02, +0.10]
- Whistle Stop (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.11, +0.11]
- Cut Loose (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [+0.00, +0.00]
- Open Her Up (one more added): in the first hand in 39% of fights, an even deal 39%; dealt first against dealt as any other card +0.08 [+0.00, +0.16]
- Ash Hopper (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.08, +0.08]
- Clinker's Rake (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.10 [-0.01, +0.20]
- Cowcatcher (one more added): in the first hand in 34% of fights, an even deal 35%; dealt first against dealt as any other card +0.18 [+0.04, +0.32]
- Semaphore (one more added): in the first hand in 36% of fights, an even deal 36%; dealt first against dealt as any other card +0.21 [+0.08, +0.34]
- Steer Into It (one more added): in the first hand in 39% of fights, an even deal 39%; dealt first against dealt as any other card +0.02 [-0.05, +0.09]
- Hot Box (one more added): in the first hand in 37% of fights, an even deal 37%; dealt first against dealt as any other card +0.04 [-0.04, +0.12]
- Stoker's Pride (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.06, +0.06]
- Scalding Jet (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.06 [-0.03, +0.15]
- Pressure Valve (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.06 [-0.06, +0.17]
- Spark Shower (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.02 [-0.08, +0.12]
- Blowdown (one more added): in the first hand in 38% of fights, an even deal 39%; dealt first against dealt as any other card +0.10 [-0.00, +0.20]

