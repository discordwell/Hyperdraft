# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 468775aebf4087b8, engine 3275b8368262ca28, players fecf52c2d63d5dd2. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 145 of 200; a place costs +0.66 [+0.51, +0.81] fights a run, +27.0 [+20.1, +33.9] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 45 of 200; a place costs +0.62 [+0.45, +0.79] fights a run, +16.0 [+10.0, +22.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Double Dare | -0.01 [-0.13, +0.11] | +4.5 [-1.3, +10.3] | dud | it is in the first hand in 38% of fights, about what an even deal gives (42%); it adds +0.5 damage a turn up to turn 2 and +0.7 after, and half the fights are over by turn 2 |
| The Big Reveal | -0.01 [-0.05, +0.04] | +1.5 [-1.8, +4.8] | grown | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 2 and -0.1 after, and half the fights are over by turn 2 |
| Cool Down | +0.00 [-0.04, +0.05] | +2.0 [-1.4, +5.4] | grown | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 2 and -0.0 after, and half the fights are over by turn 2 |
| Rattle the Bars | +0.06 [-0.05, +0.17] | +9.5 [+3.7, +15.3] | pays |  |
| Reaction Shot | +0.07 [+0.01, +0.13] | -0.5 [-4.0, +3.0] | grown | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.0 damage a turn up to turn 2 and +0.1 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Peer Pressure | +0.10 [+0.00, +0.19] | +5.5 [+0.9, +10.1] | pays |  |
| Never Seen Anything Like It | +0.23 [+0.12, +0.33] | +10.0 [+4.4, +15.6] | pays |  |
| Megaphone | +0.24 [+0.13, +0.34] | +9.0 [+3.4, +14.6] | pays |  |
| Read Me the Rules | +0.29 [+0.13, +0.45] | +17.0 [+10.5, +23.5] | pays |  |
| Bump in the Night | +0.34 [+0.22, +0.46] | +10.5 [+4.2, +16.8] | pays |  |
| Double Up | +0.36 [+0.27, +0.44] | +14.5 [+9.4, +19.6] | pays |  |
| The Crowd Goes Wild | +0.36 [+0.26, +0.46] | +16.5 [+10.8, +22.2] | pays |  |
| Make Some Noise! | +0.36 [+0.22, +0.50] | +21.0 [+14.9, +27.1] | pays |  |
| Head Count | +0.37 [+0.25, +0.50] | +11.5 [+6.3, +16.7] | pays |  |
| Air Horn | +0.38 [+0.20, +0.56] | +19.0 [+11.9, +26.1] | pays |  |
| Everybody Back In | +0.38 [+0.27, +0.49] | +15.0 [+9.5, +20.5] | pays |  |
| Go Viral | +0.38 [+0.28, +0.49] | +16.5 [+11.2, +21.8] | pays |  |
| Lights Out | +0.41 [+0.28, +0.54] | +20.5 [+13.7, +27.3] | pays |  |
| Hype Man | +0.42 [+0.30, +0.53] | +15.5 [+9.6, +21.4] | pays |  |
| I Bet I Can | +0.44 [+0.31, +0.58] | +13.5 [+7.3, +19.7] | pays |  |
| Slam the Door | +0.45 [+0.33, +0.56] | +16.0 [+10.0, +22.0] | pays |  |
| The Unboxing | +0.46 [+0.34, +0.59] | +22.5 [+15.6, +29.4] | pays |  |
| Creepy Mask | +0.48 [+0.36, +0.59] | +23.5 [+16.8, +30.2] | pays |  |
| Check the Locks | +0.48 [+0.36, +0.60] | +21.5 [+15.6, +27.4] | pays |  |
| Mixed Company | +0.49 [+0.38, +0.59] | +17.0 [+11.6, +22.4] | pays |  |
| Louder! | +0.50 [+0.37, +0.63] | +21.0 [+14.7, +27.3] | pays |  |
| Hold Still | +0.50 [+0.40, +0.61] | +17.0 [+11.6, +22.4] | pays |  |
| Last to Leave | +0.54 [+0.42, +0.65] | +20.5 [+14.1, +26.9] | pays |  |
| Found You! | +0.55 [+0.42, +0.68] | +24.0 [+17.3, +30.7] | pays |  |
| Wait For It | +0.56 [+0.44, +0.69] | +21.0 [+14.5, +27.5] | pays |  |
| Jump Scare | +0.57 [+0.42, +0.72] | +28.5 [+21.8, +35.2] | pays |  |
| Previously On | +0.57 [+0.44, +0.70] | +24.0 [+17.6, +30.4] | pays |  |
| Selfie | +0.62 [+0.50, +0.74] | +29.0 [+22.1, +35.9] | pays |  |
| Behind the Bars | +0.64 [+0.53, +0.75] | +25.0 [+19.0, +31.0] | pays |  |
| Squeeze In | +0.64 [+0.53, +0.75] | +24.0 [+17.9, +30.1] | pays |  |
| Wall of Sound | +0.65 [+0.53, +0.76] | +26.0 [+19.7, +32.3] | pays |  |
| Last One In | +0.65 [+0.53, +0.78] | +28.0 [+21.2, +34.8] | pays |  |
| Turn It Up | +0.69 [+0.55, +0.83] | +29.0 [+22.5, +35.5] | pays |  |
| Double Take | +0.70 [+0.56, +0.84] | +33.5 [+26.2, +40.8] | pays |  |
| Steel Bars | +0.72 [+0.59, +0.84] | +28.0 [+21.8, +34.2] | pays |  |
| Scaffolding | +0.72 [+0.60, +0.84] | +29.0 [+22.5, +35.5] | pays |  |
| A Hundred Days | +0.73 [+0.62, +0.84] | +29.0 [+22.5, +35.5] | pays (act 1: raises +0.07 [+0.04, +0.11]) |  |
| Crowd Barrier | +0.81 [+0.68, +0.94] | +32.0 [+25.5, +38.5] | pays |  |
| Encore | +0.87 [+0.70, +1.03] | +35.0 [+28.1, +41.9] | pays |  |
| You Won a House! | +0.90 [+0.75, +1.04] | +34.5 [+27.5, +41.5] | pays |  |
| A Prize Nobody Asked For | +0.99 [+0.86, +1.13] | +37.5 [+30.8, +44.2] | pays |  |
| Take Cover | +1.07 [+0.92, +1.21] | +38.5 [+31.6, +45.4] | pays |  |
| Lean In Hard | +1.08 [+0.94, +1.23] | +40.0 [+33.1, +46.9] | pays |  |
| Lean on It | +1.14 [+1.00, +1.28] | +40.0 [+33.2, +46.8] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Peer Pressure | +0.04 [-0.08, +0.15] | -0.5 [-3.4, +2.4] | dud | it is in the first hand in 40% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +0.0 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Double Dare | +0.05 [-0.09, +0.19] | +0.0 [-3.9, +3.9] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 2 and +1.5 after, and half the fights are over by turn 2 |
| Never Seen Anything Like It | +0.10 [-0.04, +0.23] | +3.0 [-1.6, +7.6] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +1.2 after, and half the fights are over by turn 2 |
| Reaction Shot | +0.11 [-0.00, +0.22] | +0.5 [-2.1, +3.1] | pays (act 1: raises +0.07 [+0.03, +0.10]) |  |
| Go Viral | +0.21 [+0.08, +0.34] | +7.0 [+1.9, +12.1] | pays (act 1: raises +0.07 [+0.01, +0.12]) |  |
| Double Up | +0.21 [+0.08, +0.35] | +1.5 [-1.4, +4.4] | pays |  |
| Megaphone | +0.22 [+0.08, +0.35] | +5.5 [+0.6, +10.4] | pays (act 1: raises +0.08 [+0.02, +0.14]) |  |
| The Crowd Goes Wild | +0.23 [+0.10, +0.36] | +6.5 [+1.3, +11.7] | pays (act 1: raises +0.06 [+0.01, +0.11]) |  |
| Make Some Noise! | +0.29 [+0.15, +0.43] | +12.5 [+7.0, +18.0] | pays |  |
| Last to Leave | +0.32 [+0.18, +0.46] | +6.5 [+2.6, +10.4] | pays |  |
| Behind the Bars | +0.33 [+0.20, +0.45] | +13.5 [+8.4, +18.6] | pays |  |
| Head Count | +0.37 [+0.21, +0.52] | +5.5 [+1.3, +9.7] | pays |  |
| Rattle the Bars | +0.37 [+0.21, +0.52] | +5.5 [+1.5, +9.5] | pays |  |
| Mixed Company | +0.37 [+0.23, +0.52] | +6.0 [+2.2, +9.8] | pays |  |
| Wait For It | +0.40 [+0.26, +0.53] | +9.0 [+4.8, +13.2] | pays |  |
| Hold Still | +0.41 [+0.26, +0.55] | +7.0 [+2.9, +11.1] | pays |  |
| Creepy Mask | +0.41 [+0.25, +0.57] | +16.5 [+10.6, +22.4] | pays |  |
| Everybody Back In | +0.44 [+0.29, +0.59] | +10.5 [+5.2, +15.8] | pays |  |
| Check the Locks | +0.44 [+0.31, +0.57] | +16.0 [+10.7, +21.3] | pays |  |
| Lights Out | +0.45 [+0.29, +0.61] | +14.0 [+8.4, +19.6] | pays |  |
| Squeeze In | +0.45 [+0.30, +0.61] | +8.5 [+4.2, +12.8] | pays |  |
| I Bet I Can | +0.46 [+0.29, +0.63] | +6.5 [+2.3, +10.7] | pays |  |
| Double Take | +0.50 [+0.34, +0.66] | +23.5 [+17.1, +29.9] | pays |  |
| The Big Reveal | +0.51 [+0.36, +0.65] | +14.0 [+8.4, +19.6] | pays |  |
| Wall of Sound | +0.51 [+0.35, +0.66] | +7.5 [+3.1, +11.9] | pays |  |
| A Hundred Days | +0.52 [+0.37, +0.67] | +10.0 [+5.6, +14.4] | pays (act 1: raises +0.21 [+0.15, +0.28]) |  |
| The Unboxing | +0.52 [+0.35, +0.70] | +22.5 [+16.1, +28.9] | pays |  |
| Steel Bars | +0.53 [+0.38, +0.68] | +8.0 [+3.7, +12.3] | pays |  |
| Read Me the Rules | +0.55 [+0.38, +0.73] | +14.5 [+8.7, +20.3] | pays |  |
| Hype Man | +0.58 [+0.41, +0.74] | +15.0 [+8.8, +21.2] | pays |  |
| Slam the Door | +0.60 [+0.44, +0.76] | +15.0 [+8.8, +21.2] | pays |  |
| Air Horn | +0.60 [+0.45, +0.75] | +18.5 [+12.1, +24.9] | pays |  |
| Cool Down | +0.60 [+0.45, +0.75] | +11.0 [+6.4, +15.6] | pays |  |
| Louder! | +0.61 [+0.45, +0.77] | +14.5 [+8.5, +20.5] | pays |  |
| Scaffolding | +0.62 [+0.48, +0.76] | +16.5 [+11.0, +22.0] | pays |  |
| Selfie | +0.63 [+0.48, +0.77] | +20.0 [+14.3, +25.7] | pays |  |
| Bump in the Night | +0.65 [+0.49, +0.82] | +16.0 [+9.6, +22.4] | pays |  |
| Last One In | +0.66 [+0.50, +0.81] | +27.0 [+20.1, +33.9] | pays |  |
| Previously On | +0.68 [+0.51, +0.84] | +15.5 [+9.3, +21.7] | pays |  |
| Found You! | +0.69 [+0.52, +0.86] | +25.0 [+18.4, +31.6] | pays |  |
| Jump Scare | +0.78 [+0.59, +0.97] | +26.5 [+19.5, +33.5] | pays |  |
| Turn It Up | +0.78 [+0.61, +0.96] | +25.5 [+18.4, +32.6] | pays |  |
| A Prize Nobody Asked For | +0.84 [+0.68, +1.00] | +26.0 [+19.4, +32.6] | pays |  |
| Crowd Barrier | +0.86 [+0.70, +1.02] | +23.0 [+16.5, +29.5] | pays |  |
| Lean In Hard | +0.87 [+0.71, +1.03] | +24.0 [+17.6, +30.4] | pays |  |
| Take Cover | +1.12 [+0.95, +1.29] | +39.5 [+32.4, +46.6] | pays |  |
| Lean on It | +1.13 [+0.97, +1.30] | +35.5 [+28.4, +42.6] | pays |  |
| Encore | +1.16 [+0.98, +1.35] | +36.5 [+28.9, +44.1] | pays |  |
| You Won a House! | +1.29 [+1.12, +1.47] | +42.0 [+34.9, +49.1] | pays |  |

## A card whose pay changes sign between the players

- The Big Reveal: -0.01 [-0.05, +0.04] and +0.51 [+0.36, +0.65]

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

