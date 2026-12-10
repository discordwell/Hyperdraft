# The Buried Sun against its simulated players

Measured on 2026-12-09 and 10 on branch `yard-delve-balance` at 3842eef27, content hash bcb6d3d98d2a7de2, which is
the build the owner played. The variant is as decided. Every player played the same 500 seeds, dev[0..500), on Hard
and on Regular. The owner's five seeds were also played on Hard. Every run is cheap: 0.05 s a run for the expert and 3 to 6 s
for p4, on one thread. So each player got 500 seeds, more than the 200 asked for. Wall times follow the tables.

The scripts are in this folder. `players-run.ts` plays and measures the runs. `players-batch.sh` runs every player
(about 50 minutes on 2 threads). `players-tables.py` makes the tables below. `players-probes.sh`,
`players-probes2.sh` and `players-probes-table.py` run and table the probes. `salt-probe.ts` traces one run turn by
turn. The raw JSON (about 30 MB) is not committed. To get it back, run
`sh notes/delve-balance/players-batch.sh DIR 500` from `yard/`.

## What it says

1. **No player the sim ships can win this game.** On the same 500 seeds, every one of the eight players wins 0
   runs on Hard and at most 2 of 500 on Regular. The owner won his fourth and fifth Hard runs. So the sim's players
   miss the line he found, and the harness's `hard.beatable` (25%) fails because of the players, not the game.
2. **Random play dies in the first fight on all 500 seeds, so the game is not flat.** On Hard, the expert clears
   Act 1 on 58% [54, 62] of runs and never clears Act 2. Its runs end at the Great Tor (38% of all runs), the Sea
   Serpent (31%), the Stair Watch (14%) and Maren (10%). The strongest player, p4, clears Act 1 on 84% [81, 87] and
   Act 2 on 9% [7, 12]. No bot clears Act 3 on Hard: 41 of the 46 p4 runs that reach it die in its first two fights
   (the Household and the Heat-Hungry).
3. **The ladder is three players, not eight.** Greedy, mid and c3 replay the expert's exact runs on 500 of 500
   seeds on both difficulties, and careless replays the newcomer's. Each fight dial in the sim changes which cards
   are played, and a delve turn has none: it is one Work, and the search's leaf picks its row. So every gap
   measured here comes from the run layer (drafting, the forge and choosing leads), never from how fights are
   played.
4. **The run layer decides the bots' runs, and the expert gets it wrong.** It takes 0 of 3,758 reward cards, because
   the draft weights were fitted on the first game and see nothing in a delve card. Its forge never raises Drive
   Home. Paired on Hard seeds, raising Drive Home first lifts its Act 1 clears from 58% to 86% (143 seeds gained,
   3 lost). Always taking Drive Home, a Drystone Wall or a Pail of Daylight lifts Act 1 to 75 to 78%. Temper (12%)
   and Raise the Fold (6%) carry it through Act 2 most often, and no other single card passes 2%.
5. **Noise is a real brake, and Regular is much easier than Hard.** The expert digs 0.1 ore a run in the Salt even
   with diggers in hand and the face open. Valuing ore at 4 times its price makes it dig 30 ore, but Act 1 clears
   fall to 23% while Act 2 rises to 6%. With digging made silent, it wins 49 of 500. So whether to dig is a real
   trade, not a solved one. On the same seeds, the expert's Act 1 clears go from 58% on Hard to 99% on Regular
   (204 seeds to 2). The forced elite in each act is the largest single part of that gap: removing only it lifts
   Hard's Act 1 to 85%.

## The players

| player | what it is (packages/sim/src/cli.ts `SKILLS`, task.ts `makeBot`) | in delve |
|---|---|---|
| random | R0: a random legal action of a random kind | lays a random row; dies in fight 1 on every seed |
| greedy | G1: T2 with one node and no chance samples | identical to expert on 500/500 seeds, both difficulties |
| careless | T2, fallible 14, the newcomer's draft table at run-temp 4 | identical to newcomer on 500/500 |
| newcomer | T2, fallible 7, `defeatTarget` 0.6, newcomer draft table, run-temp 4 | the expert's fights; drafts almost uniformly at random (57% of offers) |
| mid | T2, fallible 10 | identical to expert on 500/500 |
| expert | T2 turn search with the fitted run policy | takes no card; forges in the forge's own order |
| c3 | encounter search with rollouts over T2's plans | identical to expert on 500/500 |
| p4 | T2 with a lookahead run policy (3 futures, 1 day and the boss) | the only player that drafts on purpose (37% of offers) |

`games/delve/players` ships only the forks' fight-level reference player (T2 on fixed archetype decks), which is not
a whole-run player. `packages/players` is the model-player text session, which was not run here (see Not
measured).

## Tables

Seeds: dev[0..500), the same for every player and both difficulties. Intervals are Wilson 95% on a share and the mean ± 1.96 standard errors on a mean. A paired difference is given as McNemar's discordant counts (seeds where only one of the two clears).


### Survival by act (share of runs, Wilson 95%)

| player | diff | n | clear Act 1 | clear Act 2 | win | Act 1 / Act 2 / Act 3 survival, conditional | capped (a stall: 20,000 actions) |
|---|---|---|---|---|---|---|---|
| random | hard | 500 | 0% [0, 1] | 0% [0, 1] | 0% [0, 1] | 0% / - / - | 0 |
| greedy | hard | 500 | 58% [54, 62] | 0% [0, 1] | 0% [0, 1] | 58% / 0% / - | 0 |
| careless | hard | 500 | 55% [50, 59] | 2% [1, 3] | 0% [0, 1] | 55% / 3% / 0% | 0 |
| newcomer | hard | 500 | 55% [50, 59] | 2% [1, 3] | 0% [0, 1] | 55% / 3% / 0% | 0 |
| mid | hard | 500 | 58% [54, 62] | 0% [0, 1] | 0% [0, 1] | 58% / 0% / - | 0 |
| expert | hard | 500 | 58% [54, 62] | 0% [0, 1] | 0% [0, 1] | 58% / 0% / - | 0 |
| c3 | hard | 500 | 58% [54, 62] | 0% [0, 1] | 0% [0, 1] | 58% / 0% / - | 0 |
| p4 | hard | 500 | 84% [81, 87] | 9% [7, 12] | 0% [0, 1] | 84% / 11% / 0% | 1 |
| random | regular | 500 | 0% [0, 1] | 0% [0, 1] | 0% [0, 1] | 0% / - / - | 0 |
| greedy | regular | 500 | 99% [97, 99] | 5% [3, 7] | 0% [0, 1] | 99% / 5% / 0% | 0 |
| careless | regular | 500 | 89% [86, 92] | 9% [7, 12] | 0% [0, 1] | 89% / 11% / 4% | 1 |
| newcomer | regular | 500 | 89% [86, 92] | 9% [7, 12] | 0% [0, 1] | 89% / 11% / 4% | 1 |
| mid | regular | 500 | 99% [97, 99] | 5% [3, 7] | 0% [0, 1] | 99% / 5% / 0% | 0 |
| expert | regular | 500 | 99% [97, 99] | 5% [3, 7] | 0% [0, 1] | 99% / 5% / 0% | 0 |
| c3 | regular | 500 | 99% [97, 99] | 5% [3, 7] | 0% [0, 1] | 99% / 5% / 0% | 0 |
| p4 | regular | 500 | 98% [96, 99] | 33% [29, 37] | 0% [0, 1] | 98% / 34% / 1% | 12 |

