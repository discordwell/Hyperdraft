# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content de4be12713aad953, engine acefff3bdb7c3b17, players fe123943d6b707d8. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1)): the starter wins 21 of 200; a place costs +0.66 [+0.50, +0.82] fights a run, +8.5 [+4.4, +12.6] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 29 of 200; a place costs +0.54 [+0.41, +0.68] fights a run, +11.0 [+6.4, +15.6] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Double Dare | -0.18 [-0.32, -0.05] | +0.5 [-1.2, +2.2] | dud | it is in the first hand in 38% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +1.4 after, and half the fights are over by turn 2 |
| Rattle the Bars | -0.08 [-0.21, +0.05] | +0.0 [-1.4, +1.4] | dud | it is in the first hand in 38% of fights, about what an even deal gives (42%); it adds +0.5 damage a turn up to turn 2 and -0.3 after, and half the fights are over by turn 2 |
| Never Seen Anything Like It | +0.09 [-0.00, +0.19] | +1.5 [-1.1, +4.1] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +0.4 after, and half the fights are over by turn 2 |
| Go Viral | +0.13 [+0.03, +0.24] | +2.5 [-0.1, +5.1] | pays |  |
| The Crowd Goes Wild | +0.14 [+0.04, +0.24] | +2.5 [-0.1, +5.1] | pays |  |
| Peer Pressure | +0.21 [+0.11, +0.31] | +1.5 [-0.2, +3.2] | pays |  |
| Reaction Shot | +0.27 [+0.18, +0.36] | +0.5 [-0.5, +1.5] | pays |  |
| Megaphone | +0.30 [+0.19, +0.41] | +7.0 [+3.5, +10.5] | pays |  |
| Behind the Bars | +0.33 [+0.21, +0.44] | +4.0 [+0.9, +7.1] | pays |  |
| Make Some Noise! | +0.35 [+0.23, +0.48] | +8.0 [+3.7, +12.3] | pays |  |
| Double Up | +0.42 [+0.32, +0.53] | +2.5 [+0.3, +4.7] | pays |  |
| Double Take | +0.43 [+0.28, +0.58] | +10.5 [+6.0, +15.0] | pays |  |
| Head Count | +0.45 [+0.31, +0.60] | +2.0 [-0.4, +4.4] | pays |  |
| Lights Out | +0.51 [+0.35, +0.67] | +8.5 [+4.2, +12.8] | pays |  |
| Check the Locks | +0.52 [+0.39, +0.64] | +9.5 [+5.2, +13.8] | pays |  |
| Mixed Company | +0.54 [+0.42, +0.66] | +2.5 [+0.3, +4.7] | pays |  |
| Read Me the Rules | +0.55 [+0.38, +0.72] | +6.5 [+2.6, +10.4] | pays |  |
| The Unboxing | +0.55 [+0.39, +0.72] | +12.5 [+7.9, +17.1] | pays |  |
| Everybody Back In | +0.57 [+0.43, +0.71] | +4.0 [+0.6, +7.4] | pays |  |
| Last to Leave | +0.57 [+0.45, +0.69] | +3.5 [+0.9, +6.1] | pays |  |
| Wait For It | +0.59 [+0.47, +0.72] | +5.0 [+2.0, +8.0] | pays |  |
| Air Horn | +0.61 [+0.45, +0.77] | +9.5 [+5.0, +14.0] | pays |  |
| The Big Reveal | +0.64 [+0.49, +0.80] | +7.0 [+3.2, +10.8] | pays |  |
| Hold Still | +0.65 [+0.52, +0.78] | +3.5 [+0.9, +6.1] | pays |  |
| Jump Scare | +0.66 [+0.46, +0.86] | +16.0 [+10.7, +21.3] | pays |  |
| Squeeze In | +0.66 [+0.53, +0.79] | +4.5 [+1.6, +7.4] | pays |  |
| Creepy Mask | +0.68 [+0.53, +0.83] | +11.0 [+6.7, +15.3] | pays |  |
| I Bet I Can | +0.69 [+0.53, +0.86] | +5.0 [+1.7, +8.3] | pays |  |
| Louder! | +0.70 [+0.55, +0.85] | +7.5 [+3.6, +11.4] | pays |  |
| Wall of Sound | +0.74 [+0.60, +0.87] | +5.0 [+2.0, +8.0] | pays |  |
| Last One In | +0.76 [+0.61, +0.90] | +16.5 [+11.3, +21.7] | pays |  |
| A Hundred Days | +0.77 [+0.64, +0.90] | +6.0 [+2.7, +9.3] | pays |  |
| Selfie | +0.77 [+0.62, +0.93] | +13.0 [+8.3, +17.7] | pays |  |
| Hype Man | +0.78 [+0.63, +0.92] | +6.0 [+2.4, +9.6] | pays |  |
| Previously On | +0.79 [+0.64, +0.95] | +12.5 [+7.7, +17.3] | pays |  |
| Found You! | +0.82 [+0.64, +0.99] | +14.5 [+9.2, +19.8] | pays |  |
| Scaffolding | +0.86 [+0.73, +0.99] | +6.5 [+2.8, +10.2] | pays |  |
| Slam the Door | +0.86 [+0.71, +1.01] | +7.0 [+3.2, +10.8] | pays |  |
| Cool Down | +0.87 [+0.73, +1.00] | +6.5 [+3.1, +9.9] | pays |  |
| Bump in the Night | +0.89 [+0.74, +1.05] | +8.0 [+4.0, +12.0] | pays |  |
| Steel Bars | +0.91 [+0.77, +1.05] | +8.5 [+4.6, +12.4] | pays |  |
| Turn It Up | +0.94 [+0.77, +1.10] | +15.5 [+10.3, +20.7] | pays |  |
| A Prize Nobody Asked For | +1.07 [+0.93, +1.22] | +16.5 [+11.3, +21.7] | pays |  |
| Crowd Barrier | +1.32 [+1.16, +1.48] | +22.5 [+16.7, +28.3] | pays |  |
| Lean In Hard | +1.35 [+1.19, +1.51] | +25.0 [+19.0, +31.0] | pays |  |
| Encore | +1.38 [+1.17, +1.59] | +25.0 [+18.7, +31.3] | pays |  |
| Take Cover | +1.41 [+1.24, +1.57] | +22.5 [+16.5, +28.5] | pays |  |
| Lean on It | +1.59 [+1.41, +1.76] | +35.5 [+28.7, +42.3] | pays |  |
| You Won a House! | +1.62 [+1.43, +1.80] | +28.0 [+21.8, +34.2] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Double Dare | -0.12 [-0.23, -0.00] | -1.0 [-3.4, +1.4] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 2 and -0.5 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (2 more than with the dead card) |
| Rattle the Bars | -0.11 [-0.23, +0.01] | -2.5 [-4.7, -0.3] | dud | it is in the first hand in 40% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 2 and -1.2 after, and half the fights are over by turn 2; its extra lost runs fall in act 1 (5 more than with the dead card) |
| Never Seen Anything Like It | +0.09 [-0.00, +0.18] | +2.5 [-0.1, +5.1] | dud | it is in the first hand in 40% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 2 and +0.3 after, and half the fights are over by turn 2 |
| Go Viral | +0.12 [+0.02, +0.21] | +5.0 [+1.7, +8.3] | pays |  |
| The Crowd Goes Wild | +0.12 [+0.02, +0.22] | +3.0 [-0.7, +6.7] | pays (act 1: raises +0.04 [+0.00, +0.09]) |  |
| Peer Pressure | +0.13 [+0.04, +0.22] | +4.0 [+0.9, +7.1] | pays |  |
| Megaphone | +0.18 [+0.08, +0.28] | +2.0 [-0.4, +4.4] | pays (act 1: raises +0.07 [+0.02, +0.13]) |  |
| Reaction Shot | +0.19 [+0.11, +0.26] | +2.5 [+0.3, +4.7] | pays |  |
| Make Some Noise! | +0.27 [+0.16, +0.38] | +8.0 [+3.7, +12.3] | pays |  |
| Behind the Bars | +0.28 [+0.20, +0.36] | +7.5 [+3.8, +11.2] | pays |  |
| Head Count | +0.32 [+0.19, +0.44] | +4.0 [+0.9, +7.1] | pays |  |
| Double Up | +0.33 [+0.24, +0.42] | +8.0 [+4.2, +11.8] | pays |  |
| The Unboxing | +0.33 [+0.20, +0.47] | +11.5 [+7.1, +15.9] | pays |  |
| Wait For It | +0.36 [+0.27, +0.46] | +6.0 [+2.7, +9.3] | pays |  |
| Lights Out | +0.38 [+0.25, +0.51] | +12.0 [+7.5, +16.5] | pays |  |
| Double Take | +0.38 [+0.25, +0.52] | +11.5 [+6.9, +16.1] | pays |  |
| Mixed Company | +0.39 [+0.29, +0.48] | +7.0 [+3.5, +10.5] | pays |  |
| Creepy Mask | +0.39 [+0.26, +0.52] | +12.0 [+7.3, +16.7] | pays |  |
| Check the Locks | +0.40 [+0.29, +0.50] | +15.0 [+9.8, +20.2] | pays |  |
| Everybody Back In | +0.40 [+0.27, +0.52] | +7.0 [+2.9, +11.1] | pays |  |
| Last to Leave | +0.41 [+0.31, +0.51] | +7.0 [+3.5, +10.5] | pays |  |
| Air Horn | +0.44 [+0.30, +0.57] | +15.5 [+10.5, +20.5] | pays |  |
| Jump Scare | +0.47 [+0.32, +0.61] | +18.5 [+13.1, +23.9] | pays |  |
| Squeeze In | +0.47 [+0.36, +0.58] | +9.0 [+5.0, +13.0] | pays |  |
| The Big Reveal | +0.48 [+0.36, +0.60] | +9.0 [+4.8, +13.2] | pays |  |
| Read Me the Rules | +0.48 [+0.35, +0.61] | +10.5 [+5.8, +15.2] | pays |  |
| I Bet I Can | +0.48 [+0.36, +0.61] | +9.0 [+4.6, +13.4] | pays |  |
| Hold Still | +0.51 [+0.40, +0.61] | +10.5 [+6.2, +14.8] | pays |  |
| Hype Man | +0.54 [+0.42, +0.67] | +10.5 [+6.0, +15.0] | pays |  |
| Found You! | +0.54 [+0.42, +0.67] | +19.5 [+13.8, +25.2] | pays |  |
| A Hundred Days | +0.55 [+0.44, +0.66] | +10.5 [+6.0, +15.0] | pays (act 1: raises +0.20 [+0.13, +0.26]) |  |
| Cool Down | +0.56 [+0.44, +0.67] | +8.5 [+4.6, +12.4] | pays |  |
| Wall of Sound | +0.56 [+0.45, +0.68] | +10.5 [+6.2, +14.8] | pays |  |
| Louder! | +0.57 [+0.44, +0.71] | +11.5 [+6.9, +16.1] | pays |  |
| Last One In | +0.58 [+0.45, +0.71] | +18.0 [+12.7, +23.3] | pays |  |
| Slam the Door | +0.59 [+0.47, +0.72] | +12.0 [+7.3, +16.7] | pays |  |
| Previously On | +0.62 [+0.48, +0.75] | +15.5 [+10.3, +20.7] | pays |  |
| Selfie | +0.63 [+0.49, +0.76] | +19.5 [+14.0, +25.0] | pays |  |
| Bump in the Night | +0.65 [+0.52, +0.78] | +13.0 [+8.1, +17.9] | pays |  |
| Scaffolding | +0.66 [+0.54, +0.78] | +14.0 [+9.0, +19.0] | pays |  |
| Steel Bars | +0.66 [+0.55, +0.78] | +14.0 [+9.2, +18.8] | pays |  |
| Turn It Up | +0.68 [+0.54, +0.82] | +19.0 [+13.5, +24.5] | pays |  |
| A Prize Nobody Asked For | +0.73 [+0.61, +0.85] | +20.5 [+14.9, +26.1] | pays |  |
| Take Cover | +0.79 [+0.65, +0.92] | +16.5 [+11.2, +21.8] | pays |  |
| Crowd Barrier | +0.88 [+0.76, +1.01] | +24.0 [+18.1, +29.9] | pays |  |
| Lean In Hard | +0.92 [+0.80, +1.04] | +26.5 [+20.4, +32.6] | pays |  |
| Lean on It | +0.93 [+0.81, +1.06] | +22.0 [+16.2, +27.8] | pays |  |
| You Won a House! | +0.97 [+0.83, +1.12] | +27.0 [+20.8, +33.2] | pays |  |
| Encore | +0.98 [+0.84, +1.13] | +30.0 [+23.6, +36.4] | pays |  |

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

