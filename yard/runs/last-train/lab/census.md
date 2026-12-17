# The dud census: last-train

hard, 200 runs an arm on dev seeds from 0, paired by seed; content fe1e6c245d0c1ab6, engine 220eaaf0ac77655d, players 19163a437eeecb92. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 109 arms made on this content: the engine changed (6eff4424353470e1 to 220eaaf0ac77655d)

## How far it went

2 passes this start, 10 runs an arm first and up to 200; 4.218 of 4 thread-hours spent; it ended at the budget, 95 arms not settled: read as far as their runs go, listed for tuning and faulted nowhere.

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)): the starter wins 2 of 20; a place costs -0.59 [-2.10, +0.91] fights a run, +5.0 [-5.4, +15.4] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 0; a place costs +0.00 [-Infinity, +Infinity] fights a run, +0.0 [-Infinity, +Infinity] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

No route decks: a card meant for a route is read in the bare starter and the deck the census's table drafter grows only.

## strongest

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Coal Shovel | 20 | -1.15 [-2.65, +0.36] | +5.0 [-5.4, +15.4] | not settled | a rule deals it into the first hand in 36% of fights where an even deal gives 39%; dealt as any other card it pays -1.19 [-4.09, +1.71]; it adds -0.1 damage a turn up to turn 6 and -1.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Runaway Boiler | 20 | -1.15 [-2.65, +0.36] | +5.0 [-5.4, +15.4] | not settled | a rule deals it into the first hand in 37% of fights where an even deal gives 39%; dealt as any other card it pays -1.19 [-4.09, +1.71]; it adds -0.1 damage a turn up to turn 6 and -1.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Bellows | 20 | -1.15 [-2.65, +0.36] | +5.0 [-5.4, +15.4] | not settled | a rule deals it into the first hand in 37% of fights where an even deal gives 39%; dealt as any other card it pays -1.19 [-4.09, +1.71]; it adds -0.1 damage a turn up to turn 6 and -1.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Coupling Rod | 10 | -0.90 [-3.04, +1.24] | +0.0 [-11.6, +11.6] | not settled | it is in the first hand in 40% of fights, about what an even deal gives (40%); it adds -0.3 damage a turn up to turn 6 and +2.3 after, and half the fights are over by turn 6 |
| Spark Shower | 20 | -0.90 [-2.34, +0.55] | +5.0 [-5.4, +15.4] | not settled | a rule deals it into the first hand in 38% of fights where an even deal gives 39%; dealt as any other card it pays -1.19 [-4.09, +1.71]; it adds -0.1 damage a turn up to turn 6 and -1.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Firebox Blast | 20 | -0.75 [-1.86, +0.35] | +0.0 [-6.1, +6.1] | not settled | a rule deals it into the first hand in 35% of fights where an even deal gives 38%; dealt as any other card it pays -0.90 [-2.93, +1.13]; it adds -0.1 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Stoker's Pride | 20 | -0.75 [-1.86, +0.35] | +0.0 [-6.1, +6.1] | not settled | a rule deals it into the first hand in 36% of fights where an even deal gives 39%; dealt as any other card it pays -0.90 [-2.93, +1.13]; it adds -0.1 damage a turn up to turn 6 and +0.4 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Dead Man's Switch | 20 | -0.63 [-1.77, +0.51] | +0.0 [-6.1, +6.1] | not settled | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.70 [-2.83, +1.43]; it adds -0.1 damage a turn up to turn 6 and +2.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Steer Into It | 20 | -0.62 [-1.77, +0.52] | +0.0 [-6.1, +6.1] | not settled | a rule deals it into the first hand in 36% of fights where an even deal gives 38%; dealt as any other card it pays -0.70 [-2.83, +1.43]; it adds +0.2 damage a turn up to turn 6 and +2.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Salvage Crew | 20 | -0.46 [-2.27, +1.35] | -5.0 [-15.4, +5.4] | not settled | a rule deals it into the first hand in 39% of fights where an even deal gives 40%; dealt as any other card it pays -0.80 [-3.41, +1.81]; it adds -0.1 damage a turn up to turn 6 and +2.4 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Mail Car | 20 | -0.46 [-2.20, +1.29] | -5.0 [-15.4, +5.4] | not settled | a rule deals it into the first hand in 38% of fights where an even deal gives 38%; dealt as any other card it pays -1.70 [-4.70, +1.30]; it adds -0.1 damage a turn up to turn 6 and +1.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Blowdown | 20 | -0.41 [-1.48, +0.67] | -5.0 [-15.4, +5.4] | not settled | a rule deals it into the first hand in 38% of fights where an even deal gives 39%; dealt as any other card it pays -0.10 [-0.96, +0.76]; it adds -0.1 damage a turn up to turn 6 and +1.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Hot Box | 20 | -0.16 [-2.00, +1.67] | +5.0 [-5.4, +15.4] | not settled | a rule deals it into the first hand in 30% of fights where an even deal gives 33%; dealt as any other card it pays -0.54 [-3.74, +2.66]; it adds -0.1 damage a turn up to turn 6 and -0.6 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (5 more than with the dead card) |
| Pressure Valve | 20 | +0.00 [-0.58, +0.58] | +5.0 [-5.4, +15.4] | not settled | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays +0.01 [-0.34, +0.36]; it adds +0.0 damage a turn up to turn 6 and +0.2 after, and half the fights are over by turn 6 |
| Double Shift | 20 | +0.08 [-1.87, +2.03] | +5.0 [-13.4, +23.4] | not settled | a rule deals it into the first hand in 33% of fights where an even deal gives 35%; dealt as any other card it pays -0.70 [-3.86, +2.46]; it adds +0.4 damage a turn up to turn 6 and -0.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (4 more than with the dead card) |
| Whistle Stop | 20 | +0.10 [-1.35, +1.54] | +0.0 [-6.1, +6.1] | not settled | a rule deals it into the first hand in 40% of fights where an even deal gives 40%; dealt as any other card it pays -0.70 [-3.04, +1.64]; it adds -0.1 damage a turn up to turn 6 and +2.5 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Ash Hopper | 20 | +0.17 [-1.28, +1.62] | +5.0 [-5.4, +15.4] | not settled | a rule deals it into the first hand in 40% of fights where an even deal gives 39%; dealt as any other card it pays -0.59 [-2.96, +1.78]; it adds +0.4 damage a turn up to turn 6 and +6.9 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Open Her Up | 10 | +0.22 [-3.02, +3.46] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 40% of fights, about what an even deal gives (40%); it adds +0.0 damage a turn up to turn 6 and +4.0 after, and half the fights are over by turn 6 |
| Semaphore | 20 | +0.50 [-0.47, +1.46] | +0.0 [-6.1, +6.1] | not settled | a rule deals it into the first hand in 38% of fights where an even deal gives 38%; dealt as any other card it pays +0.10 [-0.43, +0.63]; it adds +0.1 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 3 (1 more than with the dead card) |
| Cowcatcher | 20 | +0.50 [-1.78, +2.78] | +15.0 [-7.9, +37.9] | feeds (act 2: raises +0.70 [+0.36, +1.04]) | a rule deals it into the first hand in 31% of fights where an even deal gives 33%; dealt as any other card it pays +0.83 [-2.69, +4.35]; it adds +0.2 damage a turn up to turn 6 and -1.4 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (5 more than with the dead card) |
| Clinker's Rake | 20 | +0.51 [-0.57, +1.59] | +10.0 [-4.4, +24.4] | not settled | a rule deals it into the first hand in 41% of fights where an even deal gives 40%; dealt as any other card it pays +0.01 [-0.34, +0.36]; it adds +0.3 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6 |
| Armour Plate | 20 | +0.63 [-1.70, +2.96] | +25.0 [-0.7, +50.7] | feeds (act 1: raises +0.30 [+0.08, +0.52]) | a rule deals it into the first hand in 41% of fights where an even deal gives 39%; dealt as any other card it pays -0.78 [-3.89, +2.32]; it adds +0.3 damage a turn up to turn 6 and +4.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 2 (3 more than with the dead card) |
| Dining Car | 20 | +0.78 [-1.07, +2.62] | +25.0 [+4.2, +45.8] | pays (act 2: raises +0.40 [+0.12, +0.68]) |  |
| Steam Hammer | 20 | +1.00 [-0.28, +2.27] | +0.0 [-6.1, +6.1] | not settled | a rule deals it into the first hand in 41% of fights where an even deal gives 40%; dealt as any other card it pays +0.30 [-0.66, +1.26]; it adds +0.4 damage a turn up to turn 6 and +3.4 after, and half the fights are over by turn 6; its extra lost runs fall in act 3 (2 more than with the dead card) |
| Flywheel | 20 | +1.64 [+0.26, +3.02] | +10.0 [-4.4, +24.4] | pays |  |
| Scalding Jet | 20 | +1.70 [+0.30, +3.09] | +0.0 [-6.1, +6.1] | pays |  |
| Rivet Gun | 10 | +2.00 [-0.39, +4.40] | +40.0 [+3.1, +76.9] | pays (act 3: raises +0.80 [+0.06, +1.54]) |  |
| Cut Loose | 10 | +2.14 [-0.19, +4.46] | +50.0 [+12.3, +87.7] | pays |  |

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

