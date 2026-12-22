# Delve!: which cards a player takes that tries them in fights

Runs of 22 December on Hard by the strongest test player. In the files named `trials` it chooses its cards by trial fights: for each card offered, and for taking none, it plays fights that lie ahead with that deck, on the same rolls, and takes what wins most. In `own` the same player chooses by its table of worths, on the same starts.

| file | build | starts | won |
|---|---|---|---|
| `2a30fb78f-trials.jsonl` | 2a30fb78f | 120: sixty of the first set, sixty more | 68 |
| `2a30fb78f-own.jsonl` | the same | the same 120 | 51 |
| `1fd26270f-trials.jsonl` | 1fd26270f (the rows name d2778e9ff: the same game with a newer player laid on) | 60 | 28 |
| `93216ddc5-trials.jsonl` | 93216ddc5 | 20 | 14 |

A line a run. `cards` is every choice of cards in order: `act`, `from` (`reward`, `shop`, `other`: the opening offer or an event), `offered`, and `took` (empty: none). `fights[].held.deck` is the deck as each fight opened, `deck` the last one. The trial fights themselves were not kept.

None taken, shops aside: 669 of 2331 offers by trials, 70 of 1336 by its own table.

Taken of the times offered, shops aside, all 200 runs by trials beside the 120 by its own table; sorted by the first.

