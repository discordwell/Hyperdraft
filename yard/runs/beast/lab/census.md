# The dud census: beast

hard, 200 runs an arm on dev seeds from 0, paired by seed; content 3a04fda60f285b64, engine bb65e7cfdb8d698c, players 193a3df37ed52d01. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 124 arms made on this content: the engine changed (ce92965b03927564 to bb65e7cfdb8d698c)

## The players and the price of a place

- strongest (the ladder's search rung: the one-turn search on the prior run policy, a module's act between fights chosen by rollouts (--bot p4 --policy prior --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1)): the starter wins 60 of 200; a place costs +0.97 [+0.82, +1.13] fights a run, +23.0 [+16.8, +29.2] points of runs won; 0 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 85 of 200; a place costs +0.53 [+0.38, +0.69] fights a run, +21.0 [+14.4, +27.6] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: show (Turn It Up, Hype Man, Wait For It, Double Dare, The Unboxing, Crowd Barrier, The Big Reveal, Cool Down); volume (Encore, Jump Scare, Lights Out, Louder!, Air Horn, Wall of Sound, Make Some Noise!).

## strongest

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Cool Down | +0.04 [+0.00, +0.08] | +1.0 [-1.0, +3.0] | partners | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds -0.0 damage a turn up to turn 2 and +0.3 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.57 [+0.41, +0.74] |
| Make Some Noise! | +0.06 [-0.03, +0.15] | +2.0 [-1.1, +5.1] | partners | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.4 damage a turn up to turn 2 and -0.1 after, and half the fights are over by turn 2; in the deck of its route volume it pays +0.12 [-0.04, +0.29] |
| The Big Reveal | +0.06 [+0.02, +0.11] | +2.5 [-0.1, +5.1] | partners | it is in the first hand in 37% of fights, about what an even deal gives (42%); it adds +0.2 damage a turn up to turn 2 and +0.4 after, and half the fights are over by turn 2; in the deck of its route show it pays +0.12 [-0.07, +0.32] |
| Never Seen Anything Like It | +0.08 [+0.01, +0.16] | +3.0 [+0.3, +5.7] | pays |  |
| The Crowd Goes Wild | +0.11 [+0.02, +0.19] | +3.5 [+0.3, +6.7] | pays |  |
| Go Viral | +0.12 [+0.03, +0.20] | +3.5 [+0.3, +6.7] | pays |  |
| Megaphone | +0.13 [+0.05, +0.21] | +6.0 [+2.4, +9.6] | pays |  |
| Double Dare | +0.18 [+0.06, +0.30] | +3.0 [-0.4, +6.4] | pays |  |
| Peer Pressure | +0.19 [+0.08, +0.30] | +2.0 [-1.1, +5.1] | pays |  |
| Reaction Shot | +0.20 [+0.12, +0.28] | +1.5 [-0.7, +3.7] | pays |  |
| Turn It Up | +0.27 [+0.17, +0.37] | +12.5 [+7.7, +17.3] | pays |  |
| Double Up | +0.32 [+0.23, +0.41] | +6.0 [+2.7, +9.3] | pays |  |
| Rattle the Bars | +0.45 [+0.32, +0.59] | +8.0 [+3.7, +12.3] | pays |  |
| Everybody Back In | +0.47 [+0.33, +0.60] | +12.5 [+7.5, +17.5] | pays |  |
| Last to Leave | +0.47 [+0.35, +0.59] | +9.0 [+4.8, +13.2] | pays |  |
| Head Count | +0.52 [+0.37, +0.66] | +7.5 [+3.1, +11.9] | pays |  |
| Mixed Company | +0.55 [+0.42, +0.67] | +9.0 [+5.0, +13.0] | pays |  |
| Hold Still | +0.57 [+0.44, +0.70] | +9.0 [+5.0, +13.0] | pays |  |
| Wall of Sound | +0.57 [+0.45, +0.70] | +9.5 [+5.4, +13.6] | pays |  |
| Behind the Bars | +0.58 [+0.47, +0.69] | +15.5 [+10.5, +20.5] | pays |  |
| Wait For It | +0.63 [+0.52, +0.73] | +16.0 [+10.5, +21.5] | pays |  |
| A Hundred Days | +0.68 [+0.55, +0.81] | +14.0 [+9.0, +19.0] | pays (act 1: raises +0.17 [+0.08, +0.27]) |  |
| Squeeze In | +0.70 [+0.56, +0.83] | +14.0 [+9.2, +18.8] | pays |  |
| Steel Bars | +0.73 [+0.59, +0.87] | +14.5 [+9.6, +19.4] | pays |  |
| Scaffolding | +0.74 [+0.60, +0.87] | +18.0 [+12.7, +23.3] | pays |  |
| I Bet I Can | +0.76 [+0.61, +0.91] | +11.5 [+6.5, +16.5] | pays |  |
| Check the Locks | +0.80 [+0.68, +0.92] | +27.5 [+21.3, +33.7] | pays |  |
| Read Me the Rules | +0.81 [+0.66, +0.97] | +21.5 [+15.3, +27.7] | pays |  |
| Crowd Barrier | +0.88 [+0.75, +1.02] | +27.0 [+20.8, +33.2] | pays |  |
| Previously On | +0.91 [+0.76, +1.06] | +24.0 [+17.7, +30.3] | pays |  |
| Hype Man | +0.92 [+0.78, +1.05] | +22.0 [+16.1, +27.9] | pays |  |
| Bump in the Night | +0.92 [+0.78, +1.06] | +19.5 [+13.5, +25.5] | pays |  |
| Air Horn | +0.92 [+0.78, +1.06] | +19.5 [+13.5, +25.5] | pays |  |
| The Unboxing | +0.93 [+0.78, +1.07] | +30.0 [+23.3, +36.7] | pays |  |
| Lights Out | +0.93 [+0.79, +1.07] | +28.5 [+22.1, +34.9] | pays |  |
| Louder! | +0.95 [+0.81, +1.09] | +25.0 [+18.7, +31.3] | pays |  |
| Slam the Door | +0.96 [+0.82, +1.10] | +22.0 [+16.1, +27.9] | pays |  |
| Creepy Mask | +0.96 [+0.83, +1.10] | +33.0 [+26.3, +39.7] | pays |  |
| Double Take | +1.05 [+0.90, +1.20] | +37.0 [+30.0, +44.0] | pays |  |
| Last One In | +1.08 [+0.94, +1.21] | +37.5 [+30.6, +44.4] | pays |  |
| Jump Scare | +1.14 [+0.96, +1.32] | +43.5 [+36.5, +50.5] | pays |  |
| Selfie | +1.14 [+1.00, +1.29] | +35.5 [+28.7, +42.3] | pays |  |
| Found You! | +1.15 [+1.00, +1.30] | +37.5 [+30.8, +44.2] | pays |  |
| A Prize Nobody Asked For | +1.19 [+1.07, +1.31] | +39.0 [+32.1, +45.9] | pays |  |
| Lean In Hard | +1.31 [+1.16, +1.46] | +35.0 [+28.1, +41.9] | pays |  |
| Lean on It | +1.36 [+1.21, +1.51] | +37.5 [+30.5, +44.5] | pays |  |
| Take Cover | +1.37 [+1.22, +1.51] | +40.5 [+33.4, +47.6] | pays |  |
| Encore | +1.51 [+1.34, +1.68] | +48.0 [+41.1, +54.9] | pays |  |
| You Won a House! | +1.59 [+1.42, +1.76] | +53.0 [+45.9, +60.1] | pays |  |

