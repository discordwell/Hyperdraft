# The dud census: only-skating

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 74eabd860289f7fc, engine 75604df04dd54ed4, players b0117ea9a21458ab. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 18 of 200; a place costs +0.67 [+0.40, +0.94] fights a run, +6.0 [+2.4, +9.6] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 59 of 200; a place costs +0.77 [+0.48, +1.06] fights a run, +10.0 [+4.6, +15.4] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Ask Them | -6.46 [-6.96, -5.95] | -3.0 [-5.4, -0.6] | dud | it is in the first hand in 40% of fights, about what an even deal gives (40%); it adds -0.3 damage a turn up to turn 5 and +1.5 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (131 more than with the dead card) |
| Borrowed Air | -5.84 [-6.40, -5.27] | -3.0 [-5.4, -0.6] | dud | it is in the first hand in 40% of fights, about what an even deal gives (41%); it adds +0.3 damage a turn up to turn 5 and +2.0 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (113 more than with the dead card) |
| Wind Up | -0.15 [-0.34, +0.03] | -2.0 [-4.4, +0.4] | grown | it is in the first hand in 42% of fights, about what an even deal gives (41%); it adds +0.1 damage a turn up to turn 5 and +0.1 after, and half the fights are over by turn 5; its extra lost runs fall in act 3 (5 more than with the dead card) |
| Mixtape | +0.10 [+0.01, +0.18] | +1.0 [-0.4, +2.4] | dud | it is in the first hand in 42% of fights, about what an even deal gives (41%); it adds +0.2 damage a turn up to turn 5 and +0.8 after, and half the fights are over by turn 5 |
| Stalefish | +0.12 [-0.03, +0.28] | -0.5 [-2.2, +1.2] | pays |  |
| Roll Away | +0.14 [+0.03, +0.24] | +1.0 [-0.4, +2.4] | pays |  |
| Pop Out | +0.15 [+0.04, +0.25] | +1.0 [-0.4, +2.4] | pays |  |
| Owe It | +0.17 [+0.06, +0.27] | +1.0 [-0.4, +2.4] | pays |  |
| Everybody Falls | +0.19 [+0.00, +0.37] | +0.5 [-1.2, +2.2] | pays |  |
| Tail Grab | +0.20 [+0.02, +0.37] | +1.0 [-0.4, +2.4] | pays |  |
| Late Flip | +0.23 [+0.09, +0.37] | +0.0 [-1.4, +1.4] | pays |  |
| Crooked Grind | +0.28 [+0.12, +0.44] | +1.0 [-0.4, +2.4] | pays |  |
| 360 | +0.35 [+0.13, +0.57] | +6.5 [+3.1, +9.9] | pays |  |
| Scout the Spot | +0.35 [+0.10, +0.61] | +0.0 [-2.8, +2.8] | pays |  |
| Melon | +0.38 [+0.18, +0.59] | +2.5 [-0.1, +5.1] | pays |  |
| Hang On | +0.39 [+0.23, +0.55] | +3.5 [+0.3, +6.7] | pays |  |
| Frontside 180 | +0.66 [+0.43, +0.89] | +5.5 [+2.0, +9.0] | pays |  |
| Bail Out | +0.66 [+0.42, +0.91] | +2.5 [-1.3, +6.3] | pays |  |
| Kickflip | +0.70 [+0.45, +0.95] | +4.5 [+1.3, +7.7] | pays |  |
| Heelflip | +1.06 [+0.81, +1.31] | +12.0 [+7.3, +16.7] | pays |  |
| 540 | +1.17 [+0.79, +1.56] | +26.5 [+20.1, +32.9] | pays |  |
| Carve | +1.26 [+0.98, +1.53] | +11.5 [+7.1, +15.9] | pays |  |
| 50-50 | +1.83 [+1.51, +2.16] | +18.5 [+13.1, +23.9] | pays |  |
| Nosegrind | +1.83 [+1.49, +2.18] | +19.5 [+13.7, +25.3] | pays |  |
| Pressure Flip | +2.10 [+1.75, +2.45] | +23.5 [+17.4, +29.6] | pays |  |
| Kick Turn | +2.10 [+1.75, +2.45] | +23.0 [+17.2, +28.8] | pays |  |
| Boardslide | +2.15 [+1.81, +2.49] | +26.5 [+20.2, +32.8] | pays |  |
| Lockdown | +2.19 [+1.81, +2.57] | +27.5 [+21.1, +33.9] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -5.87 [-6.49, -5.26] | -19.0 [-24.5, -13.5] | dud | it is in the first hand in 39% of fights, about what an even deal gives (40%); it adds +0.2 damage a turn up to turn 5 and +2.1 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (101 more than with the dead card) |
| Ask Them | -5.73 [-6.34, -5.12] | -19.0 [-24.5, -13.5] | dud | it is in the first hand in 39% of fights, about what an even deal gives (40%); it adds -0.1 damage a turn up to turn 5 and +0.8 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (105 more than with the dead card) |
| Wind Up | +0.05 [-0.02, +0.12] | +2.0 [-1.4, +5.4] | dud | it is in the first hand in 41% of fights, about what an even deal gives (41%); it adds +0.0 damage a turn up to turn 5 and +0.1 after, and half the fights are over by turn 5 |
| Mixtape | +0.24 [+0.06, +0.41] | +0.5 [-2.1, +3.1] | pays |  |
| Stalefish | +0.31 [+0.11, +0.51] | +0.5 [-3.0, +4.0] | pays |  |
| Roll Away | +0.32 [+0.14, +0.51] | +3.5 [+0.3, +6.7] | pays |  |
| Pop Out | +0.32 [+0.14, +0.51] | +3.5 [+0.3, +6.7] | pays |  |
| Owe It | +0.33 [+0.15, +0.52] | +4.0 [+0.6, +7.4] | pays |  |
| Crooked Grind | +0.36 [+0.15, +0.58] | +3.5 [+0.3, +6.7] | pays |  |
| Tail Grab | +0.40 [+0.14, +0.66] | +4.0 [-0.1, +8.1] | pays |  |
| Late Flip | +0.40 [+0.18, +0.62] | +4.0 [+0.4, +7.6] | pays |  |
| Everybody Falls | +0.41 [+0.17, +0.64] | +1.5 [-2.5, +5.5] | pays |  |
| Hang On | +0.50 [+0.26, +0.74] | +9.5 [+4.6, +14.4] | pays |  |
| Melon | +0.53 [+0.27, +0.80] | +7.5 [+2.3, +12.7] | pays |  |
| Bail Out | +0.67 [+0.40, +0.95] | +17.0 [+11.3, +22.7] | pays (act 1: raises +0.09 [+0.05, +0.12]) |  |
| 360 | +0.70 [+0.42, +0.98] | +13.5 [+8.4, +18.6] | pays |  |
| Kickflip | +0.73 [+0.48, +0.98] | +12.0 [+6.7, +17.3] | pays |  |
| Scout the Spot | +0.89 [+0.58, +1.20] | +14.0 [+7.8, +20.2] | pays |  |
| Frontside 180 | +0.93 [+0.64, +1.21] | +13.5 [+8.2, +18.8] | pays |  |
| Heelflip | +1.07 [+0.75, +1.40] | +20.0 [+13.9, +26.1] | pays |  |
| Carve | +1.11 [+0.81, +1.42] | +23.0 [+16.8, +29.2] | pays |  |
| Nosegrind | +1.39 [+1.02, +1.75] | +29.0 [+22.3, +35.7] | pays |  |
| 50-50 | +1.51 [+1.15, +1.87] | +30.5 [+23.5, +37.5] | pays |  |
| 540 | +1.70 [+1.28, +2.12] | +32.0 [+24.9, +39.1] | pays |  |
| Lockdown | +1.77 [+1.36, +2.18] | +42.0 [+34.9, +49.1] | pays |  |
| Boardslide | +1.78 [+1.38, +2.18] | +38.0 [+30.7, +45.3] | pays |  |
| Kick Turn | +1.97 [+1.59, +2.36] | +35.5 [+28.6, +42.4] | pays |  |
| Pressure Flip | +2.65 [+2.22, +3.08] | +42.0 [+35.0, +49.0] | pays |  |

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

