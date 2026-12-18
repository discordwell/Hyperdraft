# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 5b75337f44cc5a89, engine 1e5e2070be1936a9, players 507adbabf5870ddb. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 309 arms made on this content: the engine changed (c0e81e62d7510e98 to 1e5e2070be1936a9)

## How far it went

0 passes done this start and one under way, 10 runs an arm first and up to 200; 1.991 of 4 thread-hours spent so far; 263 arms not settled yet.

## The players and the price of a place

- strongest (the ladder's reference rung: the search with this game's leaf and its fitted drafter: the reference, a module's act between fights chosen by rollouts (--bot p4 --policy games/beast/players/run-policy.json --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)): the starter wins 8 of 10; a place costs +0.20 [-0.25, +0.66] fights a run, +10.0 [-30.6, +50.6] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 0; a place costs +0.00 [-Infinity, +Infinity] fights a run, +0.0 [-Infinity, +Infinity] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: show (Turn It Up, Hype Man, Wait For It, Double Dare, The Unboxing, Crowd Barrier, The Big Reveal, Cool Down, Thumbnail Face, Like and Subscribe, Megaphone); volume (Encore, Jump Scare, Lights Out, Louder!, Air Horn, Wall of Sound, Make Some Noise!, Mosh Pit, Going Live); dread (Under the Bed, Cold Spot, Overnight Challenge, Night Terrors, Boo!, Lights Flicker); crowd (Everybody Back In, Bump in the Night, Plus One, Last One In, Squeeze In, Head Count, Lean In Hard); build (Scaffolding, Steel Bars, Double Up, Rattle the Bars, Measure Twice, Check the Locks); giveaway (Give It Away, Gift Card, Prize Nobody Asked For, Bargain Bin, Bars on the House, Free Samples, Last to Leave); volume-show (Encore, Jump Scare, Lights Out, Going Live, Superfan, The Unboxing, Crowd Barrier, Premiere Night); crowd-show (Everybody Back In, Bump in the Night, Plus One, Group Photo, The Crowd Goes Wild, The Unboxing, Crowd Barrier).

## strongest

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Cage Match | 10 | -0.37 [-0.99, +0.26] | -20.0 [-65.2, +25.2] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.0 damage a turn up to turn 2 and +1.3 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Up to Eleven | 10 | -0.25 [-1.25, +0.76] | +0.0 [-47.6, +47.6] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +4.1 damage a turn up to turn 2 and +5.2 after, and half the fights are over by turn 2 |
| Double Dare | 10 | -0.06 [-0.54, +0.42] | -10.0 [-50.6, +30.6] | not settled | it is in the first hand in 45% of fights, about what an even deal gives (48%); it adds +0.7 damage a turn up to turn 2 and +1.7 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route show it pays +0.54 [-0.86, +1.94] |
| I Bet I Can | 10 | -0.06 [-0.61, +0.49] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +2.8 damage a turn up to turn 2 and +3.8 after, and half the fights are over by turn 2 |
| Triple Dog Dare | 10 | -0.05 [-0.78, +0.68] | +10.0 [-42.7, +62.7] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (48%); it adds +2.2 damage a turn up to turn 2 and +2.5 after, and half the fights are over by turn 2 |
| Mosh Pit | 10 | -0.05 [-0.56, +0.45] | -10.0 [-50.6, +30.6] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +1.4 damage a turn up to turn 2 and +1.9 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route volume it pays +0.05 [-0.26, +0.36] |
| Read Me the Rules | 10 | -0.01 [-0.63, +0.60] | +0.0 [-47.6, +47.6] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.1 damage a turn up to turn 2 and +2.3 after, and half the fights are over by turn 2 |
| Like and Subscribe | 10 | +0.01 [-0.49, +0.51] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.2 damage a turn up to turn 2 and +1.7 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.02 [-0.34, +0.37] |
| Cold Spot | 10 | +0.01 [-0.45, +0.48] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (48%); it adds +0.8 damage a turn up to turn 2 and +2.0 after, and half the fights are over by turn 2; in the deck of its route dread it pays -0.04 [-0.34, +0.27] |
| Give It Away | 10 | +0.02 [-0.61, +0.66] | +0.0 [-47.6, +47.6] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.1 damage a turn up to turn 2 and +1.9 after, and half the fights are over by turn 2; in the deck of its route giveaway it pays +0.00 [-Infinity, +Infinity] |
| Last to Leave | 10 | +0.08 [-0.31, +0.46] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +0.2 after, and half the fights are over by turn 2; in the deck of its route giveaway it pays +0.00 [-Infinity, +Infinity] |
| Bars on the House | 10 | +0.08 [-0.30, +0.47] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.3 damage a turn up to turn 2 and +0.3 after, and half the fights are over by turn 2; in the deck of its route giveaway it pays +0.00 [-Infinity, +Infinity] |
| Group Photo | 10 | +0.10 [-0.29, +0.49] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +1.5 after, and half the fights are over by turn 2; in the deck of its route crowd-show it pays +0.00 [-Infinity, +Infinity] |
| Winner Takes All | 10 | +0.10 [-0.32, +0.52] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (48%); it adds +0.8 damage a turn up to turn 2 and +2.5 after, and half the fights are over by turn 2 |
| Ringing Ears | 10 | +0.10 [-0.29, +0.50] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +0.3 damage a turn up to turn 2 and +1.8 after, and half the fights are over by turn 2 |
| Quiet on Set! | 10 | +0.11 [-0.44, +0.66] | +0.0 [-47.6, +47.6] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +0.8 damage a turn up to turn 2 and +1.2 after, and half the fights are over by turn 2 |
| The Front Row | 10 | +0.12 [-0.31, +0.55] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.1 damage a turn up to turn 2 and +1.8 after, and half the fights are over by turn 2 |
| Crowd Barrier | 10 | +0.14 [-0.28, +0.56] | +0.0 [-34.1, +34.1] | partners | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.6 damage a turn up to turn 2 and +1.6 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.95 [+0.22, +1.68]; in the deck of its route volume-show it pays +0.00 [-Infinity, +Infinity]; in the deck of its route crowd-show it pays +0.00 [-Infinity, +Infinity] |
| Not You | 10 | +0.14 [-0.19, +0.48] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +0.8 after, and half the fights are over by turn 2 |
| Carry the Set | 10 | +0.15 [-0.28, +0.57] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.6 damage a turn up to turn 2 and +1.6 after, and half the fights are over by turn 2 |
| Plus One | 10 | +0.16 [-0.28, +0.60] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.7 damage a turn up to turn 2 and +1.7 after, and half the fights are over by turn 2; in the deck of its route crowd it pays +0.25 [-0.24, +0.73]; in the deck of its route crowd-show it pays +0.00 [-Infinity, +Infinity] |
| Sneak Peek | 10 | +0.16 [-0.26, +0.58] | +0.0 [-34.1, +34.1] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.8 damage a turn up to turn 2 and +0.5 after, and half the fights are over by turn 2 |
| Across the Hall | 10 | +0.17 [-0.27, +0.61] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.1 damage a turn up to turn 2 and +4.1 after, and half the fights are over by turn 2 |
| Mixed Company | 10 | +0.17 [-0.17, +0.51] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +0.6 after, and half the fights are over by turn 2 |
| Rattle the Bars | 10 | +0.18 [-0.29, +0.65] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.2 damage a turn up to turn 2 and +1.7 after, and half the fights are over by turn 2; in the deck of its route build it pays +0.00 [-Infinity, +Infinity] |
| Tally Marks | 10 | +0.19 [-0.14, +0.53] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +0.9 after, and half the fights are over by turn 2 |
| Hold Still | 10 | +0.19 [-0.14, +0.53] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +0.9 after, and half the fights are over by turn 2 |
| Premiere Night | 10 | +0.20 [-0.30, +0.70] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +2.2 after, and half the fights are over by turn 2; in the deck of its route volume-show it pays +0.00 [-Infinity, +Infinity] |
| Hype Man | 10 | +0.20 [-0.30, +0.71] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +2.3 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.70 [-0.43, +1.82] |
| Measure Twice | 10 | +0.20 [-0.13, +0.54] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +0.9 after, and half the fights are over by turn 2; in the deck of its route build it pays +0.00 [-Infinity, +Infinity] |
| Going Live | 10 | +0.20 [-0.25, +0.66] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.7 damage a turn up to turn 2 and +1.0 after, and half the fights are over by turn 2; in the deck of its route volume it pays -0.10 [-0.47, +0.27]; in the deck of its route volume-show it pays +0.00 [-Infinity, +Infinity] |
| Air Horn | 10 | +0.21 [-0.30, +0.71] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +2.4 after, and half the fights are over by turn 2; in the deck of its route volume it pays -0.27 [-0.66, +0.12] |
| Peer Pressure | 10 | +0.21 [-0.15, +0.57] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.9 damage a turn up to turn 2 and +2.6 after, and half the fights are over by turn 2 |
| Final Round | 10 | +0.21 [-0.31, +0.74] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.9 damage a turn up to turn 2 and +2.0 after, and half the fights are over by turn 2 |
| Bet You Can't | 10 | +0.22 [-0.30, +0.73] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +2.6 damage a turn up to turn 2 and +1.5 after, and half the fights are over by turn 2 |
| Wall of Sound | 10 | +0.22 [-0.12, +0.55] | +10.0 [-19.5, +39.5] | partners | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +1.1 after, and half the fights are over by turn 2; in the deck of its route volume it pays +0.50 [+0.12, +0.89] |
| Double Feature | 10 | +0.22 [-0.21, +0.66] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (48%); it adds +1.2 damage a turn up to turn 2 and +1.0 after, and half the fights are over by turn 2 |
| Previously On | 10 | +0.23 [-0.23, +0.68] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.7 damage a turn up to turn 2 and +1.0 after, and half the fights are over by turn 2 |
| Never Seen This Before | 10 | +0.26 [-0.24, +0.75] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.1 damage a turn up to turn 2 and +2.0 after, and half the fights are over by turn 2 |
| Turn It Up | 10 | +0.27 [-0.08, +0.61] | +10.0 [-19.5, +39.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +0.3 damage a turn up to turn 2 and +1.9 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.10 [-0.50, +0.70] |
| Everybody Back In | 10 | +0.27 [-0.10, +0.63] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.6 damage a turn up to turn 2 and +2.3 after, and half the fights are over by turn 2; in the deck of its route crowd it pays -0.16 [-0.82, +0.50]; in the deck of its route crowd-show it pays +0.00 [-Infinity, +Infinity] |
| Megaphone | 10 | +0.28 [-0.21, +0.76] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.8 damage a turn up to turn 2 and +2.0 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.64 [-0.72, +2.00] |
| Conga Line | 10 | +0.29 [-0.20, +0.78] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.9 damage a turn up to turn 2 and +1.8 after, and half the fights are over by turn 2 |
| Speaker Stack | 10 | +0.29 [-0.21, +0.79] | +10.0 [-30.6, +50.6] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +1.0 damage a turn up to turn 2 and +1.9 after, and half the fights are over by turn 2 |
| Contagious | 10 | +0.30 [-0.07, +0.67] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (48%); it adds +0.9 damage a turn up to turn 2 and +2.1 after, and half the fights are over by turn 2 |
| Ghost Story | 10 | +0.30 [-0.17, +0.77] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (48%); it adds +0.9 damage a turn up to turn 2 and +10.5 after, and half the fights are over by turn 2 |
| Overnight Challenge | 10 | +0.30 [-0.21, +0.81] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.4 damage a turn up to turn 2 and +4.1 after, and half the fights are over by turn 2; in the deck of its route dread it pays -0.02 [-0.33, +0.28] |
| Superfan | 10 | +0.30 [-0.22, +0.83] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.7 damage a turn up to turn 2 and +1.4 after, and half the fights are over by turn 2; in the deck of its route volume-show it pays +0.00 [-Infinity, +Infinity] |
| Squeeze In | 10 | +0.31 [-0.07, +0.68] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +0.9 after, and half the fights are over by turn 2; in the deck of its route crowd it pays -0.04 [-0.38, +0.29] |
| Don't Flinch | 10 | +0.31 [-0.17, +0.78] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (48%); it adds +0.4 damage a turn up to turn 2 and +1.4 after, and half the fights are over by turn 2 |
| Empty the Warehouse | 10 | +0.32 [-0.03, +0.66] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +2.4 damage a turn up to turn 2 and +1.5 after, and half the fights are over by turn 2 |
| Domino Effect | 10 | +0.32 [-0.19, +0.84] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +3.4 damage a turn up to turn 2 and +2.6 after, and half the fights are over by turn 2 |
| Double Up | 10 | +0.32 [-0.05, +0.69] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +1.0 after, and half the fights are over by turn 2; in the deck of its route build it pays +0.00 [-Infinity, +Infinity] |
| Steel Bars | 10 | +0.33 [-0.04, +0.70] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +1.0 after, and half the fights are over by turn 2; in the deck of its route build it pays +0.00 [-Infinity, +Infinity] |
| A Hundred Days | 10 | +0.33 [-0.05, +0.71] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.3 damage a turn up to turn 2 and +0.8 after, and half the fights are over by turn 2 |
| The Crowd Goes Wild | 10 | +0.34 [-0.02, +0.70] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +1.9 after, and half the fights are over by turn 2; in the deck of its route crowd-show it pays +0.00 [-Infinity, +Infinity] |
| Live Stream | 10 | +0.34 [-0.02, +0.70] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +1.9 after, and half the fights are over by turn 2 |
| There, There | 10 | +0.34 [-0.03, +0.72] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.8 damage a turn up to turn 2 and +2.9 after, and half the fights are over by turn 2 |
| Night Terrors | 10 | +0.35 [-0.03, +0.73] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +0.6 damage a turn up to turn 2 and +7.6 after, and half the fights are over by turn 2; in the deck of its route dread it pays +0.03 [-0.30, +0.37] |
| Stage Dive | 10 | +0.36 [-0.02, +0.75] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.9 damage a turn up to turn 2 and +2.6 after, and half the fights are over by turn 2 |
| Behind the Bars | 10 | +0.37 [+0.01, +0.74] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +0.9 after, and half the fights are over by turn 2 |
| Head Count | 10 | +0.37 [-0.13, +0.88] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +1.1 damage a turn up to turn 2 and +1.6 after, and half the fights are over by turn 2; in the deck of its route crowd it pays +0.28 [-0.10, +0.66] |
| Under the Covers | 10 | +0.38 [+0.02, +0.73] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +0.8 after, and half the fights are over by turn 2 |
| Bump in the Night | 10 | +0.38 [-0.18, +0.95] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +1.6 damage a turn up to turn 2 and +2.1 after, and half the fights are over by turn 2; in the deck of its route crowd it pays +0.33 [-0.31, +0.97]; in the deck of its route crowd-show it pays +0.00 [-Infinity, +Infinity] |
| Boo! | 10 | +0.38 [-0.02, +0.78] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +2.7 after, and half the fights are over by turn 2; in the deck of its route dread it pays -0.08 [-0.41, +0.24] |
| Wait For It | 10 | +0.39 [+0.03, +0.75] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +0.8 after, and half the fights are over by turn 2; in the deck of its route show it pays -0.11 [-0.42, +0.20] |
| Lean In Hard | 10 | +0.39 [+0.00, +0.78] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +1.1 after, and half the fights are over by turn 2; in the deck of its route crowd it pays +0.00 [-Infinity, +Infinity] |
| Help Me Out | 10 | +0.39 [-0.09, +0.88] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +1.8 after, and half the fights are over by turn 2 |
| Nightmare Fuel | 10 | +0.41 [+0.02, +0.80] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.8 damage a turn up to turn 2 and +2.9 after, and half the fights are over by turn 2 |
| Cardboard Box | 10 | +0.41 [-0.08, +0.90] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 47% of fights, about what an even deal gives (48%); it adds +0.9 damage a turn up to turn 2 and +1.4 after, and half the fights are over by turn 2 |
| Over Your Shoulder | 10 | +0.42 [-0.18, +1.02] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.5 damage a turn up to turn 2 and +3.6 after, and half the fights are over by turn 2 |
| Got You Again | 10 | +0.42 [+0.01, +0.83] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +2.5 after, and half the fights are over by turn 2 |
| Shout-Out | 10 | +0.42 [+0.01, +0.83] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +2.5 after, and half the fights are over by turn 2 |
| Cool Down | 10 | +0.43 [+0.07, +0.78] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +0.8 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.30 [-0.50, +1.09] |
| Packed House | 10 | +0.43 [+0.06, +0.80] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.7 damage a turn up to turn 2 and +2.8 after, and half the fights are over by turn 2 |
| Reaction Shot | 10 | +0.45 [+0.09, +0.80] | +20.0 [-12.5, +52.5] | not settled | it is in the first hand in 52% of fights, about what an even deal gives (48%); it adds +0.5 damage a turn up to turn 2 and +0.9 after, and half the fights are over by turn 2 |
| Short Circuit | 10 | +0.45 [+0.08, +0.83] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.6 damage a turn up to turn 2 and +2.3 after, and half the fights are over by turn 2 |
| Under the Bed | 10 | +0.47 [+0.08, +0.86] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.3 damage a turn up to turn 2 and +4.9 after, and half the fights are over by turn 2; in the deck of its route dread it pays +0.02 [-0.30, +0.33] |
| Deluxe Cage | 10 | +0.47 [+0.09, +0.86] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.2 damage a turn up to turn 2 and +1.6 after, and half the fights are over by turn 2 |
| Look Behind You | 10 | +0.47 [+0.08, +0.87] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (48%); it adds +1.9 damage a turn up to turn 2 and +5.0 after, and half the fights are over by turn 2 |
| Scaffolding | 10 | +0.49 [+0.09, +0.88] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.1 damage a turn up to turn 2 and +1.8 after, and half the fights are over by turn 2; in the deck of its route build it pays +0.00 [-Infinity, +Infinity] |
| The Big Reveal | 10 | +0.49 [+0.06, +0.93] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.4 damage a turn up to turn 2 and +2.4 after, and half the fights are over by turn 2; in the deck of its route show it pays -0.05 [-0.47, +0.36] |
| Gift Card | 10 | +0.50 [+0.11, +0.89] | +30.0 [-4.5, +64.5] | pays |  |
| Go Viral | 10 | +0.50 [+0.06, +0.94] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.4 damage a turn up to turn 2 and +2.3 after, and half the fights are over by turn 2 |
| Found You! | 10 | +0.50 [+0.09, +0.92] | +30.0 [-4.5, +64.5] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (48%); it adds +2.0 damage a turn up to turn 2 and +4.9 after, and half the fights are over by turn 2 |
| Encore | 10 | +0.51 [-0.07, +1.08] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (48%); it adds +1.8 damage a turn up to turn 2 and +2.5 after, and half the fights are over by turn 2; in the deck of its route volume it pays -0.04 [-0.44, +0.36]; in the deck of its route volume-show it pays +0.00 [-Infinity, +Infinity] |
| The Unboxing | 10 | +0.52 [+0.12, +0.93] | +30.0 [-4.5, +64.5] | pays |  |
| Lose Count | 10 | +0.53 [+0.13, +0.92] | +30.0 [-4.5, +64.5] | pays |  |
| Night Shift | 10 | +0.53 [+0.16, +0.91] | +30.0 [-4.5, +64.5] | pays |  |
| Slam the Door | 10 | +0.54 [+0.16, +0.92] | +30.0 [-4.5, +64.5] | pays |  |
| Lean on It | 10 | +0.54 [+0.18, +0.90] | +30.0 [-4.5, +64.5] | pays |  |
| Monster in the Vents | 10 | +0.54 [+0.15, +0.94] | +30.0 [-4.5, +64.5] | pays |  |
| Louder! | 10 | +0.54 [+0.11, +0.98] | +30.0 [-4.5, +64.5] | pays |  |
| Bury the Tape | 10 | +0.55 [-0.07, +1.16] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +1.5 damage a turn up to turn 2 and +1.2 after, and half the fights are over by turn 2 |
| Peekaboo | 10 | +0.55 [+0.16, +0.94] | +30.0 [-4.5, +64.5] | pays |  |
| Lights Flicker | 10 | +0.56 [+0.15, +0.97] | +30.0 [-4.5, +64.5] | pays |  |
| Creepy Mask | 10 | +0.56 [+0.12, +1.00] | +30.0 [-4.5, +64.5] | pays |  |
| Selfie | 10 | +0.56 [+0.19, +0.94] | +30.0 [-4.5, +64.5] | pays |  |
| Check the Locks | 10 | +0.57 [+0.01, +1.13] | +20.0 [-25.2, +65.2] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (48%); it adds +0.9 damage a turn up to turn 2 and +4.2 after, and half the fights are over by turn 2; in the deck of its route build it pays +0.00 [-Infinity, +Infinity] |
| Make Some Noise! | 10 | +0.57 [+0.17, +0.97] | +30.0 [-4.5, +64.5] | pays |  |
| Mic Drop | 10 | +0.57 [+0.11, +1.04] | +30.0 [-4.5, +64.5] | pays |  |
| Brace Yourself | 10 | +0.57 [+0.21, +0.93] | +30.0 [-4.5, +64.5] | pays |  |
| You Won a House! | 10 | +0.57 [+0.13, +1.02] | +30.0 [-4.5, +64.5] | pays |  |
| Lights Out | 10 | +0.58 [+0.17, +0.99] | +30.0 [-4.5, +64.5] | pays |  |
| Bargain Bin | 10 | +0.59 [+0.20, +0.97] | +30.0 [-4.5, +64.5] | pays |  |
| Musical Chairs | 10 | +0.59 [+0.20, +0.98] | +30.0 [-4.5, +64.5] | pays |  |
| Biggest Giveaway Ever | 10 | +0.59 [+0.17, +1.02] | +30.0 [-4.5, +64.5] | pays |  |
| Prize Nobody Asked For | 10 | +0.59 [+0.22, +0.97] | +30.0 [-4.5, +64.5] | pays |  |
| Take Cover | 10 | +0.60 [+0.24, +0.96] | +30.0 [-4.5, +64.5] | pays |  |
| Trick or Treat | 10 | +0.60 [+0.18, +1.02] | +30.0 [-4.5, +64.5] | pays |  |
| Last One In | 10 | +0.62 [+0.22, +1.01] | +30.0 [-4.5, +64.5] | pays |  |
| Bring a Friend | 10 | +0.62 [+0.18, +1.06] | +30.0 [-4.5, +64.5] | pays |  |
| Thumbnail Face | 10 | +0.63 [+0.23, +1.03] | +30.0 [-4.5, +64.5] | pays |  |
| Double Take | 10 | +0.64 [+0.23, +1.06] | +30.0 [-4.5, +64.5] | pays |  |
| Jump Scare | 10 | +0.64 [+0.22, +1.07] | +30.0 [-4.5, +64.5] | pays |  |
| Clear the Shelves | 10 | +0.68 [+0.29, +1.06] | +30.0 [-4.5, +64.5] | pays |  |
| Cut to Black | 10 | +0.70 [+0.29, +1.11] | +30.0 [-4.5, +64.5] | pays |  |
| Free Samples | 10 | +0.74 [+0.37, +1.12] | +30.0 [-4.5, +64.5] | pays |  |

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

- Found You!: +0.50 [+0.09, +0.92] fights a run on 10 runs, across the line of 0.1
- Steel Bars: +0.33 [-0.04, +0.70] fights a run on 10 runs, across the line of 0.1
- Read Me the Rules: -0.01 [-0.63, +0.60] fights a run on 10 runs, across the line of 0.1
- Previously On: +0.23 [-0.23, +0.68] fights a run on 10 runs, across the line of 0.1
- Hold Still: +0.19 [-0.14, +0.53] fights a run on 10 runs, across the line of 0.1
- Bump in the Night: +0.38 [-0.18, +0.95] fights a run on 10 runs, across the line of 0.1
- Peer Pressure: +0.21 [-0.15, +0.57] fights a run on 10 runs, across the line of 0.1
- Never Seen This Before: +0.26 [-0.24, +0.75] fights a run on 10 runs, across the line of 0.1
- Double Up: +0.32 [-0.05, +0.69] fights a run on 10 runs, across the line of 0.1
- Rattle the Bars: +0.18 [-0.29, +0.65] fights a run on 10 runs, across the line of 0.1
- Behind the Bars: +0.37 [+0.01, +0.74] fights a run on 10 runs, across the line of 0.1
- Check the Locks: +0.57 [+0.01, +1.13] fights a run on 10 runs, across the line of 0.1
- Scaffolding: +0.49 [+0.09, +0.88] fights a run on 10 runs, across the line of 0.1
- Lean In Hard: +0.39 [+0.00, +0.78] fights a run on 10 runs, across the line of 0.1
- Squeeze In: +0.31 [-0.07, +0.68] fights a run on 10 runs, across the line of 0.1
- Mixed Company: +0.17 [-0.17, +0.51] fights a run on 10 runs, across the line of 0.1
- Everybody Back In: +0.27 [-0.10, +0.63] fights a run on 10 runs, across the line of 0.1
- Head Count: +0.37 [-0.13, +0.88] fights a run on 10 runs, across the line of 0.1
- Turn It Up: +0.27 [-0.08, +0.61] fights a run on 10 runs, across the line of 0.1
- Hype Man: +0.20 [-0.30, +0.71] fights a run on 10 runs, across the line of 0.1
- Wait For It: +0.39 [+0.03, +0.75] fights a run on 10 runs, across the line of 0.1
- Go Viral: +0.50 [+0.06, +0.94] fights a run on 10 runs, across the line of 0.1
- The Crowd Goes Wild: +0.34 [-0.02, +0.70] fights a run on 10 runs, across the line of 0.1
- Reaction Shot: +0.45 [+0.09, +0.80] fights a run on 10 runs, across the line of 0.1
- The Big Reveal: +0.49 [+0.06, +0.93] fights a run on 10 runs, across the line of 0.1
- Cool Down: +0.43 [+0.07, +0.78] fights a run on 10 runs, across the line of 0.1
- Megaphone: +0.28 [-0.21, +0.76] fights a run on 10 runs, across the line of 0.1
- Air Horn: +0.21 [-0.30, +0.71] fights a run on 10 runs, across the line of 0.1
- Encore: +0.51 [-0.07, +1.08] fights a run on 10 runs, across the line of 0.1
- A Hundred Days: +0.33 [-0.05, +0.71] fights a run on 10 runs, across the line of 0.1
- Last to Leave: +0.08 [-0.31, +0.46] fights a run on 10 runs, across the line of 0.1
- I Bet I Can: -0.06 [-0.61, +0.49] fights a run on 10 runs, across the line of 0.1
- Double Dare: -0.06 [-0.54, +0.42] fights a run on 10 runs, across the line of 0.1
- Cardboard Box: +0.41 [-0.08, +0.90] fights a run on 10 runs, across the line of 0.1
- Over Your Shoulder: +0.42 [-0.18, +1.02] fights a run on 10 runs, across the line of 0.1
- Sneak Peek: +0.16 [-0.26, +0.58] fights a run on 10 runs, across the line of 0.1
- Quiet on Set!: +0.11 [-0.44, +0.66] fights a run on 10 runs, across the line of 0.1
- Short Circuit: +0.45 [+0.08, +0.83] fights a run on 10 runs, across the line of 0.1
- Got You Again: +0.42 [+0.01, +0.83] fights a run on 10 runs, across the line of 0.1
- There, There: +0.34 [-0.03, +0.72] fights a run on 10 runs, across the line of 0.1
- Tally Marks: +0.19 [-0.14, +0.53] fights a run on 10 runs, across the line of 0.1
- Final Round: +0.21 [-0.31, +0.74] fights a run on 10 runs, across the line of 0.1
- Shout-Out: +0.42 [+0.01, +0.83] fights a run on 10 runs, across the line of 0.1
- Like and Subscribe: +0.01 [-0.49, +0.51] fights a run on 10 runs, across the line of 0.1
- Going Live: +0.20 [-0.25, +0.66] fights a run on 10 runs, across the line of 0.1
- Live Stream: +0.34 [-0.02, +0.70] fights a run on 10 runs, across the line of 0.1
- The Front Row: +0.12 [-0.31, +0.55] fights a run on 10 runs, across the line of 0.1
- Superfan: +0.30 [-0.22, +0.83] fights a run on 10 runs, across the line of 0.1
- Premiere Night: +0.20 [-0.30, +0.70] fights a run on 10 runs, across the line of 0.1
- Mosh Pit: -0.05 [-0.56, +0.45] fights a run on 10 runs, across the line of 0.1
- Stage Dive: +0.36 [-0.02, +0.75] fights a run on 10 runs, across the line of 0.1
- Ringing Ears: +0.10 [-0.29, +0.50] fights a run on 10 runs, across the line of 0.1
- Speaker Stack: +0.29 [-0.21, +0.79] fights a run on 10 runs, across the line of 0.1
- Up to Eleven: -0.25 [-1.25, +0.76] fights a run on 10 runs, across the line of 0.1
- Under the Bed: +0.47 [+0.08, +0.86] fights a run on 10 runs, across the line of 0.1
- Cold Spot: +0.01 [-0.45, +0.48] fights a run on 10 runs, across the line of 0.1
- Look Behind You: +0.47 [+0.08, +0.87] fights a run on 10 runs, across the line of 0.1
- Overnight Challenge: +0.30 [-0.21, +0.81] fights a run on 10 runs, across the line of 0.1
- Night Terrors: +0.35 [-0.03, +0.73] fights a run on 10 runs, across the line of 0.1
- Boo!: +0.38 [-0.02, +0.78] fights a run on 10 runs, across the line of 0.1
- Ghost Story: +0.30 [-0.17, +0.77] fights a run on 10 runs, across the line of 0.1
- Under the Covers: +0.38 [+0.02, +0.73] fights a run on 10 runs, across the line of 0.1
- Across the Hall: +0.17 [-0.27, +0.61] fights a run on 10 runs, across the line of 0.1
- Contagious: +0.30 [-0.07, +0.67] fights a run on 10 runs, across the line of 0.1
- Nightmare Fuel: +0.41 [+0.02, +0.80] fights a run on 10 runs, across the line of 0.1
- Double Feature: +0.22 [-0.21, +0.66] fights a run on 10 runs, across the line of 0.1
- Plus One: +0.16 [-0.28, +0.60] fights a run on 10 runs, across the line of 0.1
- Group Photo: +0.10 [-0.29, +0.49] fights a run on 10 runs, across the line of 0.1
- Domino Effect: +0.32 [-0.19, +0.84] fights a run on 10 runs, across the line of 0.1
- Conga Line: +0.29 [-0.20, +0.78] fights a run on 10 runs, across the line of 0.1
- Packed House: +0.43 [+0.06, +0.80] fights a run on 10 runs, across the line of 0.1
- Help Me Out: +0.39 [-0.09, +0.88] fights a run on 10 runs, across the line of 0.1
- Measure Twice: +0.20 [-0.13, +0.54] fights a run on 10 runs, across the line of 0.1
- Not You: +0.14 [-0.19, +0.48] fights a run on 10 runs, across the line of 0.1
- Carry the Set: +0.15 [-0.28, +0.57] fights a run on 10 runs, across the line of 0.1
- Cage Match: -0.37 [-0.99, +0.26] fights a run on 10 runs, across the line of 0.1
- Deluxe Cage: +0.47 [+0.09, +0.86] fights a run on 10 runs, across the line of 0.1
- Give It Away: +0.02 [-0.61, +0.66] fights a run on 10 runs, across the line of 0.1
- Bars on the House: +0.08 [-0.30, +0.47] fights a run on 10 runs, across the line of 0.1
- Empty the Warehouse: +0.32 [-0.03, +0.66] fights a run on 10 runs, across the line of 0.1
- Bury the Tape: +0.55 [-0.07, +1.16] fights a run on 10 runs, across the line of 0.1
- Don't Flinch: +0.31 [-0.17, +0.78] fights a run on 10 runs, across the line of 0.1
- Bet You Can't: +0.22 [-0.30, +0.73] fights a run on 10 runs, across the line of 0.1
- Winner Takes All: +0.10 [-0.32, +0.52] fights a run on 10 runs, across the line of 0.1
- Triple Dog Dare: -0.05 [-0.78, +0.68] fights a run on 10 runs, across the line of 0.1

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

- The Crowd Goes Wild, Live Stream: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Got You Again, Shout-Out: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

No module reordered the draw pile before a first hand.

