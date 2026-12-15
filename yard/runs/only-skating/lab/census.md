# The dud census: only-skating

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 5e164f0e59bb9e3c, engine 11ac40abdeb51a8d, players b0117ea9a21458ab. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 20 of 200; a place costs +0.63 [+0.37, +0.88] fights a run, +7.5 [+3.8, +11.2] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 58 of 200; a place costs +0.72 [+0.39, +1.05] fights a run, +13.0 [+7.7, +18.3] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -4.97 [-5.54, -4.41] | -2.5 [-4.7, -0.3] | dud | it is in the first hand in 41% of fights, about what an even deal gives (41%); it adds +0.1 damage a turn up to turn 5 and +1.7 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (94 more than with the dead card) |
| Ask Them | -4.44 [-4.97, -3.91] | -2.5 [-4.7, -0.3] | dud | it is in the first hand in 41% of fights, about what an even deal gives (41%); it adds -0.1 damage a turn up to turn 5 and +1.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (77 more than with the dead card) |
| Wind Up | -0.25 [-0.39, -0.12] | -0.5 [-2.2, +1.2] | grown | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 5 and +0.1 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (4 more than with the dead card) |
| Stalefish | +0.01 [-0.21, +0.22] | +0.0 [-1.4, +1.4] | dud | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 5 and -0.5 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (3 more than with the dead card) |
| Crooked Grind | +0.14 [-0.07, +0.34] | +0.5 [-0.5, +1.5] | pays |  |
| Mixtape | +0.16 [+0.01, +0.30] | +1.0 [-0.4, +2.4] | pays |  |
| Roll Away | +0.17 [+0.01, +0.33] | +1.0 [-0.4, +2.4] | pays |  |
| Late Flip | +0.17 [-0.01, +0.35] | +0.5 [-0.5, +1.5] | pays |  |
| Pop Out | +0.17 [+0.01, +0.33] | +1.0 [-0.4, +2.4] | pays (act 3: raises +0.04 [+0.00, +0.09]) |  |
| Owe It | +0.21 [+0.05, +0.37] | +1.0 [-0.4, +2.4] | pays |  |
| Everybody Falls | +0.27 [+0.07, +0.46] | +1.0 [-0.4, +2.4] | pays |  |
| Tail Grab | +0.29 [+0.09, +0.50] | +0.5 [-0.5, +1.5] | pays |  |
| Scout the Spot | +0.30 [+0.06, +0.55] | +0.0 [-2.0, +2.0] | pays |  |
| Melon | +0.37 [+0.13, +0.62] | +3.0 [+0.3, +5.7] | pays |  |
| Hang On | +0.47 [+0.26, +0.69] | +3.0 [+0.3, +5.7] | pays |  |
| 360 | +0.52 [+0.25, +0.79] | +6.5 [+2.8, +10.2] | pays |  |
| Bail Out | +0.52 [+0.30, +0.75] | +1.0 [-1.8, +3.8] | pays |  |
| Kickflip | +0.73 [+0.49, +0.98] | +5.0 [+2.0, +8.0] | pays |  |
| 540 | +1.05 [+0.68, +1.42] | +24.5 [+18.2, +30.8] | pays |  |
| Heelflip | +1.10 [+0.85, +1.36] | +12.0 [+7.3, +16.7] | pays |  |
| Carve | +1.18 [+0.90, +1.46] | +10.5 [+6.0, +15.0] | pays |  |
| 50-50 | +1.67 [+1.36, +1.98] | +16.0 [+10.7, +21.3] | pays |  |
| Nosegrind | +1.69 [+1.38, +2.00] | +15.5 [+10.3, +20.7] | pays |  |
| Kick Turn | +1.87 [+1.55, +2.18] | +21.5 [+15.6, +27.4] | pays |  |
| Pressure Flip | +1.95 [+1.59, +2.31] | +22.0 [+16.1, +27.9] | pays |  |
| Lockdown | +1.97 [+1.63, +2.31] | +23.5 [+17.4, +29.6] | pays |  |
| Boardslide | +2.13 [+1.79, +2.46] | +23.5 [+17.4, +29.6] | pays |  |
| Frontside 180 | +2.37 [+2.02, +2.72] | +31.5 [+24.9, +38.1] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -4.92 [-5.54, -4.31] | -15.0 [-20.0, -10.0] | dud | it is in the first hand in 40% of fights, about what an even deal gives (41%); it adds +0.1 damage a turn up to turn 5 and +2.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (78 more than with the dead card) |
| Ask Them | -4.19 [-4.78, -3.59] | -13.5 [-18.2, -8.8] | dud | it is in the first hand in 40% of fights, about what an even deal gives (41%); it adds -0.1 damage a turn up to turn 5 and +1.6 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (67 more than with the dead card) |
| Wind Up | +0.06 [-0.01, +0.13] | +3.0 [+0.3, +5.7] | pays |  |
| Mixtape | +0.15 [-0.03, +0.32] | +2.5 [-0.1, +5.1] | pays |  |
| Late Flip | +0.28 [+0.06, +0.50] | +5.5 [+2.3, +8.7] | pays |  |
| Owe It | +0.28 [+0.07, +0.50] | +5.5 [+2.0, +9.0] | pays (act 2: raises +0.04 [+0.00, +0.08]) |  |
| Roll Away | +0.28 [+0.07, +0.50] | +5.5 [+2.0, +9.0] | pays (act 2: raises +0.04 [+0.00, +0.08]) |  |
| Pop Out | +0.28 [+0.07, +0.50] | +5.5 [+2.0, +9.0] | pays (act 2: raises +0.04 [+0.00, +0.08]) |  |
| Crooked Grind | +0.30 [+0.04, +0.56] | +5.5 [+2.3, +8.7] | pays (act 1: raises +0.06 [+0.02, +0.10]) |  |
| Stalefish | +0.34 [+0.09, +0.59] | +2.0 [-1.4, +5.4] | pays |  |
| Everybody Falls | +0.35 [+0.05, +0.66] | +3.0 [-0.9, +6.9] | pays (act 1: raises +0.06 [+0.00, +0.11]) |  |
| Tail Grab | +0.44 [+0.19, +0.70] | +5.0 [+1.1, +8.9] | pays |  |
| Hang On | +0.55 [+0.27, +0.84] | +11.5 [+6.7, +16.3] | pays |  |
| Melon | +0.58 [+0.29, +0.87] | +7.5 [+2.9, +12.1] | pays (act 1: raises +0.04 [+0.00, +0.08]) |  |
| Bail Out | +0.63 [+0.37, +0.89] | +19.0 [+13.2, +24.8] | pays (act 1: raises +0.11 [+0.06, +0.16]) |  |
| Kickflip | +0.74 [+0.48, +0.99] | +15.0 [+9.8, +20.2] | pays |  |
| 360 | +0.78 [+0.48, +1.07] | +16.5 [+11.2, +21.8] | pays |  |
| Scout the Spot | +0.78 [+0.48, +1.08] | +13.0 [+7.6, +18.4] | pays |  |
| Heelflip | +1.11 [+0.80, +1.41] | +23.5 [+17.1, +29.9] | pays |  |
| Carve | +1.14 [+0.84, +1.45] | +23.0 [+16.8, +29.2] | pays |  |
| Nosegrind | +1.19 [+0.85, +1.53] | +27.5 [+20.8, +34.2] | pays |  |
| 50-50 | +1.31 [+0.98, +1.65] | +30.0 [+23.2, +36.8] | pays |  |
| Lockdown | +1.38 [+0.98, +1.77] | +37.0 [+29.9, +44.1] | pays |  |
| Boardslide | +1.41 [+1.03, +1.79] | +35.5 [+28.4, +42.6] | pays |  |
| 540 | +1.67 [+1.26, +2.08] | +36.5 [+29.7, +43.3] | pays |  |
| Kick Turn | +1.71 [+1.35, +2.07] | +36.5 [+29.7, +43.3] | pays |  |
| Frontside 180 | +1.76 [+1.36, +2.15] | +42.5 [+35.1, +49.9] | pays |  |
| Pressure Flip | +2.17 [+1.78, +2.57] | +39.0 [+32.2, +45.8] | pays |  |

## A card whose pay changes sign between the players

- Wind Up: -0.25 [-0.39, -0.12] and +0.06 [-0.01, +0.13]

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