- Coal Shovel: -1.15 [-2.65, +0.36] fights a run on 20 runs, across the line of 0.1
- Steam Hammer: +1.00 [-0.28, +2.27] fights a run on 20 runs, across the line of 0.1
- Salvage Crew: -0.46 [-2.27, +1.35] fights a run on 20 runs, across the line of 0.1
- Double Shift: +0.08 [-1.87, +2.03] fights a run on 20 runs, across the line of 0.1
- Dead Man's Switch: -0.63 [-1.77, +0.51] fights a run on 20 runs, across the line of 0.1
- Runaway Boiler: -1.15 [-2.65, +0.36] fights a run on 20 runs, across the line of 0.1
- Coupling Rod: -0.90 [-3.04, +1.24] fights a run on 10 runs, across the line of 0.1
- Bellows: -1.15 [-2.65, +0.36] fights a run on 20 runs, across the line of 0.1
- Mail Car: -0.46 [-2.20, +1.29] fights a run on 20 runs, across the line of 0.1
- Firebox Blast: -0.75 [-1.86, +0.35] fights a run on 20 runs, across the line of 0.1
- Whistle Stop: +0.10 [-1.35, +1.54] fights a run on 20 runs, across the line of 0.1
- Open Her Up: +0.22 [-3.02, +3.46] fights a run on 10 runs, across the line of 0.1
- Ash Hopper: +0.17 [-1.28, +1.62] fights a run on 20 runs, across the line of 0.1
- Clinker's Rake: +0.51 [-0.57, +1.59] fights a run on 20 runs, across the line of 0.1
- Semaphore: +0.50 [-0.47, +1.46] fights a run on 20 runs, across the line of 0.1
- Steer Into It: -0.62 [-1.77, +0.52] fights a run on 20 runs, across the line of 0.1
- Hot Box: -0.16 [-2.00, +1.67] fights a run on 20 runs, across the line of 0.1
- Stoker's Pride: -0.75 [-1.86, +0.35] fights a run on 20 runs, across the line of 0.1
- Pressure Valve: +0.00 [-0.58, +0.58] fights a run on 20 runs, across the line of 0.1
- Spark Shower: -0.90 [-2.34, +0.55] fights a run on 20 runs, across the line of 0.1
- Blowdown: -0.41 [-1.48, +0.67] fights a run on 20 runs, across the line of 0.1

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

