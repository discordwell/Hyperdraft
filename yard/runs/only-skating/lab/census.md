# The dud census: only-skating

hard, 200 runs an arm on dev seeds from 0, paired by seed; content cebf2a28d6cfb1a0, engine 3b7159690b0275e0, players 6ebf9a1aba0d379c. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 185 arms made on this content: the engine changed (d5212511031b9f81 to 3b7159690b0275e0)

## How far it went

3 passes this start, 10 runs an arm first and up to 200; 4.008 of 4 thread-hours spent; it ended at the budget, 119 arms not settled: read as far as their runs go, listed for tuning and faulted nowhere.

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)): the starter wins 1 of 30; a place costs +1.21 [+0.09, +2.32] fights a run, +3.3 [-3.5, +10.2] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 0; a place costs +0.00 [-Infinity, +Infinity] fights a run, +0.0 [-Infinity, +Infinity] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: spin (360, 360, Kick Turn, Frontside 180, Carve, Carve, Wind Up, 540, Body Varial); grind (Fifty-Fifty, Boardslide, Nosegrind, Long Rail, Dig In, Dig In, Darkslide, Darkslide, Scab Over); hands (Tail Grab, Melon, Hang On, Hang On, Hold Tight, Hold Tight, Late Grab, Late Grab, Handplant); flip (Kickflip, Heelflip, Pressure Flip, Double Flip, Showboat, Showboat, Late Flip, Laser Flip, Casper); ride (Long Way Round, Long Way Round, Tail Grab, Hang On, Pressure Flip, Late Flip, Boardslide, Fifty-Fifty); block (Lean On It, Lean On It, Nosegrind, Fifty-Fifty, Boardslide, Crooked Grind, Long Rail, Lockdown); gods (Owe It, Owe It, Pay Them Back, Pay Them Back, 360, 360, Kick Turn, Frontside 180); mix (Smith, Feeble, Fakie 360, Lockdown, Japan, Madonna, Nosebone, Varial, Hardflip, Casper).