| card | by trials | | by its table | |
|---|---|---|---|---|
| lightroom | 163 of 217 | 75% | 111 of 134 | 83% |
| prop | 42 of 63 | 67% | 32 of 34 | 94% |
| rampart | 103 of 182 | 57% | 66 of 91 | 73% |
| raisecourse | 23 of 45 | 51% | 20 of 22 | 91% |
| split | 26 of 56 | 46% | 35 of 37 | 95% |
| cavein | 51 of 114 | 45% | 31 of 60 | 52% |
| glowworm | 22 of 51 | 43% | 16 of 29 | 55% |
| hurdle | 44 of 104 | 42% | 54 of 63 | 86% |
| pail | 20 of 48 | 42% | 22 of 30 | 73% |
| faultline | 16 of 39 | 41% | 16 of 20 | 80% |
| shim | 20 of 50 | 40% | 28 of 35 | 80% |
| penin | 21 of 53 | 40% | 23 of 31 | 74% |
| moonstone | 15 of 38 | 39% | 15 of 19 | 79% |
| tailings | 40 of 106 | 38% | 28 of 54 | 52% |
| fold | 105 of 286 | 37% | 23 of 163 | 14% |
| crust | 15 of 41 | 37% | 8 of 24 | 33% |
| hush | 17 of 50 | 34% | 12 of 25 | 48% |
| grain | 11 of 33 | 33% | 9 of 18 | 50% |
| cairn | 21 of 66 | 32% | 31 of 35 | 89% |
| foot | 14 of 44 | 32% | 0 of 21 | 0% |
| behindwall | 13 of 43 | 30% | 12 of 22 | 55% |
| dazzle | 16 of 53 | 30% | 17 of 32 | 53% |
| adze | 19 of 66 | 29% | 17 of 35 | 49% |
| hail | 12 of 42 | 29% | 15 of 23 | 65% |
| spit | 16 of 56 | 29% | 21 of 33 | 64% |
| drill | 14 of 49 | 29% | 14 of 27 | 52% |
| behindstones | 12 of 44 | 27% | 6 of 24 | 25% |
| mirror | 14 of 52 | 27% | 19 of 33 | 58% |
| echo | 12 of 45 | 27% | 6 of 25 | 24% |
| swing | 14 of 53 | 26% | 8 of 28 | 29% |
| ambush | 14 of 53 | 26% | 12 of 38 | 32% |
| muffle | 17 of 66 | 26% | 19 of 39 | 49% |
| staggered | 12 of 47 | 26% | 2 of 29 | 7% |
| readstones | 13 of 53 | 25% | 16 of 32 | 50% |
| burst | 36 of 150 | 24% | 4 of 86 | 5% |
| noon | 11 of 46 | 24% | 17 of 30 | 57% |
| wedge | 14 of 59 | 24% | 12 of 31 | 39% |
| freezethaw | 24 of 102 | 24% | 47 of 50 | 94% |
| auger | 15 of 64 | 23% | 8 of 35 | 23% |
| barrow | 13 of 56 | 23% | 11 of 40 | 28% |
| shatter | 16 of 69 | 23% | 3 of 34 | 9% |
| clear | 12 of 52 | 23% | 0 of 37 | 0% |
| scoring | 12 of 52 | 23% | 12 of 33 | 36% |
| getbehind | 11 of 48 | 23% | 0 of 22 | 0% |
| niche | 11 of 49 | 22% | 11 of 33 | 33% |
| edgeonedge | 12 of 54 | 22% | 7 of 31 | 23% |
| motherlode | 8 of 37 | 22% | 0 of 21 | 0% |
| waymark | 11 of 51 | 22% | 7 of 28 | 25% |
| hatchet | 13 of 61 | 21% | 19 of 33 | 58% |
| peg | 12 of 57 | 21% | 10 of 36 | 28% |
| findgrain | 8 of 38 | 21% | 2 of 16 | 12% |
| paydirt | 20 of 101 | 20% | 6 of 58 | 10% |
| ineyes | 10 of 51 | 20% | 21 of 36 | 58% |
| standing | 10 of 51 | 20% | 1 of 34 | 3% |
| anvil | 10 of 51 | 20% | 26 of 26 | 100% |
| aside | 10 of 51 | 20% | 3 of 32 | 9% |
| turf | 21 of 108 | 19% | 41 of 67 | 61% |
| hone | 12 of 62 | 19% | 7 of 30 | 23% |
| shake | 10 of 52 | 19% | 24 of 27 | 89% |
| spalling | 8 of 43 | 19% | 11 of 29 | 38% |
| follow | 9 of 49 | 18% | 4 of 30 | 13% |
| hammer | 9 of 50 | 18% | 4 of 23 | 17% |
| longshift | 18 of 101 | 18% | 23 of 57 | 40% |
| door | 8 of 45 | 18% | 1 of 27 | 4% |
| featherplug | 35 of 198 | 18% | 0 of 115 | 0% |
| holdsplit | 8 of 47 | 17% | 0 of 29 | 0% |
| drawedge | 8 of 48 | 17% | 2 of 33 | 6% |
| cast | 8 of 48 | 17% | 7 of 25 | 28% |
| landslide | 18 of 110 | 16% | 3 of 64 | 5% |
| dowsing | 8 of 50 | 16% | 0 of 22 | 0% |
| guide | 12 of 84 | 14% | 18 of 54 | 33% |
| wind | 7 of 53 | 13% | 0 of 27 | 0% |
| gap | 14 of 111 | 13% | 8 of 51 | 16% |
| doubleshift | 10 of 88 | 11% | 5 of 53 | 9% |
| drillline | 5 of 44 | 11% | 1 of 21 | 5% |
| heirloom | 11 of 97 | 11% | 9 of 47 | 19% |
| digin | 6 of 53 | 11% | 1 of 31 | 3% |
| weakspot | 4 of 37 | 11% | 1 of 28 | 4% |
| kit | 6 of 57 | 11% | 1 of 32 | 3% |
| commission | 5 of 48 | 10% | 0 of 26 | 0% |
| breakguard | 6 of 58 | 10% | 0 of 35 | 0% |
| sledge | 5 of 49 | 10% | 1 of 32 | 3% |
| temper | 20 of 200 | 10% | 35 of 101 | 35% |
| lode | 10 of 102 | 10% | 20 of 54 | 37% |
| gatepost | 5 of 51 | 10% | 0 of 32 | 0% |
| crowbar | 4 of 46 | 9% | 5 of 26 | 19% |
| gad | 5 of 58 | 9% | 2 of 41 | 5% |
| sap | 4 of 48 | 8% | 0 of 25 | 0% |
| buttress | 4 of 49 | 8% | 1 of 23 | 4% |
| luckyfind | 5 of 62 | 8% | 5 of 38 | 13% |
| runcrack | 4 of 50 | 8% | 0 of 28 | 0% |
| counterweight | 3 of 39 | 8% | 0 of 17 | 0% |
| salt | 4 of 57 | 7% | 0 of 30 | 0% |
| eyes | 3 of 45 | 7% | 0 of 30 | 0% |
| bar | 3 of 49 | 6% | 0 of 37 | 0% |
| wedgecairn | 3 of 50 | 6% | 0 of 31 | 0% |
| drive | 9 of 157 | 6% | 10 of 95 | 11% |
| brittle | 3 of 53 | 6% | 0 of 32 | 0% |
| heaped | 3 of 56 | 5% | 1 of 33 | 3% |
| rebuild | 2 of 42 | 5% | 4 of 26 | 15% |
| cart | 2 of 43 | 5% | 6 of 27 | 22% |
| topple | 2 of 44 | 5% | 0 of 19 | 0% |
| counting | 2 of 48 | 4% | 0 of 22 | 0% |
| capstone | 2 of 53 | 4% | 1 of 29 | 3% |
| mark | 3 of 117 | 3% | 13 of 74 | 18% |
