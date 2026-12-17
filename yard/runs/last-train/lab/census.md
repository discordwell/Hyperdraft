# The dud census: last-train

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 73f1871e0bf73855, engine 3c395eb4e32e5cdb, players 484594b4f7ee6378. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 112 arms made on this content: the engine changed (220eaaf0ac77655d to 3c395eb4e32e5cdb)

## How far it went

4 passes this start, 10 runs an arm first and up to 200; 4.03 of 4 thread-hours spent; it ended at the budget, 96 arms not settled: read as far as their runs go, listed for tuning and faulted nowhere.

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)): the starter wins 6 of 40; a place costs -0.49 [-1.54, +0.56] fights a run, +7.5 [-3.6, +18.6] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 0; a place costs +0.00 [-Infinity, +Infinity] fights a run, +0.0 [-Infinity, +Infinity] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

No route decks: a card meant for a route is read in the bare starter and the deck the census's table drafter grows only.

## strongest

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Firebox Blast | 30 | -1.30 [-2.75, +0.15] | -3.3 [-11.0, +4.4] | not settled | a rule deals it into the first hand in 40% of fights where an even deal gives 39%; dealt as any other card it pays -0.45 [-1.39, +0.49]; it adds -0.5 damage a turn up to turn 6 and +1.9 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Stoker's Pride | 30 | -1.30 [-2.75, +0.15] | -3.3 [-11.0, +4.4] | not settled | a rule deals it into the first hand in 41% of fights where an even deal gives 39%; dealt as any other card it pays -0.90 [-2.93, +1.13]; it adds -0.5 damage a turn up to turn 6 and +1.9 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Coal Shovel | 40 | -1.24 [-2.45, -0.04] | +5.0 [-5.0, +15.0] | grown | a rule deals it into the first hand in 43% of fights where an even deal gives 39%; dealt as any other card it pays -0.85 [-2.26, +0.56]; it adds -0.1 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (4 more than with the dead card) |
| Salvage Crew | 30 | -1.24 [-3.04, +0.56] | -6.7 [-16.2, +2.9] | not settled | a rule deals it into the first hand in 43% of fights where an even deal gives 40%; dealt as any other card it pays -0.46 [-2.27, +1.35]; it adds -0.6 damage a turn up to turn 6 and +4.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Mail Car | 30 | -1.24 [-3.01, +0.53] | -6.7 [-16.2, +2.9] | not settled | a rule deals it into the first hand in 42% of fights where an even deal gives 39%; dealt as any other card it pays -0.46 [-2.20, +1.29]; it adds -0.6 damage a turn up to turn 6 and +3.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Runaway Boiler | 30 | -1.23 [-2.76, +0.30] | +3.3 [-8.6, +15.3] | not settled | a rule deals it into the first hand in 43% of fights where an even deal gives 40%; dealt as any other card it pays -0.85 [-2.26, +0.56]; it adds -0.3 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Bellows | 30 | -1.23 [-2.76, +0.30] | +3.3 [-8.6, +15.3] | not settled | a rule deals it into the first hand in 43% of fights where an even deal gives 40%; dealt as any other card it pays -0.85 [-2.26, +0.56]; it adds -0.3 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Steer Into It | 30 | -1.22 [-2.69, +0.25] | -3.3 [-11.0, +4.4] | not settled | a rule deals it into the first hand in 41% of fights where an even deal gives 39%; dealt as any other card it pays -0.70 [-2.83, +1.43]; it adds -0.3 damage a turn up to turn 6 and +3.7 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Dead Man's Switch | 30 | -1.18 [-2.36, +0.00] | +0.0 [-9.8, +9.8] | not settled | a rule deals it into the first hand in 45% of fights where an even deal gives 40%; dealt as any other card it pays -0.63 [-1.77, +0.51]; it adds -0.4 damage a turn up to turn 6 and +2.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Spark Shower | 30 | -1.06 [-2.58, +0.45] | +3.3 [-8.6, +15.3] | not settled | a rule deals it into the first hand in 44% of fights where an even deal gives 40%; dealt as any other card it pays -1.19 [-4.09, +1.71]; it adds -0.3 damage a turn up to turn 6 and +0.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Whistle Stop | 30 | -0.74 [-2.08, +0.60] | -3.3 [-11.0, +4.4] | not settled | a rule deals it into the first hand in 45% of fights where an even deal gives 40%; dealt as any other card it pays -0.70 [-3.04, +1.64]; it adds -0.6 damage a turn up to turn 6 and +4.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Ash Hopper | 30 | -0.69 [-2.04, +0.66] | +0.0 [-9.8, +9.8] | not settled | a rule deals it into the first hand in 44% of fights where an even deal gives 40%; dealt as any other card it pays -0.59 [-2.96, +1.78]; it adds -0.1 damage a turn up to turn 6 and +8.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Open Her Up | 30 | -0.66 [-2.10, +0.78] | +0.0 [-9.8, +9.8] | not settled | a rule deals it into the first hand in 43% of fights where an even deal gives 40%; dealt as any other card it pays +0.22 [-3.02, +3.46]; it adds -0.2 damage a turn up to turn 6 and +3.4 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Double Shift | 30 | -0.49 [-1.97, +0.98] | +3.3 [-12.2, +18.8] | not settled | a rule deals it into the first hand in 39% of fights where an even deal gives 36%; dealt as any other card it pays -0.03 [-1.86, +1.80]; it adds +0.0 damage a turn up to turn 6 and +0.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (4 more than with the dead card) |
| Hot Box | 30 | -0.37 [-1.79, +1.04] | +6.7 [-2.9, +16.2] | feeds (act 2: raises +0.27 [+0.05, +0.48]) | a rule deals it into the first hand in 36% of fights where an even deal gives 34%; dealt as any other card it pays -0.29 [-1.90, +1.33]; it adds -0.3 damage a turn up to turn 6 and +1.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (6 more than with the dead card) |
| Coupling Rod | 30 | -0.21 [-1.68, +1.26] | +6.7 [-7.0, +20.3] | not settled | a rule deals it into the first hand in 46% of fights where an even deal gives 40%; dealt as any other card it pays -0.90 [-3.04, +1.24]; it adds +0.3 damage a turn up to turn 6 and +0.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Blowdown | 30 | -0.21 [-1.22, +0.81] | -6.7 [-16.2, +2.9] | not settled | a rule deals it into the first hand in 43% of fights where an even deal gives 40%; dealt as any other card it pays -0.10 [-0.96, +0.76]; it adds -0.3 damage a turn up to turn 6 and +2.9 after, and half the fights are over by turn 6 |
| Pressure Valve | 30 | -0.17 [-0.68, +0.35] | +3.3 [-4.4, +11.0] | not settled | a rule deals it into the first hand in 45% of fights where an even deal gives 40%; dealt as any other card it pays +0.01 [-0.34, +0.36]; it adds -0.3 damage a turn up to turn 6 and +1.9 after, and half the fights are over by turn 6 |
| Armour Plate | 30 | +0.00 [-1.96, +1.96] | +20.0 [-0.6, +40.6] | feeds (act 1: raises +0.27 [+0.10, +0.44]) | a rule deals it into the first hand in 44% of fights where an even deal gives 39%; dealt as any other card it pays +0.63 [-1.70, +2.96]; it adds -0.0 damage a turn up to turn 6 and +6.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Clinker's Rake | 30 | +0.18 [-0.62, +0.97] | +6.7 [-2.9, +16.2] | not settled | a rule deals it into the first hand in 46% of fights where an even deal gives 40%; dealt as any other card it pays +0.01 [-0.34, +0.36]; it adds -0.1 damage a turn up to turn 6 and +2.0 after, and half the fights are over by turn 6 |
| Semaphore | 30 | +0.30 [-0.39, +0.98] | -3.3 [-11.0, +4.4] | not settled | a rule deals it into the first hand in 41% of fights where an even deal gives 37%; dealt as any other card it pays +0.10 [-0.43, +0.63]; it adds -0.2 damage a turn up to turn 6 and +2.2 after, and half the fights are over by turn 6 |
| Steam Hammer | 40 | +0.60 [-0.41, +1.61] | +0.0 [-10.1, +10.1] | not settled | a rule deals it into the first hand in 44% of fights where an even deal gives 38%; dealt as any other card it pays +1.00 [-0.28, +2.27]; it adds +0.2 damage a turn up to turn 6 and +5.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 3 (3 more than with the dead card) |
| Dining Car | 20 | +0.78 [-1.07, +2.62] | +25.0 [+4.2, +45.8] | pays (act 2: raises +0.40 [+0.12, +0.68]) |  |
| Cowcatcher | 30 | +0.86 [-1.03, +2.75] | +23.3 [+4.5, +42.2] | pays (act 1: raises +0.17 [+0.02, +0.31]) |  |
| Rivet Gun | 20 | +1.52 [+0.28, +2.77] | +30.0 [+8.0, +52.0] | pays (act 2: raises +0.40 [+0.05, +0.75]) |  |
| Flywheel | 20 | +1.64 [+0.26, +3.02] | +10.0 [-4.4, +24.4] | pays |  |
| Scalding Jet | 20 | +1.70 [+0.30, +3.09] | +0.0 [-7.2, +7.2] | pays |  |
| Cut Loose | 20 | +1.82 [+0.31, +3.34] | +35.0 [+12.1, +57.9] | pays |  |

