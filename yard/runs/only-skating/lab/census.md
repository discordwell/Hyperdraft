# The dud census: only-skating

hard, 200 runs an arm on dev seeds from 0, paired by seed; content e310276a8a9ab3a3, engine 88660d97ca1bf9b2, players 93eb88bbed7ce9f6. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 100 arms made on this content: the engine changed (11ac40abdeb51a8d to 88660d97ca1bf9b2)

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 0 of 200; a place costs +1.51 [+1.07, +1.96] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 200; a place costs +1.25 [+0.66, +1.84] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: long-line (Pop Out, Pop Out, 50-50, 50-50, Boardslide, Nosegrind, Crooked Grind, Stalefish); seven-twenty (360, 360, 360, Wind Up, Kick Turn, Frontside 180, Scout the Spot, Scout the Spot); quick-line (Roll Away, Roll Away, Heelflip, Heelflip, Kickflip, Kickflip, Pressure Flip, Late Flip); bargain (Owe It, Owe It, Ask Them, Borrowed Air, 360, Kick Turn, Frontside 180); held-line (Hang On, Hang On, Stalefish, Tail Grab, Melon, Boardslide).

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -2.35 [-2.79, -1.90] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (41%); it adds -0.4 damage a turn up to turn 5 and -0.3 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (75 more than with the dead card); in the deck of its route bargain it pays -1.49 [-2.18, -0.80] |
| Ask Them | -2.05 [-2.47, -1.63] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 40% of fights, about what an even deal gives (41%); it adds -0.3 damage a turn up to turn 5 and -0.6 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (63 more than with the dead card); in the deck of its route bargain it pays -4.01 [-4.79, -3.23] |
| Mixtape | -0.29 [-0.66, +0.08] | +0.0 [+0.0, +0.0] | unread | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds -0.1 damage a turn up to turn 5 and -0.5 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (6 more than with the dead card); it grows with a count, and no route deck the census was given holds it: where it is meant to pay was not read |
| Wind Up | -0.07 [-0.20, +0.06] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds -0.0 damage a turn up to turn 5 and +0.1 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (2 more than with the dead card); in the deck of its route seven-twenty it pays +0.86 [+0.41, +1.32] |
| Roll Away | -0.01 [-0.39, +0.38] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 5 and -0.3 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (3 more than with the dead card); in the deck of its route quick-line it pays +2.40 [+2.04, +2.75] |
| Pop Out | -0.01 [-0.39, +0.38] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 5 and -0.3 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (3 more than with the dead card); in the deck of its route long-line it pays +1.64 [+1.30, +1.98] |
| Owe It | +0.04 [-0.37, +0.44] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 5 and -0.3 after, and half the fights are over by turn 5; its extra lost runs fall in act 2 (5 more than with the dead card); in the deck of its route bargain it pays +0.57 [-0.03, +1.17] |
| Hang On | +0.29 [-0.14, +0.72] | +0.0 [+0.0, +0.0] | pays |  |
| Everybody Falls | +1.04 [+0.68, +1.40] | +0.0 [+0.0, +0.0] | pays |  |
| Stalefish | +1.16 [+0.75, +1.57] | +0.0 [+0.0, +0.0] | pays |  |
| Scout the Spot | +1.81 [+1.35, +2.27] | +0.0 [+0.0, +0.0] | pays |  |
| Bail Out | +2.04 [+1.56, +2.51] | +0.0 [+0.0, +0.0] | pays |  |
| 360 | +2.07 [+1.64, +2.50] | +0.5 [-0.5, +1.5] | pays |  |
| Melon | +2.33 [+1.89, +2.78] | +0.0 [+0.0, +0.0] | pays |  |
| Crooked Grind | +2.52 [+2.07, +2.97] | +0.0 [+0.0, +0.0] | pays |  |
| Tail Grab | +2.67 [+2.22, +3.12] | +0.0 [+0.0, +0.0] | pays |  |
| Carve | +2.85 [+2.38, +3.33] | +0.0 [+0.0, +0.0] | pays |  |
| Late Flip | +2.87 [+2.41, +3.32] | +0.0 [+0.0, +0.0] | pays |  |
| 540 | +4.32 [+3.79, +4.85] | +3.5 [+0.9, +6.1] | pays |  |
| Kickflip | +4.33 [+3.84, +4.83] | +0.0 [+0.0, +0.0] | pays |  |
| Lockdown | +4.55 [+4.00, +5.09] | +1.0 [-0.4, +2.4] | pays |  |
| Heelflip | +4.88 [+4.37, +5.39] | +0.0 [+0.0, +0.0] | pays |  |
| 50-50 | +5.44 [+4.92, +5.96] | +0.5 [-0.5, +1.5] | pays |  |
| Nosegrind | +5.50 [+4.98, +6.03] | +0.5 [-0.5, +1.5] | pays |  |
| Kick Turn | +5.78 [+5.24, +6.32] | +3.5 [+0.9, +6.1] | pays |  |
| Pressure Flip | +5.80 [+5.28, +6.32] | +2.5 [+0.3, +4.7] | pays |  |
| Boardslide | +5.96 [+5.43, +6.49] | +1.0 [-0.4, +2.4] | pays |  |
| Frontside 180 | +6.53 [+5.98, +7.08] | +7.5 [+3.8, +11.2] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Borrowed Air | -2.19 [-2.72, -1.65] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (41%); it adds -0.1 damage a turn up to turn 5 and +1.5 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (52 more than with the dead card) |
| Ask Them | -2.10 [-2.62, -1.57] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (40%); it adds -0.1 damage a turn up to turn 5 and +0.6 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (52 more than with the dead card) |
| Wind Up | -0.06 [-0.15, +0.03] | +0.0 [+0.0, +0.0] | dud | it is in the first hand in 40% of fights, about what an even deal gives (41%); it adds +0.0 damage a turn up to turn 5 and -0.0 after, and half the fights are over by turn 5; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Roll Away | +0.13 [-0.24, +0.49] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.07 [+0.02, +0.12]) |  |
| Pop Out | +0.13 [-0.24, +0.49] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.07 [+0.02, +0.12]) |  |
| Mixtape | +0.14 [-0.14, +0.42] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.05 [+0.01, +0.09]) |  |
| Owe It | +0.18 [-0.22, +0.58] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.08 [+0.03, +0.13]) |  |
| Everybody Falls | +0.34 [-0.13, +0.82] | +0.0 [+0.0, +0.0] | pays |  |
| Hang On | +0.92 [+0.46, +1.37] | +0.5 [-0.5, +1.5] | pays |  |
| Bail Out | +0.93 [+0.46, +1.40] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.13 [+0.07, +0.18]) |  |
| Stalefish | +1.05 [+0.58, +1.53] | +0.0 [+0.0, +0.0] | pays |  |
| Scout the Spot | +1.75 [+1.19, +2.32] | +0.0 [+0.0, +0.0] | pays |  |
| 360 | +2.08 [+1.55, +2.62] | +0.0 [+0.0, +0.0] | pays |  |
| Crooked Grind | +2.59 [+2.02, +3.16] | +0.5 [-0.5, +1.5] | pays |  |
| Carve | +2.64 [+2.08, +3.19] | +0.5 [-0.5, +1.5] | pays |  |
| Tail Grab | +2.84 [+2.24, +3.43] | +0.5 [-0.5, +1.5] | pays |  |
| Melon | +2.97 [+2.40, +3.54] | +0.0 [+0.0, +0.0] | pays |  |
| Lockdown | +3.38 [+2.83, +3.93] | +4.0 [+1.3, +6.7] | pays |  |
| Late Flip | +3.51 [+2.96, +4.06] | +0.5 [-0.5, +1.5] | pays |  |
| Kickflip | +4.76 [+4.19, +5.32] | +3.5 [+0.9, +6.1] | pays |  |
| Heelflip | +5.27 [+4.68, +5.86] | +8.5 [+4.6, +12.4] | pays |  |
| Nosegrind | +5.33 [+4.73, +5.93] | +3.0 [+0.6, +5.4] | pays |  |
| 50-50 | +5.40 [+4.81, +6.00] | +7.0 [+3.5, +10.5] | pays |  |
| 540 | +5.63 [+4.99, +6.26] | +19.5 [+14.0, +25.0] | pays |  |
| Boardslide | +5.64 [+5.06, +6.22] | +9.0 [+5.0, +13.0] | pays |  |
| Kick Turn | +6.04 [+5.44, +6.64] | +15.5 [+10.5, +20.5] | pays |  |
| Frontside 180 | +6.68 [+6.07, +7.30] | +34.5 [+27.9, +41.1] | pays |  |
| Pressure Flip | +6.78 [+6.20, +7.36] | +18.5 [+13.1, +23.9] | pays |  |

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

- Roll Away, Pop Out: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

No module reordered the draw pile before a first hand.