The first game's target shape (BRIEF section 6, Spire at one win in four): 80% / 57% / 55% conditional.

### Where runs end (share of all runs lost in each fight; fights with under 2% for every player left out)

| player | diff | 1 Wolves at the Fold | 7 The Great Tor (boss) | 10 Road-Crawlers | 11 Watch on the Shelf | 12 Shell and Eel | 13 The Sea Serpent (elite) | 14 Maren on the Salt Stair (boss) | 15 The Household | 17 The Heat-Hungry | 18 The Kept Rooms | won |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| random | hard | 100% | . | . | . | . | . | . | . | . | . | 0% |
| greedy | hard | 2% | 38% | 3% | 14% | . | 31% | 10% | . | . | . | 0% |
| careless | hard | 2% | 39% | 7% | 10% | 4% | 17% | 14% | 1% | 1% | . | 0% |
| newcomer | hard | 2% | 39% | 7% | 10% | 4% | 17% | 14% | 1% | 1% | . | 0% |
| mid | hard | 2% | 38% | 3% | 14% | . | 31% | 10% | . | . | . | 0% |
| expert | hard | 2% | 38% | 3% | 14% | . | 31% | 10% | . | . | . | 0% |
| c3 | hard | 2% | 38% | 3% | 14% | . | 31% | 10% | . | . | . | 0% |
| p4 | hard | 2% | 11% | 2% | 17% | 1% | 9% | 45% | 3% | 5% | 1% | 0% |
| random | regular | 100% | . | . | . | . | . | . | . | . | . | 0% |
| greedy | regular | 1% | 1% | 1% | 2% | 1% | . | 89% | 0% | 3% | 1% | 0% |
| careless | regular | 1% | 9% | 9% | 14% | 10% | 4% | 42% | 2% | 4% | 3% | 0% |
| newcomer | regular | 1% | 9% | 9% | 14% | 10% | 4% | 42% | 2% | 4% | 3% | 0% |
| mid | regular | 1% | 1% | 1% | 2% | 1% | . | 89% | 0% | 3% | 1% | 0% |
| expert | regular | 1% | 1% | 1% | 2% | 1% | . | 89% | 0% | 3% | 1% | 0% |
| c3 | regular | 1% | 1% | 1% | 2% | 1% | . | 89% | 0% | 3% | 1% | 0% |
| p4 | regular | 1% | 0% | 2% | 2% | 2% | 0% | 58% | 9% | 16% | 6% | 0% |

### Each fight's death rate, deaths over times played (Hard, Regular)

| fight | greedy H | greedy R | expert H | expert R | newcomer H | newcomer R | c3 H | c3 R | p4 H | p4 R |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 Wolves at the Fold | 2% of 500 | 1% of 500 | 2% of 500 | 1% of 500 | 2% of 500 | 1% of 500 | 2% of 500 | 1% of 500 | 2% of 500 | 1% of 500 |
| 2 The Stones Get Up | 0% of 491 | 0% of 497 | 0% of 491 | 0% of 497 | 0% of 245 | 0% of 482 | 0% of 491 | 0% of 497 | 0% of 444 | 0% of 493 |
| 3 The Bread Store | 0% of 260 | 0% of 497 | 0% of 260 | 0% of 497 | 1% of 370 | 0% of 492 | 0% of 260 | 0% of 497 | 0% of 200 | 0% of 448 |
| 4 The Woken Bear | 1% of 486 | 0% of 497 | 1% of 486 | 0% of 497 | 2% of 477 | 0% of 494 | 1% of 486 | 0% of 497 | 1% of 481 | 0% of 491 |
| 5 Three Wolves | 0% of 232 | 0% of 497 | 0% of 232 | 0% of 497 | 1% of 364 | 0% of 446 | 0% of 232 | 0% of 497 | 1% of 334 | 1% of 473 |
| 6 The Ice Cave (elite) | 1% of 491 | . | 1% of 491 | . | 1% of 490 | 1% of 71 | 1% of 491 | . | 1% of 488 | 0% of 74 |
| 7 The Great Tor (boss) | 39% of 480 | 1% of 497 | 39% of 480 | 1% of 497 | 42% of 467 | 9% of 493 | 39% of 480 | 1% of 497 | 12% of 477 | 0% of 491 |
| 8 Salt-Eels | 0% of 291 | 0% of 493 | 0% of 291 | 0% of 493 | 2% of 273 | 1% of 447 | 0% of 291 | 0% of 493 | 2% of 420 | 1% of 490 |
| 9 The Shell-Beast | 0% of 287 | 0% of 492 | 0% of 287 | 0% of 492 | 1% of 171 | 1% of 320 | 0% of 287 | 0% of 492 | 0% of 401 | 0% of 479 |
| 10 Road-Crawlers | 4% of 291 | 1% of 493 | 4% of 291 | 1% of 493 | 19% of 187 | 12% of 381 | 4% of 291 | 1% of 493 | 3% of 345 | 2% of 432 |
| 11 Watch on the Shelf | 59% of 121 | 2% of 490 | 59% of 121 | 2% of 490 | 38% of 128 | 20% of 340 | 59% of 121 | 2% of 490 | 24% of 354 | 2% of 470 |
| 12 Shell and Eel | . | 1% of 478 | . | 1% of 478 | 12% of 153 | 14% of 362 | . | 1% of 478 | 4% of 69 | 3% of 447 |
| 13 The Sea Serpent (elite) | 56% of 278 | . | 56% of 278 | . | 39% of 213 | 16% of 117 | 56% of 278 | . | 11% of 399 | 1% of 74 |
| 14 Maren on the Salt Stair (boss) | 100% of 50 | 95% of 471 | 100% of 50 | 95% of 471 | 89% of 80 | 82% of 255 | 100% of 50 | 95% of 471 | 83% of 269 | 64% of 453 |
| 15 The Household | . | 8% of 24 | . | 8% of 24 | 33% of 9 | 26% of 47 | . | 8% of 24 | 33% of 46 | 28% of 165 |
| 16 A Cage-Tender | . | 0% of 2 | . | 0% of 2 | . | 0% of 2 | . | 0% of 2 | 0% of 2 | 0% of 11 |
| 17 The Heat-Hungry | . | 73% of 22 | . | 73% of 22 | 100% of 6 | 68% of 28 | . | 73% of 22 | 84% of 31 | 69% of 119 |
| 18 The Kept Rooms | . | 67% of 6 | . | 67% of 6 | 0% of 1 | 74% of 19 | . | 67% of 6 | 60% of 5 | 86% of 36 |
| 19 Two Cage-Tenders (elite) | . | 100% of 2 | . | 100% of 2 | . | 0% of 2 | . | 100% of 2 | 0% of 2 | 42% of 12 |
| 20 Aldous Stowe (boss) | . | . | . | . | . | 0% of 2 | . | . | 100% of 2 | 0% of 1 |

