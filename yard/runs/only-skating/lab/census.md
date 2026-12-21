# The dud census: only-skating

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 0bb2c71f3d8862f9, engine 04e613127cf01a91, players 457b5aedd2291faf. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 190 arms made on this content: the engine changed (6639604e30146cfc to 04e613127cf01a91)

## How far it went

3 passes this start, 10 runs an arm first and up to 200; 4.004 of 4 thread-hours spent; it ended at the budget, 101 arms not settled: read as far as their runs go, listed for tuning and faulted nowhere.

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)): the starter wins 0 of 40; a place costs +1.23 [+0.32, +2.13] fights a run, +0.0 [+0.0, +0.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 0; a place costs +0.00 [-Infinity, +Infinity] fights a run, +0.0 [-Infinity, +Infinity] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: spin (360, 360, Kick Turn, Frontside 180, Carve, Carve, Wind Up, 540, Body Varial); grind (Fifty-Fifty, Boardslide, Nosegrind, Long Rail, Dig In, Dig In, Darkslide, Darkslide, Scab Over); hands (Tail Grab, Melon, Hang On, Hang On, Hold Tight, Hold Tight, Late Grab, Late Grab, Handplant); flip (Kickflip, Heelflip, Pressure Flip, Double Flip, Showboat, Showboat, Late Flip, Laser Flip, Casper); ride (Long Way Round, Long Way Round, Tail Grab, Hang On, Pressure Flip, Late Flip, Boardslide, Fifty-Fifty); block (Lean On It, Lean On It, Nosegrind, Fifty-Fifty, Boardslide, Crooked Grind, Long Rail, Lockdown); gods (Owe It, Owe It, Pay Them Back, Pay Them Back, 360, 360, Kick Turn, Frontside 180); mix (Smith, Feeble, Fakie 360, Lockdown, Japan, Madonna, Nosebone, Varial, Hardflip, Casper).

## strongest

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Pay Them Back | 40 | +0.05 [-0.62, +0.72] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +1.5 damage a turn up to turn 4 and -1.1 after, and half the fights are over by turn 4; its extra lost runs fall in act 1 (4 more than with the dead card); in the deck of its route gods it pays -0.59 [-1.61, +0.42] |
| Lean On It | 30 | +0.17 [-0.36, +0.69] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 42% of fights, about what an even deal gives (43%); it adds +0.1 damage a turn up to turn 4 and +0.3 after, and half the fights are over by turn 4; in the deck of its route block it pays +0.40 [-0.45, +1.25] |
| Owe It | 30 | +0.23 [-0.49, +0.95] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 42% of fights, about what an even deal gives (44%); it adds +0.4 damage a turn up to turn 4 and +0.3 after, and half the fights are over by turn 4; in the deck of its route gods it pays -0.03 [-0.54, +0.48] |
| Long Way Round | 30 | +0.23 [-0.53, +0.99] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (43%); it adds +1.2 damage a turn up to turn 4 and +0.0 after, and half the fights are over by turn 4; in the deck of its route ride it pays -0.47 [-1.13, +0.20] |
| Bail Out | 30 | +0.37 [-0.64, +1.37] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (44%); it adds +0.4 damage a turn up to turn 4 and +0.1 after, and half the fights are over by turn 4 |
| Dig In | 30 | +0.53 [-0.40, +1.47] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 40% of fights, about what an even deal gives (44%); it adds +1.5 damage a turn up to turn 4 and +5.5 after, and half the fights are over by turn 4; in the deck of its route grind it pays +2.13 [+0.13, +4.13] |
| Hold Tight | 30 | +0.57 [-0.50, +1.63] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 39% of fights, about what an even deal gives (43%); it adds +5.0 damage a turn up to turn 4 and +5.3 after, and half the fights are over by turn 4; in the deck of its route hands it pays +1.30 [+0.64, +1.96] |
| Handplant | 30 | +0.77 [-0.37, +1.91] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 42% of fights, about what an even deal gives (43%); it adds +5.2 damage a turn up to turn 4 and +17.6 after, and half the fights are over by turn 4; its extra lost runs fall in act 3 (1 more than with the dead card); in the deck of its route hands it pays +0.90 [+0.28, +1.52] |
| Late Grab | 30 | +0.83 [-0.04, +1.70] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 39% of fights, about what an even deal gives (43%); it adds +3.1 damage a turn up to turn 4 and +5.9 after, and half the fights are over by turn 4; in the deck of its route hands it pays +0.90 [+0.33, +1.47] |
| Indy | 40 | +0.88 [-0.01, +1.76] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +8.8 damage a turn up to turn 4 and +14.1 after, and half the fights are over by turn 4; its extra lost runs fall in act 3 (1 more than with the dead card) |
| Showboat | 40 | +0.88 [-0.12, +1.87] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 41% of fights, about what an even deal gives (44%); it adds +5.7 damage a turn up to turn 4 and +6.5 after, and half the fights are over by turn 4; its extra lost runs fall in act 2 (2 more than with the dead card); in the deck of its route flip it pays +1.86 [+0.88, +2.84] |
| Scab Over | 30 | +0.97 [-0.05, +1.98] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.9 damage a turn up to turn 4 and +0.8 after, and half the fights are over by turn 4; in the deck of its route grind it pays +0.60 [-0.61, +1.82] |
| Hang On | 30 | +0.97 [-0.06, +1.99] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 38% of fights, about what an even deal gives (43%); it adds +5.3 damage a turn up to turn 4 and +4.1 after, and half the fights are over by turn 4; in the deck of its route hands it pays +1.35 [+0.41, +2.29]; in the deck of its route ride it pays +0.13 [-0.52, +0.79] |
| Tail Grab | 40 | +1.13 [+0.33, +1.92] | +0.0 [+0.0, +0.0] | pays |  |
| Kickflip | 20 | +1.15 [+0.24, +2.06] | +0.0 [+0.0, +0.0] | pays |  |
| Darkslide | 40 | +1.18 [+0.37, +1.98] | +0.0 [+0.0, +0.0] | pays |  |
| One Foot | 40 | +1.23 [+0.42, +2.03] | +0.0 [+0.0, +0.0] | pays |  |
| Laser Flip | 40 | +1.27 [+0.47, +2.08] | +0.0 [+0.0, +0.0] | pays |  |
| Triple Flip | 40 | +1.27 [+0.64, +1.91] | +0.0 [+0.0, +0.0] | pays |  |
| Stalefish | 40 | +1.32 [+0.64, +2.01] | +0.0 [+0.0, +0.0] | pays |  |
| Casper | 20 | +1.40 [+0.34, +2.46] | +0.0 [+0.0, +0.0] | pays |  |
| Scout | 40 | +1.48 [+0.57, +2.38] | +0.0 [+0.0, +0.0] | pays |  |
| Boardslide | 40 | +1.52 [+0.64, +2.41] | +0.0 [+0.0, +0.0] | pays |  |
| Fifty-Fifty | 40 | +1.60 [+0.78, +2.42] | +0.0 [+0.0, +0.0] | pays |  |
| Long Rail | 10 | +1.70 [+0.10, +3.30] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 38% of fights, about what an even deal gives (43%); it adds +4.0 damage a turn up to turn 4 and +7.2 after, and half the fights are over by turn 4; in the deck of its route grind it pays +2.93 [+0.19, +5.67]; in the deck of its route block it pays +1.35 [+0.19, +2.51] |
| Crooked Grind | 40 | +1.77 [+1.02, +2.53] | +0.0 [+0.0, +0.0] | pays |  |
| Pop Shove-It | 20 | +1.85 [+0.48, +3.22] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.20 [+0.01, +0.39]) |  |
| Late Flip | 20 | +1.85 [+0.51, +3.19] | +0.0 [+0.0, +0.0] | pays |  |
| Pressure Flip | 20 | +1.90 [+0.72, +3.08] | +0.0 [+0.0, +0.0] | pays |  |
| Nosebone | 20 | +1.98 [+0.49, +3.48] | +5.0 [-5.4, +15.4] | pays |  |
| Nosegrind | 10 | +2.00 [+0.21, +3.79] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.40 [+0.03, +0.77]) |  |
| 540 | 40 | +2.05 [+1.26, +2.84] | +0.0 [+0.0, +0.0] | pays |  |
| Mixtape | 10 | +2.10 [+0.18, +4.02] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.50 [+0.12, +0.88]) |  |
| Frontside 180 | 10 | +2.10 [+0.30, +3.90] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.50 [+0.12, +0.88]) |  |
| Pivot | 10 | +2.20 [+0.41, +3.99] | +0.0 [+0.0, +0.0] | pays |  |
| Wind Up | 10 | +2.20 [+0.41, +3.99] | +0.0 [+0.0, +0.0] | pays |  |
| Carve | 10 | +2.20 [+0.49, +3.91] | +0.0 [+0.0, +0.0] | pays |  |
| Rail Ride | 10 | +2.20 [+0.49, +3.91] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.50 [+0.12, +0.88]) |  |
| Double Flip | 10 | +2.20 [+0.35, +4.05] | +0.0 [+0.0, +0.0] | pays |  |
| Melon | 10 | +2.30 [+0.48, +4.12] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.40 [+0.03, +0.77]) |  |
| Varial | 20 | +2.35 [+1.03, +3.67] | +0.0 [+0.0, +0.0] | pays |  |
| Lockdown | 40 | +2.42 [+1.50, +3.35] | +0.0 [+0.0, +0.0] | pays |  |
| Revert | 10 | +2.60 [+0.69, +4.51] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.40 [+0.03, +0.77]) |  |
| 360 | 10 | +2.70 [+0.85, +4.55] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.50 [+0.12, +0.88]) |  |
| Madonna | 10 | +2.70 [+0.79, +4.61] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.40 [+0.03, +0.77]) |  |
| Feeble | 10 | +2.80 [+1.12, +4.48] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.40 [+0.03, +0.77]) |  |
| Heelflip | 10 | +2.80 [+0.76, +4.84] | +0.0 [+0.0, +0.0] | pays |  |
| Smith | 10 | +3.20 [+1.37, +5.03] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.50 [+0.12, +0.88]) |  |
| Japan | 10 | +3.40 [+1.61, +5.19] | +0.0 [+0.0, +0.0] | pays (act 1: raises +0.50 [+0.12, +0.88]) |  |
| 900 | 10 | +3.43 [+1.07, +5.79] | +10.0 [-12.6, +32.6] | pays |  |
| Kick Turn | 10 | +3.70 [+1.79, +5.61] | +0.0 [+0.0, +0.0] | pays |  |
| Hardflip | 10 | +3.79 [+1.20, +6.38] | +10.0 [-12.6, +32.6] | pays (act 1: raises +0.50 [+0.12, +0.88]) |  |
| Body Varial | 10 | +3.80 [+0.77, +6.83] | +0.0 [+0.0, +0.0] | pays |  |
| Fakie 360 | 10 | +4.20 [+1.95, +6.45] | +0.0 [+0.0, +0.0] | pays |  |
| Inverted 540 | 10 | +4.33 [+2.27, +6.39] | +10.0 [-12.6, +32.6] | pays |  |

