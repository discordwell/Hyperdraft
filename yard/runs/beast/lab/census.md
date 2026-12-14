# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content c83523d01f5cdd09, engine ce92965b03927564, players fecf52c2d63d5dd2. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 97 of 200; a place costs +1.22 [+1.04, +1.40] fights a run, +30.5 [+23.7, +37.3] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 42 of 200; a place costs +0.65 [+0.48, +0.81] fights a run, +16.5 [+10.8, +22.2] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| The Big Reveal | +0.05 [-0.02, +0.13] | +1.5 [-1.8, +4.8] | grown | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.2 damage a turn up to turn 2 and -0.5 after, and half the fights are over by turn 2 |
| Cool Down | +0.06 [-0.02, +0.14] | +1.0 [-2.1, +4.1] | grown | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 2 and -0.3 after, and half the fights are over by turn 2 |
| Double Dare | +0.09 [-0.05, +0.23] | +1.5 [-3.4, +6.4] | dud | it is in the first hand in 38% of fights, about what an even deal gives (42%); it adds +0.7 damage a turn up to turn 2 and +0.1 after, and half the fights are over by turn 2 |
| Peer Pressure | +0.24 [+0.12, +0.36] | -1.0 [-4.4, +2.4] | pays |  |
| Never Seen Anything Like It | +0.27 [+0.16, +0.39] | +8.0 [+3.1, +12.9] | pays |  |
| Megaphone | +0.31 [+0.19, +0.43] | +11.5 [+6.3, +16.7] | pays |  |
| The Crowd Goes Wild | +0.35 [+0.24, +0.47] | +12.5 [+7.3, +17.7] | pays |  |
| Reaction Shot | +0.36 [+0.23, +0.50] | +3.0 [-1.1, +7.1] | pays |  |
| Go Viral | +0.39 [+0.27, +0.51] | +14.5 [+9.2, +19.8] | pays |  |
| Double Up | +0.44 [+0.31, +0.56] | +8.0 [+3.5, +12.5] | pays |  |
| Rattle the Bars | +0.45 [+0.28, +0.63] | +12.0 [+6.0, +18.0] | pays |  |
| Turn It Up | +0.47 [+0.34, +0.59] | +22.0 [+16.1, +27.9] | pays |  |
| Make Some Noise! | +0.53 [+0.38, +0.69] | +17.5 [+11.9, +23.1] | pays |  |
| Behind the Bars | +0.67 [+0.54, +0.80] | +22.0 [+16.2, +27.8] | pays |  |
| Everybody Back In | +0.67 [+0.50, +0.84] | +19.0 [+13.0, +25.0] | pays |  |
| Mixed Company | +0.68 [+0.51, +0.84] | +12.0 [+6.9, +17.1] | pays |  |
| Last to Leave | +0.71 [+0.54, +0.87] | +15.5 [+10.1, +20.9] | pays |  |
| Wait For It | +0.76 [+0.60, +0.91] | +20.5 [+14.2, +26.8] | pays |  |
| Head Count | +0.78 [+0.60, +0.96] | +15.0 [+8.7, +21.3] | pays |  |
| Creepy Mask | +0.80 [+0.63, +0.96] | +27.0 [+20.4, +33.6] | pays |  |
| The Unboxing | +0.80 [+0.62, +0.98] | +25.0 [+18.1, +31.9] | pays |  |
| Check the Locks | +0.84 [+0.69, +0.98] | +25.5 [+19.1, +31.9] | pays |  |
| Hold Still | +0.85 [+0.67, +1.02] | +17.5 [+11.9, +23.1] | pays |  |
| Air Horn | +0.85 [+0.64, +1.06] | +25.5 [+18.6, +32.4] | pays |  |
| Louder! | +0.85 [+0.67, +1.04] | +25.5 [+18.7, +32.3] | pays |  |
| Squeeze In | +0.88 [+0.70, +1.06] | +19.0 [+13.0, +25.0] | pays |  |
| Wall of Sound | +0.90 [+0.72, +1.07] | +19.5 [+13.7, +25.3] | pays |  |
| Bump in the Night | +0.90 [+0.73, +1.08] | +21.5 [+15.0, +28.0] | pays |  |
| Steel Bars | +0.93 [+0.75, +1.10] | +21.5 [+15.6, +27.4] | pays |  |
| Double Take | +0.93 [+0.75, +1.11] | +33.5 [+26.4, +40.6] | pays |  |
| Read Me the Rules | +0.93 [+0.71, +1.14] | +27.5 [+20.0, +35.0] | pays |  |
| Last One In | +0.97 [+0.79, +1.14] | +32.0 [+24.9, +39.1] | pays |  |
| A Hundred Days | +0.98 [+0.81, +1.16] | +21.0 [+15.0, +27.0] | pays |  |
| Scaffolding | +1.02 [+0.86, +1.18] | +23.0 [+17.0, +29.0] | pays |  |
| Crowd Barrier | +1.03 [+0.86, +1.20] | +26.0 [+19.9, +32.1] | pays |  |
| Found You! | +1.04 [+0.85, +1.24] | +34.0 [+26.5, +41.5] | pays |  |
| Jump Scare | +1.05 [+0.83, +1.27] | +38.0 [+31.1, +44.9] | pays |  |
| I Bet I Can | +1.09 [+0.89, +1.29] | +26.5 [+19.8, +33.2] | pays |  |
| Lights Out | +1.10 [+0.90, +1.30] | +38.0 [+31.0, +45.0] | pays |  |
| Selfie | +1.12 [+0.95, +1.29] | +34.0 [+26.9, +41.1] | pays |  |
| Previously On | +1.16 [+0.98, +1.34] | +32.0 [+25.1, +38.9] | pays |  |
| Hype Man | +1.16 [+0.97, +1.36] | +35.5 [+28.4, +42.6] | pays |  |
| Slam the Door | +1.22 [+1.02, +1.43] | +37.0 [+29.9, +44.1] | pays |  |
| A Prize Nobody Asked For | +1.29 [+1.13, +1.45] | +40.0 [+33.1, +46.9] | pays |  |
| Lean In Hard | +1.47 [+1.27, +1.67] | +41.0 [+33.9, +48.1] | pays |  |
| Take Cover | +1.58 [+1.39, +1.76] | +52.5 [+45.4, +59.6] | pays |  |
| You Won a House! | +1.63 [+1.41, +1.86] | +51.5 [+44.0, +59.0] | pays |  |
| Encore | +1.71 [+1.48, +1.93] | +52.5 [+45.3, +59.7] | pays |  |
| Lean on It | +1.71 [+1.52, +1.90] | +52.0 [+44.8, +59.2] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Peer Pressure | +0.05 [-0.06, +0.15] | +0.0 [-2.4, +2.4] | dud | it is in the first hand in 40% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +0.0 after, and half the fights are over by turn 2 |
| Double Dare | +0.08 [-0.05, +0.22] | +2.0 [-1.7, +5.7] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 2 and +1.4 after, and half the fights are over by turn 2 |
| Never Seen Anything Like It | +0.11 [-0.01, +0.23] | +3.5 [-0.3, +7.3] | pays |  |
| Reaction Shot | +0.14 [+0.03, +0.24] | +1.5 [-0.7, +3.7] | pays |  |
| Go Viral | +0.21 [+0.08, +0.33] | +6.0 [+1.5, +10.5] | pays (act 1: raises +0.07 [+0.01, +0.12]) |  |
| Double Up | +0.24 [+0.11, +0.37] | +3.0 [+0.3, +5.7] | pays |  |
| Megaphone | +0.25 [+0.12, +0.37] | +7.0 [+2.5, +11.5] | pays (act 1: raises +0.09 [+0.02, +0.15]) |  |
| The Crowd Goes Wild | +0.25 [+0.13, +0.37] | +7.0 [+2.3, +11.7] | pays (act 1: raises +0.06 [+0.01, +0.11]) |  |
| Behind the Bars | +0.31 [+0.19, +0.43] | +12.0 [+7.1, +16.9] | pays |  |
| Make Some Noise! | +0.32 [+0.18, +0.45] | +13.0 [+7.4, +18.6] | pays |  |
| Last to Leave | +0.34 [+0.20, +0.47] | +6.0 [+2.4, +9.6] | pays |  |
| Rattle the Bars | +0.39 [+0.24, +0.55] | +7.5 [+3.3, +11.7] | pays |  |
| Mixed Company | +0.40 [+0.26, +0.54] | +6.5 [+3.1, +9.9] | pays |  |
| Head Count | +0.41 [+0.26, +0.56] | +7.0 [+2.9, +11.1] | pays |  |
| Wait For It | +0.41 [+0.28, +0.54] | +9.5 [+5.2, +13.8] | pays |  |
| Creepy Mask | +0.42 [+0.27, +0.58] | +16.5 [+10.8, +22.2] | pays |  |
| Hold Still | +0.45 [+0.31, +0.60] | +8.0 [+4.2, +11.8] | pays |  |
| Everybody Back In | +0.46 [+0.32, +0.61] | +12.0 [+6.7, +17.3] | pays |  |
| Check the Locks | +0.47 [+0.34, +0.60] | +17.5 [+12.0, +23.0] | pays |  |
| Squeeze In | +0.48 [+0.33, +0.62] | +8.5 [+4.6, +12.4] | pays |  |
| Lights Out | +0.48 [+0.32, +0.63] | +15.0 [+9.5, +20.5] | pays |  |
| I Bet I Can | +0.48 [+0.31, +0.64] | +7.5 [+3.6, +11.4] | pays |  |
| Double Take | +0.51 [+0.35, +0.67] | +23.0 [+16.7, +29.3] | pays |  |
| The Big Reveal | +0.52 [+0.37, +0.67] | +14.5 [+9.0, +20.0] | pays |  |
| A Hundred Days | +0.54 [+0.40, +0.68] | +9.5 [+5.4, +13.6] | pays (act 1: raises +0.22 [+0.16, +0.28]) |  |
| Wall of Sound | +0.55 [+0.39, +0.70] | +9.0 [+4.8, +13.2] | pays |  |
| Steel Bars | +0.57 [+0.42, +0.72] | +9.0 [+4.8, +13.2] | pays |  |
| The Unboxing | +0.58 [+0.41, +0.75] | +25.0 [+18.5, +31.5] | pays |  |
| Read Me the Rules | +0.60 [+0.43, +0.77] | +16.5 [+10.8, +22.2] | pays |  |
| Louder! | +0.61 [+0.46, +0.77] | +14.5 [+8.7, +20.3] | pays |  |
| Air Horn | +0.62 [+0.47, +0.78] | +20.5 [+14.1, +26.9] | pays |  |
| Cool Down | +0.62 [+0.48, +0.77] | +10.5 [+5.8, +15.2] | pays |  |
| Hype Man | +0.63 [+0.48, +0.78] | +18.0 [+11.7, +24.3] | pays |  |
| Selfie | +0.64 [+0.50, +0.78] | +20.5 [+14.7, +26.3] | pays |  |
| Slam the Door | +0.65 [+0.50, +0.80] | +18.0 [+12.0, +24.0] | pays |  |
| Scaffolding | +0.65 [+0.51, +0.79] | +18.0 [+12.5, +23.5] | pays |  |
| Last One In | +0.67 [+0.52, +0.82] | +27.0 [+20.2, +33.8] | pays |  |
| Bump in the Night | +0.68 [+0.53, +0.84] | +18.0 [+11.7, +24.3] | pays |  |
| Found You! | +0.70 [+0.53, +0.88] | +25.5 [+19.0, +32.0] | pays |  |
| Previously On | +0.73 [+0.57, +0.89] | +17.0 [+11.1, +22.9] | pays |  |
| Turn It Up | +0.79 [+0.64, +0.94] | +32.5 [+25.4, +39.6] | pays |  |
| Jump Scare | +0.82 [+0.63, +1.00] | +27.5 [+20.6, +34.4] | pays |  |
| Crowd Barrier | +0.86 [+0.71, +1.01] | +22.5 [+16.2, +28.8] | pays |  |
| A Prize Nobody Asked For | +0.88 [+0.72, +1.04] | +28.5 [+21.8, +35.2] | pays |  |
| Lean In Hard | +0.92 [+0.76, +1.07] | +26.5 [+20.1, +32.9] | pays |  |
| Take Cover | +1.15 [+0.98, +1.31] | +41.0 [+34.0, +48.0] | pays |  |
| Lean on It | +1.16 [+1.00, +1.33] | +36.5 [+29.5, +43.5] | pays |  |
| Encore | +1.19 [+1.00, +1.37] | +37.0 [+29.7, +44.3] | pays |  |
| You Won a House! | +1.31 [+1.14, +1.48] | +42.0 [+34.9, +49.1] | pays |  |

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

None.

## Rules that deal cards first

No module reordered the draw pile before a first hand.