### Health as each boss starts (runs that reached it; Wren's maximum is 70 all run)

| player | diff | reached A1 boss | HP | reached A2 boss | HP | reached A3 boss | HP | HP lost to the A1 boss | A2 boss | A3 boss |
|---|---|---|---|---|---|---|---|---|---|---|
| random | hard | 0% [0, 1] | - | 0% [0, 1] | - | 0% [0, 1] | - | - | - | - |
| greedy | hard | 96% [94, 97] | 47.9 +-1.2 | 10% [8, 13] | 22.1 +-2.7 | 0% [0, 1] | - | 37.0 +-1.1 | 22.1 +-2.7 | - |
| careless | hard | 93% [91, 95] | 51.5 +-1.4 | 16% [13, 19] | 36.6 +-3.3 | 0% [0, 1] | - | 36.7 +-1.5 | 35.3 +-3.2 | - |
| newcomer | hard | 93% [91, 95] | 51.5 +-1.4 | 16% [13, 19] | 36.6 +-3.3 | 0% [0, 1] | - | 36.7 +-1.5 | 35.3 +-3.2 | - |
| mid | hard | 96% [94, 97] | 47.9 +-1.2 | 10% [8, 13] | 22.1 +-2.7 | 0% [0, 1] | - | 37.0 +-1.1 | 22.1 +-2.7 | - |
| expert | hard | 96% [94, 97] | 47.9 +-1.2 | 10% [8, 13] | 22.1 +-2.7 | 0% [0, 1] | - | 37.0 +-1.1 | 22.1 +-2.7 | - |
| c3 | hard | 96% [94, 97] | 47.9 +-1.2 | 10% [8, 13] | 22.1 +-2.7 | 0% [0, 1] | - | 37.0 +-1.1 | 22.1 +-2.7 | - |
| p4 | hard | 95% [93, 97] | 59.5 +-1.2 | 54% [49, 58] | 37.5 +-2.0 | 0% [0, 1] | 28.0 +-23.5 | 22.2 +-1.4 | 34.2 +-1.7 | 28.0 +-23.5 |
| random | regular | 0% [0, 1] | - | 0% [0, 1] | - | 0% [0, 1] | - | - | - | - |
| greedy | regular | 99% [98, 100] | 69.2 +-0.2 | 94% [92, 96] | 54.3 +-1.2 | 0% [0, 1] | - | 32.1 +-1.1 | 53.9 +-1.2 | - |
| careless | regular | 99% [97, 99] | 67.1 +-0.7 | 51% [47, 55] | 48.1 +-2.0 | 0% [0, 1] | 48.5 +-42.1 | 35.7 +-1.5 | 45.5 +-1.9 | 26.0 +-51.0 |
| newcomer | regular | 99% [97, 99] | 67.1 +-0.7 | 51% [47, 55] | 48.1 +-2.0 | 0% [0, 1] | 48.5 +-42.1 | 35.7 +-1.5 | 45.5 +-1.9 | 26.0 +-51.0 |
| mid | regular | 99% [98, 100] | 69.2 +-0.2 | 94% [92, 96] | 54.3 +-1.2 | 0% [0, 1] | - | 32.1 +-1.1 | 53.9 +-1.2 | - |
| expert | regular | 99% [98, 100] | 69.2 +-0.2 | 94% [92, 96] | 54.3 +-1.2 | 0% [0, 1] | - | 32.1 +-1.1 | 53.9 +-1.2 | - |
| c3 | regular | 99% [98, 100] | 69.2 +-0.2 | 94% [92, 96] | 54.3 +-1.2 | 0% [0, 1] | - | 32.1 +-1.1 | 53.9 +-1.2 | - |
| p4 | regular | 98% [97, 99] | 69.7 +-0.1 | 91% [88, 93] | 57.9 +-1.3 | 0% [0, 1] | 62.0 | 21.1 +-1.3 | 50.5 +-1.4 | 26.0 |

### Works per fight (mean over fights played, by act; the boss apart; a capped run's fights left out)