## expert

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Coal Shovel | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Steam Hammer | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Salvage Crew | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Double Shift | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Dead Man's Switch | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Runaway Boiler | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Dining Car | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Coupling Rod | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bellows | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Flywheel | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Armour Plate | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Rivet Gun | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Mail Car | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Firebox Blast | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Whistle Stop | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cut Loose | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Open Her Up | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Ash Hopper | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Clinker's Rake | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cowcatcher | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Semaphore | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Steer Into It | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hot Box | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Stoker's Pride | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Scalding Jet | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Pressure Valve | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Spark Shower | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Blowdown | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |

## Not settled: for tuning, faulted nowhere

- Steam Hammer: +0.60 [-0.41, +1.61] fights a run on 40 runs, across the line of 0.1
- Salvage Crew: -1.24 [-3.04, +0.56] fights a run on 30 runs, across the line of 0.1
- Double Shift: -0.49 [-1.97, +0.98] fights a run on 30 runs, across the line of 0.1
- Dead Man's Switch: -1.18 [-2.36, +0.00] fights a run on 30 runs, across the line of 0.1
- Runaway Boiler: -1.23 [-2.76, +0.30] fights a run on 30 runs, across the line of 0.1
- Coupling Rod: -0.21 [-1.68, +1.26] fights a run on 30 runs, across the line of 0.1
- Bellows: -1.23 [-2.76, +0.30] fights a run on 30 runs, across the line of 0.1
- Mail Car: -1.24 [-3.01, +0.53] fights a run on 30 runs, across the line of 0.1
- Firebox Blast: -1.30 [-2.75, +0.15] fights a run on 30 runs, across the line of 0.1
- Whistle Stop: -0.74 [-2.08, +0.60] fights a run on 30 runs, across the line of 0.1
- Open Her Up: -0.66 [-2.10, +0.78] fights a run on 30 runs, across the line of 0.1
- Ash Hopper: -0.69 [-2.04, +0.66] fights a run on 30 runs, across the line of 0.1
- Clinker's Rake: +0.18 [-0.62, +0.97] fights a run on 30 runs, across the line of 0.1
- Semaphore: +0.30 [-0.39, +0.98] fights a run on 30 runs, across the line of 0.1
- Steer Into It: -1.22 [-2.69, +0.25] fights a run on 30 runs, across the line of 0.1
- Stoker's Pride: -1.30 [-2.75, +0.15] fights a run on 30 runs, across the line of 0.1
- Pressure Valve: -0.17 [-0.68, +0.35] fights a run on 30 runs, across the line of 0.1
- Spark Shower: -1.06 [-2.58, +0.45] fights a run on 30 runs, across the line of 0.1
- Blowdown: -0.21 [-1.22, +0.81] fights a run on 30 runs, across the line of 0.1

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

