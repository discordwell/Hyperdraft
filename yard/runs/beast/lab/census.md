# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content cb937b5951474a8e, engine e0d89bd51b6f1e1a, players 8f4e2f1052073bc5. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 34 of 200; a place costs +0.91 [+0.75, +1.08] fights a run, +13.5 [+8.8, +18.2] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 45 of 200; a place costs +0.62 [+0.45, +0.79] fights a run, +16.0 [+10.0, +22.0] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Rattle the Bars | -0.18 [-0.29, -0.06] | +0.5 [-2.1, +3.1] | dud | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.6 damage a turn up to turn 2 and +0.0 after, and half the fights are over by turn 2 |
| Double Dare | -0.16 [-0.27, -0.05] | -0.5 [-3.1, +2.1] | dud | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and -0.3 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Never Seen Anything Like It | +0.10 [+0.01, +0.18] | +3.0 [+0.6, +5.4] | pays |  |
| The Crowd Goes Wild | +0.14 [+0.05, +0.24] | +4.5 [+1.6, +7.4] | pays |  |
| Go Viral | +0.15 [+0.06, +0.24] | +4.5 [+1.6, +7.4] | pays |  |
| Peer Pressure | +0.22 [+0.11, +0.34] | +1.5 [-1.1, +4.1] | pays |  |
| Reaction Shot | +0.23 [+0.14, +0.32] | +0.0 [-1.4, +1.4] | pays |  |
| Double Up | +0.30 [+0.22, +0.39] | +4.0 [+0.9, +7.1] | pays |  |
| Make Some Noise! | +0.43 [+0.29, +0.56] | +9.5 [+5.4, +13.6] | pays |  |
| Megaphone | +0.46 [+0.33, +0.60] | +12.0 [+7.5, +16.5] | pays |  |
| Everybody Back In | +0.49 [+0.35, +0.63] | +7.0 [+3.2, +10.8] | pays |  |
| Mixed Company | +0.51 [+0.38, +0.63] | +5.0 [+2.0, +8.0] | pays |  |
| Check the Locks | +0.57 [+0.46, +0.68] | +17.5 [+12.2, +22.8] | pays |  |
| Behind the Bars | +0.60 [+0.49, +0.70] | +12.5 [+7.9, +17.1] | pays |  |
| Wait For It | +0.61 [+0.50, +0.72] | +8.0 [+4.2, +11.8] | pays |  |
| Last to Leave | +0.62 [+0.48, +0.76] | +6.5 [+3.1, +9.9] | pays |  |
| Head Count | +0.64 [+0.49, +0.79] | +4.5 [+1.6, +7.4] | pays |  |
| Read Me the Rules | +0.67 [+0.49, +0.85] | +13.5 [+8.4, +18.6] | pays |  |
| Hold Still | +0.70 [+0.55, +0.84] | +6.0 [+2.7, +9.3] | pays |  |
| Lights Out | +0.70 [+0.54, +0.86] | +13.0 [+8.1, +17.9] | pays |  |
| Squeeze In | +0.70 [+0.55, +0.86] | +7.5 [+3.8, +11.2] | pays |  |
| I Bet I Can | +0.73 [+0.56, +0.90] | +7.0 [+3.5, +10.5] | pays |  |
| The Unboxing | +0.74 [+0.58, +0.91] | +23.5 [+17.4, +29.6] | pays |  |
| Wall of Sound | +0.74 [+0.60, +0.89] | +8.0 [+4.2, +11.8] | pays |  |
| Creepy Mask | +0.76 [+0.61, +0.90] | +22.5 [+16.5, +28.5] | pays |  |
| Double Take | +0.76 [+0.60, +0.92] | +25.0 [+19.0, +31.0] | pays |  |
| Hype Man | +0.80 [+0.64, +0.96] | +10.5 [+6.0, +15.0] | pays |  |
| Previously On | +0.80 [+0.64, +0.97] | +15.5 [+10.5, +20.5] | pays |  |
| The Big Reveal | +0.81 [+0.65, +0.97] | +18.0 [+12.5, +23.5] | pays |  |
| Air Horn | +0.81 [+0.65, +0.98] | +18.0 [+12.3, +23.7] | pays |  |
| A Hundred Days | +0.81 [+0.67, +0.96] | +10.0 [+5.8, +14.2] | pays |  |
| Steel Bars | +0.84 [+0.68, +0.99] | +9.5 [+5.4, +13.6] | pays |  |
| Jump Scare | +0.87 [+0.68, +1.05] | +28.0 [+21.6, +34.4] | pays |  |
| Louder! | +0.89 [+0.74, +1.05] | +17.5 [+12.2, +22.8] | pays |  |
| Slam the Door | +0.89 [+0.74, +1.05] | +11.0 [+6.4, +15.6] | pays |  |
| Selfie | +0.91 [+0.75, +1.07] | +19.5 [+14.0, +25.0] | pays |  |
| Last One In | +0.91 [+0.76, +1.06] | +29.0 [+22.5, +35.5] | pays |  |
| Bump in the Night | +0.92 [+0.76, +1.07] | +12.0 [+7.3, +16.7] | pays |  |
| Scaffolding | +0.92 [+0.77, +1.07] | +12.5 [+7.9, +17.1] | pays |  |
| Cool Down | +0.94 [+0.80, +1.08] | +12.0 [+7.5, +16.5] | pays |  |
| Found You! | +1.04 [+0.87, +1.21] | +28.5 [+22.1, +34.9] | pays |  |
| Turn It Up | +1.07 [+0.91, +1.22] | +26.0 [+19.9, +32.1] | pays |  |
| A Prize Nobody Asked For | +1.20 [+1.06, +1.33] | +29.5 [+23.2, +35.8] | pays |  |
| Lean In Hard | +1.28 [+1.11, +1.44] | +29.0 [+22.7, +35.3] | pays |  |
| Crowd Barrier | +1.28 [+1.12, +1.44] | +27.0 [+20.8, +33.2] | pays |  |
| Take Cover | +1.40 [+1.23, +1.56] | +37.0 [+30.3, +43.7] | pays |  |
| Encore | +1.45 [+1.26, +1.64] | +36.5 [+29.8, +43.2] | pays |  |
| Lean on It | +1.53 [+1.37, +1.70] | +38.5 [+31.7, +45.3] | pays |  |
| You Won a House! | +1.54 [+1.36, +1.72] | +37.5 [+30.8, +44.2] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Rattle the Bars | -0.12 [-0.27, +0.03] | -0.5 [-2.7, +1.7] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.5 damage a turn up to turn 2 and +0.7 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Double Dare | -0.12 [-0.25, +0.02] | -1.0 [-4.7, +2.7] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +1.3 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Peer Pressure | +0.04 [-0.08, +0.15] | -0.5 [-3.4, +2.4] | dud | it is in the first hand in 40% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +0.0 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (1 more than with the dead card) |
| Never Seen Anything Like It | +0.10 [-0.04, +0.23] | +3.0 [-1.6, +7.6] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +1.2 after, and half the fights are over by turn 2 |
| Reaction Shot | +0.11 [-0.00, +0.22] | +0.5 [-2.1, +3.1] | pays (act 1: raises +0.07 [+0.03, +0.10]) |  |
| Go Viral | +0.21 [+0.08, +0.34] | +7.0 [+1.9, +12.1] | pays (act 1: raises +0.07 [+0.01, +0.12]) |  |
| Double Up | +0.21 [+0.08, +0.35] | +1.5 [-1.4, +4.4] | pays |  |
| Megaphone | +0.22 [+0.08, +0.35] | +5.5 [+0.6, +10.4] | pays (act 1: raises +0.08 [+0.02, +0.14]) |  |
| The Crowd Goes Wild | +0.23 [+0.10, +0.36] | +6.5 [+1.3, +11.7] | pays (act 1: raises +0.06 [+0.01, +0.11]) |  |
| Make Some Noise! | +0.28 [+0.15, +0.42] | +12.0 [+6.5, +17.5] | pays |  |
| Last to Leave | +0.32 [+0.18, +0.46] | +6.5 [+2.6, +10.4] | pays |  |
| Behind the Bars | +0.33 [+0.20, +0.45] | +13.5 [+8.4, +18.6] | pays |  |
| Head Count | +0.37 [+0.21, +0.52] | +5.5 [+1.3, +9.7] | pays |  |
| Mixed Company | +0.37 [+0.23, +0.52] | +6.0 [+2.2, +9.8] | pays |  |
| Wait For It | +0.40 [+0.26, +0.53] | +9.0 [+4.8, +13.2] | pays |  |
| Hold Still | +0.41 [+0.26, +0.55] | +7.0 [+2.9, +11.1] | pays |  |
| Creepy Mask | +0.41 [+0.25, +0.57] | +16.5 [+10.6, +22.4] | pays |  |
| Check the Locks | +0.44 [+0.31, +0.57] | +16.0 [+10.7, +21.3] | pays |  |
| Everybody Back In | +0.44 [+0.29, +0.59] | +11.0 [+5.7, +16.3] | pays |  |
| Lights Out | +0.45 [+0.29, +0.61] | +14.0 [+8.4, +19.6] | pays |  |
| Squeeze In | +0.45 [+0.30, +0.61] | +8.5 [+4.2, +12.8] | pays |  |
| I Bet I Can | +0.46 [+0.29, +0.63] | +6.5 [+2.3, +10.7] | pays |  |
| Double Take | +0.50 [+0.34, +0.66] | +23.5 [+17.1, +29.9] | pays |  |
| The Big Reveal | +0.51 [+0.36, +0.65] | +14.0 [+8.4, +19.6] | pays |  |
| Wall of Sound | +0.51 [+0.35, +0.66] | +7.5 [+3.1, +11.9] | pays |  |
| A Hundred Days | +0.52 [+0.37, +0.67] | +10.0 [+5.6, +14.4] | pays (act 1: raises +0.21 [+0.15, +0.28]) |  |
| The Unboxing | +0.52 [+0.35, +0.70] | +22.5 [+16.1, +28.9] | pays |  |
| Steel Bars | +0.53 [+0.38, +0.68] | +8.0 [+3.7, +12.3] | pays |  |
| Air Horn | +0.54 [+0.38, +0.69] | +18.5 [+12.8, +24.2] | pays |  |
| Read Me the Rules | +0.55 [+0.38, +0.73] | +14.5 [+8.7, +20.3] | pays |  |
| Hype Man | +0.58 [+0.41, +0.74] | +15.0 [+8.8, +21.2] | pays |  |
| Slam the Door | +0.60 [+0.44, +0.76] | +15.0 [+8.8, +21.2] | pays |  |
| Cool Down | +0.60 [+0.45, +0.75] | +11.0 [+6.4, +15.6] | pays |  |
| Louder! | +0.61 [+0.45, +0.77] | +14.5 [+8.5, +20.5] | pays |  |
| Scaffolding | +0.62 [+0.48, +0.76] | +17.0 [+11.4, +22.6] | pays |  |
| Selfie | +0.63 [+0.48, +0.77] | +20.0 [+14.3, +25.7] | pays |  |
| Bump in the Night | +0.65 [+0.49, +0.82] | +16.0 [+9.6, +22.4] | pays |  |
| Last One In | +0.66 [+0.50, +0.81] | +27.0 [+20.1, +33.9] | pays |  |
| Previously On | +0.68 [+0.51, +0.84] | +15.5 [+9.3, +21.7] | pays |  |
| Found You! | +0.69 [+0.52, +0.86] | +25.0 [+18.4, +31.6] | pays |  |
| Jump Scare | +0.78 [+0.59, +0.97] | +26.5 [+19.5, +33.5] | pays |  |
| Turn It Up | +0.78 [+0.61, +0.96] | +25.5 [+18.4, +32.6] | pays |  |
| A Prize Nobody Asked For | +0.84 [+0.68, +1.00] | +26.0 [+19.4, +32.6] | pays |  |
| Crowd Barrier | +0.86 [+0.70, +1.01] | +23.0 [+16.5, +29.5] | pays |  |
| Lean In Hard | +0.87 [+0.71, +1.03] | +24.0 [+17.6, +30.4] | pays |  |
| Take Cover | +1.13 [+0.96, +1.30] | +40.0 [+32.9, +47.1] | pays |  |
| Lean on It | +1.13 [+0.97, +1.30] | +35.5 [+28.4, +42.6] | pays |  |
| Encore | +1.16 [+0.98, +1.35] | +36.5 [+28.9, +44.1] | pays |  |
| You Won a House! | +1.29 [+1.12, +1.47] | +42.0 [+34.9, +49.1] | pays |  |

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