| player | diff | Act 1 | A1 boss | Act 2 | A2 boss | Act 3 | A3 boss |
|---|---|---|---|---|---|---|---|
| random | hard | 4.3 | - | - | - | - | - |
| greedy | hard | 3.3 | 4.0 | 4.2 | 1.5 | - | - |
| careless | hard | 3.5 | 4.2 | 5.3 | 3.3 | 4.8 | - |
| newcomer | hard | 3.5 | 4.2 | 5.3 | 3.3 | 4.8 | - |
| mid | hard | 3.3 | 4.0 | 4.2 | 1.5 | - | - |
| expert | hard | 3.3 | 4.0 | 4.2 | 1.5 | - | - |
| c3 | hard | 3.3 | 4.0 | 4.2 | 1.5 | - | - |
| p4 | hard | 3.5 | 4.7 | 5.3 | 3.7 | 7.0 | 4.0 |
| random | regular | 4.3 | - | - | - | - | - |
| greedy | regular | 2.9 | 4.1 | 4.0 | 4.2 | 3.6 | - |
| careless | regular | 3.1 | 4.2 | 5.1 | 4.4 | 8.4 | 39.5 |
| newcomer | regular | 3.1 | 4.2 | 5.1 | 4.4 | 8.4 | 39.5 |
| mid | regular | 2.9 | 4.1 | 4.0 | 4.2 | 3.6 | - |
| expert | regular | 2.9 | 4.1 | 4.0 | 4.2 | 3.6 | - |
| c3 | regular | 2.9 | 4.1 | 4.0 | 4.2 | 3.6 | - |
| p4 | regular | 3.1 | 4.3 | 4.9 | 5.1 | 7.2 | 9.0 |

### Ore by act (mean per run that reached the act): dug in fights, paid into the pack, spent at the forge, left at the boss

| player | diff | A1 dug | A1 paid | A1 spent | A1 left | A2 dug | A2 paid | A2 spent | A2 left | A3 dug | A3 paid | A3 spent | A3 left |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| random | hard | 0.8 | 0.0 | 0.0 | - | - | - | - | - | - | - | - | - |
| greedy | hard | 9.6 | 8.8 | 5.6 | 1.8 | 0.1 | 0.1 | 3.2 | 1.1 | - | - | - | - |
| careless | hard | 7.8 | 7.7 | 5.4 | 1.8 | 5.6 | 7.4 | 7.7 | 3.4 | 3.6 | 4.7 | 6.1 | - |
| newcomer | hard | 7.8 | 7.7 | 5.4 | 1.8 | 5.6 | 7.4 | 7.7 | 3.4 | 3.6 | 4.7 | 6.1 | - |
| mid | hard | 9.6 | 8.8 | 5.6 | 1.8 | 0.1 | 0.1 | 3.2 | 1.1 | - | - | - | - |
| expert | hard | 9.6 | 8.8 | 5.6 | 1.8 | 0.1 | 0.1 | 3.2 | 1.1 | - | - | - | - |
| c3 | hard | 9.6 | 8.8 | 5.6 | 1.8 | 0.1 | 0.1 | 3.2 | 1.1 | - | - | - | - |
| p4 | hard | 7.3 | 7.1 | 4.5 | 1.7 | 4.2 | 4.2 | 4.9 | 2.5 | 5.2 | 4.3 | 4.1 | 13.0 |
| random | regular | 0.6 | 0.0 | 0.0 | - | - | - | - | - | - | - | - | - |
| greedy | regular | 11.1 | 11.0 | 6.5 | 2.1 | 0.0 | 0.0 | 3.5 | 1.1 | 13.0 | 9.3 | 7.5 | - |
| careless | regular | 9.3 | 9.3 | 6.2 | 2.0 | 6.7 | 9.2 | 9.4 | 3.5 | 7.3 | 11.5 | 7.8 | 32.5 |
| newcomer | regular | 9.3 | 9.3 | 6.2 | 2.0 | 6.7 | 9.2 | 9.4 | 3.5 | 7.3 | 11.5 | 7.8 | 32.5 |
| mid | regular | 11.1 | 11.0 | 6.5 | 2.1 | 0.0 | 0.0 | 3.5 | 1.1 | 13.0 | 9.3 | 7.5 | - |
| expert | regular | 11.1 | 11.0 | 6.5 | 2.1 | 0.0 | 0.0 | 3.5 | 1.1 | 13.0 | 9.3 | 7.5 | - |
| c3 | regular | 11.1 | 11.0 | 6.5 | 2.1 | 0.0 | 0.0 | 3.5 | 1.1 | 13.0 | 9.3 | 7.5 | - |
| p4 | regular | 7.7 | 7.7 | 4.8 | 1.7 | 3.6 | 3.5 | 4.2 | 2.0 | 5.6 | 3.8 | 4.4 | 10.0 |

### The forge: tiers raised by act (mean per run that reached the act; to which tier), and the cards it raised most

| player | diff | A1 raises (to 2/3/4) | A2 raises (to 2/3/4) | A3 raises (to 2/3/4) | most raised (share of all raises) |
|---|---|---|---|---|---|
| random | hard | 0.0 (0.0/0.0/0.0) | - | - | - |
| greedy | hard | 1.9 (1.9/0.0/0.0) | 1.1 (1.0/0.0/0.0) | - | pick 50%, mattock 36%, chisel 12%, wall 1% |
| careless | hard | 1.8 (1.8/0.0/0.0) | 2.1 (0.9/1.2/0.0) | 1.2 (0.2/0.3/0.7) | pick 47%, mattock 42%, chisel 7%, wall 2% |
| newcomer | hard | 1.8 (1.8/0.0/0.0) | 2.1 (0.9/1.2/0.0) | 1.2 (0.2/0.3/0.7) | pick 47%, mattock 42%, chisel 7%, wall 2% |
| mid | hard | 1.9 (1.9/0.0/0.0) | 1.1 (1.0/0.0/0.0) | - | pick 50%, mattock 36%, chisel 12%, wall 1% |
| expert | hard | 1.9 (1.9/0.0/0.0) | 1.1 (1.0/0.0/0.0) | - | pick 50%, mattock 36%, chisel 12%, wall 1% |
| c3 | hard | 1.9 (1.9/0.0/0.0) | 1.1 (1.0/0.0/0.0) | - | pick 50%, mattock 36%, chisel 12%, wall 1% |
| p4 | hard | 1.5 (1.5/0.0/0.0) | 1.4 (0.7/0.6/0.0) | 0.8 (0.1/0.3/0.3) | mattock 45%, pick 44%, chisel 6%, wall 2% |
| random | regular | 0.0 (0.0/0.0/0.0) | - | - | - |
| greedy | regular | 2.2 (2.2/0.0/0.0) | 1.2 (1.2/0.0/0.0) | 1.2 (0.0/1.0/0.2) | pick 50%, mattock 31%, chisel 16%, wall 2% |
| careless | regular | 2.1 (2.1/0.0/0.0) | 2.5 (1.1/1.4/0.0) | 1.4 (0.2/0.5/0.6) | pick 43%, mattock 40%, chisel 9%, sledge 4% |
| newcomer | regular | 2.1 (2.1/0.0/0.0) | 2.5 (1.1/1.4/0.0) | 1.4 (0.2/0.5/0.6) | pick 43%, mattock 40%, chisel 9%, sledge 4% |
| mid | regular | 2.2 (2.2/0.0/0.0) | 1.2 (1.2/0.0/0.0) | 1.2 (0.0/1.0/0.2) | pick 50%, mattock 31%, chisel 16%, wall 2% |
| expert | regular | 2.2 (2.2/0.0/0.0) | 1.2 (1.2/0.0/0.0) | 1.2 (0.0/1.0/0.2) | pick 50%, mattock 31%, chisel 16%, wall 2% |
| c3 | regular | 2.2 (2.2/0.0/0.0) | 1.2 (1.2/0.0/0.0) | 1.2 (0.0/1.0/0.2) | pick 50%, mattock 31%, chisel 16%, wall 2% |
| p4 | regular | 1.6 (1.6/0.0/0.0) | 1.2 (0.7/0.5/0.0) | 0.9 (0.1/0.4/0.3) | pick 45%, mattock 42%, chisel 9%, wall 2% |