- Runaway Boiler, Bellows: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Firebox Blast, Stoker's Pride: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

- Brace (the starter's own): in the first hand in 99% of fights, an even deal 98%; dealt first against dealt as any other card +0.66 [-0.21, +1.54]
- Headbutt (the starter's own): in the first hand in 99% of fights, an even deal 98%; dealt first against dealt as any other card +0.71 [-0.42, +1.84]
- Coal Shovel (one more added): in the first hand in 43% of fights, an even deal 39%; dealt first against dealt as any other card -0.30 [-1.08, +0.48]
- Steam Hammer (one more added): in the first hand in 44% of fights, an even deal 38%; dealt first against dealt as any other card +0.00 [-0.59, +0.59]
- Salvage Crew (one more added): in the first hand in 43% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.59, +0.59]
- Double Shift (one more added): in the first hand in 39% of fights, an even deal 36%; dealt first against dealt as any other card +0.11 [-0.51, +0.73]
- Dead Man's Switch (one more added): in the first hand in 45% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.59, +0.59]
- Runaway Boiler (one more added): in the first hand in 43% of fights, an even deal 40%; dealt first against dealt as any other card -0.30 [-1.08, +0.48]
- Dining Car (one more added): in the first hand in 35% of fights, an even deal 37%; dealt first against dealt as any other card +0.52 [-0.57, +1.62]
- Bellows (one more added): in the first hand in 43% of fights, an even deal 40%; dealt first against dealt as any other card -0.30 [-1.08, +0.48]
- Flywheel (one more added): in the first hand in 41% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-0.59, +0.59]
- Armour Plate (one more added): in the first hand in 44% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-0.59, +0.59]
- Rivet Gun (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.54 [-0.58, +1.66]
- Mail Car (one more added): in the first hand in 42% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-0.59, +0.59]
- Firebox Blast (one more added): in the first hand in 40% of fights, an even deal 39%; dealt first against dealt as any other card -0.30 [-1.08, +0.48]
- Whistle Stop (one more added): in the first hand in 45% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Cut Loose (one more added): in the first hand in 40% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Ash Hopper (one more added): in the first hand in 44% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Clinker's Rake (one more added): in the first hand in 46% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Cowcatcher (one more added): in the first hand in 38% of fights, an even deal 34%; dealt first against dealt as any other card -0.83 [-2.05, +0.39]
- Semaphore (one more added): in the first hand in 41% of fights, an even deal 37%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Steer Into It (one more added): in the first hand in 41% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Hot Box (one more added): in the first hand in 36% of fights, an even deal 34%; dealt first against dealt as any other card +0.12 [-1.07, +1.31]
- Stoker's Pride (one more added): in the first hand in 41% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Scalding Jet (one more added): in the first hand in 37% of fights, an even deal 38%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Pressure Valve (one more added): in the first hand in 45% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Spark Shower (one more added): in the first hand in 44% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Blowdown (one more added): in the first hand in 43% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Coupling Rod (one more added): in the first hand in 46% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]
- Open Her Up (one more added): in the first hand in 43% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.12, +1.12]