## expert

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Scout | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bail Out | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Mixtape | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Frontside 180 | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Kick Turn | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| 360 | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Revert | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Pivot | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Body Varial | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Wind Up | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| 540 | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Inverted 540 | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Carve | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Fakie 360 | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| 900 | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Fifty-Fifty | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Boardslide | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Nosegrind | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Rail Ride | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Smith | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Feeble | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Crooked Grind | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Dig In | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Long Rail | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Darkslide | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lockdown | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Scab Over | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Tail Grab | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Melon | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Stalefish | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hang On | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| One Foot | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Nosebone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Indy | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hold Tight | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Japan | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Madonna | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Late Grab | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Handplant | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Kickflip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Heelflip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Pop Shove-It | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Late Flip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Varial | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Pressure Flip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Double Flip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Showboat | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hardflip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Casper | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Laser Flip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Triple Flip | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Owe It | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Pay Them Back | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Long Way Round | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lean On It | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |

## Not settled: for tuning, faulted nowhere

- Bail Out: +0.37 [-0.64, +1.37] fights a run on 30 runs, across the line of 0.1
- Scab Over: +0.97 [-0.05, +1.98] fights a run on 30 runs, across the line of 0.1
- Indy: +0.88 [-0.01, +1.76] fights a run on 40 runs, across the line of 0.1
- Owe It: +0.23 [-0.49, +0.95] fights a run on 30 runs, across the line of 0.1
- Pay Them Back: +0.05 [-0.62, +0.72] fights a run on 40 runs, across the line of 0.1
- Long Way Round: +0.23 [-0.53, +0.99] fights a run on 30 runs, across the line of 0.1
- Lean On It: +0.17 [-0.36, +0.69] fights a run on 30 runs, across the line of 0.1

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