### The deck at each boss (mean: cards, Rubble included on Hard; cards above slate), and reward cards taken

| player | diff | A1 boss size | raised | A2 boss size | raised | A3 boss size | raised | cards taken / rewards offered |
|---|---|---|---|---|---|---|---|---|
| random | hard | - | - | - | - | - | - | 0 / 0 |
| greedy | hard | 11.0 | 1.9 | 11.0 | 3.6 | - | - | 0 / 3758 |
| careless | hard | 13.6 | 1.8 | 17.7 | 2.8 | - | - | 2078 / 3634 (prop 126, swing 115, dazzle 113, pail 112, wall 111) |
| newcomer | hard | 13.6 | 1.8 | 17.7 | 2.8 | - | - | 2078 / 3634 (prop 126, swing 115, dazzle 113, pail 112, wall 111) |
| mid | hard | 11.0 | 1.9 | 11.0 | 3.6 | - | - | 0 / 3758 |
| expert | hard | 11.0 | 1.9 | 11.0 | 3.6 | - | - | 0 / 3758 |
| c3 | hard | 11.0 | 1.9 | 11.0 | 3.6 | - | - | 0 / 3758 |
| p4 | hard | 14.1 | 1.5 | 15.2 | 2.3 | 20.0 | 5.0 | 1756 / 4769 (wall 302, pail 226, prop 189, drive 173, fold 167) |
| random | regular | - | - | - | - | - | - | 0 / 0 |
| greedy | regular | 10.0 | 2.2 | 10.0 | 3.4 | - | - | 0 / 5458 |
| careless | regular | 12.9 | 2.1 | 16.5 | 3.2 | 18.5 | 7.5 | 2910 / 4800 (wall 174, muffle 159, hone 158, chisel 157, prop 149) |
| newcomer | regular | 12.9 | 2.1 | 16.5 | 3.2 | 18.5 | 7.5 | 2910 / 4800 (wall 174, muffle 159, hone 158, chisel 157, prop 149) |
| mid | regular | 10.0 | 2.2 | 10.0 | 3.4 | - | - | 0 / 5458 |
| expert | regular | 10.0 | 2.2 | 10.0 | 3.4 | - | - | 0 / 5458 |
| c3 | regular | 10.0 | 2.2 | 10.0 | 3.4 | - | - | 0 / 5458 |
| p4 | regular | 12.5 | 1.6 | 13.4 | 2.4 | 17.0 | 6.0 | 1679 / 5659 (wall 244, drive 198, prop 196, pail 173, cairn 167) |

### Noise by act (mean per fight played; a capped run's fights left out): marks passed, tells, arrivals that came in; share of fights with an arrival

| player | diff | A1 marks | told | arrived | fights w/ arrival | A2 marks | told | arrived | w/ arrival | A3 marks | told | arrived | w/ arrival |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| random | hard | 0.15 | 0.10 | 0.05 | 5% | - | - | - | - | - | - | - | - |
| greedy | hard | 0.30 | 0.30 | 0.17 | 17% | 0.00 | 0.00 | 0.00 | 0% | - | - | - | - |
| careless | hard | 0.27 | 0.25 | 0.14 | 13% | 1.35 | 1.35 | 0.91 | 36% | 2.75 | 2.62 | 1.62 | 38% |
| newcomer | hard | 0.27 | 0.25 | 0.14 | 13% | 1.35 | 1.35 | 0.91 | 36% | 2.75 | 2.62 | 1.62 | 38% |
| mid | hard | 0.30 | 0.30 | 0.17 | 17% | 0.00 | 0.00 | 0.00 | 0% | - | - | - | - |
| expert | hard | 0.30 | 0.30 | 0.17 | 17% | 0.00 | 0.00 | 0.00 | 0% | - | - | - | - |
| c3 | hard | 0.30 | 0.30 | 0.17 | 17% | 0.00 | 0.00 | 0.00 | 0% | - | - | - | - |
| p4 | hard | 0.36 | 0.32 | 0.18 | 15% | 0.99 | 1.03 | 0.71 | 23% | 2.64 | 2.70 | 2.11 | 36% |
| random | regular | 0.13 | 0.10 | 0.05 | 5% | - | - | - | - | - | - | - | - |
| greedy | regular | 0.34 | 0.37 | 0.21 | 21% | 0.00 | 0.00 | 0.00 | 0% | 0.70 | 0.80 | 0.54 | 52% |
| careless | regular | 0.29 | 0.29 | 0.17 | 16% | 1.22 | 1.28 | 0.83 | 36% | 5.16 | 5.08 | 4.32 | 51% |
| newcomer | regular | 0.29 | 0.29 | 0.17 | 16% | 1.22 | 1.28 | 0.83 | 36% | 5.16 | 5.08 | 4.32 | 51% |
| mid | regular | 0.34 | 0.37 | 0.21 | 21% | 0.00 | 0.00 | 0.00 | 0% | 0.70 | 0.80 | 0.54 | 52% |
| expert | regular | 0.34 | 0.37 | 0.21 | 21% | 0.00 | 0.00 | 0.00 | 0% | 0.70 | 0.80 | 0.54 | 52% |
| c3 | regular | 0.34 | 0.37 | 0.21 | 21% | 0.00 | 0.00 | 0.00 | 0% | 0.70 | 0.80 | 0.54 | 52% |
| p4 | regular | 0.31 | 0.29 | 0.17 | 14% | 0.54 | 0.57 | 0.39 | 14% | 1.67 | 1.70 | 1.27 | 28% |

