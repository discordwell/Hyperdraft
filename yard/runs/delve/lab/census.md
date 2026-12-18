# The dud census: delve

hard, 200 runs an arm on dev seeds from 0, paired by seed; content d366372f35629b86, engine 9f6f288c3c6c6ff9, players 61b1aacd0e0e7d8c. Pay is in fights a run (fights won and the health left as a share of the most), beside runs won in points. A card fails when its pay is not above 0.1 (census.pay-line), unless it feeds the run (LN81).

## How these readings were made

- census: all 376 arms made on this content: the engine changed (79c2c6a8ed8fb392 to 9f6f288c3c6c6ff9)

## How far it went

1 passes this start, 10 runs an arm first and up to 200; 4.073 of 4 thread-hours spent; it ended at the budget, 319 arms not settled: read as far as their runs go, listed for tuning and faulted nowhere.

## The players and the price of a place

- strongest (the ladder's reference rung: the search with this game's leaf and its fitted drafter: the reference, a module's act between fights chosen by rollouts (--bot p4 --policy games/delve/players/run-policy.json --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --max-steps 50000)): the starter wins 0 of 10; a place costs +1.60 [+0.12, +3.08] fights a run, +0.0 [+0.0, +0.0] points of runs won; 2 runs of all its arms stalled (scored as they stood)
- expert (the shipped expert: the search at its own beam on the sim's run policy): the starter wins 0 of 0; a place costs +0.00 [-Infinity, +Infinity] fights a run, +0.0 [-Infinity, +Infinity] points of runs won; 0 runs of all its arms stalled (scored as they stood)

The starter's engine as the modules state it: none.

The decks a card is meant for (LN79), each the starter and its route's cards: cairn (Drive Home, Drive Home, Cairn, Cairn, Waymark, Standing Stone, Heaped Cairn, Guide Stone, Capstone, Set the Foot, Landslide, Counting Stones, Stand Behind the Stones, Spit on Your Hands, Swing Through); mason (Raise the Fold, Drystone Wall, Drystone Wall, Turf Wall, Gate Hurdle, Rampart, Buttress, Gatepost, Raise a Course, Staggered Stones, Rebuild, Topple, Behind the Wall, Set a Prop); edge (Temper, Hammer, Anvil, Crowbar, Hone, Draw the Edge, Edge on Edge, Keld's Heirloom, Keld's Mark); lamplight (Light the Room, Mirror Stone, Lampstone, Glowworm Jar, Glowworm Jar, Moonstone, Lamp Niche, Lamp in the Eyes, Lamp in the Eyes, Dazzle, Bright as Day, Cast the Light, Night Eyes); lode (Burst the Vein, Burst the Vein, Mother Lode, Hammer and Gad, Auger, Follow the Vein, Dowsing, Ore Cart, Deep Echo, Tailings Heap, Struck Lode, Shake Loose, Muffle, Pay Dirt); quarry (Wedge, Wedge, Wedge, Feather and Plug, Feather and Plug, Run the Crack, Split the Stone, Shatter, Quarryman's Bar, Brittle Ground, Fault Line, Plug Drill, Hold the Split, Swing Through); delve_buttress + delve_fold + delve_raisecourse (Buttress, Raise the Fold, Raise a Course, Rampart, Turf Wall); delve_capstone + delve_drive + delve_landslide (Capstone, Drive Home, Landslide, Guide Stone, Heaped Cairn, Set a Prop, Spit on Your Hands); delve_lightroom (Light the Room, Glowworm Jar, Mirror Stone, Moonstone); delve_burst + delve_lode (Burst the Vein, Struck Lode, Find the Grain, Spit on Your Hands); delve_weakspot (Every Weak Spot, Moonstone, Sap).

## strongest

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Moonstone | 10 | -2.70 [-4.48, -0.92] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 63% of fights where an even deal gives 52%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds -7.8 damage a turn up to turn 7 and -4.3 after, and half the fights are over by turn 7; in the deck of its route lamplight it pays +0.00 [-Infinity, +Infinity]; in the deck of its route delve_lightroom it pays +0.00 [-Infinity, +Infinity]; in the deck of its route delve_weakspot it pays +0.00 [-Infinity, +Infinity] |
| Light the Room | 10 | -2.30 [-3.50, -1.10] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 45% of fights, about what an even deal gives (50%); it adds -5.3 damage a turn up to turn 7 and -2.7 after, and half the fights are over by turn 7; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route lamplight it pays +0.00 [-Infinity, +Infinity]; in the deck of its route delve_lightroom it pays +0.00 [-Infinity, +Infinity] |
| Dowsing | 10 | -2.20 [-3.39, -1.01] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (50%); it adds -6.2 damage a turn up to turn 7 and -4.2 after, and half the fights are over by turn 7; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route lode it pays +0.00 [-Infinity, +Infinity] |
| Shake Loose | 10 | -1.80 [-3.37, -0.23] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 44% of fights, about what an even deal gives (50%); it adds -5.2 damage a turn up to turn 7 and -4.3 after, and half the fights are over by turn 7; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route lode it pays +0.00 [-Infinity, +Infinity] |
| Fault Line | 10 | -1.70 [-2.88, -0.52] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 88% of fights where an even deal gives 50%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds -6.0 damage a turn up to turn 7 and -7.7 after, and half the fights are over by turn 7; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Quarryman's Bar | 10 | -1.60 [-2.80, -0.40] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 89% of fights where an even deal gives 50%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds -7.2 damage a turn up to turn 7 and -6.8 after, and half the fights are over by turn 7; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Brittle Ground | 10 | -1.60 [-2.80, -0.40] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 89% of fights where an even deal gives 50%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds -7.2 damage a turn up to turn 7 and -6.8 after, and half the fights are over by turn 7; its extra lost runs fall in act 1 (1 more than with the dead card); in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Second Wind | 10 | -0.90 [-2.09, +0.29] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (53%); it adds +0.0 damage a turn up to turn 7 and -4.0 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Waymark | 10 | -0.60 [-1.61, +0.41] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 68% of fights where an even deal gives 52%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds -0.5 damage a turn up to turn 7 and -0.2 after, and half the fights are over by turn 7; in the deck of its route cairn it pays +0.00 [-0.92, +0.92] |
| Buttress | 10 | -0.60 [-2.39, +1.19] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 89% of fights where an even deal gives 52%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds -1.9 damage a turn up to turn 7 and -2.5 after, and half the fights are over by turn 7; in the deck of its route mason it pays -0.08 [-1.02, +0.85]; in the deck of its route delve_buttress + delve_fold + delve_raisecourse it pays +0.00 [-Infinity, +Infinity] |
| Heaped Cairn | 10 | -0.50 [-2.32, +1.32] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 89% of fights where an even deal gives 53%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds -2.4 damage a turn up to turn 7 and -1.8 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route cairn it pays -0.07 [-0.99, +0.86]; in the deck of its route delve_capstone + delve_drive + delve_landslide it pays +0.00 [-Infinity, +Infinity] |
| Long Shift | 10 | -0.50 [-1.48, +0.48] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 58% of fights, about what an even deal gives (52%); it adds -0.3 damage a turn up to turn 7 and +0.7 after, and half the fights are over by turn 7 |
| Capstone | 10 | -0.20 [-1.28, +0.88] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 93% of fights where an even deal gives 53%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +0.6 damage a turn up to turn 7 and +0.6 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route cairn it pays -0.04 [-0.97, +0.89]; in the deck of its route delve_capstone + delve_drive + delve_landslide it pays +0.00 [-Infinity, +Infinity] |
| Anvil | 10 | -0.20 [-1.28, +0.88] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 93% of fights where an even deal gives 53%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +0.7 damage a turn up to turn 7 and +0.6 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route edge it pays +1.07 [-0.21, +2.36] |
| Mirror Stone | 10 | -0.20 [-1.28, +0.88] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 93% of fights where an even deal gives 53%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +0.7 damage a turn up to turn 7 and +0.6 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route lamplight it pays +0.00 [-Infinity, +Infinity]; in the deck of its route delve_lightroom it pays +0.00 [-Infinity, +Infinity] |
| Follow the Vein | 10 | -0.20 [-1.17, +0.77] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.4 damage a turn up to turn 7 and -2.0 after, and half the fights are over by turn 7; in the deck of its route lode it pays +0.00 [-Infinity, +Infinity] |
| Mother Lode | 10 | -0.20 [-1.28, +0.88] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 93% of fights where an even deal gives 53%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +0.7 damage a turn up to turn 7 and +0.6 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route lode it pays +0.00 [-Infinity, +Infinity] |
| Split the Stone | 10 | -0.20 [-1.17, +0.77] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds +0.1 damage a turn up to turn 7 and -0.9 after, and half the fights are over by turn 7; in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Wheelbarrow | 10 | -0.20 [-1.46, +1.06] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (53%); it adds +1.1 damage a turn up to turn 7 and -2.7 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Keld's Mark | 10 | -0.10 [-1.03, +0.83] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (52%); it adds -0.1 damage a turn up to turn 7 and -2.0 after, and half the fights are over by turn 7; in the deck of its route edge it pays +0.00 [-Infinity, +Infinity] |
| Set Aside | 10 | -0.10 [-1.96, +1.76] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 48% of fights, about what an even deal gives (53%); it adds +9.4 damage a turn up to turn 7 and -3.1 after, and half the fights are over by turn 7; its extra lost runs fall in act 3 (1 more than with the dead card) |
| Burst the Vein | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.1 damage a turn up to turn 7 and -0.9 after, and half the fights are over by turn 7; in the deck of its route lode it pays +0.00 [-Infinity, +Infinity]; in the deck of its route delve_burst + delve_lode it pays +0.00 [-Infinity, +Infinity] |
| Temper | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | partners | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds +0.0 damage a turn up to turn 7 and +0.0 after, and half the fights are over by turn 7; in the deck of its route edge it pays +6.73 [+5.47, +7.98] |
| Set the Foot | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.1 damage a turn up to turn 7 and -0.9 after, and half the fights are over by turn 7; in the deck of its route cairn it pays +0.00 [-0.92, +0.92] |
| Landslide | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds +0.0 damage a turn up to turn 7 and -0.9 after, and half the fights are over by turn 7; in the deck of its route cairn it pays -0.08 [-1.00, +0.85]; in the deck of its route delve_capstone + delve_drive + delve_landslide it pays +0.00 [-Infinity, +Infinity] |
| Stand Behind the Stones | 10 | +0.00 [-1.03, +1.03] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (52%); it adds -1.2 damage a turn up to turn 7 and -5.8 after, and half the fights are over by turn 7; in the deck of its route cairn it pays +0.01 [-0.91, +0.93] |
| Counting Stones | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.2 damage a turn up to turn 7 and -1.4 after, and half the fights are over by turn 7; in the deck of its route cairn it pays +0.00 [-0.92, +0.92] |
| Read the Stones | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.1 damage a turn up to turn 7 and -0.9 after, and half the fights are over by turn 7 |
| Staggered Stones | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.3 damage a turn up to turn 7 and -0.6 after, and half the fights are over by turn 7; in the deck of its route mason it pays -0.08 [-1.02, +0.85] |
| Edge on Edge | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.1 damage a turn up to turn 7 and -0.9 after, and half the fights are over by turn 7; in the deck of its route edge it pays -0.02 [-0.98, +0.93] |
| Hammer and Gad | 10 | +0.00 [-0.95, +0.95] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds +0.6 damage a turn up to turn 7 and -3.1 after, and half the fights are over by turn 7; in the deck of its route lode it pays +0.00 [-Infinity, +Infinity] |
| Shatter | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.1 damage a turn up to turn 7 and -0.9 after, and half the fights are over by turn 7; in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Take Down a Peg | 10 | +0.00 [-0.92, +0.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -0.4 damage a turn up to turn 7 and -4.5 after, and half the fights are over by turn 7 |
| Dig In | 10 | +0.00 [-1.03, +1.03] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (52%); it adds -1.2 damage a turn up to turn 7 and -5.2 after, and half the fights are over by turn 7 |
| Drive Home | 10 | +0.10 [-0.89, +1.09] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (52%); it adds +1.4 damage a turn up to turn 7 and -1.1 after, and half the fights are over by turn 7; its extra lost runs fall in act 3 (1 more than with the dead card); in the deck of its route cairn it pays +0.08 [-0.85, +1.02]; in the deck of its route delve_capstone + delve_drive + delve_landslide it pays +0.00 [-Infinity, +Infinity] |
| Counterweight | 10 | +0.10 [-0.83, +1.03] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 57% of fights, about what an even deal gives (52%); it adds +0.1 damage a turn up to turn 7 and -1.7 after, and half the fights are over by turn 7 |
| Draw the Edge | 10 | +0.20 [-0.80, +1.20] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds -1.0 damage a turn up to turn 7 and -5.1 after, and half the fights are over by turn 7; in the deck of its route edge it pays +1.76 [-0.83, +4.34] |
| Feather and Plug | 10 | +0.20 [-0.77, +1.17] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 58% of fights, about what an even deal gives (53%); it adds +0.8 damage a turn up to turn 7 and +0.7 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Hold the Split | 10 | +0.20 [-0.77, +1.17] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 58% of fights, about what an even deal gives (53%); it adds +0.6 damage a turn up to turn 7 and -1.1 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Lamp Niche | 10 | +0.21 [-1.82, +2.24] | +10.0 [-12.6, +32.6] | not settled | a rule deals it into the first hand in 70% of fights where an even deal gives 52%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +6.3 damage a turn up to turn 7 and +0.8 after, and half the fights are over by turn 7; in the deck of its route lamplight it pays +0.00 [-Infinity, +Infinity] |
| Sand the Blocks | 10 | +0.30 [-0.76, +1.36] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 61% of fights, about what an even deal gives (52%); it adds +0.5 damage a turn up to turn 7 and +0.5 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Double Shift | 10 | +0.48 [-1.39, +2.34] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 52% of fights, about what an even deal gives (52%); it adds +11.1 damage a turn up to turn 7 and -1.0 after, and half the fights are over by turn 7 |
| Glowworm Jar | 10 | +0.50 [-0.98, +1.98] | +0.0 [+0.0, +0.0] | not settled | a rule deals it into the first hand in 65% of fights where an even deal gives 54%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +2.2 damage a turn up to turn 7 and -3.4 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (2 more than with the dead card); in the deck of its route lamplight it pays +0.00 [-Infinity, +Infinity]; in the deck of its route delve_lightroom it pays +0.00 [-Infinity, +Infinity] |
| Auger | 10 | +0.50 [-0.51, +1.51] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (52%); it adds +2.6 damage a turn up to turn 7 and -0.5 after, and half the fights are over by turn 7; its extra lost runs fall in act 3 (1 more than with the dead card); in the deck of its route lode it pays +0.00 [-Infinity, +Infinity] |
| Lamp in the Eyes | 10 | +0.56 [-1.26, +2.38] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (52%); it adds +7.8 damage a turn up to turn 7 and +21.2 after, and half the fights are over by turn 7; in the deck of its route lamplight it pays +0.00 [-Infinity, +Infinity] |
| Gatepost | 10 | +0.60 [-1.83, +3.03] | +10.0 [-12.6, +32.6] | not settled | a rule deals it into the first hand in 91% of fights where an even deal gives 54%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +6.5 damage a turn up to turn 7 and +14.0 after, and half the fights are over by turn 7; in the deck of its route mason it pays -0.08 [-1.02, +0.85] |
| Rebuild | 10 | +0.60 [-0.76, +1.96] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (52%); it adds +7.5 damage a turn up to turn 7 and +5.4 after, and half the fights are over by turn 7; its extra lost runs fall in act 3 (1 more than with the dead card); in the deck of its route mason it pays -0.08 [-1.02, +0.85] |
| Night Eyes | 10 | +0.70 [-1.68, +3.08] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 52% of fights, about what an even deal gives (53%); it adds +6.3 damage a turn up to turn 7 and +10.4 after, and half the fights are over by turn 7; in the deck of its route lamplight it pays +0.00 [-Infinity, +Infinity] |
| Run the Crack | 10 | +0.70 [-0.52, +1.92] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 54% of fights, about what an even deal gives (53%); it adds +3.5 damage a turn up to turn 7 and -1.3 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (2 more than with the dead card); in the deck of its route quarry it pays +0.00 [-Infinity, +Infinity] |
| Topple | 10 | +0.75 [-1.08, +2.59] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 51% of fights, about what an even deal gives (52%); it adds +10.6 damage a turn up to turn 7 and +2.6 after, and half the fights are over by turn 7; in the deck of its route mason it pays -0.11 [-1.04, +0.83] |
| Standing Stone | 10 | +0.77 [-1.56, +3.10] | +10.0 [-12.6, +32.6] | not settled | a rule deals it into the first hand in 88% of fights where an even deal gives 54%; dealt as any other card it pays +0.00 [-Infinity, +Infinity]; it adds +6.7 damage a turn up to turn 7 and -2.8 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route cairn it pays +0.01 [-0.91, +0.93] |
| Leave a Gap | 10 | +0.78 [-0.99, +2.55] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (52%); it adds +9.3 damage a turn up to turn 7 and -2.1 after, and half the fights are over by turn 7 |
| Pay Dirt | 10 | +0.80 [-0.54, +2.14] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (52%); it adds +8.3 damage a turn up to turn 7 and -1.8 after, and half the fights are over by turn 7; its extra lost runs fall in act 3 (1 more than with the dead card); in the deck of its route lode it pays +0.00 [-Infinity, +Infinity] |
| Get Behind the Wall | 10 | +0.80 [-1.01, +2.61] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (52%); it adds +8.2 damage a turn up to turn 7 and +11.8 after, and half the fights are over by turn 7 |
| Break Guard | 10 | +0.97 [-1.22, +3.15] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (53%); it adds +8.5 damage a turn up to turn 7 and +3.2 after, and half the fights are over by turn 7 |
| Keld's Heirloom | 10 | +1.00 [-0.72, +2.72] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (53%); it adds +9.2 damage a turn up to turn 7 and +0.5 after, and half the fights are over by turn 7; its extra lost runs fall in act 3 (2 more than with the dead card); in the deck of its route edge it pays +0.00 [-Infinity, +Infinity] |
| Find the Grain | 10 | +1.12 [-0.48, +2.72] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (52%); it adds +9.0 damage a turn up to turn 7 and +14.4 after, and half the fights are over by turn 7; in the deck of its route delve_burst + delve_lode it pays +0.00 [-Infinity, +Infinity] |
| Adze | 10 | +1.15 [-0.52, +2.82] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (52%); it adds +10.8 damage a turn up to turn 7 and +10.7 after, and half the fights are over by turn 7 |
| Tinker's Kit | 10 | +1.30 [-0.99, +3.59] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 52% of fights, about what an even deal gives (53%); it adds +9.0 damage a turn up to turn 7 and +3.0 after, and half the fights are over by turn 7; its extra lost runs fall in act 3 (1 more than with the dead card) |
| Lucky Find | 10 | +1.36 [-0.71, +3.43] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 49% of fights, about what an even deal gives (53%); it adds +10.8 damage a turn up to turn 7 and +8.0 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Crust of Bread | 10 | +1.45 [-0.46, +3.36] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 54% of fights, about what an even deal gives (53%); it adds +10.3 damage a turn up to turn 7 and +2.2 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Crowbar | 10 | +1.45 [-0.31, +3.21] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 57% of fights, about what an even deal gives (52%); it adds +14.3 damage a turn up to turn 7 and +22.7 after, and half the fights are over by turn 7; in the deck of its route edge it pays +0.76 [-0.48, +2.00] |
| Cave-In | 10 | +1.60 [-0.19, +3.39] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 56% of fights, about what an even deal gives (54%); it adds +16.3 damage a turn up to turn 7 and +9.5 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Every Weak Spot | 10 | +1.64 [-0.22, +3.49] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 50% of fights, about what an even deal gives (53%); it adds +10.1 damage a turn up to turn 7 and +4.1 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card); in the deck of its route delve_weakspot it pays +0.00 [-Infinity, +Infinity] |
| Read the Grain | 10 | +1.70 [-0.24, +3.64] | +0.0 [+0.0, +0.0] | not settled | it is in the first hand in 55% of fights, about what an even deal gives (54%); it adds +13.3 damage a turn up to turn 7 and +2.5 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (2 more than with the dead card) |
| Raise a Course | 10 | +1.81 [-0.27, +3.89] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 52% of fights, about what an even deal gives (54%); it adds +10.4 damage a turn up to turn 7 and +9.7 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (2 more than with the dead card); in the deck of its route mason it pays +0.90 [-0.51, +2.31]; in the deck of its route delve_buttress + delve_fold + delve_raisecourse it pays +0.00 [-Infinity, +Infinity] |
| Hush | 10 | +1.90 [+0.10, +3.70] | +0.0 [+0.0, +0.0] | pays |  |
| Brace the Door | 10 | +1.90 [-1.03, +4.83] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 53% of fights, about what an even deal gives (56%); it adds +9.8 damage a turn up to turn 7 and +9.6 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (1 more than with the dead card) |
| Clear the Rubble | 10 | +1.98 [-0.40, +4.35] | +10.0 [-12.6, +32.6] | not settled | it is in the first hand in 46% of fights, about what an even deal gives (55%); it adds +11.1 damage a turn up to turn 7 and +2.1 after, and half the fights are over by turn 7; its extra lost runs fall in act 2 (3 more than with the dead card) |
| False Dawn | 10 | +2.20 [+0.36, +4.04] | +0.0 [+0.0, +0.0] | pays |  |
| Hammer | 10 | +2.25 [+0.30, +4.21] | +10.0 [-12.6, +32.6] | pays |  |
| Cast the Light | 10 | +2.29 [+0.40, +4.18] | +10.0 [-12.6, +32.6] | pays |  |
| Turf Wall | 10 | +2.40 [+0.85, +3.95] | +0.0 [+0.0, +0.0] | pays |  |
| Keld's Commission | 10 | +2.47 [+0.40, +4.54] | +10.0 [-12.6, +32.6] | pays (act 2: raises +7.00 [+3.79, +10.21]) |  |
| Behind the Wall | 10 | +2.60 [+0.60, +4.60] | +10.0 [-12.6, +32.6] | pays |  |
| Raise the Fold | 10 | +2.64 [+0.51, +4.78] | +10.0 [-12.6, +32.6] | pays |  |
| Sap | 10 | +2.75 [+0.13, +5.36] | +20.0 [-10.1, +50.1] | pays (act 3: raises +3.10 [+0.04, +6.16]) |  |
| Muffle | 10 | +2.82 [+0.81, +4.83] | +10.0 [-12.6, +32.6] | pays |  |
| Deep Echo | 10 | +3.00 [+0.77, +5.23] | +0.0 [+0.0, +0.0] | pays (act 2: raises +3.80 [+0.49, +7.11]) |  |
| Ore Cart | 10 | +3.03 [+0.60, +5.45] | +20.0 [-10.1, +50.1] | pays (act 2: raises +7.00 [+4.24, +9.76]) |  |
| Plug Drill | 10 | +3.18 [+1.11, +5.25] | +10.0 [-12.6, +32.6] | pays |  |
| Swing Through | 10 | +3.31 [+0.65, +5.97] | +20.0 [-10.1, +50.1] | pays |  |
| Hatchet | 10 | +3.90 [+2.53, +5.27] | +0.0 [+0.0, +0.0] | pays |  |
| Sledge | 10 | +3.92 [+1.35, +6.49] | +20.0 [-10.1, +50.1] | pays |  |
| Gate Hurdle | 10 | +4.02 [+2.35, +5.69] | +10.0 [-12.6, +32.6] | pays |  |
| Ambush | 10 | +4.09 [+1.97, +6.21] | +10.0 [-12.6, +32.6] | pays |  |
| Guide Stone | 10 | +4.16 [+2.46, +5.86] | +10.0 [-12.6, +32.6] | pays |  |
| Dazzle | 10 | +4.22 [+2.52, +5.91] | +10.0 [-12.6, +32.6] | pays |  |
| Hone | 10 | +4.25 [+1.64, +6.86] | +20.0 [-10.1, +50.1] | pays |  |
| Bright as Day | 10 | +4.47 [+2.95, +5.99] | +10.0 [-12.6, +32.6] | pays |  |
| Rampart | 10 | +4.59 [+3.13, +6.06] | +10.0 [-12.6, +32.6] | pays |  |
| Cairn | 10 | +4.77 [+2.90, +6.64] | +10.0 [-12.6, +32.6] | pays |  |
| Tailings Heap | 10 | +4.80 [+3.72, +5.88] | +0.0 [+0.0, +0.0] | pays |  |
| Pen Them In | 10 | +4.93 [+2.64, +7.21] | +20.0 [-10.1, +50.1] | pays |  |
| Set a Prop | 10 | +5.07 [+3.93, +6.21] | +10.0 [-12.6, +32.6] | pays |  |
| Hail of Stones | 10 | +5.35 [+3.51, +7.19] | +10.0 [-12.6, +32.6] | pays |  |
| Wedge | 10 | +5.56 [+3.50, +7.62] | +20.0 [-10.1, +50.1] | pays |  |
| Shim | 10 | +5.90 [+3.61, +8.19] | +30.0 [-4.5, +64.5] | pays |  |
| Struck Lode | 10 | +6.15 [+4.68, +7.62] | +20.0 [-10.1, +50.1] | pays |  |
| Spit on Your Hands | 10 | +6.97 [+4.98, +8.96] | +40.0 [+3.1, +76.9] | pays |  |

## expert

| Card | Runs | Pay | Runs won | Verdict | Why |
|---|---|---|---|---|---|
| Sledge | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Drive Home | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Swing Through | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Read the Grain | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Set a Prop | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cairn | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Topple | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Dazzle | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| False Dawn | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Muffle | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Burst the Vein | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Temper | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Raise the Fold | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Light the Room | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Struck Lode | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Waymark | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Standing Stone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Heaped Cairn | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Guide Stone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Set the Foot | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Capstone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Landslide | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Stand Behind the Stones | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Counting Stones | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Read the Stones | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Turf Wall | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Gate Hurdle | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Rampart | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Buttress | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Gatepost | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Rebuild | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Raise a Course | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Behind the Wall | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Staggered Stones | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Pen Them In | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Anvil | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Keld's Mark | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Draw the Edge | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Adze | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hatchet | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hammer | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Crowbar | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Edge on Edge | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Keld's Heirloom | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Glowworm Jar | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Moonstone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lamp Niche | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Mirror Stone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lamp in the Eyes | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Bright as Day | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cast the Light | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Night Eyes | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Auger | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Follow the Vein | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hammer and Gad | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Dowsing | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Ore Cart | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Mother Lode | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Tailings Heap | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Deep Echo | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Ambush | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hush | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Pay Dirt | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Shake Loose | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Feather and Plug | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Wedge | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Plug Drill | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Quarryman's Bar | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Brittle Ground | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Split the Stone | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Shatter | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Run the Crack | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hold the Split | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Fault Line | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Shim | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Double Shift | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Long Shift | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Leave a Gap | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Tinker's Kit | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Wheelbarrow | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Set Aside | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Second Wind | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Spit on Your Hands | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Hail of Stones | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Get Behind the Wall | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Sand the Blocks | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Take Down a Peg | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Sap | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Find the Grain | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Every Weak Spot | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Brace the Door | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Cave-In | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Lucky Find | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Keld's Commission | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Crust of Bread | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Clear the Rubble | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Dig In | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Counterweight | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |
| Break Guard | 0 | +0.00 [-Infinity, +Infinity] | +0.0 [-Infinity, +Infinity] | not settled | it adds +0.0 damage a turn up to turn 0 and +0.0 after, and half the fights are over by turn 0 |

## Not settled: for tuning, faulted nowhere

- Drive Home: +0.10 [-0.89, +1.09] fights a run on 10 runs, across the line of 0.1
- Read the Grain: +1.70 [-0.24, +3.64] fights a run on 10 runs, across the line of 0.1
- Topple: +0.75 [-1.08, +2.59] fights a run on 10 runs, across the line of 0.1
- Burst the Vein: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Light the Room: -2.30 [-3.50, -1.10] fights a run on 10 runs, across the line of 0.1
- Waymark: -0.60 [-1.61, +0.41] fights a run on 10 runs, across the line of 0.1
- Standing Stone: +0.77 [-1.56, +3.10] fights a run on 10 runs, across the line of 0.1
- Heaped Cairn: -0.50 [-2.32, +1.32] fights a run on 10 runs, across the line of 0.1
- Set the Foot: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Capstone: -0.20 [-1.28, +0.88] fights a run on 10 runs, across the line of 0.1
- Landslide: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Stand Behind the Stones: +0.00 [-1.03, +1.03] fights a run on 10 runs, across the line of 0.1
- Counting Stones: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Read the Stones: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Buttress: -0.60 [-2.39, +1.19] fights a run on 10 runs, across the line of 0.1
- Gatepost: +0.60 [-1.83, +3.03] fights a run on 10 runs, across the line of 0.1
- Rebuild: +0.60 [-0.76, +1.96] fights a run on 10 runs, across the line of 0.1
- Raise a Course: +1.81 [-0.27, +3.89] fights a run on 10 runs, across the line of 0.1
- Staggered Stones: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Anvil: -0.20 [-1.28, +0.88] fights a run on 10 runs, across the line of 0.1
- Keld's Mark: -0.10 [-1.03, +0.83] fights a run on 10 runs, across the line of 0.1
- Draw the Edge: +0.20 [-0.80, +1.20] fights a run on 10 runs, across the line of 0.1
- Adze: +1.15 [-0.52, +2.82] fights a run on 10 runs, across the line of 0.1
- Crowbar: +1.45 [-0.31, +3.21] fights a run on 10 runs, across the line of 0.1
- Edge on Edge: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Keld's Heirloom: +1.00 [-0.72, +2.72] fights a run on 10 runs, across the line of 0.1
- Glowworm Jar: +0.50 [-0.98, +1.98] fights a run on 10 runs, across the line of 0.1
- Moonstone: -2.70 [-4.48, -0.92] fights a run on 10 runs, across the line of 0.1
- Lamp Niche: +0.21 [-1.82, +2.24] fights a run on 10 runs, across the line of 0.1
- Mirror Stone: -0.20 [-1.28, +0.88] fights a run on 10 runs, across the line of 0.1
- Lamp in the Eyes: +0.56 [-1.26, +2.38] fights a run on 10 runs, across the line of 0.1
- Night Eyes: +0.70 [-1.68, +3.08] fights a run on 10 runs, across the line of 0.1
- Auger: +0.50 [-0.51, +1.51] fights a run on 10 runs, across the line of 0.1
- Follow the Vein: -0.20 [-1.17, +0.77] fights a run on 10 runs, across the line of 0.1
- Hammer and Gad: +0.00 [-0.95, +0.95] fights a run on 10 runs, across the line of 0.1
- Dowsing: -2.20 [-3.39, -1.01] fights a run on 10 runs, across the line of 0.1
- Mother Lode: -0.20 [-1.28, +0.88] fights a run on 10 runs, across the line of 0.1
- Pay Dirt: +0.80 [-0.54, +2.14] fights a run on 10 runs, across the line of 0.1
- Shake Loose: -1.80 [-3.37, -0.23] fights a run on 10 runs, across the line of 0.1
- Feather and Plug: +0.20 [-0.77, +1.17] fights a run on 10 runs, across the line of 0.1
- Quarryman's Bar: -1.60 [-2.80, -0.40] fights a run on 10 runs, across the line of 0.1
- Brittle Ground: -1.60 [-2.80, -0.40] fights a run on 10 runs, across the line of 0.1
- Split the Stone: -0.20 [-1.17, +0.77] fights a run on 10 runs, across the line of 0.1
- Shatter: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Run the Crack: +0.70 [-0.52, +1.92] fights a run on 10 runs, across the line of 0.1
- Hold the Split: +0.20 [-0.77, +1.17] fights a run on 10 runs, across the line of 0.1
- Fault Line: -1.70 [-2.88, -0.52] fights a run on 10 runs, across the line of 0.1
- Double Shift: +0.48 [-1.39, +2.34] fights a run on 10 runs, across the line of 0.1
- Long Shift: -0.50 [-1.48, +0.48] fights a run on 10 runs, across the line of 0.1
- Leave a Gap: +0.78 [-0.99, +2.55] fights a run on 10 runs, across the line of 0.1
- Tinker's Kit: +1.30 [-0.99, +3.59] fights a run on 10 runs, across the line of 0.1
- Wheelbarrow: -0.20 [-1.46, +1.06] fights a run on 10 runs, across the line of 0.1
- Set Aside: -0.10 [-1.96, +1.76] fights a run on 10 runs, across the line of 0.1
- Second Wind: -0.90 [-2.09, +0.29] fights a run on 10 runs, across the line of 0.1
- Get Behind the Wall: +0.80 [-1.01, +2.61] fights a run on 10 runs, across the line of 0.1
- Sand the Blocks: +0.30 [-0.76, +1.36] fights a run on 10 runs, across the line of 0.1
- Take Down a Peg: +0.00 [-0.92, +0.92] fights a run on 10 runs, across the line of 0.1
- Find the Grain: +1.12 [-0.48, +2.72] fights a run on 10 runs, across the line of 0.1
- Every Weak Spot: +1.64 [-0.22, +3.49] fights a run on 10 runs, across the line of 0.1
- Brace the Door: +1.90 [-1.03, +4.83] fights a run on 10 runs, across the line of 0.1
- Cave-In: +1.60 [-0.19, +3.39] fights a run on 10 runs, across the line of 0.1
- Lucky Find: +1.36 [-0.71, +3.43] fights a run on 10 runs, across the line of 0.1
- Crust of Bread: +1.45 [-0.46, +3.36] fights a run on 10 runs, across the line of 0.1
- Clear the Rubble: +1.98 [-0.40, +4.35] fights a run on 10 runs, across the line of 0.1
- Dig In: +0.00 [-1.03, +1.03] fights a run on 10 runs, across the line of 0.1
- Counterweight: +0.10 [-0.83, +1.03] fights a run on 10 runs, across the line of 0.1
- Break Guard: +0.97 [-1.22, +3.15] fights a run on 10 runs, across the line of 0.1

## A card whose pay changes sign between the players

None.

## Cards that play the same in every run

- Burst the Vein, Temper, Set the Foot, Landslide, Counting Stones, Read the Stones, Staggered Stones, Edge on Edge, Shatter, Take Down a Peg: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Capstone, Anvil, Mirror Stone, Mother Lode: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Stand Behind the Stones, Dig In: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Feather and Plug, Hold the Split: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)
- Quarryman's Bar, Brittle Ground: the same score in every run, so what sets them apart does nothing the runs see (a count nothing in the starter feeds, or an effect that does nothing)

