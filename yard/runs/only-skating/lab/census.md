# The dud census: only-skating

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 9b23d0db55b5137f, engine d5212511031b9f81, players 0ca980c8b4a826bd. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 107 arms made on this content: the engine changed (88660d97ca1bf9b2 to d5212511031b9f81)

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 0 of 200; a place costs +1.21 [+0.82, +1.60] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 200; a place costs +1.06 [+0.61, +1.51] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: long-line (Pop Out, Pop Out, 50-50, 50-50, Boardslide, Nosegrind, Crooked Grind, Stalefish); seven-twenty (360, 360, 360, Wind Up, Kick Turn, Frontside 180, Scout the Spot, Scout the Spot); quick-line (Roll Away, Roll Away, Heelflip, Heelflip, Kickflip, Kickflip, Pressure Flip, Late Flip); bargain (Owe It, Owe It, Ask Them, Borrowed Air, 360, Kick Turn, Frontside 180); held-line (Hang On, Hang On, Stalefish, Tail Grab, Melon, Boardslide); mixed (Mixtape, Mixtape, Kickflip, 50-50, Tail Grab, Kick Turn, Boardslide, Melon).

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -3.92 [-4.37, -3.48] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 38% of fights, about what an even deal gives (41%); it adds -0.2 damage a turn up to turn 5 and +0.5 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (130 more than with the dead card); in the deck of its route bargain it pays -1.60 [-2.31, -0.89] |
| Ask Them | -3.44 [-3.87, -3.00] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (41%); it adds -0.2 damage a turn up to turn 5 and -0.3 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (113 more than with the dead card); in the deck of its route bargain it pays -4.12 [-4.88, -3.37] |
| Mixtape | -0.19 [-0.44, +0.06] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds -0.1 damage a turn up to turn 5 and -0.1 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (3 more than with the dead card); in the deck of its route mixed it pays +0.05 [-0.18, +0.29] |
| Wind Up | -0.18 [-0.41, +0.04] | +0.0 [+0.0, +0.0] | feeds (act 1: raises +0.02 [+0.00, +0.04]) | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 5 and +0.1 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (5 more than with the dead card); in the deck of its route seven-twenty it pays +1.06 [+0.62, +1.49] |
| Pop Out | +0.01 [-0.30, +0.33] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 5 and +0.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route long-line it pays +1.54 [+1.22, +1.85] |
| Roll Away | +0.02 [-0.29, +0.33] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 5 and +0.2 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route quick-line it pays +2.38 [+2.03, +2.73] |
| Owe It | +0.17 [-0.14, +0.48] | +0.0 [+0.0, +0.0] | pays |  |
| Stalefish | +0.51 [+0.15, +0.87] | +0.0 [+0.0, +0.0] | pays |  |
| Everybody Falls | +0.54 [+0.24, +0.84] | +0.0 [+0.0, +0.0] | pays |  |
| Hang On | +0.57 [+0.22, +0.92] | +0.0 [+0.0, +0.0] | pays |  |
| Scout the Spot | +1.19 [+0.79, +1.58] | +0.0 [+0.0, +0.0] | pays |  |
| 360 | +1.52 [+1.13, +1.90] | +0.5 [-0.5, +1.5] | pays |  |
| Melon | +1.66 [+1.27, +2.04] | +0.0 [+0.0, +0.0] | pays |  |
| Bail Out | +1.82 [+1.41, +2.24] | +0.0 [+0.0, +0.0] | pays |  |
| Late Flip | +1.84 [+1.45, +2.23] | +0.0 [+0.0, +0.0] | pays |  |
| Crooked Grind | +1.84 [+1.45, +2.24] | +0.0 [+0.0, +0.0] | pays |  |
| Tail Grab | +1.89 [+1.49, +2.28] | +0.0 [+0.0, +0.0] | pays |  |
| Carve | +1.90 [+1.48, +2.31] | +0.0 [+0.0, +0.0] | pays |  |
| Kickflip | +2.74 [+2.31, +3.17] | +0.0 [+0.0, +0.0] | pays |  |
| 540 | +2.89 [+2.41, +3.37] | +6.0 [+2.7, +9.3] | pays |  |
| Heelflip | +3.10 [+2.64, +3.55] | +0.0 [+0.0, +0.0] | pays |  |
| Lockdown | +3.24 [+2.79, +3.69] | +0.5 [-0.5, +1.5] | pays |  |
| Nosegrind | +3.73 [+3.26, +4.20] | +0.5 [-0.5, +1.5] | pays |  |
| 50-50 | +3.76 [+3.29, +4.22] | +0.5 [-0.5, +1.5] | pays |  |
| Pressure Flip | +3.97 [+3.50, +4.43] | +2.0 [+0.1, +3.9] | pays |  |
| Kick Turn | +4.01 [+3.52, +4.50] | +4.0 [+1.3, +6.7] | pays |  |
| Boardslide | +4.17 [+3.69, +4.65] | +1.0 [-0.4, +2.4] | pays |  |
| Frontside 180 | +4.73 [+4.24, +5.22] | +8.0 [+4.2, +11.8] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -3.96 [-4.50, -3.41] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (41%); it adds +0.2 damage a turn up to turn 6 and +2.8 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (98 more than with the dead card) |
| Ask Them | -3.56 [-4.10, -3.01] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (40%); it adds +0.1 damage a turn up to turn 6 and +1.1 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (88 more than with the dead card) |
| Wind Up | -0.05 [-0.12, +0.02] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 41% of fights, about what an even deal gives (41%); it adds +0.0 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Roll Away | +0.15 [-0.18, +0.49] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.07 [+0.02, +0.12]) |  |
| Pop Out | +0.15 [-0.18, +0.49] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.07 [+0.02, +0.12]) |  |
| Mixtape | +0.26 [-0.05, +0.57] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.05 [+0.01, +0.09]) |  |
| Owe It | +0.30 [-0.04, +0.65] | +0.0 [+0.0, +0.0] | pays |  |
| Everybody Falls | +0.50 [+0.06, +0.94] | +0.0 [+0.0, +0.0] | pays |  |
| Hang On | +0.64 [+0.22, +1.05] | +0.0 [+0.0, +0.0] | pays |  |
| Stalefish | +0.91 [+0.49, +1.33] | +0.0 [+0.0, +0.0] | pays |  |
| Scout the Spot | +1.13 [+0.69, +1.56] | +0.0 [+0.0, +0.0] | pays |  |
| Bail Out | +1.45 [+1.04, +1.85] | +0.0 [+0.0, +0.0] | pays |  |
| Crooked Grind | +1.62 [+1.20, +2.03] | +0.5 [-0.5, +1.5] | pays |  |
| 360 | +1.64 [+1.21, +2.06] | +0.0 [+0.0, +0.0] | pays |  |
| Carve | +1.64 [+1.20, +2.07] | +0.5 [-0.5, +1.5] | pays |  |
| Late Flip | +1.70 [+1.28, +2.12] | +0.5 [-0.5, +1.5] | pays |  |
| Melon | +1.76 [+1.32, +2.20] | +0.0 [+0.0, +0.0] | pays |  |
| Tail Grab | +1.88 [+1.45, +2.31] | +0.5 [-0.5, +1.5] | pays |  |
| Lockdown | +2.42 [+1.91, +2.93] | +4.5 [+1.6, +7.4] | pays |  |
| Kickflip | +2.61 [+2.13, +3.09] | +3.5 [+0.9, +6.1] | pays |  |
| Nosegrind | +3.09 [+2.58, +3.60] | +3.0 [+0.6, +5.4] | pays |  |
| Heelflip | +3.12 [+2.61, +3.63] | +8.5 [+4.6, +12.4] | pays |  |
| 50-50 | +3.12 [+2.60, +3.64] | +7.0 [+3.5, +10.5] | pays |  |
| Boardslide | +3.34 [+2.82, +3.86] | +10.0 [+5.8, +14.2] | pays |  |
| 540 | +3.54 [+3.00, +4.08] | +22.0 [+16.2, +27.8] | pays |  |
| Kick Turn | +3.72 [+3.19, +4.25] | +15.0 [+10.0, +20.0] | pays |  |
| Pressure Flip | +4.28 [+3.76, +4.80] | +17.5 [+12.2, +22.8] | pays |  |
| Frontside 180 | +4.40 [+3.84, +4.95] | +37.5 [+30.8, +44.2] | pays |  |

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