### Stalls: runs capped at 20,000 actions, by the fight that never ended (Works in it, arrivals, rings, Wren's health as it began)

| player | diff | seed | fight | Works | arrivals | rings | ore dug | health at its start |
|---|---|---|---|---|---|---|---|---|
| p4 | hard | 1000220 | 15 The Household | 19890 | 0 | 0 | 0 | 62 |
| careless | regular | 1002453 | 18 The Kept Rooms | 19881 | 19879 | 59643 | 8 | 37 |
| newcomer | regular | 1002453 | 18 The Kept Rooms | 19881 | 19879 | 59643 | 8 | 37 |
| p4 | regular | 1000689 | 15 The Household | 19936 | 0 | 0 | 0 | 70 |
| p4 | regular | 1000878 | 15 The Household | 19945 | 0 | 0 | 0 | 70 |
| p4 | regular | 1000976 | 15 The Household | 19939 | 0 | 0 | 0 | 70 |
| p4 | regular | 1001046 | 15 The Household | 19946 | 0 | 0 | 0 | 70 |
| p4 | regular | 1001144 | 15 The Household | 19943 | 0 | 0 | 0 | 70 |
| p4 | regular | 1001858 | 15 The Household | 19938 | 1 | 0 | 8 | 70 |
| p4 | regular | 1002012 | 15 The Household | 19937 | 0 | 0 | 0 | 70 |
| p4 | regular | 1002278 | 15 The Household | 19942 | 0 | 0 | 0 | 70 |
| p4 | regular | 1002663 | 15 The Household | 19937 | 0 | 0 | 0 | 70 |
| p4 | regular | 1002677 | 15 The Household | 19945 | 0 | 0 | 0 | 70 |
| p4 | regular | 1002789 | 15 The Household | 19945 | 0 | 0 | 8 | 70 |
| p4 | regular | 1003251 | 19 Two Cage-Tenders (elite) | 19866 | 9933 | 29796 | 8 | 27 |

### The spread: weakest and strongest player by act (share clearing each act), and Hard against Regular

| diff | measure | weakest (not random) | strongest | random |
|---|---|---|---|---|
| hard | clear Act 1 | careless 55% | p4 84% | 0% |
| hard | clear Act 2 | c3 0% | p4 9% | 0% |
| hard | win | c3 0% | p4 0% | 0% |
| regular | clear Act 1 | careless 89% | mid 99% | 0% |
| regular | clear Act 2 | c3 5% | p4 33% | 0% |
| regular | win | c3 0% | newcomer 0% | 0% |

### Paired on the same seeds (McNemar: runs only the first clears / only the second clears)

| pair | clear Act 1 | clear Act 2 | win |
|---|---|---|---|
| random-hard vs random-regular | 0 / 0 | 0 / 0 | 0 / 0 |
| greedy-hard vs greedy-regular | 2 / 204 | 0 / 24 | 0 / 0 |
| careless-hard vs careless-regular | 19 / 193 | 7 / 45 | 0 / 2 |
| newcomer-hard vs newcomer-regular | 19 / 193 | 7 / 45 | 0 / 2 |
| mid-hard vs mid-regular | 2 / 204 | 0 / 24 | 0 / 0 |
| expert-hard vs expert-regular | 2 / 204 | 0 / 24 | 0 / 0 |
| c3-hard vs c3-regular | 2 / 204 | 0 / 24 | 0 / 0 |
| p4-hard vs p4-regular | 6 / 76 | 21 / 140 | 0 / 1 |
| expert-hard vs p4-hard | 28 / 157 | 0 / 46 | 0 / 0 |
| expert-hard vs c3-hard | 0 / 0 | 0 / 0 | 0 / 0 |
| expert-hard vs greedy-hard | 0 / 0 | 0 / 0 | 0 / 0 |
| expert-hard vs mid-hard | 0 / 0 | 0 / 0 | 0 / 0 |
| expert-hard vs newcomer-hard | 111 / 93 | 0 / 9 | 0 / 0 |
| newcomer-hard vs careless-hard | 0 / 0 | 0 / 0 | 0 / 0 |
| expert-regular vs p4-regular | 7 / 4 | 14 / 155 | 0 / 1 |
| expert-regular vs c3-regular | 0 / 0 | 0 / 0 | 0 / 0 |
| expert-regular vs greedy-regular | 0 / 0 | 0 / 0 | 0 / 0 |
| expert-regular vs mid-regular | 0 / 0 | 0 / 0 | 0 / 0 |
| expert-regular vs newcomer-regular | 48 / 2 | 20 / 43 | 0 / 2 |
| newcomer-regular vs careless-regular | 0 / 0 | 0 / 0 | 0 / 0 |

### The owner's five seeds on Hard: where each player's run ends (fallible players: 20 salts a seed, the share clearing each act)

