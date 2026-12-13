# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content b62200f860b0cd3b, engine 5d5d20e5b0f1313d, players 39e97c89ee8b752b. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1)): the starter wins 18 of 200; a place costs +0.67 [+0.50, +0.84] fights a run, +6.5 [+2.6, +10.4] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 26 of 200; a place costs +0.49 [+0.37, +0.60] fights a run, +10.0 [+5.4, +14.6] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Double Dare | -0.29 [-0.43, -0.15] | +0.0 [-2.0, +2.0] | dud | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and -0.2 after, and half the fights are over by turn 2 |
| Rattle the Bars | -0.19 [-0.32, -0.07] | +0.0 [-2.0, +2.0] | dud | it is in the first hand in 36% of fights, about what an even deal gives (42%); it adds +0.5 damage a turn up to turn 2 and +0.3 after, and half the fights are over by turn 2 |
| Never Seen Anything Like It | +0.13 [+0.04, +0.22] | +2.5 [-0.1, +5.1] | pays |  |
| Go Viral | +0.17 [+0.07, +0.27] | +3.0 [+0.3, +5.7] | pays |  |
| The Crowd Goes Wild | +0.18 [+0.07, +0.28] | +2.5 [-0.1, +5.1] | pays |  |
| Peer Pressure | +0.20 [+0.11, +0.30] | +1.5 [-0.2, +3.2] | pays |  |
| Reaction Shot | +0.26 [+0.17, +0.35] | +2.0 [+0.1, +3.9] | pays |  |
| Megaphone | +0.26 [+0.15, +0.37] | +4.5 [+1.6, +7.4] | pays |  |
| Make Some Noise! | +0.31 [+0.18, +0.44] | +6.5 [+2.3, +10.7] | pays |  |
| Double Up | +0.34 [+0.25, +0.44] | +2.0 [+0.1, +3.9] | pays |  |
| Double Take | +0.35 [+0.19, +0.52] | +14.5 [+9.6, +19.4] | pays |  |
| Behind the Bars | +0.38 [+0.28, +0.48] | +10.0 [+5.8, +14.2] | pays |  |
| Check the Locks | +0.43 [+0.32, +0.53] | +9.0 [+5.0, +13.0] | pays |  |
| Lights Out | +0.45 [+0.30, +0.60] | +9.5 [+5.2, +13.8] | pays |  |
| Everybody Back In | +0.46 [+0.33, +0.59] | +5.5 [+2.0, +9.0] | pays |  |
| The Unboxing | +0.46 [+0.30, +0.62] | +15.5 [+10.3, +20.7] | pays |  |
| Mixed Company | +0.46 [+0.34, +0.59] | +3.5 [+0.9, +6.1] | pays |  |
| Creepy Mask | +0.47 [+0.30, +0.64] | +13.0 [+8.1, +17.9] | pays |  |
| Wait For It | +0.51 [+0.39, +0.63] | +4.0 [+1.3, +6.7] | pays |  |
| Last to Leave | +0.52 [+0.40, +0.64] | +5.0 [+2.0, +8.0] | pays |  |
| Head Count | +0.55 [+0.40, +0.70] | +2.5 [-0.1, +5.1] | pays |  |
| Hold Still | +0.56 [+0.43, +0.69] | +4.5 [+1.6, +7.4] | pays |  |
| Jump Scare | +0.57 [+0.40, +0.75] | +21.0 [+15.3, +26.7] | pays |  |
| Read Me the Rules | +0.58 [+0.41, +0.74] | +9.0 [+4.8, +13.2] | pays |  |
| Air Horn | +0.58 [+0.43, +0.73] | +13.0 [+7.7, +18.3] | pays |  |
| Squeeze In | +0.63 [+0.49, +0.77] | +6.0 [+2.7, +9.3] | pays |  |
| Selfie | +0.64 [+0.51, +0.77] | +11.0 [+6.7, +15.3] | pays |  |
| Wall of Sound | +0.67 [+0.52, +0.81] | +4.0 [+1.3, +6.7] | pays |  |
| A Hundred Days | +0.67 [+0.54, +0.80] | +4.5 [+1.6, +7.4] | pays |  |
| Louder! | +0.67 [+0.52, +0.83] | +9.5 [+5.4, +13.6] | pays |  |
| Found You! | +0.69 [+0.55, +0.84] | +17.0 [+11.6, +22.4] | pays |  |
| Previously On | +0.71 [+0.55, +0.87] | +11.0 [+6.4, +15.6] | pays |  |
| The Big Reveal | +0.72 [+0.56, +0.88] | +12.0 [+7.5, +16.5] | pays |  |
| Hype Man | +0.73 [+0.58, +0.88] | +10.0 [+5.6, +14.4] | pays |  |
| Last One In | +0.73 [+0.59, +0.87] | +21.0 [+15.3, +26.7] | pays |  |
| I Bet I Can | +0.74 [+0.58, +0.89] | +5.5 [+2.0, +9.0] | pays |  |
| Steel Bars | +0.77 [+0.62, +0.92] | +5.5 [+2.0, +9.0] | pays |  |
| Cool Down | +0.78 [+0.65, +0.90] | +8.0 [+4.2, +11.8] | pays |  |
| Scaffolding | +0.82 [+0.69, +0.96] | +9.5 [+5.4, +13.6] | pays |  |
| Slam the Door | +0.84 [+0.70, +0.98] | +9.0 [+4.8, +13.2] | pays |  |
| Turn It Up | +0.88 [+0.72, +1.05] | +17.0 [+11.6, +22.4] | pays |  |
| Bump in the Night | +0.91 [+0.76, +1.06] | +10.5 [+6.0, +15.0] | pays |  |
| A Prize Nobody Asked For | +1.02 [+0.89, +1.16] | +16.5 [+11.3, +21.7] | pays |  |
| Crowd Barrier | +1.12 [+0.96, +1.29] | +19.5 [+14.0, +25.0] | pays |  |
| Lean In Hard | +1.17 [+1.01, +1.33] | +21.5 [+15.8, +27.2] | pays |  |
| Take Cover | +1.35 [+1.18, +1.51] | +28.0 [+21.8, +34.2] | pays |  |
| Encore | +1.40 [+1.22, +1.58] | +32.5 [+25.8, +39.2] | pays |  |
| Lean on It | +1.53 [+1.35, +1.71] | +34.0 [+27.4, +40.6] | pays |  |
| You Won a House! | +1.53 [+1.36, +1.71] | +33.0 [+26.5, +39.5] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Rattle the Bars | -0.21 [-0.32, -0.11] | -1.0 [-3.0, +1.0] | dud | it is in the first hand in 38% of fights, about what an even deal gives (42%); it adds +0.2 damage a turn up to turn 2 and -0.1 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Double Dare | -0.14 [-0.23, -0.04] | -1.0 [-3.0, +1.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +0.2 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Never Seen Anything Like It | +0.01 [-0.08, +0.10] | +0.0 [-2.4, +2.4] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.2 damage a turn up to turn 2 and +0.7 after, and half the fights are over by turn 2 |
| Go Viral | +0.06 [-0.02, +0.15] | +2.5 [-0.1, +5.1] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +1.4 after, and half the fights are over by turn 2 |
| Peer Pressure | +0.08 [-0.01, +0.17] | +2.0 [-0.4, +4.4] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 2 and +1.0 after, and half the fights are over by turn 2 |
| The Crowd Goes Wild | +0.08 [-0.00, +0.17] | +2.0 [-0.8, +4.8] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +1.4 after, and half the fights are over by turn 2 |
| Megaphone | +0.15 [+0.05, +0.26] | +2.5 [-0.4, +5.4] | pays |  |
| Reaction Shot | +0.17 [+0.09, +0.25] | +0.5 [-0.5, +1.5] | pays |  |
| The Unboxing | +0.23 [+0.10, +0.36] | +11.0 [+6.7, +15.3] | pays |  |
| Behind the Bars | +0.24 [+0.16, +0.31] | +7.0 [+3.2, +10.8] | pays |  |
| Make Some Noise! | +0.24 [+0.14, +0.34] | +8.5 [+4.6, +12.4] | pays |  |
| Double Up | +0.27 [+0.19, +0.35] | +3.0 [+0.3, +5.7] | pays |  |
| Creepy Mask | +0.28 [+0.16, +0.40] | +11.5 [+6.7, +16.3] | pays |  |
| Wait For It | +0.29 [+0.21, +0.37] | +4.0 [+0.9, +7.1] | pays |  |
| Head Count | +0.29 [+0.19, +0.40] | +2.5 [-0.1, +5.1] | pays |  |
| Lights Out | +0.32 [+0.20, +0.43] | +9.5 [+5.4, +13.6] | pays |  |
| Double Take | +0.32 [+0.19, +0.45] | +15.5 [+9.9, +21.1] | pays |  |
| Last to Leave | +0.33 [+0.23, +0.42] | +3.5 [+0.3, +6.7] | pays |  |
| Jump Scare | +0.34 [+0.21, +0.48] | +15.5 [+10.5, +20.5] | pays |  |
| Read Me the Rules | +0.36 [+0.25, +0.48] | +6.0 [+2.4, +9.6] | pays |  |
| Mixed Company | +0.36 [+0.27, +0.46] | +4.5 [+1.3, +7.7] | pays |  |
| Hype Man | +0.37 [+0.26, +0.47] | +8.5 [+4.2, +12.8] | pays |  |
| The Big Reveal | +0.37 [+0.25, +0.49] | +8.5 [+3.9, +13.1] | pays |  |
| Everybody Back In | +0.37 [+0.27, +0.47] | +6.5 [+2.6, +10.4] | pays |  |
| Check the Locks | +0.37 [+0.28, +0.46] | +13.0 [+8.1, +17.9] | pays |  |
| Air Horn | +0.38 [+0.27, +0.49] | +12.5 [+7.9, +17.1] | pays |  |
| Slam the Door | +0.40 [+0.29, +0.51] | +9.5 [+5.2, +13.8] | pays |  |
| I Bet I Can | +0.42 [+0.29, +0.54] | +7.0 [+3.5, +10.5] | pays |  |
| Found You! | +0.42 [+0.30, +0.55] | +19.0 [+13.4, +24.6] | pays |  |
| Hold Still | +0.43 [+0.33, +0.53] | +3.5 [+0.6, +6.4] | pays |  |
| Louder! | +0.45 [+0.33, +0.57] | +7.0 [+3.5, +10.5] | pays |  |
| Selfie | +0.47 [+0.37, +0.57] | +14.5 [+9.6, +19.4] | pays |  |
| Squeeze In | +0.47 [+0.37, +0.57] | +7.5 [+3.6, +11.4] | pays |  |
| A Hundred Days | +0.47 [+0.37, +0.57] | +6.5 [+2.6, +10.4] | pays (act 1: raises +0.21 [+0.15, +0.27]) |  |
| Bump in the Night | +0.48 [+0.38, +0.59] | +9.5 [+5.4, +13.6] | pays |  |
| Cool Down | +0.49 [+0.39, +0.59] | +6.5 [+2.8, +10.2] | pays |  |
| Wall of Sound | +0.49 [+0.39, +0.59] | +6.5 [+2.8, +10.2] | pays |  |
| Last One In | +0.50 [+0.38, +0.62] | +15.5 [+10.5, +20.5] | pays |  |
| Steel Bars | +0.54 [+0.43, +0.65] | +7.0 [+2.9, +11.1] | pays |  |
| Previously On | +0.58 [+0.45, +0.71] | +13.5 [+8.4, +18.6] | pays |  |
| Scaffolding | +0.58 [+0.48, +0.69] | +12.5 [+7.5, +17.5] | pays |  |
| Turn It Up | +0.62 [+0.49, +0.74] | +19.5 [+14.0, +25.0] | pays |  |
| A Prize Nobody Asked For | +0.70 [+0.58, +0.81] | +22.5 [+16.7, +28.3] | pays |  |
| Take Cover | +0.75 [+0.63, +0.88] | +17.5 [+11.9, +23.1] | pays |  |
| Lean In Hard | +0.83 [+0.72, +0.95] | +24.0 [+18.1, +29.9] | pays |  |
| Crowd Barrier | +0.87 [+0.74, +1.00] | +23.0 [+17.2, +28.8] | pays |  |
| You Won a House! | +0.87 [+0.74, +1.01] | +24.0 [+18.1, +29.9] | pays |  |
| Encore | +0.88 [+0.74, +1.03] | +30.0 [+23.6, +36.4] | pays |  |
| Lean on It | +0.91 [+0.80, +1.03] | +25.0 [+18.8, +31.2] | pays |  |

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