## Rules that deal cards first

- Brittle Ground (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Ore Cart (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Raise the Fold (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Guide Stone (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Heaped Cairn (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Gate Hurdle (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Lampstone (the starter's own): in the first hand in 75% of fights, an even deal 59%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Tailings Heap (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Turf Wall (the starter's own): in the first hand in 0% of fights, an even deal 0%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Drystone Wall (the starter's own): in the first hand in 100% of fights, an even deal 59%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Cairn (one more added): in the first hand in 83% of fights, an even deal 56%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Raise the Fold (one more added): in the first hand in 100% of fights, an even deal 54%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Waymark (one more added): in the first hand in 68% of fights, an even deal 52%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Standing Stone (one more added): in the first hand in 88% of fights, an even deal 54%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Heaped Cairn (one more added): in the first hand in 89% of fights, an even deal 53%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Guide Stone (one more added): in the first hand in 83% of fights, an even deal 56%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Capstone (one more added): in the first hand in 93% of fights, an even deal 53%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Turf Wall (one more added): in the first hand in 90% of fights, an even deal 56%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Gate Hurdle (one more added): in the first hand in 84% of fights, an even deal 55%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Rampart (one more added): in the first hand in 85% of fights, an even deal 56%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Buttress (one more added): in the first hand in 89% of fights, an even deal 52%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Gatepost (one more added): in the first hand in 91% of fights, an even deal 54%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Anvil (one more added): in the first hand in 93% of fights, an even deal 53%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Glowworm Jar (one more added): in the first hand in 65% of fights, an even deal 54%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Moonstone (one more added): in the first hand in 63% of fights, an even deal 52%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Lamp Niche (one more added): in the first hand in 70% of fights, an even deal 52%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Mirror Stone (one more added): in the first hand in 93% of fights, an even deal 53%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Ore Cart (one more added): in the first hand in 86% of fights, an even deal 55%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Mother Lode (one more added): in the first hand in 93% of fights, an even deal 53%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Tailings Heap (one more added): in the first hand in 85% of fights, an even deal 56%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Quarryman's Bar (one more added): in the first hand in 89% of fights, an even deal 50%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Brittle Ground (one more added): in the first hand in 89% of fights, an even deal 50%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]
- Fault Line (one more added): in the first hand in 88% of fights, an even deal 50%; dealt first against dealt as any other card +0.00 [-Infinity, +Infinity]