## expert

| Card | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|
| Double Dare | -0.05 [-0.18, +0.08] | +1.5 [-3.0, +6.0] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and +0.4 after, and half the fights are over by turn 2 |
| Never Seen Anything Like It | +0.04 [-0.06, +0.15] | +5.0 [-0.2, +10.2] | unread | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.2 damage a turn up to turn 2 and +0.3 after, and half the fights are over by turn 2; it grows with a count, and no route deck the census was given holds it: where it is meant to pay was not read |
| Peer Pressure | +0.05 [-0.06, +0.16] | +2.0 [-2.4, +6.4] | unread | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.3 damage a turn up to turn 2 and -0.5 after, and half the fights are over by turn 2; it grows with a count, and no route deck the census was given holds it: where it is meant to pay was not read |
| Make Some Noise! | +0.07 [-0.05, +0.19] | +5.0 [-0.9, +10.9] | dud | it is in the first hand in 39% of fights, about what an even deal gives (42%); it adds +0.1 damage a turn up to turn 2 and +0.1 after, and half the fights are over by turn 2 |
| Reaction Shot | +0.11 [-0.00, +0.22] | +2.5 [-0.7, +5.7] | pays |  |
| Megaphone | +0.13 [+0.02, +0.23] | +8.0 [+2.9, +13.1] | pays |  |
| Rattle the Bars | +0.15 [+0.00, +0.29] | +4.5 [-0.6, +9.6] | pays |  |
| Go Viral | +0.15 [+0.03, +0.27] | +10.0 [+4.3, +15.7] | pays |  |
| The Crowd Goes Wild | +0.16 [+0.04, +0.28] | +8.5 [+3.0, +14.0] | pays |  |
| Double Up | +0.27 [+0.14, +0.40] | +10.5 [+5.8, +15.2] | pays |  |
| Head Count | +0.28 [+0.14, +0.41] | +11.0 [+5.1, +16.9] | pays |  |
| Behind the Bars | +0.28 [+0.17, +0.40] | +11.5 [+6.1, +16.9] | pays |  |
| The Unboxing | +0.30 [+0.15, +0.44] | +17.5 [+11.2, +23.8] | pays |  |
| Last to Leave | +0.31 [+0.18, +0.44] | +12.5 [+7.7, +17.3] | pays |  |
| I Bet I Can | +0.33 [+0.18, +0.48] | +15.5 [+9.3, +21.7] | pays |  |
| Mixed Company | +0.34 [+0.20, +0.48] | +13.5 [+8.0, +19.0] | pays |  |
| Lights Out | +0.37 [+0.22, +0.53] | +17.0 [+10.5, +23.5] | pays |  |
| Double Take | +0.39 [+0.25, +0.53] | +20.0 [+13.1, +26.9] | pays |  |
| Louder! | +0.39 [+0.25, +0.53] | +16.0 [+9.6, +22.4] | pays |  |
| Creepy Mask | +0.42 [+0.28, +0.56] | +21.0 [+14.5, +27.5] | pays |  |
| Wait For It | +0.42 [+0.28, +0.56] | +15.5 [+9.4, +21.6] | pays |  |
| The Big Reveal | +0.42 [+0.28, +0.57] | +15.5 [+9.0, +22.0] | pays |  |
| Everybody Back In | +0.43 [+0.29, +0.56] | +19.5 [+13.5, +25.5] | pays |  |
| Hold Still | +0.43 [+0.29, +0.57] | +17.0 [+11.1, +22.9] | pays |  |
| Found You! | +0.44 [+0.27, +0.61] | +19.5 [+12.7, +26.3] | pays |  |
| Check the Locks | +0.47 [+0.34, +0.59] | +21.5 [+15.3, +27.7] | pays |  |
| Wall of Sound | +0.47 [+0.33, +0.61] | +16.0 [+10.0, +22.0] | pays |  |
| Read Me the Rules | +0.50 [+0.34, +0.65] | +22.0 [+14.6, +29.4] | pays |  |
| Hype Man | +0.51 [+0.37, +0.66] | +18.5 [+11.7, +25.3] | pays |  |
| Last One In | +0.52 [+0.38, +0.66] | +24.5 [+17.5, +31.5] | pays |  |
| Jump Scare | +0.53 [+0.36, +0.71] | +23.0 [+16.5, +29.5] | pays |  |
| Slam the Door | +0.58 [+0.42, +0.73] | +20.5 [+13.4, +27.6] | pays |  |
| A Hundred Days | +0.59 [+0.45, +0.72] | +24.5 [+18.4, +30.6] | pays (act 1: raises +0.39 [+0.24, +0.54]) |  |
| Squeeze In | +0.59 [+0.45, +0.73] | +24.5 [+18.2, +30.8] | pays |  |
| Bump in the Night | +0.59 [+0.45, +0.73] | +22.0 [+15.2, +28.8] | pays |  |
| Air Horn | +0.59 [+0.45, +0.73] | +22.0 [+15.2, +28.8] | pays |  |
| Selfie | +0.61 [+0.47, +0.74] | +26.5 [+20.1, +32.9] | pays |  |
| Steel Bars | +0.62 [+0.46, +0.77] | +25.0 [+18.4, +31.6] | pays |  |
| Previously On | +0.63 [+0.48, +0.79] | +25.0 [+18.1, +31.9] | pays |  |
| Cool Down | +0.68 [+0.55, +0.81] | +22.0 [+16.1, +27.9] | pays |  |
| Turn It Up | +0.75 [+0.61, +0.90] | +33.0 [+25.6, +40.4] | pays |  |
| Scaffolding | +0.77 [+0.61, +0.93] | +37.0 [+29.7, +44.3] | pays |  |
| A Prize Nobody Asked For | +0.83 [+0.70, +0.96] | +35.0 [+28.1, +41.9] | pays |  |
| Crowd Barrier | +0.84 [+0.69, +0.99] | +37.0 [+30.1, +43.9] | pays |  |
| Lean In Hard | +0.98 [+0.84, +1.11] | +41.0 [+34.2, +47.8] | pays |  |
| Take Cover | +0.98 [+0.82, +1.13] | +39.0 [+31.8, +46.2] | pays |  |
| Lean on It | +1.00 [+0.85, +1.15] | +40.0 [+32.9, +47.1] | pays |  |
| Encore | +1.04 [+0.86, +1.22] | +42.5 [+35.1, +49.9] | pays |  |
| You Won a House! | +1.13 [+0.97, +1.29] | +43.5 [+36.5, +50.5] | pays |  |

## A card whose pay changes sign between the players

- Double Dare: +0.18 [+0.06, +0.30] and -0.05 [-0.18, +0.08]

## Cards that play the same in every run

- Bump in the Night, Air Horn: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

No module reordered the draw pile before a first hand.

