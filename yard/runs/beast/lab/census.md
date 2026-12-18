# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 4b71cb3d9609c8e6, engine c0e81e62d7510e98, players dc832d09e741212a. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 293 arms made on this content: the engine changed (968bf5042651347d to c0e81e62d7510e98)

## How far it went

5 passes this start, 10 runs an arm first and up to 200; 4.075 of 4 thread-hours spent; it ended at the budget, 151 arms not settled: read as far as their runs go, listed for tuning and faulted nowhere.

## The players and the price of a place

- strongest (the ladder's reference rung: the search with this game's leaf and its fitted drafter: the reference, a module's act between fights chosen by rollouts (--bot p4 --policy games/beast/players/run-policy.json --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)): the starter wins 75 of 90; a place costs +0.70 [+0.51, +0.88] fights a run, +27.8 [+18.5, +37.1] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 0; a place costs +0.00 [-Infinity, +Infinity] fights a run, +0.0 [-Infinity, +Infinity] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: show (Turn It Up, Hype Man, Wait For It, Double Dare, The Unboxing, Crowd Barrier, The Big Reveal, Cool Down, Thumbnail Face, Megaphone); volume (Encore, Jump Scare, Lights Out, Louder!, Air Horn, Wall of Sound, Make Some Noise!, Mosh Pit, Going Live); dread (Under the Bed, Cold Spot, Overnight Challenge, Night Terrors, Boo!, Lights Flicker); crowd (Everybody Back In, Bump in the Night, Plus One, Last One In, Squeeze In, Head Count, Lean In Hard); build (Scaffolding, Steel Bars, Double Up, Rattle the Bars, Measure Twice, Check the Locks); giveaway (Give It Away, Gift Card, Prize Nobody Asked For, Bargain Bin, Bars on the House, Free Samples, Last to Leave).

## strongest

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Going Live | 40 | +0.00 [-0.10, +0.10] | +0.0 [-7.4, +7.4] | dud | it is in the first hand in 42% of fights, about what an even deal gives (43%); it adds -0.2 damage a turn up to turn 2 and -0.0 after, and half the fights are over by turn 2; in the deck of its route volume it pays +0.00 [-0.10, +0.10] |
| Reaction Shot | 80 | +0.13 [+0.02, +0.25] | +2.5 [-2.5, +7.5] | not settled | it is in the first hand in 42% of fights, about what an even deal gives (42%); it adds -0.0 damage a turn up to turn 2 and +0.0 after, and half the fights are over by turn 2 |
| Not You | 80 | +0.20 [+0.04, +0.37] | +3.8 [-1.7, +9.2] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 2 and +0.1 after, and half the fights are over by turn 2 |
| Tally Marks | 80 | +0.21 [+0.04, +0.37] | +3.8 [-1.7, +9.2] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 2 and +0.1 after, and half the fights are over by turn 2 |
| Bars on the House | 80 | +0.22 [+0.05, +0.39] | +3.8 [-2.6, +10.1] | feeds (act 1: raises +0.23 [+0.02, +0.43]) | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 2 and +0.1 after, and half the fights are over by turn 2; in the deck of its route giveaway it pays +0.20 [+0.03, +0.37] |
| Steel Bars | 90 | +0.22 [+0.06, +0.38] | +3.3 [-2.4, +9.0] | feeds (act 1: raises +0.27 [+0.07, +0.47]) | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 2 and +0.2 after, and half the fights are over by turn 2; in the deck of its route build it pays +0.12 [+0.03, +0.20] |
| Last to Leave | 90 | +0.23 [+0.07, +0.38] | +3.3 [-2.4, +9.0] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 2 and +0.3 after, and half the fights are over by turn 2; in the deck of its route giveaway it pays -0.00 [-0.10, +0.10] |
| Hold Still | 90 | +0.23 [+0.07, +0.39] | +3.3 [-1.6, +8.2] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 2 and +0.2 after, and half the fights are over by turn 2 |
| Mixed Company | 90 | +0.24 [+0.08, +0.40] | +5.6 [-0.1, +11.2] | not settled | it is in the first hand in 41% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 2 and +0.3 after, and half the fights are over by turn 2 |
| Double Dare | 40 | +0.36 [+0.18, +0.53] | +20.0 [+6.4, +33.6] | pays |  |
| Final Round | 40 | +0.37 [+0.19, +0.55] | +17.5 [+4.4, +30.6] | pays (act 1: raises +0.35 [+0.05, +0.65]) |  |
| Triple Dog Dare | 10 | +0.38 [-0.07, +0.84] | +40.0 [+3.1, +76.9] | pays |  |
| Group Photo | 20 | +0.44 [+0.16, +0.72] | +30.0 [+7.3, +52.7] | pays |  |
| Winner Takes All | 20 | +0.45 [+0.10, +0.80] | +35.0 [+7.6, +62.4] | pays |  |
| The Crowd Goes Wild | 10 | +0.55 [+0.11, +1.00] | +30.0 [-5.8, +65.8] | pays |  |
| Live Stream | 10 | +0.55 [+0.11, +1.00] | +30.0 [-5.8, +65.8] | pays |  |
| Ringing Ears | 10 | +0.56 [+0.11, +1.02] | +40.0 [+3.1, +76.9] | pays |  |
| Squeeze In | 10 | +0.58 [+0.14, +1.02] | +30.0 [-5.8, +65.8] | pays |  |
| Quiet on Set! | 20 | +0.59 [+0.14, +1.04] | +25.0 [+3.0, +47.0] | pays (act 1: raises +0.45 [+0.01, +0.89]) |  |
| Double Up | 10 | +0.59 [+0.15, +1.03] | +30.0 [-5.8, +65.8] | pays |  |
| Wall of Sound | 10 | +0.61 [+0.16, +1.06] | +30.0 [-5.8, +65.8] | pays |  |
| Measure Twice | 10 | +0.61 [+0.16, +1.06] | +30.0 [-5.8, +65.8] | pays |  |
| Lean In Hard | 10 | +0.62 [+0.17, +1.06] | +30.0 [-5.8, +65.8] | pays |  |
| Plus One | 10 | +0.65 [+0.18, +1.12] | +40.0 [+3.1, +76.9] | pays |  |
| Behind the Bars | 10 | +0.66 [+0.08, +1.23] | +40.0 [+3.1, +76.9] | pays |  |
| I Bet I Can | 20 | +0.66 [+0.05, +1.27] | +40.0 [+8.2, +71.8] | pays |  |
| Give It Away | 10 | +0.67 [+0.11, +1.24] | +40.0 [+3.1, +76.9] | pays |  |
| Don't Flinch | 10 | +0.68 [-0.15, +1.51] | +50.0 [+12.3, +87.7] | pays |  |
| Turn It Up | 10 | +0.69 [+0.24, +1.14] | +40.0 [+3.1, +76.9] | pays |  |
| Crowd Barrier | 10 | +0.70 [+0.26, +1.14] | +40.0 [+3.1, +76.9] | pays |  |
| Carry the Set | 10 | +0.70 [+0.26, +1.14] | +40.0 [+3.1, +76.9] | pays |  |
| Cool Down | 10 | +0.70 [+0.16, +1.24] | +50.0 [+12.3, +87.7] | pays |  |
| Cage Match | 10 | +0.70 [+0.27, +1.14] | +40.0 [+3.1, +76.9] | pays |  |
| Cold Spot | 10 | +0.71 [+0.26, +1.15] | +40.0 [+3.1, +76.9] | pays |  |
| Wait For It | 10 | +0.71 [+0.16, +1.27] | +50.0 [+12.3, +87.7] | pays |  |
| Read Me the Rules | 20 | +0.72 [+0.21, +1.23] | +35.0 [+11.7, +58.3] | pays |  |
| There, There | 10 | +0.73 [+0.27, +1.18] | +40.0 [+3.1, +76.9] | pays |  |
| A Hundred Days | 10 | +0.73 [+0.19, +1.27] | +40.0 [+3.1, +76.9] | pays |  |
| Sneak Peek | 10 | +0.74 [+0.30, +1.19] | +40.0 [+3.1, +76.9] | pays |  |
| Stage Dive | 10 | +0.75 [+0.29, +1.21] | +40.0 [+3.1, +76.9] | pays |  |
| Night Terrors | 10 | +0.77 [+0.33, +1.20] | +40.0 [+3.1, +76.9] | pays |  |
| Got You Again | 10 | +0.78 [+0.32, +1.25] | +40.0 [+3.1, +76.9] | pays |  |
| Shout-Out | 10 | +0.78 [+0.32, +1.25] | +40.0 [+3.1, +76.9] | pays |  |
| Take Cover | 10 | +0.79 [+0.24, +1.34] | +50.0 [+12.3, +87.7] | pays |  |
| Like and Subscribe | 10 | +0.79 [+0.24, +1.35] | +40.0 [+3.1, +76.9] | pays |  |
| Ghost Story | 10 | +0.80 [+0.26, +1.34] | +40.0 [+3.1, +76.9] | pays |  |
| Previously On | 10 | +0.81 [+0.34, +1.28] | +50.0 [+12.3, +87.7] | pays |  |
| Peekaboo | 10 | +0.83 [+0.38, +1.29] | +40.0 [+3.1, +76.9] | pays |  |
| Megaphone | 10 | +0.84 [+0.27, +1.41] | +50.0 [+12.3, +87.7] | pays |  |
| Across the Hall | 10 | +0.84 [+0.37, +1.32] | +50.0 [+12.3, +87.7] | pays |  |
| Under the Covers | 10 | +0.85 [+0.44, +1.27] | +50.0 [+12.3, +87.7] | pays |  |
| Never Seen This Before | 10 | +0.86 [+0.41, +1.30] | +40.0 [+3.1, +76.9] | pays |  |
| Clear the Shelves | 10 | +0.86 [+0.30, +1.42] | +50.0 [+12.3, +87.7] | pays |  |
| Everybody Back In | 10 | +0.87 [+0.33, +1.41] | +50.0 [+12.3, +87.7] | pays |  |
| Deluxe Cage | 10 | +0.87 [+0.45, +1.30] | +50.0 [+12.3, +87.7] | pays |  |
| Under the Bed | 10 | +0.88 [+0.45, +1.31] | +50.0 [+12.3, +87.7] | pays |  |
| Peer Pressure | 10 | +0.88 [+0.35, +1.42] | +50.0 [+12.3, +87.7] | pays |  |
| Mosh Pit | 10 | +0.89 [+0.34, +1.44] | +50.0 [+12.3, +87.7] | pays |  |
| Scaffolding | 10 | +0.90 [+0.47, +1.33] | +50.0 [+12.3, +87.7] | pays |  |
| Lose Count | 10 | +0.90 [+0.46, +1.34] | +50.0 [+12.3, +87.7] | pays |  |
| Look Behind You | 10 | +0.91 [+0.21, +1.60] | +60.0 [+23.1, +96.9] | pays |  |
| Head Count | 10 | +0.92 [+0.49, +1.35] | +50.0 [+12.3, +87.7] | pays |  |
| Contagious | 10 | +0.92 [+0.34, +1.50] | +60.0 [+23.1, +96.9] | pays |  |
| Empty the Warehouse | 10 | +0.93 [+0.43, +1.42] | +50.0 [+12.3, +87.7] | pays |  |
| Double Feature | 10 | +0.93 [+0.36, +1.51] | +60.0 [+23.1, +96.9] | pays |  |
| Thumbnail Face | 10 | +0.93 [+0.28, +1.59] | +60.0 [+23.1, +96.9] | pays |  |
| The Front Row | 10 | +0.94 [+0.46, +1.43] | +50.0 [+12.3, +87.7] | pays |  |
| Bet You Can't | 10 | +0.95 [+0.50, +1.39] | +50.0 [+12.3, +87.7] | pays |  |
| The Unboxing | 10 | +0.95 [+0.30, +1.59] | +60.0 [+23.1, +96.9] | pays |  |
| Cardboard Box | 10 | +0.95 [+0.52, +1.38] | +50.0 [+12.3, +87.7] | pays |  |
| Nightmare Fuel | 10 | +0.96 [+0.45, +1.46] | +50.0 [+12.3, +87.7] | pays |  |
| Musical Chairs | 10 | +0.99 [+0.49, +1.48] | +50.0 [+12.3, +87.7] | pays |  |
| Night Shift | 10 | +0.99 [+0.58, +1.40] | +50.0 [+12.3, +87.7] | pays |  |
| Boo! | 10 | +1.00 [+0.50, +1.49] | +50.0 [+12.3, +87.7] | pays |  |
| Creepy Mask | 10 | +1.00 [+0.33, +1.66] | +60.0 [+23.1, +96.9] | pays |  |
| Gift Card | 10 | +1.02 [+0.46, +1.58] | +60.0 [+23.1, +96.9] | pays |  |
| Conga Line | 10 | +1.02 [+0.49, +1.56] | +60.0 [+23.1, +96.9] | pays |  |
| Bargain Bin | 10 | +1.02 [+0.56, +1.49] | +60.0 [+23.1, +96.9] | pays |  |
| Slam the Door | 10 | +1.02 [+0.48, +1.56] | +50.0 [+12.3, +87.7] | pays |  |
| Hype Man | 10 | +1.02 [+0.48, +1.56] | +50.0 [+12.3, +87.7] | pays |  |
| Air Horn | 10 | +1.02 [+0.48, +1.56] | +50.0 [+12.3, +87.7] | pays |  |
| Lean on It | 10 | +1.03 [+0.58, +1.48] | +60.0 [+23.1, +96.9] | pays |  |
| Help Me Out | 10 | +1.03 [+0.55, +1.52] | +60.0 [+23.1, +96.9] | pays |  |
| Premiere Night | 10 | +1.03 [+0.50, +1.57] | +50.0 [+12.3, +87.7] | pays |  |
| Monster in the Vents | 10 | +1.04 [+0.56, +1.51] | +60.0 [+23.1, +96.9] | pays |  |
| Over Your Shoulder | 10 | +1.04 [+0.61, +1.47] | +50.0 [+12.3, +87.7] | pays |  |
| Rattle the Bars | 10 | +1.04 [+0.45, +1.64] | +60.0 [+23.1, +96.9] | pays |  |
| Short Circuit | 10 | +1.05 [+0.57, +1.52] | +60.0 [+23.1, +96.9] | pays |  |
| Prize Nobody Asked For | 10 | +1.05 [+0.65, +1.45] | +50.0 [+12.3, +87.7] | pays |  |
| Domino Effect | 10 | +1.06 [+0.56, +1.56] | +60.0 [+23.1, +96.9] | pays |  |
| Encore | 10 | +1.06 [+0.55, +1.57] | +60.0 [+23.1, +96.9] | pays |  |
| Brace Yourself | 10 | +1.08 [+0.63, +1.54] | +60.0 [+23.1, +96.9] | pays |  |
| Speaker Stack | 10 | +1.09 [+0.51, +1.67] | +60.0 [+23.1, +96.9] | pays |  |
| Free Samples | 10 | +1.09 [+0.56, +1.62] | +60.0 [+23.1, +96.9] | pays |  |
| Found You! | 10 | +1.11 [+0.58, +1.64] | +60.0 [+23.1, +96.9] | pays |  |
| Bury the Tape | 10 | +1.13 [+0.61, +1.66] | +60.0 [+23.1, +96.9] | pays |  |
| Up to Eleven | 10 | +1.14 [+0.56, +1.73] | +70.0 [+34.2, +105.8] | pays |  |
| Overnight Challenge | 10 | +1.14 [+0.67, +1.62] | +60.0 [+23.1, +96.9] | pays |  |
| Packed House | 10 | +1.15 [+0.59, +1.72] | +70.0 [+34.2, +105.8] | pays |  |
| Selfie | 10 | +1.17 [+0.65, +1.68] | +60.0 [+23.1, +96.9] | pays |  |
| Lights Out | 10 | +1.17 [+0.71, +1.63] | +60.0 [+23.1, +96.9] | pays |  |
| Make Some Noise! | 10 | +1.18 [+0.62, +1.74] | +70.0 [+34.2, +105.8] | pays |  |
| Bring a Friend | 10 | +1.22 [+0.68, +1.75] | +70.0 [+34.2, +105.8] | pays |  |
| Last One In | 10 | +1.22 [+0.76, +1.69] | +60.0 [+23.1, +96.9] | pays |  |
| Trick or Treat | 10 | +1.23 [+0.76, +1.71] | +60.0 [+23.1, +96.9] | pays |  |
| Jump Scare | 10 | +1.26 [+0.70, +1.83] | +70.0 [+34.2, +105.8] | pays |  |
| Louder! | 10 | +1.27 [+0.80, +1.74] | +70.0 [+34.2, +105.8] | pays |  |
| Go Viral | 10 | +1.28 [+0.76, +1.80] | +70.0 [+34.2, +105.8] | pays |  |
| The Big Reveal | 10 | +1.28 [+0.76, +1.80] | +70.0 [+34.2, +105.8] | pays |  |
| Lights Flicker | 10 | +1.28 [+0.76, +1.80] | +70.0 [+34.2, +105.8] | pays |  |
| Biggest Giveaway Ever | 10 | +1.28 [+0.77, +1.79] | +70.0 [+34.2, +105.8] | pays |  |
| Mic Drop | 10 | +1.29 [+0.78, +1.79] | +70.0 [+34.2, +105.8] | pays |  |
| Superfan | 10 | +1.29 [+0.77, +1.82] | +70.0 [+34.2, +105.8] | pays |  |
| You Won a House! | 10 | +1.29 [+0.70, +1.89] | +70.0 [+34.2, +105.8] | pays |  |
| Bump in the Night | 10 | +1.29 [+0.76, +1.83] | +70.0 [+34.2, +105.8] | pays |  |
| Double Take | 10 | +1.32 [+0.85, +1.80] | +70.0 [+34.2, +105.8] | pays |  |
| Cut to Black | 10 | +1.33 [+0.81, +1.84] | +70.0 [+34.2, +105.8] | pays |  |
| Check the Locks | 10 | +1.35 [+0.87, +1.83] | +70.0 [+34.2, +105.8] | pays |  |

## expert

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Found You! | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Jump Scare | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Steel Bars | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Take Cover | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Read Me the Rules | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Previously On | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lights Out | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lean on It | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hold Still | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Selfie | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bump in the Night | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Double Take | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Creepy Mask | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Last One In | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Peer Pressure | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Never Seen This Before | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Prize Nobody Asked For | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| You Won a House! | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Double Up | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Rattle the Bars | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Behind the Bars | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Check the Locks | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Scaffolding | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lean In Hard | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Squeeze In | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Mixed Company | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Slam the Door | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Everybody Back In | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Head Count | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Turn It Up | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hype Man | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Wait For It | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Go Viral | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| The Crowd Goes Wild | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Reaction Shot | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| The Unboxing | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Crowd Barrier | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| The Big Reveal | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cool Down | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Megaphone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Make Some Noise! | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Air Horn | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Wall of Sound | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Louder! | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Encore | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| A Hundred Days | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Last to Leave | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| I Bet I Can | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Double Dare | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cardboard Box | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Over Your Shoulder | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Sneak Peek | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Quiet on Set! | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Night Shift | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Peekaboo | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Musical Chairs | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Short Circuit | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Free Samples | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Got You Again | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| There, There | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lose Count | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cut to Black | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Tally Marks | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Final Round | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Trick or Treat | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Shout-Out | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Thumbnail Face | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Like and Subscribe | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Going Live | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Live Stream | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| The Front Row | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Superfan | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Premiere Night | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Mosh Pit | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Stage Dive | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Ringing Ears | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Speaker Stack | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Up to Eleven | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Mic Drop | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Under the Bed | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cold Spot | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Look Behind You | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Overnight Challenge | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Night Terrors | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lights Flicker | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Boo! | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Ghost Story | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Monster in the Vents | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Under the Covers | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Across the Hall | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Contagious | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Nightmare Fuel | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Double Feature | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Plus One | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Group Photo | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bring a Friend | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Domino Effect | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Conga Line | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Packed House | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Help Me Out | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Measure Twice | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Brace Yourself | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Not You | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Carry the Set | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cage Match | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Deluxe Cage | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Give It Away | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bargain Bin | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Gift Card | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Clear the Shelves | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bars on the House | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Empty the Warehouse | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Biggest Giveaway Ever | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bury the Tape | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Don't Flinch | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bet You Can't | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Winner Takes All | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Triple Dog Dare | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |

## Not settled: for tuning, faulted nowhere

- Hold Still: +0.23 [+0.07, +0.39] fights a run on 90 runs, across the line of 0.1
- Mixed Company: +0.24 [+0.08, +0.40] fights a run on 90 runs, across the line of 0.1
- Reaction Shot: +0.13 [+0.02, +0.25] fights a run on 80 runs, across the line of 0.1
- Last to Leave: +0.23 [+0.07, +0.38] fights a run on 90 runs, across the line of 0.1
- Tally Marks: +0.21 [+0.04, +0.37] fights a run on 80 runs, across the line of 0.1
- Not You: +0.20 [+0.04, +0.37] fights a run on 80 runs, across the line of 0.1

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

- Slam the Door, Hype Man, Air Horn: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Go Viral, The Big Reveal, Lights Flicker: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- The Crowd Goes Wild, Live Stream: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Crowd Barrier, Carry the Set: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Got You Again, Shout-Out: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

No module reordered the draw pile before a first hand.