| player | 361977190 (1st: lost, A1 boss) | 545695726 (2nd: lost in Act 2) | 2443828041 (3rd: lost in Act 3) | 2131458393 (4th: won) | 3594782583 (5th: won) |
|---|---|---|---|---|---|
| random | A1 0/20, A2 0/20, won 0/20 | A1 0/20, A2 0/20, won 0/20 | A1 0/20, A2 0/20, won 0/20 | A1 0/20, A2 0/20, won 0/20 | A1 0/20, A2 0/20, won 0/20 |
| greedy | lost at 7 | lost at 11 | lost at 7 | lost at 11 | lost at 7 |
| careless | A1 5/20, A2 0/20, won 0/20 | A1 16/20, A2 2/20, won 0/20 | A1 3/20, A2 0/20, won 0/20 | A1 15/20, A2 0/20, won 0/20 | A1 16/20, A2 0/20, won 0/20 |
| newcomer | A1 5/20, A2 0/20, won 0/20 | A1 16/20, A2 2/20, won 0/20 | A1 3/20, A2 0/20, won 0/20 | A1 15/20, A2 0/20, won 0/20 | A1 16/20, A2 0/20, won 0/20 |
| mid | A1 0/20, A2 0/20, won 0/20 | A1 20/20, A2 0/20, won 0/20 | A1 0/20, A2 0/20, won 0/20 | A1 20/20, A2 0/20, won 0/20 | A1 0/20, A2 0/20, won 0/20 |
| expert | lost at 7 | lost at 11 | lost at 7 | lost at 11 | lost at 7 |
| c3 | lost at 7 | lost at 11 | lost at 7 | lost at 11 | lost at 7 |
| p4 | lost at 15 | lost at 13 | lost at 14 | lost at 14 | lost at 13 |

### Wall time per batch (2 threads)

```
random-hard 4 s
greedy-hard 22 s
expert-hard 22 s
mid-hard 22 s
newcomer-hard 23 s
careless-hard 24 s
c3-hard 85 s
p4-hard 677 s
random-regular 32 s
greedy-regular 109 s
expert-regular 46 s
mid-regular 47 s
newcomer-regular 69 s
careless-regular 64 s
c3-regular 190 s
p4-regular 1440 s
owner-random 1 s
owner-greedy 1 s
owner-expert 1 s
owner-mid 4 s
owner-newcomer 5 s
owner-careless 5 s
owner-c3 2 s
owner-p4 8 s
done
```

## Probes beyond the shipped players

These are not players the game ships. Each one plays the expert's fights on Hard over the same 500 seeds and changes
one thing, to show what the shipped players miss. Each probe took 20 to 73 s on 2 threads, except owner-line + ore 4,
which took 469 s because of its stalls. The game's files are not changed. Here is what each probe changes:

- `forge-drive`: the forge raises Drive Home first. The forge's own order (forge.ts `FORGE_ORDER`) does not list
  Drive Home, so the run policy, which takes the first offer, never raises it.
- `take-X`: card X is always taken when a reward offers it.
- `owner-line`: the owner's picks, which are Set a Prop, the four spikes, Swing Through and Drive Home, with Drive
  Home, Mattock, Raise the Fold and Temper forged first.
- `ore-share-K`: the bot's search prices ore dug at K times the course's own leaf price (value.ts `courseValue`
  `oreShare`). The engine plays the real game.
- `ore-silent`: changes a rule (`mech.noise.ore=0`). It is a probe of why the expert never digs, not a proposal.
- The last three rows switch off one of Hard's rules at a time (`--content`).

| arm | clear Act 1 | only arm / only expert | clear Act 2 | only arm / only expert | win | cards taken a run | Drive Home raises a run | Salt ore dug a run in Act 2 |
|---|---|---|---|---|---|---|---|---|
| expert (baseline) | 58% [54, 62] | 0 / 0 | 0% [0, 1] | 0 / 0 | 0/500 | 0.0 | 0.0 | 0.1 |
| forge-drive | 86% [83, 89] | 143 / 3 | 0% [0, 1] | 0 / 0 | 0/500 | 0.0 | 0.9 | 0.1 |
| take-pick | 41% [37, 46] | 18 / 102 | 0% [0, 1] | 0 / 0 | 0/500 | 0.9 | 0.0 | 0.1 |
| take-mattock | 41% [37, 45] | 21 / 108 | 0% [0, 1] | 0 / 0 | 0/500 | 1.0 | 0.0 | 0.2 |
| take-sledge | 41% [37, 46] | 19 / 103 | 0% [0, 1] | 0 / 0 | 0/500 | 1.0 | 0.0 | 0.1 |
| take-chisel | 48% [43, 52] | 35 / 87 | 0% [0, 1] | 0 / 0 | 0/500 | 1.0 | 0.0 | 0.0 |
| take-drive | 75% [71, 79] | 90 / 6 | 1% [0, 2] | 4 / 0 | 0/500 | 1.3 | 0.0 | 0.2 |
| take-brace | 67% [63, 71] | 70 / 25 | 0% [0, 1] | 0 / 0 | 0/500 | 1.2 | 0.0 | 0.2 |
| take-swing | 49% [45, 54] | 36 / 81 | 0% [0, 1] | 0 / 0 | 0/500 | 1.0 | 0.0 | 0.2 |
| take-grain | 48% [43, 52] | 34 / 87 | 0% [0, 1] | 0 / 0 | 0/500 | 1.0 | 0.0 | 0.1 |
| take-prop | 61% [57, 65] | 57 / 43 | 0% [0, 1] | 0 / 0 | 0/500 | 1.1 | 0.0 | 0.1 |
| take-wall | 78% [74, 81] | 103 / 6 | 0% [0, 1] | 0 / 0 | 0/500 | 1.2 | 0.0 | 0.2 |
| take-lamp | 38% [34, 43] | 14 / 114 | 0% [0, 1] | 0 / 0 | 0/500 | 1.0 | 0.0 | 0.1 |
| take-cairn | 68% [64, 72] | 77 / 29 | 2% [1, 4] | 12 / 0 | 0/500 | 1.2 | 0.0 | 0.7 |
| take-hone | 43% [39, 48] | 22 / 97 | 0% [0, 1] | 0 / 0 | 0/500 | 0.9 | 0.0 | 0.0 |
| take-topple | 46% [41, 50] | 21 / 83 | 0% [0, 1] | 0 / 0 | 0/500 | 1.0 | 0.0 | 0.1 |
| take-dazzle | 43% [39, 48] | 16 / 90 | 0% [0, 1] | 0 / 0 | 0/500 | 0.9 | 0.0 | 0.1 |
| take-pail | 76% [72, 80] | 95 / 4 | 0% [0, 1] | 0 / 0 | 0/500 | 1.3 | 0.0 | 0.1 |
| take-muffle | 41% [37, 46] | 11 / 96 | 0% [0, 1] | 0 / 0 | 0/500 | 0.9 | 0.0 | 4.6 |
| take-burst | 39% [35, 44] | 17 / 112 | 0% [0, 1] | 0 / 0 | 0/500 | 0.9 | 0.0 | 0.0 |
| take-temper | 59% [54, 63] | 23 / 21 | 12% [10, 15] | 61 / 0 | 0/500 | 0.9 | 0.0 | 2.0 |
| take-fold | 68% [64, 72] | 51 / 0 | 6% [4, 8] | 30 / 0 | 0/500 | 1.0 | 0.0 | 14.9 |
| take-lightroom | 49% [45, 54] | 3 / 47 | 0% [0, 1] | 0 / 0 | 0/500 | 0.7 | 0.0 | 4.2 |
| take-lode | 47% [42, 51] | 4 / 61 | 0% [0, 1] | 0 / 0 | 0/500 | 0.7 | 0.1 | 5.4 |
| owner-line | 75% [71, 79] | 141 / 56 | 11% [8, 14] | 53 / 0 | 1/500 | 5.2 | 2.0 | 3.3 |
| ore-silent | 83% [79, 86] | 145 / 21 | 50% [46, 54] | 250 / 0 | 49/500 | 0.0 | 1.4 | 31.1 |
| ore-share-2 | 38% [34, 43] | 45 / 145 | 12% [9, 15] | 60 / 0 | 3/500 | 0.0 | 0.4 | 20.1 |
| ore-share-4 | 23% [20, 27] | 29 / 203 | 6% [4, 9] | 31 / 0 | 1/500 | 0.0 | 0.4 | 29.5 |
| ore-share-4-drive | 49% [44, 53] | 71 / 119 | 17% [14, 21] | 86 / 0 | 4/500 | 0.0 | 1.6 | 30.2 |
| owner-line-ore-4 | 54% [49, 58] | 102 / 124 | 15% [13, 19] | 77 / 0 | 3/500 | 4.4 | 3.0 | 18.1 |
| no-forced-elite | 85% [81, 87] | 142 / 10 | 0% [0, 1] | 1 / 0 | 0/500 | 0.0 | 0.0 | 0.1 |
| regular-heal | 77% [73, 80] | 100 / 8 | 0% [0, 1] | 0 / 0 | 0/500 | 0.0 | 0.0 | 0.2 |
| boss-hp-100 | 72% [67, 75] | 69 / 2 | 0% [0, 1] | 0 / 0 | 0/500 | 0.0 | 0.0 | 0.1 |

