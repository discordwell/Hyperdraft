# The dud census: only-skating

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 28fea46ef8bab301, engine 07fefcd221e5f92b, players d54bba1253bc93b6. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 0 of 200; a place costs +0.58 [+0.42, +0.75] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 200; a place costs +0.82 [+0.59, +1.05] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Ask Them | -4.12 [-4.51, -3.72] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 40% of fights, about what an even deal gives (41%); it adds -0.1 damage a turn up to turn 5 and +0.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (138 more than with the dead card) |
| Borrowed Air | -3.78 [-4.20, -3.36] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 40% of fights, about what an even deal gives (41%); it adds +0.7 damage a turn up to turn 5 and +1.6 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (126 more than with the dead card) |
| Wind Up | -0.28 [-0.43, -0.14] | +0.0 [+0.0, +0.0] | grown | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 5 and -0.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (14 more than with the dead card) |
| Stalefish | -0.07 [-0.19, +0.04] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.2 damage a turn up to turn 5 and +0.4 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (6 more than with the dead card) |
| Hang On | +0.07 [-0.04, +0.17] | +0.0 [+0.0, +0.0] | grown | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 5 and +1.4 after, and half the fights are over by turn 5; its extra lost runs fall in act 3 (3 more than with the dead card) |
| Mixtape | +0.09 [+0.02, +0.15] | +0.0 [+0.0, +0.0] | grown | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.2 damage a turn up to turn 5 and +0.6 after, and half the fights are over by turn 5; its extra lost runs fall in act 3 (1 more than with the dead card) |
| Tail Grab | +0.15 [+0.02, +0.29] | +0.0 [+0.0, +0.0] | pays |  |
| Everybody Falls | +0.16 [+0.04, +0.28] | +0.0 [+0.0, +0.0] | pays |  |
| Late Flip | +0.17 [+0.04, +0.29] | +0.0 [+0.0, +0.0] | pays |  |
| Scout the Spot | +0.17 [-0.01, +0.34] | +0.0 [+0.0, +0.0] | pays |  |
| Crooked Grind | +0.18 [+0.08, +0.28] | +0.0 [+0.0, +0.0] | pays |  |
| Pop Out | +0.18 [+0.09, +0.27] | +0.0 [+0.0, +0.0] | pays |  |
| Roll Away | +0.19 [+0.10, +0.28] | +0.0 [+0.0, +0.0] | pays |  |
| Owe It | +0.20 [+0.11, +0.29] | +0.0 [+0.0, +0.0] | pays |  |
| Melon | +0.21 [+0.09, +0.33] | +0.0 [+0.0, +0.0] | pays |  |
| 360 | +0.33 [+0.17, +0.48] | +0.0 [+0.0, +0.0] | pays |  |
| Bail Out | +0.48 [+0.30, +0.67] | +0.0 [+0.0, +0.0] | pays |  |
| Frontside 180 | +0.67 [+0.51, +0.83] | +0.0 [+0.0, +0.0] | pays |  |
| Kickflip | +0.69 [+0.53, +0.85] | +0.0 [+0.0, +0.0] | pays |  |
| 540 | +0.85 [+0.62, +1.08] | +1.0 [-0.4, +2.4] | pays |  |
| Heelflip | +0.91 [+0.73, +1.08] | +0.0 [+0.0, +0.0] | pays |  |
| Carve | +0.96 [+0.78, +1.14] | +0.0 [+0.0, +0.0] | pays |  |
| Pressure Flip | +1.50 [+1.28, +1.71] | +0.0 [+0.0, +0.0] | pays |  |
| 50-50 | +1.74 [+1.50, +1.98] | +0.0 [+0.0, +0.0] | pays |  |
| Kick Turn | +1.83 [+1.58, +2.08] | +0.0 [+0.0, +0.0] | pays |  |
| Nosegrind | +1.87 [+1.62, +2.12] | +0.0 [+0.0, +0.0] | pays |  |
| Boardslide | +2.10 [+1.83, +2.37] | +0.0 [+0.0, +0.0] | pays |  |
| Lockdown | +2.25 [+1.97, +2.53] | +0.0 [+0.0, +0.0] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -3.96 [-4.43, -3.50] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 40% of fights, about what an even deal gives (40%); it adds +0.5 damage a turn up to turn 5 and +1.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (115 more than with the dead card) |
| Ask Them | -3.83 [-4.28, -3.39] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (40%); it adds +0.0 damage a turn up to turn 5 and +1.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (113 more than with the dead card) |
| Wind Up | +0.04 [+0.00, +0.08] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 41% of fights, about what an even deal gives (41%); it adds +0.0 damage a turn up to turn 5 and +0.1 after, and half the fights are over by turn 5; its extra lost runs fall in act 3 (1 more than with the dead card) |
| Hang On | +0.10 [-0.03, +0.23] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 41% of fights, about what an even deal gives (41%); it adds +0.3 damage a turn up to turn 5 and +0.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 3 (3 more than with the dead card) |
| Mixtape | +0.20 [+0.11, +0.30] | +0.0 [+0.0, +0.0] | pays |  |
| Owe It | +0.21 [+0.09, +0.33] | +0.0 [+0.0, +0.0] | pays |  |
| Roll Away | +0.22 [+0.11, +0.33] | +0.0 [+0.0, +0.0] | pays |  |
| Pop Out | +0.22 [+0.11, +0.33] | +0.0 [+0.0, +0.0] | pays |  |
| Everybody Falls | +0.26 [+0.10, +0.42] | +0.0 [+0.0, +0.0] | pays |  |
| Crooked Grind | +0.27 [+0.14, +0.40] | +0.0 [+0.0, +0.0] | pays |  |
| Tail Grab | +0.27 [+0.07, +0.47] | +0.0 [+0.0, +0.0] | pays |  |
| Stalefish | +0.29 [+0.15, +0.43] | +0.0 [+0.0, +0.0] | pays |  |
| Late Flip | +0.37 [+0.22, +0.52] | +0.0 [+0.0, +0.0] | pays |  |
| 360 | +0.43 [+0.21, +0.65] | +0.0 [+0.0, +0.0] | pays |  |
| Melon | +0.45 [+0.27, +0.63] | +0.0 [+0.0, +0.0] | pays |  |
| Kickflip | +0.64 [+0.45, +0.83] | +0.0 [+0.0, +0.0] | pays |  |
| Frontside 180 | +0.82 [+0.61, +1.03] | +0.0 [+0.0, +0.0] | pays |  |
| Scout the Spot | +0.88 [+0.63, +1.12] | +0.0 [+0.0, +0.0] | pays |  |
| Heelflip | +0.94 [+0.72, +1.16] | +0.0 [+0.0, +0.0] | pays |  |
| Carve | +1.02 [+0.77, +1.27] | +0.0 [+0.0, +0.0] | pays |  |
| Bail Out | +1.05 [+0.82, +1.29] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.09 [+0.05, +0.12]) |  |
| 50-50 | +1.43 [+1.15, +1.70] | +0.0 [+0.0, +0.0] | pays |  |
| 540 | +1.43 [+1.13, +1.73] | +6.0 [+2.7, +9.3] | pays |  |
| Boardslide | +1.60 [+1.33, +1.88] | +0.0 [+0.0, +0.0] | pays |  |
| Nosegrind | +1.63 [+1.33, +1.92] | +0.0 [+0.0, +0.0] | pays |  |
| Kick Turn | +1.77 [+1.48, +2.06] | +0.0 [+0.0, +0.0] | pays |  |
| Lockdown | +1.80 [+1.50, +2.10] | +0.0 [+0.0, +0.0] | pays |  |
| Pressure Flip | +2.05 [+1.74, +2.36] | +0.0 [+0.0, +0.0] | pays |  |

## A card whose pay changes sign between the players

- Stalefish: -0.07 [-0.19, +0.04] and +0.29 [+0.15, +0.43]
- Wind Up: -0.28 [-0.43, -0.14] and +0.04 [+0.00, +0.08]

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