## strongest

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Lean On It | 20 | -0.05 [-0.93, +0.83] | +0.0 [-11.6, +11.6] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds -0.2 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6; in the deck of its route block it pays +0.55 [-0.65, +1.75] |
| Dig In | 20 | +0.35 [-0.55, +1.25] | +0.0 [-11.6, +11.6] | not settled | it is in the first hand in 40% of fights, about what an even deal gives (42%); it adds -0.1 damage a turn up to turn 6 and +0.0 after, and half the fights are over by turn 6; in the deck of its route grind it pays +0.92 [-0.96, +2.80] |
| Owe It | 20 | +0.45 [-0.66, +1.56] | +0.0 [-11.6, +11.6] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 6 and +0.1 after, and half the fights are over by turn 6; in the deck of its route gods it pays +0.80 [-0.87, +2.47] |
| Hold Tight | 20 | +0.60 [-0.53, +1.73] | +0.0 [-11.6, +11.6] | partners | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 6 and +1.0 after, and half the fights are over by turn 6; in the deck of its route hands it pays +4.81 [+1.63, +7.99] |
| Showboat | 20 | +0.60 [-0.52, +1.72] | +0.0 [-11.6, +11.6] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.5 damage a turn up to turn 6 and -0.0 after, and half the fights are over by turn 6; in the deck of its route flip it pays +0.68 [-0.18, +1.54] |
| Long Way Round | 20 | +0.70 [-0.45, +1.85] | +0.0 [-11.6, +11.6] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 6 and -0.1 after, and half the fights are over by turn 6; in the deck of its route ride it pays -0.09 [-2.23, +2.04] |
| Hang On | 30 | +0.74 [-0.16, +1.63] | +3.3 [-6.6, +13.3] | partners | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.6 damage a turn up to turn 6 and +1.2 after, and half the fights are over by turn 6; its extra lost runs fall in act 3 (1 more than with the dead card); in the deck of its route hands it pays +2.83 [+0.54, +5.11]; in the deck of its route ride it pays +0.12 [-2.14, +2.39] |
| Late Grab | 30 | +0.80 [-0.06, +1.66] | +3.3 [-6.6, +13.3] | partners | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.6 damage a turn up to turn 6 and +0.9 after, and half the fights are over by turn 6; its extra lost runs fall in act 3 (1 more than with the dead card); in the deck of its route hands it pays +3.85 [+1.04, +6.66] |
| Handplant | 30 | +0.97 [-0.09, +2.03] | +0.0 [-8.0, +8.0] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 6 and +0.3 after, and half the fights are over by turn 6; its extra lost runs fall in act 3 (3 more than with the dead card); in the deck of its route hands it pays +0.30 [-0.63, +1.22] |
| Pay Them Back | 30 | +1.07 [+0.01, +2.12] | +3.3 [-6.6, +13.3] | not settled | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds +0.6 damage a turn up to turn 6 and +0.9 after, and half the fights are over by turn 6; its extra lost runs fall in act 3 (2 more than with the dead card); in the deck of its route gods it pays +0.01 [-0.87, +0.89] |
| Stalefish | 30 | +1.10 [+0.16, +2.05] | +3.3 [-6.6, +13.3] | pays |  |
| Darkslide | 20 | +1.51 [+0.30, +2.72] | +10.0 [-6.4, +26.4] | pays |  |
| Tail Grab | 20 | +1.80 [+0.32, +3.28] | +0.0 [-11.6, +11.6] | pays |  |
| Nosebone | 20 | +1.80 [+0.32, +3.28] | +0.0 [-11.6, +11.6] | pays |  |
| Casper | 20 | +1.85 [+0.35, +3.35] | +0.0 [-11.6, +11.6] | pays |  |
| Wind Up | 10 | +2.66 [+0.38, +4.93] | +30.0 [-4.5, +64.5] | pays |  |
| Carve | 10 | +2.66 [+0.38, +4.93] | +30.0 [-4.5, +64.5] | pays |  |
| Scab Over | 10 | +2.72 [+0.65, +4.80] | +10.0 [-16.8, +36.8] | pays |  |
| Scout | 10 | +3.30 [+0.27, +6.33] | +0.0 [-21.9, +21.9] | pays |  |
| One Foot | 10 | +3.30 [+0.40, +6.20] | +0.0 [-21.9, +21.9] | pays |  |
| Laser Flip | 10 | +3.41 [+0.10, +6.72] | +10.0 [-16.8, +36.8] | pays |  |
| Triple Flip | 10 | +3.81 [+0.65, +6.97] | +20.0 [-10.1, +50.1] | pays |  |
| Madonna | 10 | +3.82 [+0.96, +6.68] | +20.0 [-10.1, +50.1] | pays |  |
| Double Flip | 10 | +3.93 [+0.68, +7.17] | +20.0 [-10.1, +50.1] | pays |  |
| Bail Out | 10 | +4.20 [+1.06, +7.34] | +0.0 [-21.9, +21.9] | pays |  |
| Heelflip | 10 | +4.26 [+1.15, +7.36] | +20.0 [-10.1, +50.1] | pays |  |
| Kickflip | 10 | +4.35 [+1.23, +7.48] | +20.0 [-10.1, +50.1] | pays |  |
| Pop Shove-It | 10 | +4.45 [+1.42, +7.47] | +20.0 [-10.1, +50.1] | pays |  |
| Indy | 10 | +4.63 [+1.13, +8.12] | +50.0 [+12.3, +87.7] | pays |  |
| Lockdown | 10 | +4.65 [+1.57, +7.72] | +20.0 [-10.1, +50.1] | pays |  |
| Feeble | 10 | +4.87 [+1.63, +8.11] | +30.0 [-4.5, +64.5] | pays |  |
| Long Rail | 10 | +4.95 [+1.84, +8.06] | +30.0 [-4.5, +64.5] | pays |  |
| Fifty-Fifty | 10 | +5.00 [+1.96, +8.04] | +40.0 [+3.1, +76.9] | pays |  |
| Varial | 10 | +5.12 [+0.28, +9.95] | +60.0 [+23.1, +96.9] | pays |  |
| Boardslide | 10 | +5.21 [+2.00, +8.42] | +50.0 [+12.3, +87.7] | pays |  |
| Crooked Grind | 10 | +5.24 [+2.17, +8.31] | +40.0 [+3.1, +76.9] | pays |  |
| Melon | 10 | +5.31 [+2.19, +8.44] | +10.0 [-16.8, +36.8] | pays |  |
| Mixtape | 10 | +5.72 [+2.87, +8.58] | +40.0 [+3.1, +76.9] | pays |  |
| Pressure Flip | 10 | +5.78 [+2.76, +8.80] | +40.0 [+3.1, +76.9] | pays |  |
| Hardflip | 10 | +5.78 [+2.68, +8.88] | +40.0 [+3.1, +76.9] | pays |  |
| Rail Ride | 10 | +5.79 [+3.04, +8.55] | +40.0 [+3.1, +76.9] | pays |  |
| Late Flip | 10 | +5.87 [+2.98, +8.77] | +30.0 [-4.5, +64.5] | pays |  |
| Nosegrind | 10 | +5.91 [+2.85, +8.98] | +50.0 [+12.3, +87.7] | pays (act 1: raises +0.40 [+0.03, +0.77]) |  |
| Body Varial | 10 | +6.27 [+2.59, +9.95] | +60.0 [+23.1, +96.9] | pays |  |
| Japan | 10 | +6.39 [+3.23, +9.55] | +60.0 [+23.1, +96.9] | pays |  |
| Fakie 360 | 10 | +6.55 [+3.27, +9.82] | +70.0 [+35.5, +104.5] | pays |  |
| 360 | 10 | +6.61 [+3.32, +9.89] | +70.0 [+35.5, +104.5] | pays |  |
| Frontside 180 | 10 | +6.66 [+3.54, +9.79] | +70.0 [+35.5, +104.5] | pays |  |
| Revert | 10 | +6.69 [+3.51, +9.87] | +70.0 [+35.5, +104.5] | pays |  |
| Pivot | 10 | +6.76 [+3.77, +9.75] | +70.0 [+35.5, +104.5] | pays |  |
| Smith | 10 | +6.81 [+3.70, +9.93] | +70.0 [+35.5, +104.5] | pays |  |
| Kick Turn | 10 | +7.22 [+4.22, +10.21] | +90.0 [+63.2, +116.8] | pays |  |
| 900 | 10 | +7.81 [+4.53, +11.10] | +100.0 [+78.1, +121.9] | pays |  |
| Inverted 540 | 10 | +7.85 [+4.58, +11.11] | +100.0 [+78.1, +121.9] | pays |  |
| 540 | 10 | +7.86 [+4.62, +11.11] | +100.0 [+78.1, +121.9] | pays |  |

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

- Dig In: +0.35 [-0.55, +1.25] fights a run on 20 runs, across the line of 0.1
- Handplant: +0.97 [-0.09, +2.03] fights a run on 30 runs, across the line of 0.1
- Showboat: +0.60 [-0.52, +1.72] fights a run on 20 runs, across the line of 0.1
- Owe It: +0.45 [-0.66, +1.56] fights a run on 20 runs, across the line of 0.1
- Pay Them Back: +1.07 [+0.01, +2.12] fights a run on 30 runs, across the line of 0.1
- Long Way Round: +0.70 [-0.45, +1.85] fights a run on 20 runs, across the line of 0.1
- Lean On It: -0.05 [-0.93, +0.83] fights a run on 20 runs, across the line of 0.1

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

- Wind Up, Carve: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Tail Grab, Nosebone: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

No module reordered the draw pile before a first hand.