What the probes say:

- **Drafting decides Act 1 for the bots.** Six kinds, each always taken alone, clearly raise the expert's Act 1
  clears: the Drystone Wall (78%, 103 seeds gained, 6 lost), the Pail of Daylight (76%), Drive Home (75%), the
  Cairn (68%), Raise the Fold (68%) and Brace (67%). Set a Prop (61%, 57 gained, 43 lost) and Temper (59%) leave it
  level. Raising Drive Home at the forge does more than any card (86%).
- **Fourteen kinds, each always taken alone, lower the expert's Act 1 clears to 38 to 49%.** They are Pick,
  Mattock, Sledge, Chisel, Swing Through, Read the Grain, Lampstone, Hone, Topple, Dazzle, Muffle, Burst the Vein,
  Light the Room and Struck Lode. That reads "never worth taking" only for this player: its leaf may not know how
  to use them, and the owner took Light the Room and Struck Lode in his first win.
- **Only the spikes carry the expert through Act 2:** Temper 12% (61 seeds gained, 0 lost) and Raise the Fold 6%
  (30 gained, 0 lost).
- **The expert's own valuation keeps it out of the Salt's seam.** Its leaf prices digging below the noise: the
  arrivals the noise brings in cost more than the ore is worth (value.ts `orePrice` counts only the fights left in
  the act). Pricing ore at 2 or 4 times its price makes it dig 20 to 30 ore in the Salt. That costs it Act 1 (38%
  and 23%) and gains Act 2 (12% and 6%). With digging silent, it wins 49 of 500 Hard runs. So noise is a real
  brake on the economy, and digging is a choice with a price.
- **Of Hard's rules, the forced elite costs the expert the most in Act 1.** With no forced elite it clears 85% (142
  seeds gained, 10 lost). Regular's heal alone gives 77%, and boss and elite health at 100% gives 72%. Taking
  Rubble out could not be measured, because the engine refuses `hardJunk=null`.

### A fight that never ends

The sim stops a run at 20,000 actions. Two kinds of fight reached that cap. Each was traced turn by turn with
`salt-probe.ts --fight`.

- **A softlock: neither side can end the fight.** The trace is owner-line, seed 1000927, fight 10 (the
  Road-Crawlers), on Hard. Wren stands at 3 HP behind two Raise the Folds that mend. Three standing spikes ring
  every Work, so a Salt-Eel arrives in nearly every Work. Each eel is a level higher than the last, and by Work
  19,000 the eels have about 300,000 HP each. Wren cannot die and cannot clear the room. Runs that ended this way:
  5 of 500 owner-line runs, 10 of 500 owner-line + ore 4 runs, newcomer seed 1002453 on Regular (fight 18) and p4
  seed 1003251 on Regular (fight 19). The owner's first winning deck stood the same spikes.
- **A bot that stops laying cards.** The trace is take-cairn, seed 1000633, fight 15 (the Household). The expert
  lays nothing behind a Drystone Wall that mends, and the Household never breaks through. Runs that ended this way:
  11 of 500 p4 Regular runs and 6 of 500 take-cairn runs. This one is the bot's stall, not the game's: a person
  would attack. The tables leave capped runs out of Works and noise.

## Not measured

- **The model players** (`packages/players`, `pnpm play:session`). They are model sessions, not sim players, and
  they cost model time.
- **The owner's own runs, measured as the players are measured.** Another part of this read covers them
  (his-runs.notes.md). Here his outcomes come from the run logs: a loss to the Act 1 boss, a loss in Act 2, a loss
  in Act 3, then two wins.
- **Rubble's share of Hard.** The engine refuses the override.
- **How much of each fight is hidden**, and what lifting it costs. That is the intent part of the read.
- **The confirm seed pool.** Every number here is on dev[0..500). A gap of under about 6 points between two
  players or difficulties is inside the Wilson interval at n = 500; the paired counts are the test.