- Coal Shovel, Runaway Boiler, Bellows: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Firebox Blast, Stoker's Pride: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

- Brace (the starter's own): in the first hand in 97% of fights, an even deal 97%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Headbutt (the starter's own): in the first hand in 99% of fights, an even deal 98%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Coal Shovel (one more added): in the first hand in 36% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Steam Hammer (one more added): in the first hand in 41% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Salvage Crew (one more added): in the first hand in 39% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Double Shift (one more added): in the first hand in 33% of fights, an even deal 35%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Dead Man's Switch (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Runaway Boiler (one more added): in the first hand in 37% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Dining Car (one more added): in the first hand in 35% of fights, an even deal 37%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Bellows (one more added): in the first hand in 37% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Flywheel (one more added): in the first hand in 41% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Armour Plate (one more added): in the first hand in 41% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Rivet Gun (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Mail Car (one more added): in the first hand in 38% of fights, an even deal 38%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Firebox Blast (one more added): in the first hand in 35% of fights, an even deal 38%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Whistle Stop (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Cut Loose (one more added): in the first hand in 40% of fights, an even deal 41%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Ash Hopper (one more added): in the first hand in 40% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Clinker's Rake (one more added): in the first hand in 41% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Cowcatcher (one more added): in the first hand in 31% of fights, an even deal 33%; dealt first against dealt as any other card -0.64 [-2.10, +0.82]
- Semaphore (one more added): in the first hand in 38% of fights, an even deal 38%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Steer Into It (one more added): in the first hand in 36% of fights, an even deal 38%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Hot Box (one more added): in the first hand in 30% of fights, an even deal 33%; dealt first against dealt as any other card -0.01 [-1.07, +1.05]
- Stoker's Pride (one more added): in the first hand in 36% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Scalding Jet (one more added): in the first hand in 37% of fights, an even deal 38%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Pressure Valve (one more added): in the first hand in 40% of fights, an even deal 40%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Spark Shower (one more added): in the first hand in 38% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]
- Blowdown (one more added): in the first hand in 38% of fights, an even deal 39%; dealt first against dealt as any other card +0.00 [-1.06, +1.06]

