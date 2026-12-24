# Only Skating · Hard · answer to the attack

## Reproduction

Run these commands in order from a clean login shell. In a copy, use its absolute directory on each line. No exported variables or installs are needed.

```sh
cd <the attempts folder>/codex && ./reproduce.sh
cd <the attempts folder>/codex && ./variant.sh
cd <the attempts folder>/codex && ./report.sh
```

The scripts use Python 3, Bash and Apple clang++ in C++17 mode. They put temporary files under .tmp. low.sh waits above load 12 and requests nice 19 plus background QoS. This sandbox denies setpriority. The background clamp remains active. At most four simulation workers run together. The T3 copy retains the trunk targets path. It consumes its local tables.

### Old game, original attack players

The full attack was large. I reran the beginning of **every policy in every batch**. The fresh rows in `attack/sim/out/` must equal the corresponding supplied rows byte for byte. `reproduce.sh` checks the archived rules and source before patching. Batch 2 used the earlier Passenger decision and omitted checkpoints. The script restores both historical details. The full quantitative comparisons below are recounts of the supplied logs and rows in `attack/ref/` and the archived round-two data. They are separate from the fresh prefixes. Batch one includes 61000–61399. All others include 62000–62159. Every batch has four kinds. Every fresh prefix matched the corresponding original seeds exactly.

| Batch | Fresh seeds per policy and kind | Identical fresh rows | Full rows recounted | Comparison |
| --- | --- | --- | --- | --- |
| 1 | 61000–61031 | 1280 | 16000 | choice, safety, prices, no feats |
| 2 | 62000–62023 | 96 | 640 | rollout |
| 3 | 62000–62007 | 832 | 16640 | two forced blessing visits |
| 4 | 62000–62007 | 512 | 10240 | every first part |
| 5 | 62000–62005 | 1920 | 51200 | every first card |
| 6 | 62000–62011 | 384 | 5120 | buying and last Rest |
| 7 | 62000–62015 | 192 | 1920 | prepared drafts |
| 8 | 62000–62011 | 48 | 640 | pure drafts |
| 9 | 62000–62011 | 96 | 1280 | greed |
| 10 | 62000–62015 | 64 | 640 | prepared without feats |
| 11 | 62000–62023 | 192 | 1280 | score and ride tallies |
| 12 | 62000–62011 | 336 | 4480 | six cards with rollout |

The prefix sizes and comparisons are in `attack/replayed.csv`. See `attack/recount.txt` for the policy rows, original paired 95% intervals and combat tallies. `attack/extra.txt` recomputes purchases, Passenger caps, the minimum fixes and both park examples. Its inputs include `v2/results/{purchase.csv,lines.csv,spin.txt,flip.txt,hands.txt,grind.txt}`. Policy arguments come from each file's style and policy columns. This keeps even the rare interventions in the replay.

| Finding | Check against round two | Result |
| --- | --- | --- |
| 1 | b1, b2, b6, b7, b10 | Matches. Disabling feats changed rollout wins −0.2 pp [−1.0, +0.7]. Plan redemption −0.5 [−1.9, +1.0]. 0/492 third-act splash payments. |
| 2 | b2 vs published, b8 | Matches. 89.4% vs 76.4%, +13.0 [10.1, 15.9]. Pure 79.4–81.9%. |
| 3 | b7, v2 hands and exact common search | Matches. 185/640 rollout redemptions. Both kits cost four. Commons need at least two fixes under the two-copy search. The examples still work with unlimited copies. |
| 4 | b1, b6 and all 1,273 pairs | Matches. Cheap 69.8% then 80.0% under rollout. At 4–7 HP the gain was 0.59 pp ±4.25. Preboss gains 2.22 ±8.18 and 0.93 ±7.13. Park both +7.8 [5.7, 9.9]. |
| 5 | b2, b11 | Matches. 3.8 rides in 62.3 turns. Longest at most three on 639/640. Fewer than two kinds held on average. The exact shares vary by batch. |
| 6 | b1, b6, b9 | Matches. 58.9% careful, 67.1% without the preboss rule. Rollout greed +0.9 [−1.0, 2.8]. |
| 7 | b6, v2 Act 4 states | Matches. 479/489 with both. Plan won 19/25 below cap 10 and 150/168 at 10–19. |
| 8 | b3, b4 | Matches. Bell and Cracked both 82.8%. Bone +4.1 [1.3, 6.8] and Hunger −2.8 [−5.5, −0.1] at the first Rest. |
| 9 | b5, b12 | Matches. Drop In +12.8 on the old player. Under rollout Wind Up −9.7 [−12.9, −6.4] and 540 +4.1 [0.9, 7.3]. |
| 10 | Old report and tests 1–9 | Criticism holds. The two zero-win census arms cannot detect a carry. The raw 141 lost and 57 saved give −6.60 pp. The old report averaged within seed. |
| 11 | v2 rules, design and opener test | Confirmed by inspection. The old 28.9-point opening draw was absent from the opening rules. Alternatives below. |
| 12 | v2 prose and cards | Confirmed the naming and arithmetic faults. With headings and tables, the opening before the Velvet subheading has 311 whitespace tokens and the score passage 340. Both match. |

## Revised game and method

The unit is one run on a fixed Hard T3 road. A win through Lord includes every arrival in Act 4. A whole win requires redemption or beating the Passenger. Health is zero on death. Damage is gross damage including overkill. Turns and damage in the main tables end at Lord and exclude the separate Bailiff lines.

All rates show successes/starts and percent with a 95% Wilson interval. Wilson intervals on pooled starts are descriptive. Seed and donor reuse can narrow them. Differences are **percentage points**. I pair identical seeds and drafts, average within seed, then use ±1.96 standard errors across seeds. Continuous means use the same seed convention. A zero-width difference means no observed discordance or variation. Small item panels are screens. There is no multiple testing correction. Late intervals describe new shuffles conditional on the selected bank.

Files under `results3/` use a space-delimited header. Each kind has its own file. The data files take the form kind.txt or kind-panel.txt. The bare names cover 73000–73111, tests 75000–75047, items 76000–76019, detail 77000–77047 and late 78000–78127. Extra uses the main seeds 73000–73111. Mix is in flip.txt and Open in spin.txt for Choose. The Never controls for these are in hands.txt and grind.txt. Trials on 71200–71247 informed tuning. The repricing section flags which seeds were also used for tuning. The old data and results folders at top level are inactive.

**Fight player.** Enumerate legal subsets, targets and protections. Keep the highest-valued Land and Ride. Compare their remaining fights on eight paired reshuffles of the sorted unseen pile. Use the one-hand evaluator only for continuation and offer estimates. Value surviving health and score death as −60. Ties land. Play the Passenger the same way. This implements the attack's strongest decision with a 120-turn continuation guard in place of 14. Strong doubles the samples. The actual fight has its own order. Careful and Quick are interventions that require landing. They still use the full Bailiff search.

**Bailiff player.** All next hands are face up. Search affordable subsets and every decay choice across the line. Skip subsets where another symbol fits without any downside. Discard a state dominated on symbols, Grip, energy and health. A player can concede. Maximize remaining health including the toll. Plan values each surplus clearance at 7 health, up to three. At Velvet a live full payment gets priority. An Act 4 success trace records each card by physical copy.

**Buyer.** Simulate walking and affordable combinations on three common samples of the next public encounter. Use the current deck, the new exposure and public spots. A win is worth health left. A fight death scores −55 and dying to the Bailiff −75. Future value per blessing is 10/8/2/0 by act. A Rest purchase gives up an estimated 16 below 65% health or 4 otherwise. No per-blessing weights. Plan pushes for two by the last Rest. Ordinary combat search is identical across buyers. These are informed policies. There is no proof of optimal drafting or play.

**Draft.** Pure takes symbols of only its kind. Splash allows up to four off-kind cards and favours cheap ones. Plain support is available to both. Prepared favours the named kind and fills gaps below seven of each. Mix insists on least represented kinds. Open values any useful card. The first ordinary reward slot follows the chosen shelf. Prepared and Mix may change to the thinnest shelf between acts. The score in worth() prices points, Block, cost, symbols and effects. Shops buy a top card if affordable, then remove an Ollie and try a part. First parts use a fixed priority with a kind preference. Forced comparisons bypass that priority.

## Reading the results

The biggest difference is on the road to Velvet. On the prepared test panel, allowing the three acts to settle by feat gave 31 redemptions in 192 attempts. Removing payment gave zero. In ordinary splash play, removing payment cost 5.2 points through Lord and the interval reaches zero. The stakes are different for a player who can skip the last two acts’ blessings.

The final park now depends on a ride. One hand produced zero redemptions in the planted Act 4 test. A full line produced 303 in 512. A player who had filled six blessing slots could still arrive with old debt. The last Rest can erase only one.

The strongest caveats are the one-act concentration of blind purchase losses, the starting part spread and the simple random buyer who commits to all eight. The paired difference between Plan and that buyer includes zero. The data do not establish an optimal buyer.

## A · Blessings

Always takes as many as possible, left first. The Never player declines every blessing. One limits Choose to one per visit. Strict also waits until all old debts are clear. Choose can take both. This table ends at Lord.

| Draft | Always | Never | One | Strict | Choose |
| --- | --- | --- | --- | --- | --- |
| Spin | 0/112 · 0.0 [0.0, 3.3] | 75/112 · 67.0 [57.8, 75.0] | 80/112 · 71.4 [62.5, 79.0] | 81/112 · 72.3 [63.4, 79.8] | 80/112 · 71.4 [62.5, 79.0] |
| Flip | 1/112 · 0.9 [0.2, 4.9] | 75/112 · 67.0 [57.8, 75.0] | 76/112 · 67.9 [58.7, 75.8] | 76/112 · 67.9 [58.7, 75.8] | 77/112 · 68.8 [59.7, 76.6] |
| Hands | 0/112 · 0.0 [0.0, 3.3] | 73/112 · 65.2 [56.0, 73.4] | 73/112 · 65.2 [56.0, 73.4] | 73/112 · 65.2 [56.0, 73.4] | 77/112 · 68.8 [59.7, 76.6] |
| Grind | 0/112 · 0.0 [0.0, 3.3] | 66/112 · 58.9 [49.7, 67.6] | 74/112 · 66.1 [56.9, 74.2] | 77/112 · 68.8 [59.7, 76.6] | 73/112 · 65.2 [56.0, 73.4] |
| Spin + splash | 0/112 · 0.0 [0.0, 3.3] | 74/112 · 66.1 [56.9, 74.2] | 80/112 · 71.4 [62.5, 79.0] | 80/112 · 71.4 [62.5, 79.0] | 82/112 · 73.2 [64.3, 80.5] |
| Flip + splash | 0/112 · 0.0 [0.0, 3.3] | 72/112 · 64.3 [55.1, 72.6] | 78/112 · 69.6 [60.6, 77.4] | 79/112 · 70.5 [61.5, 78.2] | 78/112 · 69.6 [60.6, 77.4] |
| Hands + splash | 1/112 · 0.9 [0.2, 4.9] | 71/112 · 63.4 [54.2, 71.7] | 79/112 · 70.5 [61.5, 78.2] | 79/112 · 70.5 [61.5, 78.2] | 84/112 · 75.0 [66.2, 82.1] |
| Grind + splash | 0/112 · 0.0 [0.0, 3.3] | 67/112 · 59.8 [50.6, 68.4] | 77/112 · 68.8 [59.7, 76.6] | 77/112 · 68.8 [59.7, 76.6] | 82/112 · 73.2 [64.3, 80.5] |

| Splash buyer | Through Lord | Whole | Blessings by Lord or death | Through Lord vs Never |
| --- | --- | --- | --- | --- |
| never | 284/448 · 63.4 [58.8, 67.7] | 235/448 · 52.5 [47.8, 57.0] | 0.00 [0.00, 0.00] | +0.0 [0.0, 0.0] |
| always | 1/448 · 0.2 [0.0, 1.3] | 0/448 · 0.0 [0.0, 0.9] | 5.61 [5.44, 5.79] | -63.2 [-69.7, -56.6] |
| random | 154/448 · 34.4 [30.1, 38.9] | 47/448 · 10.5 [8.0, 13.7] | 3.61 [3.40, 3.82] | -29.0 [-36.2, -21.8] |
| cheap | 12/448 · 2.7 [1.5, 4.6] | 0/448 · 0.0 [0.0, 0.9] | 5.57 [5.42, 5.73] | -60.7 [-67.9, -53.6] |
| one | 314/448 · 70.1 [65.7, 74.1] | 237/448 · 52.9 [48.3, 57.5] | 0.90 [0.80, 1.00] | +6.7 [3.2, 10.2] |
| strict | 315/448 · 70.3 [65.9, 74.4] | 237/448 · 52.9 [48.3, 57.5] | 0.81 [0.72, 0.90] | +6.9 [3.4, 10.4] |
| choose | 326/448 · 72.8 [68.5, 76.7] | 251/448 · 56.0 [51.4, 60.6] | 1.33 [1.23, 1.44] | +9.4 [5.6, 13.1] |

Random takes a random one on a coin flip. Cheap buys at the single price while more than ten health remains. The paired blind test chooses a visit uniformly among the first nine before the run. Both players use Choose elsewhere. On reaching that visit with room and health, one must take the left blessing and the other must walk. The next two tests fix the preboss visits. The final test compares buying as many as possible at the park against walking on every arrival. Its outcome is a whole win.

| Visit | Walk | Buy | Lost | Saved | Buy − walk |
| --- | --- | --- | --- | --- | --- |
| Uniform visit | 316/413 · 76.5 [72.2, 80.3] | 273/413 · 66.1 [61.4, 70.5] | 62 | 19 | -12.7 [-18.9, -6.4] |
| Uniform · Act 1 | 120/168 · 71.4 [64.2, 77.7] | 127/168 · 75.6 [68.6, 81.5] | 6 | 13 | +4.5 [-0.6, 9.5] |
| Uniform · Act 2 | 89/127 · 70.1 [61.6, 77.4] | 91/127 · 71.7 [63.3, 78.8] | 4 | 6 | +1.8 [-3.7, 7.3] |
| Uniform · Act 3 | 107/118 · 90.7 [84.1, 94.7] | 55/118 · 46.6 [37.9, 55.6] | 52 | 0 | -46.9 [-58.6, -35.2] |
| Before boss 1 | 123/178 · 69.1 [62.0, 75.4] | 127/178 · 71.3 [64.3, 77.5] | 6 | 10 | +2.1 [-2.9, 7.1] |
| Before boss 2 | 137/189 · 72.5 [65.7, 78.4] | 135/189 · 71.4 [64.6, 77.4] | 14 | 12 | -1.0 [-6.7, 4.6] |
| At the park | 105/139 · 75.5 [67.8, 81.9] | 0/139 · 0.0 [0.0, 2.7] | 105 | 0 | -75.4 [-84.5, -66.2] |

See pairs.csv for each eligible comparison. Uniform by act repeats the corresponding rows of Uniform visit. Preboss and park tests use the tests panel. A cheap early blessing may still be a good purchase. The trap claim concerns repeated unprepared purchases and the average intervention.

For the last Rest on the main panel, one forced left blessing against walking gives the following whole wins. Both groups reached the park on the same seeds. Also compare giving back the heal or fix after buying at an earlier Rest with the usual cost. This keeps the buyer estimate fixed.

| Intervention | Control | Changed | Delta |
| --- | --- | --- | --- |
| One at Velvet | 251/326 · 77.0 [72.1, 81.2] | 92/326 · 28.2 [23.6, 33.3] | -48.7 [-54.7, -42.8] |
| Keep Rest | 326/448 · 72.8 [68.5, 76.7] | 337/448 · 75.2 [71.0, 79.0] | +2.5 [0.4, 4.5] |
| No chosen shelf | 326/448 · 72.8 [68.5, 76.7] | 280/448 · 62.5 [57.9, 66.9] | -10.3 [-16.3, -4.2] |

## B · Waiting on a won fight

| Draft | Delay | Control | Delayed | Change | Extra rides | Health spent |
| --- | --- | --- | --- | --- | --- | --- |
| Spin + splash | stall | 82/112 · 73.2 [64.3, 80.5] | 82/112 · 73.2 [64.3, 80.5] | +0.0 [-2.5, 2.5] | 213 | 1224 |
| Spin + splash | stack | 82/112 · 73.2 [64.3, 80.5] | 15/112 · 13.4 [8.3, 20.9] | -59.8 [-68.9, -50.7] | 3037 | 17358 |
| Flip + splash | stall | 78/112 · 69.6 [60.6, 77.4] | 77/112 · 68.8 [59.7, 76.6] | -0.9 [-4.8, 3.0] | 216 | 1269 |
| Flip + splash | stack | 78/112 · 69.6 [60.6, 77.4] | 17/112 · 15.2 [9.7, 23.0] | -54.5 [-63.7, -45.2] | 2996 | 17132 |
| Hands + splash | stall | 84/112 · 75.0 [66.2, 82.1] | 81/112 · 72.3 [63.4, 79.8] | -2.7 [-5.7, 0.3] | 327 | 1123 |
| Hands + splash | stack | 84/112 · 75.0 [66.2, 82.1] | 16/112 · 14.3 [9.0, 22.0] | -60.7 [-69.8, -51.6] | 4264 | 16214 |
| Grind + splash | stall | 82/112 · 73.2 [64.3, 80.5] | 77/112 · 68.8 [59.7, 76.6] | -4.5 [-8.3, -0.6] | 215 | 1208 |
| Grind + splash | stack | 82/112 · 73.2 [64.3, 80.5] | 11/112 · 9.8 [5.6, 16.7] | -63.4 [-72.4, -54.4] | 2882 | 16547 |

Stall delays lethal after a new debt. Stack does it in any road fight. Up to three delays per fight, each at most 10 health with more than 6 remaining. Both exclude a lethal Call. The only window for blessing payment has already closed. A change in later outcomes can still come from changed healing or shopping.

## C · Drafts and damage

| Choose draft | Through Lord | Whole | Damage/turn | Act 3 damage/turn | Rides/start | Turns/fight by act |
| --- | --- | --- | --- | --- | --- | --- |
| Spin | 80/112 · 71.4 [62.5, 79.0] | 51/112 · 45.5 [36.6, 54.8] | 159.6 [153.4, 165.8] | 306.3 [293.9, 318.7] | 5.5 [5.0, 6.0] | 3.04 / 2.21 / 3.06 |
| Flip | 77/112 · 68.8 [59.7, 76.6] | 46/112 · 41.1 [32.4, 50.3] | 158.4 [151.5, 165.2] | 315.9 [305.0, 326.8] | 7.4 [6.8, 7.9] | 3.01 / 2.30 / 2.93 |
| Hands | 77/112 · 68.8 [59.7, 76.6] | 71/112 · 63.4 [54.2, 71.7] | 161.4 [154.9, 168.0] | 317.3 [305.7, 329.0] | 10.8 [10.1, 11.5] | 3.05 / 2.24 / 2.87 |
| Grind | 73/112 · 65.2 [56.0, 73.4] | 58/112 · 51.8 [42.6, 60.8] | 138.9 [132.7, 145.1] | 261.5 [251.1, 271.9] | 6.9 [6.2, 7.5] | 3.22 / 2.59 / 3.50 |
| Spin + splash | 82/112 · 73.2 [64.3, 80.5] | 66/112 · 58.9 [49.7, 67.6] | 155.2 [148.9, 161.6] | 291.7 [280.2, 303.1] | 7.1 [6.5, 7.8] | 3.05 / 2.32 / 3.18 |
| Flip + splash | 78/112 · 69.6 [60.6, 77.4] | 46/112 · 41.1 [32.4, 50.3] | 155.8 [148.6, 162.9] | 300.6 [289.3, 312.0] | 8.4 [7.8, 9.1] | 2.97 / 2.32 / 3.11 |
| Hands + splash | 84/112 · 75.0 [66.2, 82.1] | 77/112 · 68.8 [59.7, 76.6] | 161.6 [155.2, 168.1] | 304.3 [291.7, 316.9] | 10.8 [10.1, 11.5] | 2.98 / 2.29 / 3.03 |
| Grind + splash | 82/112 · 73.2 [64.3, 80.5] | 62/112 · 55.4 [46.1, 64.2] | 143.2 [137.1, 149.2] | 259.4 [249.1, 269.7] | 8.5 [7.9, 9.2] | 3.12 / 2.56 / 3.59 |
| Mix | 60/112 · 53.6 [44.4, 62.5] | 9/112 · 8.0 [4.3, 14.6] | 120.8 [114.7, 126.9] | 204.5 [194.0, 214.9] | 11.0 [10.1, 11.9] | 3.26 / 2.87 / 4.14 |
| Open | 87/112 · 77.7 [69.1, 84.4] | 46/112 · 41.1 [32.4, 50.3] | 152.0 [146.5, 157.5] | 270.0 [259.4, 280.7] | 10.1 [9.5, 10.8] | 3.02 / 2.39 / 3.51 |
| Spin prepared | 72/112 · 64.3 [55.1, 72.6] | 25/112 · 22.3 [15.6, 30.9] | 143.1 [137.3, 148.9] | 242.5 [231.4, 253.5] | 9.8 [9.0, 10.5] | 2.95 / 2.40 / 3.69 |
| Flip prepared | 76/112 · 67.9 [58.7, 75.8] | 31/112 · 27.7 [20.2, 36.6] | 145.4 [139.1, 151.6] | 248.3 [237.5, 259.1] | 9.8 [9.1, 10.5] | 2.92 / 2.36 / 3.64 |
| Hands prepared | 78/112 · 69.6 [60.6, 77.4] | 40/112 · 35.7 [27.4, 44.9] | 146.3 [140.7, 151.8] | 247.9 [237.1, 258.8] | 10.7 [10.0, 11.5] | 2.94 / 2.37 / 3.59 |
| Grind prepared | 73/112 · 65.2 [56.0, 73.4] | 32/112 · 28.6 [21.0, 37.5] | 137.7 [131.6, 143.9] | 239.0 [228.2, 249.9] | 9.3 [8.6, 10.1] | 3.02 / 2.54 / 3.70 |

| Final deck at Lord or death | Cards with symbols | Spin | Flip | Hands | Grind |
| --- | --- | --- | --- | --- | --- |
| Spin | 21.4 | 21.4 | 0.0 | 0.0 | 0.0 |
| Flip | 21.6 | 0.0 | 21.6 | 0.0 | 0.0 |
| Hands | 21.5 | 0.0 | 0.0 | 21.5 | 0.0 |
| Grind | 20.9 | 0.0 | 0.0 | 0.0 | 20.9 |
| Spin + splash | 22.5 | 18.5 | 1.9 | 1.4 | 0.7 |
| Flip + splash | 23.1 | 1.6 | 19.3 | 1.7 | 0.7 |
| Hands + splash | 23.0 | 1.5 | 1.8 | 19.0 | 0.7 |
| Grind + splash | 22.0 | 1.2 | 1.6 | 1.2 | 18.1 |
| Mix | 17.2 | 4.4 | 4.4 | 4.3 | 4.1 |
| Open | 24.2 | 5.5 | 9.3 | 6.0 | 3.3 |
| Spin prepared | 24.2 | 8.3 | 6.5 | 5.5 | 4.7 |
| Flip prepared | 24.3 | 5.4 | 10.1 | 5.3 | 4.3 |
| Hands prepared | 24.3 | 5.3 | 6.4 | 8.7 | 4.5 |
| Grind prepared | 23.8 | 5.7 | 6.6 | 5.4 | 6.9 |

Paired cards count on two shelves. The labels describe drafting policies. In particular, the prepared drafts can converge. The table shows actual average physical cards.

## D · Where the runs ended

Probe at the first Rest of each act before that Rest's choice. Act 4 uses the deck after the last purchase. Each probe runs 12 fresh public deals with current deck, parts and blessings, 70 test health, no old debt and no spot before the park. The park asks for a double with all spots. A success needs a legal living landing even if conceding would be cheaper. The seed is the main row's seed with keyed(seed, act, deal 0–11, 817), then the normal Bailiff shuffle. A 0 means zero in twelve. Some means 1–8. Often means 9–12. This measures access, not actual payment. A pocket of successes may be missed. Compare within a checkpoint. Early deaths are shown separately.

Each row gives whole wins, deaths through Lord and later deaths. The first three death columns each read **ordinary / elite / boss / Bailiff**. Park deaths read **Velvet / Bailiff / Passenger**. Health is the nearest-rank 25th/50th/75th percentile at Lord or death, then at the end including zeros. A dash indicates no runs. `spread.csv` contains counts, individual Wilson intervals and every seed per cell, including empty cells. `checkpoints.csv` carries each actual deck state and outcome.

### Act 1 · Ultimate or Hat Trick

| Draft | Access | N | Wins | A1 | A2 | A3 | Park | Lord HP | End HP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spin | 0 | 23 | 7/23 · 30.4 [15.6, 50.9] | 0/0/0/0 | 0/0/0/0 | 7/0/0/0 | 0/0/9 | 0/26/39 | 0/0/14 |
| Spin | some | 11 | 6/11 · 54.5 [28.0, 78.7] | 0/0/0/0 | 0/0/0/0 | 5/0/0/0 | 0/0/0 | 0/13/44 | 0/2/20 |
| Spin | often | 78 | 38/78 · 48.7 [37.9, 59.6] | 0/0/0/0 | 0/0/0/0 | 20/0/0/0 | 0/0/20 | 0/29/41 | 0/0/25 |
| Flip | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip | 0 | 1 | 0/1 · 0.0 [0.0, 79.3] | 0/0/0/0 | 0/0/0/0 | 1/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip | some | 1 | 1/1 · 100.0 [20.7, 100.0] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 37/37/37 | 33/33/33 |
| Flip | often | 109 | 45/109 · 41.3 [32.5, 50.7] | 0/0/0/0 | 0/0/0/0 | 32/1/0/0 | 0/0/31 | 0/24/38 | 0/0/8 |
| Hands | 0 | 19 | 12/19 · 63.2 [41.0, 80.9] | 0/0/0/0 | 0/0/0/0 | 5/1/0/0 | 0/0/1 | 0/29/40 | 0/10/20 |
| Hands | some | 15 | 6/15 · 40.0 [19.8, 64.3] | 0/0/0/0 | 0/0/0/0 | 8/1/0/0 | 0/0/0 | 0/0/30 | 0/0/14 |
| Hands | often | 78 | 53/78 · 67.9 [57.0, 77.3] | 0/0/0/0 | 0/0/0/0 | 20/0/0/0 | 0/0/5 | 0/35/44 | 0/12/28 |
| Grind | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind | 0 | 18 | 10/18 · 55.6 [33.7, 75.4] | 0/0/0/0 | 0/0/0/0 | 5/0/0/0 | 0/0/3 | 0/23/42 | 0/3/16 |
| Grind | some | 18 | 9/18 · 50.0 [29.0, 71.0] | 0/0/0/0 | 0/0/0/0 | 9/0/0/0 | 0/0/0 | 0/0/29 | 0/0/11 |
| Grind | often | 75 | 39/75 · 52.0 [40.9, 62.9] | 0/0/0/0 | 0/0/0/0 | 23/1/0/0 | 0/0/12 | 0/29/42 | 0/1/13 |
| Spin + splash | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin + splash | 0 | 27 | 18/27 · 66.7 [47.8, 81.4] | 0/0/0/0 | 0/0/0/0 | 8/0/0/0 | 0/0/1 | 0/35/45 | 0/8/18 |
| Spin + splash | some | 20 | 11/20 · 55.0 [34.2, 74.2] | 0/0/0/0 | 0/0/0/0 | 5/0/0/0 | 0/0/4 | 0/31/42 | 0/1/11 |
| Spin + splash | often | 64 | 37/64 · 57.8 [45.6, 69.1] | 0/0/0/0 | 0/0/0/0 | 16/0/0/0 | 0/0/11 | 0/32/41 | 0/5/24 |
| Flip + splash | early | 2 | 0/2 · 0.0 [0.0, 65.8] | 2/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip + splash | 0 | 9 | 4/9 · 44.4 [18.9, 73.3] | 0/0/0/0 | 0/0/0/0 | 4/0/0/0 | 0/0/1 | 0/25/45 | 0/0/12 |
| Flip + splash | some | 2 | 1/2 · 50.0 [9.5, 90.5] | 0/0/0/0 | 0/0/0/0 | 1/0/0/0 | 0/0/0 | 0/0/50 | 0/0/27 |
| Flip + splash | often | 99 | 41/99 · 41.4 [32.2, 51.3] | 0/0/0/0 | 0/0/0/0 | 26/1/0/0 | 0/0/31 | 0/28/41 | 0/0/13 |
| Hands + splash | 0 | 28 | 17/28 · 60.7 [42.4, 76.4] | 0/0/0/0 | 0/0/0/0 | 8/0/0/0 | 0/0/3 | 0/26/40 | 0/10/21 |
| Hands + splash | some | 22 | 15/22 · 68.2 [47.3, 83.6] | 0/0/0/0 | 0/0/0/0 | 6/0/0/0 | 0/0/1 | 0/21/32 | 0/13/27 |
| Hands + splash | often | 62 | 45/62 · 72.6 [60.4, 82.1] | 0/0/0/0 | 0/0/0/0 | 14/0/0/0 | 0/0/3 | 24/36/44 | 0/18/28 |
| Grind + splash | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind + splash | 0 | 24 | 10/24 · 41.7 [24.5, 61.2] | 0/0/0/0 | 0/0/0/0 | 8/1/0/0 | 0/0/5 | 0/16/29 | 0/0/7 |
| Grind + splash | some | 22 | 11/22 · 50.0 [30.7, 69.3] | 0/0/0/0 | 0/0/0/0 | 4/0/0/0 | 0/0/7 | 17/22/34 | 0/0/17 |
| Grind + splash | often | 65 | 41/65 · 63.1 [50.9, 73.8] | 0/0/0/0 | 0/0/0/0 | 16/0/0/0 | 0/0/8 | 10/35/42 | 0/9/17 |
| Mix | 0 | 28 | 1/28 · 3.6 [0.6, 17.7] | 0/0/0/0 | 0/0/0/0 | 13/0/0/0 | 0/0/14 | 0/8/33 | 0/0/0 |
| Mix | some | 2 | 0/2 · 0.0 [0.0, 65.8] | 0/0/0/0 | 0/0/0/0 | 2/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Mix | often | 82 | 8/82 · 9.8 [5.0, 18.1] | 0/0/0/0 | 0/0/0/0 | 37/0/0/0 | 0/0/37 | 0/16/30 | 0/0/0 |
| Open | 0 | 18 | 6/18 · 33.3 [16.3, 56.3] | 0/0/0/0 | 0/0/0/0 | 5/0/0/0 | 0/0/7 | 0/28/40 | 0/0/5 |
| Open | some | 13 | 4/13 · 30.8 [12.7, 57.6] | 0/0/0/0 | 0/0/0/0 | 5/0/0/0 | 0/0/4 | 0/36/38 | 0/0/5 |
| Open | often | 81 | 36/81 · 44.4 [34.1, 55.3] | 0/0/0/0 | 0/0/0/0 | 15/0/0/0 | 0/0/30 | 22/36/41 | 0/0/18 |
| Spin prepared | 0 | 21 | 3/21 · 14.3 [5.0, 34.6] | 0/0/0/0 | 0/0/0/0 | 4/0/0/14 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin prepared | some | 16 | 3/16 · 18.8 [6.6, 43.0] | 0/0/0/0 | 0/0/0/0 | 3/0/0/8 | 0/1/1 | 0/0/10 | 0/0/0 |
| Spin prepared | often | 75 | 7/75 · 9.3 [4.6, 18.0] | 0/0/0/0 | 0/0/0/1 | 8/4/1/44 | 0/6/4 | 0/0/0 | 0/0/0 |
| Flip prepared | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip prepared | 0 | 2 | 1/2 · 50.0 [9.5, 90.5] | 0/0/0/0 | 0/0/0/0 | 0/0/0/1 | 0/0/0 | 0/0/19 | 0/0/19 |
| Flip prepared | some | 2 | 0/2 · 0.0 [0.0, 65.8] | 0/0/0/0 | 0/0/0/0 | 1/0/0/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip prepared | often | 107 | 8/107 · 7.5 [3.8, 14.1] | 0/0/0/1 | 0/0/0/1 | 11/7/0/63 | 0/10/6 | 0/0/0 | 0/0/0 |
| Hands prepared | 0 | 24 | 6/24 · 25.0 [12.0, 44.9] | 0/0/0/0 | 0/0/0/0 | 2/0/0/15 | 0/1/0 | 0/0/6 | 0/0/0 |
| Hands prepared | some | 19 | 6/19 · 31.6 [15.4, 54.0] | 0/0/0/0 | 0/0/0/0 | 2/1/0/8 | 0/0/2 | 0/0/13 | 0/0/11 |
| Hands prepared | often | 69 | 11/69 · 15.9 [9.1, 26.3] | 0/0/0/1 | 0/0/0/0 | 11/3/0/31 | 0/8/4 | 0/0/8 | 0/0/0 |
| Grind prepared | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind prepared | 0 | 15 | 2/15 · 13.3 [3.7, 37.9] | 0/0/0/0 | 0/0/0/0 | 1/0/0/11 | 0/1/0 | 0/0/0 | 0/0/0 |
| Grind prepared | some | 21 | 2/21 · 9.5 [2.7, 28.9] | 0/0/0/1 | 0/0/0/0 | 3/1/0/9 | 0/2/3 | 0/0/13 | 0/0/0 |
| Grind prepared | often | 75 | 17/75 · 22.7 [14.7, 33.3] | 0/0/0/0 | 0/0/0/0 | 17/2/0/27 | 0/10/2 | 0/0/12 | 0/0/0 |

### Act 2 · 4x4

| Draft | Access | N | Wins | A1 | A2 | A3 | Park | Lord HP | End HP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spin | 0 | 112 | 51/112 · 45.5 [36.6, 54.8] | 0/0/0/0 | 0/0/0/0 | 32/0/0/0 | 0/0/29 | 0/28/40 | 0/0/20 |
| Flip | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip | 0 | 111 | 46/111 · 41.4 [32.7, 50.7] | 0/0/0/0 | 0/0/0/0 | 33/1/0/0 | 0/0/31 | 0/24/38 | 0/0/8 |
| Hands | 0 | 112 | 71/112 · 63.4 [54.2, 71.7] | 0/0/0/0 | 0/0/0/0 | 33/2/0/0 | 0/0/6 | 0/32/43 | 0/10/24 |
| Grind | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind | 0 | 111 | 58/111 · 52.3 [43.0, 61.3] | 0/0/0/0 | 0/0/0/0 | 37/1/0/0 | 0/0/15 | 0/25/41 | 0/1/13 |
| Spin + splash | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin + splash | 0 | 68 | 39/68 · 57.4 [45.5, 68.4] | 0/0/0/0 | 0/0/0/0 | 20/0/0/0 | 0/0/9 | 0/33/42 | 0/6/23 |
| Spin + splash | some | 26 | 16/26 · 61.5 [42.5, 77.6] | 0/0/0/0 | 0/0/0/0 | 7/0/0/0 | 0/0/3 | 0/25/36 | 0/2/12 |
| Spin + splash | often | 17 | 11/17 · 64.7 [41.3, 82.7] | 0/0/0/0 | 0/0/0/0 | 2/0/0/0 | 0/0/4 | 19/37/44 | 0/7/18 |
| Flip + splash | early | 2 | 0/2 · 0.0 [0.0, 65.8] | 2/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip + splash | 0 | 87 | 38/87 · 43.7 [33.7, 54.1] | 0/0/0/0 | 0/0/0/0 | 26/1/0/0 | 0/0/22 | 0/27/42 | 0/0/12 |
| Flip + splash | often | 23 | 8/23 · 34.8 [18.8, 55.1] | 0/0/0/0 | 0/0/0/0 | 5/0/0/0 | 0/0/10 | 7/29/39 | 0/0/13 |
| Hands + splash | 0 | 84 | 57/84 · 67.9 [57.3, 76.9] | 0/0/0/0 | 0/0/0/0 | 21/0/0/0 | 0/0/6 | 0/31/41 | 0/16/26 |
| Hands + splash | some | 17 | 12/17 · 70.6 [46.9, 86.7] | 0/0/0/0 | 0/0/0/0 | 5/0/0/0 | 0/0/0 | 0/37/47 | 0/10/27 |
| Hands + splash | often | 11 | 8/11 · 72.7 [43.4, 90.3] | 0/0/0/0 | 0/0/0/0 | 2/0/0/0 | 0/0/1 | 15/28/44 | 0/18/29 |
| Grind + splash | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 1/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind + splash | 0 | 60 | 32/60 · 53.3 [40.9, 65.4] | 0/0/0/0 | 0/0/0/0 | 17/1/0/0 | 0/0/10 | 0/24/41 | 0/2/16 |
| Grind + splash | some | 32 | 22/32 · 68.8 [51.4, 82.0] | 0/0/0/0 | 0/0/0/0 | 7/0/0/0 | 0/0/3 | 10/31/41 | 0/9/17 |
| Grind + splash | often | 19 | 8/19 · 42.1 [23.1, 63.7] | 0/0/0/0 | 0/0/0/0 | 4/0/0/0 | 0/0/7 | 2/29/37 | 0/0/11 |
| Mix | 0 | 10 | 0/10 · 0.0 [0.0, 27.8] | 0/0/0/0 | 0/0/0/0 | 8/0/0/0 | 0/0/2 | 0/0/0 | 0/0/0 |
| Mix | some | 21 | 0/21 · 0.0 [0.0, 15.5] | 0/0/0/0 | 0/0/0/0 | 12/0/0/0 | 0/0/9 | 0/0/24 | 0/0/0 |
| Mix | often | 81 | 9/81 · 11.1 [6.0, 19.8] | 0/0/0/0 | 0/0/0/0 | 32/0/0/0 | 0/0/40 | 0/22/32 | 0/0/0 |
| Open | 0 | 42 | 15/42 · 35.7 [23.0, 50.8] | 0/0/0/0 | 0/0/0/0 | 13/0/0/0 | 0/0/14 | 0/28/40 | 0/0/21 |
| Open | some | 5 | 4/5 · 80.0 [37.6, 96.4] | 0/0/0/0 | 0/0/0/0 | 1/0/0/0 | 0/0/0 | 26/33/37 | 6/28/28 |
| Open | often | 65 | 27/65 · 41.5 [30.4, 53.7] | 0/0/0/0 | 0/0/0/0 | 11/0/0/0 | 0/0/27 | 23/37/41 | 0/0/9 |
| Spin prepared | 0 | 9 | 1/9 · 11.1 [2.0, 43.5] | 0/0/0/0 | 0/0/0/1 | 1/2/0/3 | 0/0/1 | 0/0/0 | 0/0/0 |
| Spin prepared | some | 2 | 0/2 · 0.0 [0.0, 65.8] | 0/0/0/0 | 0/0/0/0 | 0/0/0/2 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin prepared | often | 101 | 12/101 · 11.9 [6.9, 19.6] | 0/0/0/0 | 0/0/0/0 | 14/2/1/61 | 0/7/4 | 0/0/0 | 0/0/0 |
| Flip prepared | early | 2 | 0/2 · 0.0 [0.0, 65.8] | 1/0/0/1 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip prepared | 0 | 12 | 0/12 · 0.0 [0.0, 24.3] | 0/0/0/0 | 0/0/0/0 | 2/1/0/7 | 0/1/1 | 0/0/0 | 0/0/0 |
| Flip prepared | some | 1 | 0/1 · 0.0 [0.0, 79.3] | 0/0/0/0 | 0/0/0/0 | 0/0/0/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip prepared | often | 97 | 9/97 · 9.3 [5.0, 16.7] | 0/0/0/0 | 0/0/0/1 | 10/6/0/57 | 0/9/5 | 0/0/0 | 0/0/0 |
| Hands prepared | early | 1 | 0/1 · 0.0 [0.0, 79.3] | 0/0/0/1 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands prepared | 0 | 6 | 0/6 · 0.0 [0.0, 39.0] | 0/0/0/0 | 0/0/0/0 | 2/0/0/4 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands prepared | some | 3 | 0/3 · 0.0 [0.0, 56.2] | 0/0/0/0 | 0/0/0/0 | 0/1/0/2 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands prepared | often | 102 | 23/102 · 22.5 [15.5, 31.6] | 0/0/0/0 | 0/0/0/0 | 13/3/0/48 | 0/9/6 | 0/0/8 | 0/0/0 |
| Grind prepared | early | 2 | 0/2 · 0.0 [0.0, 65.8] | 1/0/0/1 | 0/0/0/0 | 0/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind prepared | 0 | 1 | 0/1 · 0.0 [0.0, 79.3] | 0/0/0/0 | 0/0/0/0 | 0/0/0/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind prepared | often | 109 | 21/109 · 19.3 [13.0, 27.7] | 0/0/0/0 | 0/0/0/0 | 21/3/0/46 | 0/13/5 | 0/0/11 | 0/0/0 |

### Act 3 · The Emperor's Own Groove

| Draft | Access | N | Wins | A1 | A2 | A3 | Park | Lord HP | End HP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spin | early | 21 | 0/21 · 0.0 [0.0, 15.5] | 0/0/0/0 | 0/0/0/0 | 21/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin | 0 | 91 | 51/91 · 56.0 [45.8, 65.8] | 0/0/0/0 | 0/0/0/0 | 11/0/0/0 | 0/0/29 | 23/34/43 | 0/5/26 |
| Flip | early | 22 | 0/22 · 0.0 [0.0, 14.9] | 1/0/0/0 | 0/0/0/0 | 21/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip | 0 | 90 | 46/90 · 51.1 [41.0, 61.2] | 0/0/0/0 | 0/0/0/0 | 12/1/0/0 | 0/0/31 | 13/30/41 | 0/1/10 |
| Hands | early | 20 | 0/20 · 0.0 [0.0, 16.1] | 0/0/0/0 | 0/0/0/0 | 20/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands | 0 | 92 | 71/92 · 77.2 [67.6, 84.6] | 0/0/0/0 | 0/0/0/0 | 13/2/0/0 | 0/0/6 | 23/36/44 | 2/15/28 |
| Grind | early | 24 | 0/24 · 0.0 [0.0, 13.8] | 1/0/0/0 | 0/0/0/0 | 23/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind | 0 | 88 | 58/88 · 65.9 [55.5, 75.0] | 0/0/0/0 | 0/0/0/0 | 14/1/0/0 | 0/0/15 | 20/31/43 | 0/7/14 |
| Spin + splash | early | 20 | 0/20 · 0.0 [0.0, 16.1] | 1/0/0/0 | 0/0/0/0 | 19/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin + splash | 0 | 92 | 66/92 · 71.7 [61.8, 79.9] | 0/0/0/0 | 0/0/0/0 | 10/0/0/0 | 0/0/16 | 24/35/44 | 0/9/24 |
| Flip + splash | early | 21 | 0/21 · 0.0 [0.0, 15.5] | 2/0/0/0 | 0/0/0/0 | 19/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip + splash | 0 | 91 | 46/91 · 50.5 [40.5, 60.6] | 0/0/0/0 | 0/0/0/0 | 12/1/0/0 | 0/0/32 | 20/32/43 | 0/1/20 |
| Hands + splash | early | 18 | 0/18 · 0.0 [0.0, 17.6] | 0/0/0/0 | 0/0/0/0 | 18/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands + splash | 0 | 94 | 77/94 · 81.9 [72.9, 88.4] | 0/0/0/0 | 0/0/0/0 | 10/0/0/0 | 0/0/7 | 26/36/44 | 10/19/28 |
| Grind + splash | early | 17 | 0/17 · 0.0 [0.0, 18.4] | 1/0/0/0 | 0/0/0/0 | 16/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind + splash | 0 | 95 | 62/95 · 65.3 [55.3, 74.1] | 0/0/0/0 | 0/0/0/0 | 12/1/0/0 | 0/0/20 | 17/31/41 | 0/8/19 |
| Mix | early | 34 | 0/34 · 0.0 [0.0, 10.2] | 0/0/0/0 | 0/0/0/0 | 34/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Mix | 0 | 5 | 0/5 · 0.0 [0.0, 43.4] | 0/0/0/0 | 0/0/0/0 | 1/0/0/0 | 0/0/4 | 29/30/39 | 0/0/0 |
| Mix | some | 34 | 3/34 · 8.8 [3.0, 23.0] | 0/0/0/0 | 0/0/0/0 | 10/0/0/0 | 0/0/21 | 0/24/33 | 0/0/0 |
| Mix | often | 39 | 6/39 · 15.4 [7.2, 29.7] | 0/0/0/0 | 0/0/0/0 | 7/0/0/0 | 0/0/26 | 15/28/35 | 0/0/0 |
| Open | early | 14 | 0/14 · 0.0 [0.0, 21.5] | 0/0/0/0 | 0/0/0/0 | 14/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Open | 0 | 59 | 29/59 · 49.2 [36.8, 61.6] | 0/0/0/0 | 0/0/0/0 | 7/0/0/0 | 0/0/23 | 24/36/41 | 0/0/23 |
| Open | some | 26 | 11/26 · 42.3 [25.5, 61.1] | 0/0/0/0 | 0/0/0/0 | 2/0/0/0 | 0/0/13 | 23/37/42 | 0/0/14 |
| Open | often | 13 | 6/13 · 46.2 [23.2, 70.9] | 0/0/0/0 | 0/0/0/0 | 2/0/0/0 | 0/0/5 | 35/37/40 | 0/0/11 |
| Spin prepared | early | 12 | 0/12 · 0.0 [0.0, 24.3] | 0/0/0/0 | 0/0/0/1 | 10/0/0/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin prepared | 0 | 1 | 0/1 · 0.0 [0.0, 79.3] | 0/0/0/0 | 0/0/0/0 | 0/0/0/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin prepared | some | 25 | 0/25 · 0.0 [0.0, 13.3] | 0/0/0/0 | 0/0/0/0 | 0/2/0/22 | 0/1/0 | 0/0/0 | 0/0/0 |
| Spin prepared | often | 74 | 13/74 · 17.6 [10.6, 27.8] | 0/0/0/0 | 0/0/0/0 | 5/2/1/42 | 0/6/5 | 0/0/11 | 0/0/0 |
| Flip prepared | early | 10 | 0/10 · 0.0 [0.0, 27.8] | 1/0/0/1 | 0/0/0/1 | 7/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip prepared | 0 | 6 | 0/6 · 0.0 [0.0, 39.0] | 0/0/0/0 | 0/0/0/0 | 0/0/0/5 | 0/1/0 | 0/0/0 | 0/0/0 |
| Flip prepared | some | 20 | 1/20 · 5.0 [0.9, 23.6] | 0/0/0/0 | 0/0/0/0 | 1/0/0/16 | 0/1/1 | 0/0/0 | 0/0/0 |
| Flip prepared | often | 76 | 8/76 · 10.5 [5.4, 19.4] | 0/0/0/0 | 0/0/0/0 | 4/7/0/44 | 0/8/5 | 0/0/9 | 0/0/0 |
| Hands prepared | early | 11 | 0/11 · 0.0 [0.0, 25.9] | 0/0/0/1 | 0/0/0/0 | 10/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands prepared | 0 | 1 | 0/1 · 0.0 [0.0, 79.3] | 0/0/0/0 | 0/0/0/0 | 0/0/0/1 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands prepared | some | 25 | 1/25 · 4.0 [0.7, 19.5] | 0/0/0/0 | 0/0/0/0 | 2/2/0/19 | 0/1/0 | 0/0/0 | 0/0/0 |
| Hands prepared | often | 75 | 22/75 · 29.3 [20.2, 40.4] | 0/0/0/0 | 0/0/0/0 | 3/2/0/34 | 0/8/6 | 0/0/11 | 0/0/4 |
| Grind prepared | early | 15 | 0/15 · 0.0 [0.0, 20.4] | 1/0/0/1 | 0/0/0/0 | 13/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind prepared | some | 14 | 0/14 · 0.0 [0.0, 21.5] | 0/0/0/0 | 0/0/0/0 | 2/0/0/10 | 0/2/0 | 0/0/0 | 0/0/0 |
| Grind prepared | often | 83 | 21/83 · 25.3 [17.2, 35.6] | 0/0/0/0 | 0/0/0/0 | 6/3/0/37 | 0/11/5 | 0/0/13 | 0/0/5 |

### Act 4 · 8x4

| Draft | Access | N | Wins | A1 | A2 | A3 | Park | Lord HP | End HP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spin | early | 32 | 0/32 · 0.0 [0.0, 10.7] | 0/0/0/0 | 0/0/0/0 | 32/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin | 0 | 80 | 51/80 · 63.7 [52.8, 73.4] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/29 | 26/38/44 | 0/8/26 |
| Flip | early | 35 | 0/35 · 0.0 [0.0, 9.9] | 1/0/0/0 | 0/0/0/0 | 33/1/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip | 0 | 77 | 46/77 · 59.7 [48.6, 70.0] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/31 | 23/32/42 | 0/4/11 |
| Hands | early | 35 | 0/35 · 0.0 [0.0, 9.9] | 0/0/0/0 | 0/0/0/0 | 33/2/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands | 0 | 77 | 71/77 · 92.2 [84.0, 96.4] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/6 | 32/38/45 | 10/18/29 |
| Grind | early | 39 | 0/39 · 0.0 [0.0, 9.0] | 1/0/0/0 | 0/0/0/0 | 37/1/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind | 0 | 73 | 58/73 · 79.5 [68.8, 87.1] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/15 | 25/35/45 | 2/9/18 |
| Spin + splash | early | 30 | 0/30 · 0.0 [0.0, 11.4] | 1/0/0/0 | 0/0/0/0 | 29/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin + splash | 0 | 82 | 66/82 · 80.5 [70.6, 87.6] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/16 | 29/37/44 | 2/12/26 |
| Flip + splash | early | 34 | 0/34 · 0.0 [0.0, 10.2] | 2/0/0/0 | 0/0/0/0 | 31/1/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip + splash | 0 | 78 | 46/78 · 59.0 [47.9, 69.2] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/32 | 25/35/45 | 0/5/23 |
| Hands + splash | early | 28 | 0/28 · 0.0 [0.0, 12.1] | 0/0/0/0 | 0/0/0/0 | 28/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands + splash | 0 | 84 | 77/84 · 91.7 [83.8, 95.9] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/7 | 28/37/44 | 13/21/29 |
| Grind + splash | early | 30 | 0/30 · 0.0 [0.0, 11.4] | 1/0/0/0 | 0/0/0/0 | 28/1/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind + splash | 0 | 82 | 62/82 · 75.6 [65.3, 83.6] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/20 | 24/35/42 | 1/11/21 |
| Mix | early | 52 | 0/52 · 0.0 [0.0, 6.9] | 0/0/0/0 | 0/0/0/0 | 52/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Mix | 0 | 22 | 1/22 · 4.5 [0.8, 21.8] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/21 | 22/29/36 | 0/0/0 |
| Mix | some | 27 | 3/27 · 11.1 [3.9, 28.1] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/24 | 23/29/35 | 0/0/0 |
| Mix | often | 11 | 5/11 · 45.5 [21.3, 72.0] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/6 | 30/34/41 | 0/0/19 |
| Open | early | 25 | 0/25 · 0.0 [0.0, 13.3] | 0/0/0/0 | 0/0/0/0 | 25/0/0/0 | 0/0/0 | 0/0/0 | 0/0/0 |
| Open | 0 | 69 | 37/69 · 53.6 [42.0, 64.9] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/32 | 30/37/42 | 0/4/23 |
| Open | some | 12 | 5/12 · 41.7 [19.3, 68.0] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/7 | 23/35/41 | 0/0/4 |
| Open | often | 6 | 4/6 · 66.7 [30.0, 90.3] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/0/2 | 37/38/40 | 0/9/19 |
| Spin prepared | early | 87 | 0/87 · 0.0 [0.0, 4.2] | 0/0/0/0 | 0/0/0/1 | 15/4/1/66 | 0/0/0 | 0/0/0 | 0/0/0 |
| Spin prepared | some | 2 | 0/2 · 0.0 [0.0, 65.8] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/2/0 | 11/11/12 | 0/0/0 |
| Spin prepared | often | 23 | 13/23 · 56.5 [36.8, 74.4] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/5/5 | 11/15/18 | 0/10/18 |
| Flip prepared | early | 87 | 0/87 · 0.0 [0.0, 4.2] | 1/0/0/1 | 0/0/0/1 | 12/7/0/65 | 0/0/0 | 0/0/0 | 0/0/0 |
| Flip prepared | 0 | 3 | 0/3 · 0.0 [0.0, 56.2] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/3/0 | 12/16/19 | 0/0/0 |
| Flip prepared | some | 7 | 1/7 · 14.3 [2.6, 51.3] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/4/2 | 8/11/15 | 0/0/0 |
| Flip prepared | often | 15 | 8/15 · 53.3 [30.1, 75.2] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/3/4 | 11/15/16 | 0/3/19 |
| Hands prepared | early | 74 | 0/74 · 0.0 [0.0, 4.9] | 0/0/0/1 | 0/0/0/0 | 15/4/0/54 | 0/0/0 | 0/0/0 | 0/0/0 |
| Hands prepared | some | 10 | 4/10 · 40.0 [16.8, 68.7] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/5/1 | 8/11/15 | 0/0/3 |
| Hands prepared | often | 28 | 19/28 · 67.9 [49.3, 82.1] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/4/5 | 7/10/15 | 0/10/19 |
| Grind prepared | early | 73 | 0/73 · 0.0 [0.0, 5.0] | 1/0/0/1 | 0/0/0/0 | 21/3/0/47 | 0/0/0 | 0/0/0 | 0/0/0 |
| Grind prepared | 0 | 1 | 0/1 · 0.0 [0.0, 79.3] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/1/0 | 13/13/13 | 0/0/0 |
| Grind prepared | some | 7 | 3/7 · 42.9 [15.8, 75.0] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/4/0 | 10/15/17 | 0/0/9 |
| Grind prepared | often | 31 | 18/31 · 58.1 [40.8, 73.6] | 0/0/0/0 | 0/0/0/0 | 0/0/0/0 | 0/8/5 | 11/13/17 | 0/6/17 |

## E · What did playing safe cost?

Careful buys at most one per visit, refuses before each boss and lands every turn. Safe may ride and fixes at 85% health. Both skip the preboss blessing. One can buy there. Most buyers fix at 65% or higher. Greedy fixes at 32%. Plan uses the same threshold. Each gives up the Rest if buying there before Act 4. Fix counts stop at Lord.

| Splash policy | Reached Act 3 | Reached Lord room | Through Lord | Whole | Fixes/start | Through Lord vs Safe |
| --- | --- | --- | --- | --- | --- | --- |
| careful | 444 | 136 | 85/448 · 19.0 [15.6, 22.9] | 0/448 · 0.0 [0.0, 0.9] | 3.21 [3.05, 3.37] | -44.9 [-50.1, -39.7] |
| safe | 444 | 286 | 286/448 · 63.8 [59.3, 68.2] | 205/448 · 45.8 [41.2, 50.4] | 2.30 [2.15, 2.45] | +0.0 [0.0, 0.0] |
| one | 444 | 314 | 314/448 · 70.1 [65.7, 74.1] | 237/448 · 52.9 [48.3, 57.5] | 3.27 [3.12, 3.43] | +6.2 [3.2, 9.3] |
| choose | 444 | 326 | 326/448 · 72.8 [68.5, 76.7] | 251/448 · 56.0 [51.4, 60.6] | 3.18 [3.02, 3.33] | +8.9 [5.4, 12.4] |
| greedy | 444 | 309 | 308/448 · 68.8 [64.3, 72.9] | 255/448 · 56.9 [52.3, 61.4] | 4.35 [4.21, 4.50] | +4.9 [0.7, 9.1] |
| never | 444 | 284 | 284/448 · 63.4 [58.8, 67.7] | 235/448 · 52.5 [47.8, 57.0] | 3.63 [3.46, 3.79] | -0.4 [-4.5, 3.6] |

Lord room includes his preceding Bailiff. Greedy minus Choose at Lord is -4.0 [-6.6, -1.4] pp. The two healing thresholds isolate a single policy change. The Safe comparison also changes purchase limits.

## F · The last park

Prepared and Plan are separate choices. Prepared controls the draft. Plan chases all eight. The whole runs below use the main panel. Six counts entrants with six owned. Eight clear is checked at one health after paying. Redeem requires the 8x4 as well. The ordinary win count is additional to redemption.

| Draft and buyer | N | Through Lord | Six | Eight clear | Redeem/start | Redeem/arrival | Ordinary wins | Whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spin prepared · Plan | 112 | 25/112 · 22.3 [15.6, 30.9] | 21 | 13 | 13/112 · 11.6 [6.9, 18.9] | 13/25 · 52.0 [33.5, 70.0] | 0 | 13/112 · 11.6 [6.9, 18.9] |
| Flip prepared · Plan | 112 | 25/112 · 22.3 [15.6, 30.9] | 20 | 9 | 9/112 · 8.0 [4.3, 14.6] | 9/25 · 36.0 [20.2, 55.5] | 0 | 9/112 · 8.0 [4.3, 14.6] |
| Hands prepared · Plan | 112 | 38/112 · 33.9 [25.8, 43.1] | 33 | 23 | 23/112 · 20.5 [14.1, 28.9] | 23/38 · 60.5 [44.7, 74.4] | 0 | 23/112 · 20.5 [14.1, 28.9] |
| Grind prepared · Plan | 112 | 39/112 · 34.8 [26.6, 44.0] | 35 | 21 | 21/112 · 18.8 [12.6, 27.0] | 21/39 · 53.8 [38.6, 68.4] | 0 | 21/112 · 18.8 [12.6, 27.0] |
| All prepared · plan | 448 | 127/448 · 28.3 [24.4, 32.7] | 109 | 66 | 66/448 · 14.7 [11.8, 18.3] | 66/127 · 52.0 [43.3, 60.5] | 0 | 66/448 · 14.7 [11.8, 18.3] |
| All prepared · choose | 448 | 299/448 · 66.7 [62.3, 70.9] | 0 | 0 | 0/448 · 0.0 [0.0, 0.9] | 0/299 · 0.0 [0.0, 1.3] | 128 | 128/448 · 28.6 [24.6, 32.9] |
| All prepared · never | 448 | 232/448 · 51.8 [47.2, 56.4] | 0 | 0 | 0/448 · 0.0 [0.0, 0.9] | 0/232 · 0.0 [0.0, 1.6] | 84 | 84/448 · 18.8 [15.4, 22.6] |
| All prepared · random | 448 | 212/448 · 47.3 [42.7, 51.9] | 18 | 0 | 0/448 · 0.0 [0.0, 0.9] | 0/212 · 0.0 [0.0, 1.8] | 47 | 47/448 · 10.5 [8.0, 13.7] |

Random takes at most one per visit. It cannot get eight. Chance draws a uniformly random legal subset including both. Ticket does the same until the last visit in each act, then fills every affordable slot at random. Both use the prepared deck, Plan healing and the same search for payment. Always takes both as soon as possible with ordinary healing. The splash Plan test keeps the buying strategy and changes the draft.

| Draft and buyer | N | Through Lord | Six | Eight clear | Redeem/start | Redeem/arrival | Ordinary wins | Whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Prepared Chance | 448 | 162/448 · 36.2 [31.8, 40.7] | 70 | 9 | 9/448 · 2.0 [1.1, 3.8] | 9/162 · 5.6 [2.9, 10.2] | 24 | 33/448 · 7.4 [5.3, 10.2] |
| Prepared Ticket | 448 | 148/448 · 33.0 [28.8, 37.5] | 127 | 75 | 75/448 · 16.7 [13.6, 20.5] | 75/148 · 50.7 [42.7, 58.6] | 0 | 75/448 · 16.7 [13.6, 20.5] |
| Prepared Always | 448 | 94/448 · 21.0 [17.5, 25.0] | 92 | 3 | 3/448 · 0.7 [0.2, 2.0] | 3/94 · 3.2 [1.1, 9.0] | 0 | 3/448 · 0.7 [0.2, 2.0] |
| Splash Plan | 448 | 8/448 · 1.8 [0.9, 3.5] | 0 | 0 | 0/448 · 0.0 [0.0, 0.9] | 0/8 · 0.0 [0.0, 32.4] | 0 | 0/448 · 0.0 [0.0, 0.9] |

Whole run Plan minus prepared Chance is +7.4 [2.6, 12.2] pp. The same comparison for redemption is +12.7 [8.2, 17.2] pp. Plan minus Ticket redemption is -2.0 [-6.8, 2.8] pp. Compare also Plan minus prepared Choose through Lord at -38.4 [-45.1, -31.7] pp.

### Planted endgame player

Use the first up to 16 prepared Plan survivors by seed per kind entering Act 3 with four owned or Act 4 with six. No test of their next act or later success. The raw snapshots in donors.txt contain current and maximum health, gold, part mask, blessing mask, removal count, old debt count, then card IDs. Seed modulo bank size selects the donor. Reset future order on 78000–78127. See endgame.csv for named decks and lines.csv for the complete park record. These are successful positions sampled repeatedly.

| Draft and buyer | N | Through Lord | Six | Eight clear | Redeem/start | Redeem/arrival | Ordinary wins | Whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Act 3 · Spin prepared · 16 donors | 128 | 35/128 · 27.3 [20.4, 35.6] | 31 | 16 | 16/128 · 12.5 [7.8, 19.3] | 16/35 · 45.7 [30.5, 61.8] | 0 | 16/128 · 12.5 [7.8, 19.3] |
| Act 3 · Flip prepared · 16 donors | 128 | 26/128 · 20.3 [14.3, 28.1] | 21 | 9 | 9/128 · 7.0 [3.7, 12.8] | 9/26 · 34.6 [19.4, 53.8] | 0 | 9/128 · 7.0 [3.7, 12.8] |
| Act 3 · Hands prepared · 16 donors | 128 | 40/128 · 31.2 [23.9, 39.7] | 37 | 22 | 22/128 · 17.2 [11.6, 24.7] | 22/40 · 55.0 [39.8, 69.3] | 0 | 22/128 · 17.2 [11.6, 24.7] |
| Act 3 · Grind prepared · 16 donors | 128 | 41/128 · 32.0 [24.6, 40.5] | 37 | 24 | 24/128 · 18.8 [12.9, 26.4] | 24/41 · 58.5 [43.4, 72.2] | 0 | 24/128 · 18.8 [12.9, 26.4] |
| Act 4 · Spin prepared · 16 donors | 128 | 128/128 · 100.0 [97.1, 100.0] | 128 | 81 | 81/128 · 63.3 [54.7, 71.1] | 81/128 · 63.3 [54.7, 71.1] | 0 | 81/128 · 63.3 [54.7, 71.1] |
| Act 4 · Flip prepared · 16 donors | 128 | 128/128 · 100.0 [97.1, 100.0] | 128 | 57 | 57/128 · 44.5 [36.2, 53.2] | 57/128 · 44.5 [36.2, 53.2] | 0 | 57/128 · 44.5 [36.2, 53.2] |
| Act 4 · Hands prepared · 16 donors | 128 | 128/128 · 100.0 [97.1, 100.0] | 128 | 77 | 77/128 · 60.2 [51.5, 68.2] | 77/128 · 60.2 [51.5, 68.2] | 0 | 77/128 · 60.2 [51.5, 68.2] |
| Act 4 · Grind prepared · 16 donors | 128 | 128/128 · 100.0 [97.1, 100.0] | 128 | 88 | 88/128 · 68.8 [60.3, 76.1] | 88/128 · 68.8 [60.3, 76.1] | 0 | 88/128 · 68.8 [60.3, 76.1] |

### Actual successes

Symbols on a trace are Spin, Flip, Hands, Grind, after decay on Ride and before payment on Land. A plus means fixed. Park cost includes the riding hits, wipeouts and tolls. A saved symbol is a kind protected on one ride.

| Draft | Seed | Paid health | Grip spent | Symbols saved | Cards and held counts |
| --- | --- | --- | --- | --- | --- |
| Spin prepared | 73053 | 2 | 2 | 10 | Stalefish · Late Flip · Kick Back → 1.1.1.0 / Bigspin · Seatbelt · Mute → 4.1.5.0 / One Foot 180 · Triple Kink+ · Inward Heel+ · Double Kickflip · Seatbelt → 5.6.8.5 / Switch 360 · Triple Kink+ · Triple Flip → 8.10.8.10 |
| Flip prepared | 73067 | 5 | 3 | 11 | Stalefish · Heelflip · Frontside 180 · Double Kickflip → 1.4.1.0 / Nightmare Flip · Tail Slide · Five-O · Indy · Overcrook → 1.7.2.5 / Late Flip · Bigspin · Triple Clutch · Triple Kink+ · Triple Clutch → 4.8.9.10 / 540 · Drop In · Manual → 9.11.10.10 |
| Hands prepared | 73107 | 17 | 3 | 16 | Switch 360 · Indy · Lipslide · Double Kickflip → 3.3.1.1 / Kickflip+ · Benihana · Benihana · Seatbelt+ → 3.6.7.1 / 50-50+ · 540 · Tail Slide · Triple Kink → 7.6.7.8 / Tail Slide · Crooked Grind · 540 → 11.6.7.11 / Triple Clutch · Nightmare Flip → 11.9.11.11 |
| Grind prepared | 73090 | 13 | 4 | 11 | Crooked Grind+ · Tail Slide · Benihana → 0.0.0.3 / Nightmare Flip · Nightmare Flip · Double Kickflip · Wide Air → 0.7.3.3 / Triple Flip · Method · Late Flip · Rocket Air · Tail Slide · One Foot 180 → 1.12.7.4 / Pressure Flip · Overcrook · Mute · 540 · Stalefish · Slappy → 5.13.10.7 / Hurricane+ · Late Flip · Method · Switch 360 → 8.14.11.11 |

In 66 whole-run redemptions the number of rides was [(2, 4), (3, 46), (4, 16)] as (rides, count). Printed symbol quartiles were 29/32/36. 48 paid health in this line. 48 spent Grip.

## Additional tests by finding

### 1, 3, 5 and 11 · What actually paid

| Group | Act | New paid/due | Surplus | Runs paying at least one / runs owing |
| --- | --- | --- | --- | --- |
| Splash Choose | 1 | 483/569 | 4 | 317/364 · 87.1 [83.3, 90.1] |
| Splash Choose | 2 | 23/27 | 0 | 19/21 · 90.5 [71.1, 97.3] |
| Splash Choose | 3 | 0/2 | 0 | 0/2 · 0.0 [0.0, 65.8] |
| Splash Choose | 4 | 1/8 | 0 | 1/8 · 12.5 [2.2, 47.1] |
| Prepared Choose | 1 | 513/598 | 4 | 326/380 · 85.8 [81.9, 88.9] |
| Prepared Choose | 2 | 214/225 | 7 | 145/150 · 96.7 [92.4, 98.6] |
| Prepared Choose | 3 | 14/15 | 0 | 14/15 · 93.3 [70.2, 98.8] |
| Prepared Choose | 4 | 78/85 | 0 | 73/80 · 91.2 [83.0, 95.7] |
| Prepared Plan | 1 | 538/892 | 160 | 436/446 · 97.8 [95.9, 98.8] |
| Prepared Plan | 2 | 749/886 | 115 | 405/443 · 91.4 [88.4, 93.7] |
| Prepared Plan | 3 | 272/742 | 3 | 175/398 · 44.0 [39.2, 48.9] |
| Prepared Plan | 4 | 171/254 | 1 | 88/127 · 69.3 [60.8, 76.6] |
| Planted Act 3 | 3 | 307/850 | 5 | 194/456 · 42.5 [38.1, 47.1] |
| Planted Act 3 | 4 | 192/284 | 1 | 99/142 · 69.7 [61.7, 76.7] |

| Group | Doubles or better | Triples or better | Rides | Holding four kinds | Symbols lost | Grip spent | Wipes | Health cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Splash Choose | 119 | 0 | 135 | 4 | 142 | 59 | 41 | 1453 |
| Prepared Plan | 547 | 31 | 2007 | 625 | 1301 | 942 | 351 | 20632 |
| Planted Act 3 | 179 | 2 | 903 | 496 | 426 | 388 | 35 | 13212 |

Counts include the last park. A payment above the number due pays an older debt. On the test panel compare Plan against refusing to accept feats in each act, or treating new debts as automatically clear before the park. Auto leaves the buyer estimating the usual price. Five raises base hearing draws from three to five. Single allows one random hand at Velvet with the usual bonuses. Lose discards the line on an unprotected hit. Stamp adds the old bonus at two printed symbols. No Flip and No Grip disable protection only.

| Prepared intervention | Through Lord | Change | Redeem | Change | Whole |
| --- | --- | --- | --- | --- | --- |
| plan | 48/192 · 25.0 [19.4, 31.6] | +0.0 [0.0, 0.0] | 31/192 · 16.1 [11.6, 22.0] | +0.0 [0.0, 0.0] | 31/192 · 16.1 [11.6, 22.0] |
| planoff1 | 43/192 · 22.4 [17.1, 28.8] | -2.6 [-6.5, 1.3] | 18/192 · 9.4 [6.0, 14.3] | -6.8 [-10.6, -3.0] | 18/192 · 9.4 [6.0, 14.3] |
| planoff2 | 40/192 · 20.8 [15.7, 27.1] | -4.2 [-11.5, 3.2] | 4/192 · 2.1 [0.8, 5.2] | -14.1 [-20.9, -7.2] | 4/192 · 2.1 [0.8, 5.2] |
| planoff3 | 7/192 · 3.6 [1.8, 7.3] | -21.4 [-30.1, -12.6] | 0/192 · 0.0 [0.0, 2.0] | -16.1 [-24.1, -8.2] | 0/192 · 0.0 [0.0, 2.0] |
| planoff5 | 13/192 · 6.8 [4.0, 11.2] | -18.2 [-28.8, -7.6] | 0/192 · 0.0 [0.0, 2.0] | -16.1 [-24.1, -8.2] | 0/192 · 0.0 [0.0, 2.0] |
| planauto | 154/192 · 80.2 [74.0, 85.2] | +55.2 [45.8, 64.7] | 72/192 · 37.5 [31.0, 44.5] | +21.4 [13.8, 28.9] | 72/192 · 37.5 [31.0, 44.5] |
| planfive | 92/192 · 47.9 [41.0, 55.0] | +22.9 [14.6, 31.3] | 69/192 · 35.9 [29.5, 42.9] | +19.8 [12.7, 26.9] | 69/192 · 35.9 [29.5, 42.9] |
| plansingle | 48/192 · 25.0 [19.4, 31.6] | +0.0 [0.0, 0.0] | 0/192 · 0.0 [0.0, 2.0] | -16.1 [-24.1, -8.2] | 0/192 · 0.0 [0.0, 2.0] |
| planlose | 48/192 · 25.0 [19.4, 31.6] | +0.0 [-5.1, 5.1] | 23/192 · 12.0 [8.1, 17.3] | -4.2 [-8.9, 0.5] | 23/192 · 12.0 [8.1, 17.3] |
| planlinear | 60/192 · 31.2 [25.1, 38.1] | +6.2 [2.3, 10.2] | 33/192 · 17.2 [12.5, 23.2] | +1.0 [-1.5, 3.6] | 33/192 · 17.2 [12.5, 23.2] |
| plannoflip | 28/192 · 14.6 [10.3, 20.3] | -10.4 [-17.5, -3.3] | 3/192 · 1.6 [0.5, 4.5] | -14.6 [-21.7, -7.5] | 3/192 · 1.6 [0.5, 4.5] |
| plannogrip | 8/192 · 4.2 [2.1, 8.0] | -20.8 [-28.6, -13.1] | 0/192 · 0.0 [0.0, 2.0] | -16.1 [-24.1, -8.2] | 0/192 · 0.0 [0.0, 2.0] |
| planstamp | 121/192 · 63.0 [56.0, 69.5] | +38.0 [28.1, 47.9] | 95/192 · 49.5 [42.5, 56.5] | +33.3 [24.2, 42.5] | 96/192 · 50.0 [43.0, 57.0] |

| Same Act 4 entrants | Redeem | Change | Whole | Rides/start | Health cost/start |
| --- | --- | --- | --- | --- | --- |
| Normal | 303/512 · 59.2 [54.9, 63.4] | +0.0 [0.0, 0.0] | 303/512 · 59.2 [54.9, 63.4] | 1.98 [1.83, 2.14] | 17.99 [16.24, 19.74] |
| single | 0/512 · 0.0 [0.0, 0.7] | -59.2 [-64.2, -54.2] | 0/512 · 0.0 [0.0, 0.7] | 0.00 [0.00, 0.00] | 40.00 [40.00, 40.00] |
| linear | 334/512 · 65.2 [61.0, 69.2] | +6.1 [4.0, 8.1] | 334/512 · 65.2 [61.0, 69.2] | 2.28 [2.14, 2.42] | 15.08 [13.45, 16.72] |
| lose | 257/512 · 50.2 [45.9, 54.5] | -9.0 [-11.6, -6.4] | 257/512 · 50.2 [45.9, 54.5] | 1.67 [1.51, 1.82] | 21.19 [19.41, 22.97] |
| nogrip | 8/512 · 1.6 [0.8, 3.1] | -57.6 [-62.4, -52.8] | 8/512 · 1.6 [0.8, 3.1] | 0.04 [0.01, 0.06] | 39.49 [39.16, 39.83] |
| noflip | 112/512 · 21.9 [18.5, 25.7] | -37.3 [-41.8, -32.9] | 112/512 · 21.9 [18.5, 25.7] | 0.86 [0.71, 1.00] | 31.40 [29.93, 32.87] |

### 2, 5, 6, 7, 10 and 11 · Rollout, score, opening, safety and pressure

Splash tests. Lead restores a bonus card for a strict majority among symbol cards with four cards of that kind. Ladder adds back the three old direct symbol ladders. Spin4 uses quarters then halves. Spin4plus adds another full base at four. Wipe costs just 2 without a lost energy. Card replaces a fix with another ordinary three-card choice across the pool. Softroad restores only the old pre-park health percentages. Softpark restores 1,700 health, 16/24/30/40 and no piercing hit. Off5 forbids pre-park feat settlements. Quick must land. Strong takes sixteen paired continuations. Through Lord the point estimate changes 1.6 points, with an interval spanning zero.

| Change | Through Lord | Delta | Whole | Delta | Passenger wins/entries | Rides/start |
| --- | --- | --- | --- | --- | --- | --- |
| choose | 139/192 · 72.4 [65.7, 78.2] | +0.0 [0.0, 0.0] | 104/192 · 54.2 [47.1, 61.1] | +0.0 [0.0, 0.0] | 104/139 · 74.8 [67.0, 81.3] | 9.8 [9.2, 10.5] |
| strong | 142/192 · 74.0 [67.3, 79.7] | +1.6 [-0.7, 3.8] | 109/192 · 56.8 [49.7, 63.6] | +2.6 [-0.0, 5.2] | 109/142 · 76.8 [69.2, 82.9] | 10.1 [9.4, 10.7] |
| off5 | 129/192 · 67.2 [60.3, 73.4] | -5.2 [-10.5, 0.0] | 100/192 · 52.1 [45.0, 59.0] | -2.1 [-7.9, 3.7] | 100/129 · 77.5 [69.6, 83.9] | 11.2 [10.5, 11.8] |
| lead | 175/192 · 91.1 [86.3, 94.4] | +18.8 [11.7, 25.8] | 155/192 · 80.7 [74.6, 85.7] | +26.6 [18.8, 34.3] | 155/175 · 88.6 [83.0, 92.5] | 9.0 [8.4, 9.7] |
| ladder | 147/192 · 76.6 [70.1, 82.0] | +4.2 [0.2, 8.1] | 125/192 · 65.1 [58.1, 71.5] | +10.9 [4.4, 17.4] | 125/147 · 85.0 [78.4, 89.9] | 8.1 [7.5, 8.7] |
| spin4 | 145/192 · 75.5 [69.0, 81.1] | +3.1 [-0.3, 6.6] | 117/192 · 60.9 [53.9, 67.6] | +6.8 [2.7, 10.8] | 117/145 · 80.7 [73.5, 86.3] | 9.4 [8.8, 10.1] |
| spin4plus | 150/192 · 78.1 [71.8, 83.4] | +5.7 [1.8, 9.7] | 122/192 · 63.5 [56.5, 70.0] | +9.4 [5.1, 13.7] | 122/150 · 81.3 [74.3, 86.8] | 9.4 [8.7, 10.0] |
| quick | 48/192 · 25.0 [19.4, 31.6] | -47.4 [-55.7, -39.1] | 0/192 · 0.0 [0.0, 2.0] | -54.2 [-63.3, -45.0] | 0/48 · 0.0 [0.0, 7.4] | 0.0 [0.0, 0.0] |
| wipe | 149/192 · 77.6 [71.2, 82.9] | +5.2 [2.0, 8.5] | 128/192 · 66.7 [59.7, 73.0] | +12.5 [6.5, 18.5] | 128/149 · 85.9 [79.4, 90.6] | 10.4 [9.7, 11.2] |
| card | 106/192 · 55.2 [48.1, 62.1] | -17.2 [-25.6, -8.8] | 68/192 · 35.4 [29.0, 42.4] | -18.8 [-27.9, -9.6] | 68/106 · 64.2 [54.7, 72.6] | 10.5 [9.6, 11.3] |
| softroad | 183/192 · 95.3 [91.3, 97.5] | +22.9 [16.6, 29.2] | 154/192 · 80.2 [74.0, 85.2] | +26.0 [17.8, 34.3] | 154/183 · 84.2 [78.2, 88.7] | 4.2 [3.8, 4.7] |
| softpark | 139/192 · 72.4 [65.7, 78.2] | +0.0 [0.0, 0.0] | 139/192 · 72.4 [65.7, 78.2] | +18.2 [11.6, 24.9] | 139/139 · 100.0 [97.3, 100.0] | 9.8 [9.2, 10.5] |

| Draft | Ride % | Held kinds/ride | All four | Lost | Grip | Wipes | HP spent | Act 3 damage/turn · current / quarters / plus |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spin + splash | 11.0 [10.3, 11.7] | 1.8 | 4 | 955 | 450 | 259 | 4891 | 299.7 [283.5, 315.8] / 325.6 [305.3, 346.0] / 343.8 [322.7, 364.8] |
| Flip + splash | 13.4 [12.6, 14.2] | 1.73 | 4 | 71 | 489 | 349 | 5636 | 303.9 [284.2, 323.5] / 307.5 [286.4, 328.5] / 309.2 [288.1, 330.2] |
| Hands + splash | 16.9 [16.1, 17.8] | 1.59 | 0 | 1274 | 783 | 11 | 5844 | 314.0 [292.7, 335.4] / 321.5 [302.4, 340.7] / 322.1 [303.1, 341.1] |
| Grind + splash | 12.1 [11.4, 12.9] | 1.82 | 4 | 1223 | 525 | 332 | 5544 | 256.7 [236.6, 276.8] / 260.4 [239.5, 281.4] / 262.1 [241.4, 282.8] |

| Splash draft | Current whole wins | Quarters | Quarters plus another base | Quarters minus current |
| --- | --- | --- | --- | --- |
| Spin + splash | 27/48 · 56.2 [42.3, 69.3] | 37/48 · 77.1 [63.5, 86.7] | 40/48 · 83.3 [70.4, 91.3] | +20.8 [7.8, 33.8] |
| Flip + splash | 26/48 · 54.2 [40.3, 67.4] | 28/48 · 58.3 [44.3, 71.2] | 29/48 · 60.4 [46.3, 73.0] | +4.2 [-1.5, 9.9] |
| Hands + splash | 28/48 · 58.3 [44.3, 71.2] | 29/48 · 60.4 [46.3, 73.0] | 29/48 · 60.4 [46.3, 73.0] | +2.1 [-2.0, 6.2] |
| Grind + splash | 23/48 · 47.9 [34.5, 61.7] | 23/48 · 47.9 [34.5, 61.7] | 24/48 · 50.0 [36.4, 63.6] | +0.0 [-5.8, 5.8] |

Ride counts in this table are for the road alone. Turns share a fight, so the Wilson interval on turn share is descriptive. The stronger-player check changes sample count. It does not bound optimal play.

### 4, 8, 9 and 10 · Forced choices

Same 80 starts per item. Each forced blessing test walks at that visit in its control. Visit 1 is the first Rest and 3 is the second-act stash. Already owned blessings, full slots or insufficient health can suppress treatment. Counts show actual purchases. Effects are per start. Neither branch is given future draws. The forced part replaces a uniformly random starting part. Forced cards replace skipping the first reward in a normal draft. Shop cards are granted for this test. These are small matched panels.

| Blessing | Rest buys | Rest wins | vs walk | Stash buys | Stash wins | vs walk |
| --- | --- | --- | --- | --- | --- | --- |
| Speed | 78 | 40/80 · 50.0 [39.3, 60.7] | -13.8 [-24.1, -3.4] | 72 | 45/80 · 56.2 [45.3, 66.6] | -3.8 [-10.2, 2.7] |
| Luck | 78 | 61/80 · 76.2 [65.9, 84.2] | +12.5 [4.2, 20.8] | 69 | 63/80 · 78.8 [68.6, 86.3] | +18.8 [8.8, 28.7] |
| Nerve | 80 | 53/80 · 66.2 [55.4, 75.7] | +2.5 [-6.1, 11.1] | 70 | 53/80 · 66.2 [55.4, 75.7] | +6.2 [-3.1, 15.6] |
| Air | 80 | 54/80 · 67.5 [56.6, 76.8] | +3.8 [-3.6, 11.1] | 76 | 50/80 · 62.5 [51.5, 72.3] | +2.5 [-5.4, 10.4] |
| Shelter | 80 | 58/80 · 72.5 [61.9, 81.1] | +8.8 [-0.8, 18.3] | 77 | 58/80 · 72.5 [61.9, 81.1] | +12.5 [2.1, 22.9] |
| Hunger | 79 | 43/80 · 53.8 [42.9, 64.3] | -10.0 [-19.0, -1.0] | 63 | 49/80 · 61.3 [50.3, 71.2] | +1.2 [-5.4, 7.9] |
| Spite | 75 | 42/80 · 52.5 [41.7, 63.1] | -11.2 [-21.0, -1.5] | 58 | 50/80 · 62.5 [51.5, 72.3] | +2.5 [-2.4, 7.4] |
| Silk | 79 | 46/80 · 57.5 [46.6, 67.7] | -6.2 [-17.4, 4.9] | 73 | 52/80 · 65.0 [54.1, 74.5] | +5.0 [-2.6, 12.6] |
| Echo | 80 | 42/80 · 52.5 [41.7, 63.1] | -11.2 [-18.8, -3.7] | 75 | 51/80 · 63.7 [52.8, 73.4] | +3.8 [-2.7, 10.2] |
| Bone | 80 | 48/80 · 60.0 [49.0, 70.0] | -3.8 [-12.7, 5.2] | 76 | 49/80 · 61.3 [50.3, 71.2] | +1.2 [-4.3, 6.8] |
| Thorns | 75 | 46/80 · 57.5 [46.6, 67.7] | -6.2 [-14.1, 1.6] | 63 | 52/80 · 65.0 [54.1, 74.5] | +5.0 [-2.6, 12.6] |
| Wings | 80 | 44/80 · 55.0 [44.1, 65.4] | -8.8 [-16.9, -0.6] | 78 | 48/80 · 60.0 [49.0, 70.0] | +0.0 [-7.9, 7.9] |

| Part | Through Lord | vs random | Whole | Rides/start |
| --- | --- | --- | --- | --- |
| Random | 46/80 · 57.5 [46.6, 67.7] | +0.0 [0.0, 0.0] | 35/80 · 43.8 [33.4, 54.7] | 8.0 [7.2, 8.8] |
| One of three | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-3.4, 13.4] | 37/80 · 46.2 [35.7, 57.1] | 8.2 [7.2, 9.2] |
| Brass Kicktail | 44/80 · 55.0 [44.1, 65.4] | -2.5 [-12.5, 7.5] | 34/80 · 42.5 [32.3, 53.4] | 7.8 [6.8, 8.7] |
| Folded Deck | 38/80 · 47.5 [36.9, 58.3] | -10.0 [-20.3, 0.3] | 25/80 · 31.2 [22.2, 42.1] | 7.9 [6.9, 8.8] |
| Slate Tape | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-11.7, 16.7] | 38/80 · 47.5 [36.9, 58.3] | 10.6 [9.4, 11.7] |
| Organ Trucks | 43/80 · 53.8 [42.9, 64.3] | -3.8 [-17.6, 10.1] | 29/80 · 36.2 [26.6, 47.2] | 8.1 [7.1, 9.0] |
| Dark God’s Wheels | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-12.1, 17.1] | 34/80 · 42.5 [32.3, 53.4] | 7.7 [6.6, 8.8] |
| Cracked Deck | 40/80 · 50.0 [39.3, 60.7] | -7.5 [-23.4, 8.4] | 24/80 · 30.0 [21.1, 40.8] | 7.9 [6.9, 8.9] |
| Trench Wheels | 40/80 · 50.0 [39.3, 60.7] | -7.5 [-21.3, 6.3] | 32/80 · 40.0 [30.0, 51.0] | 8.7 [7.6, 9.7] |
| Wire Pads | 61/80 · 76.2 [65.9, 84.2] | +18.8 [8.8, 28.7] | 41/80 · 51.2 [40.5, 61.9] | 8.7 [7.8, 9.5] |
| Bell Bearings | 43/80 · 53.8 [42.9, 64.3] | -3.8 [-17.2, 9.7] | 32/80 · 40.0 [30.0, 51.0] | 7.8 [6.8, 8.9] |
| Spare Axle | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-4.9, 17.4] | 42/80 · 52.5 [41.7, 63.1] | 8.1 [7.0, 9.3] |
| Hook Bearings | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-9.2, 14.2] | 34/80 · 42.5 [32.3, 53.4] | 7.9 [6.8, 9.1] |
| Patchwork Deck | 43/80 · 53.8 [42.9, 64.3] | -3.8 [-14.6, 7.1] | 35/80 · 43.8 [33.4, 54.7] | 8.5 [7.6, 9.4] |
| Toe Caps | 53/80 · 66.2 [55.4, 75.7] | +8.8 [-4.2, 21.7] | 40/80 · 50.0 [39.3, 60.7] | 7.8 [6.9, 8.8] |
| Shrine Nose | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-11.8, 14.3] | 37/80 · 46.2 [35.7, 57.1] | 7.8 [6.9, 8.8] |
| Marble Bearings | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-8.1, 18.1] | 38/80 · 47.5 [36.9, 58.3] | 8.6 [7.7, 9.5] |
| Night Wheels | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-13.3, 13.3] | 38/80 · 47.5 [36.9, 58.3] | 8.8 [7.9, 9.7] |

| First reward | Kind | Rarity | Through Lord | vs skip | Whole |
| --- | --- | --- | --- | --- | --- |
| Skip | — | — | 46/80 · 57.5 [46.6, 67.7] | +0.0 [0.0, 0.0] | 32/80 · 40.0 [30.0, 51.0] |
| Pick | — | — | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-5.4, 15.4] | 37/80 · 46.2 [35.7, 57.1] |
| Frontside 180 | spin | common | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-6.6, 16.6] | 37/80 · 46.2 [35.7, 57.1] |
| Kick Turn | spin | common | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-10.7, 10.7] | 36/80 · 45.0 [34.6, 55.9] |
| Caballerial | spin | common | 44/80 · 55.0 [44.1, 65.4] | -2.5 [-16.2, 11.2] | 33/80 · 41.2 [31.1, 52.2] |
| Backside 180 | spin | common | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-12.3, 12.3] | 35/80 · 43.8 [33.4, 54.7] |
| Alley Oop | spin | common | 45/80 · 56.2 [45.3, 66.6] | -1.2 [-12.8, 10.3] | 34/80 · 42.5 [32.3, 53.4] |
| Half Cab | spin | common | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-11.3, 13.8] | 37/80 · 46.2 [35.7, 57.1] |
| 360 | spin | uncommon | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-10.8, 13.3] | 36/80 · 45.0 [34.6, 55.9] |
| One Foot 180 | spin | uncommon | 53/80 · 66.2 [55.4, 75.7] | +8.8 [-1.5, 19.0] | 42/80 · 52.5 [41.7, 63.1] |
| Late Shove | spin | uncommon | 44/80 · 55.0 [44.1, 65.4] | -2.5 [-15.3, 10.3] | 34/80 · 42.5 [32.3, 53.4] |
| Pivot | spin | uncommon | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-4.3, 16.8] | 38/80 · 47.5 [36.9, 58.3] |
| Switch 360 | spin | uncommon | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-6.5, 14.0] | 38/80 · 47.5 [36.9, 58.3] |
| Kick Back | spin | uncommon | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-6.6, 16.6] | 38/80 · 47.5 [36.9, 58.3] |
| 540 | spin | rare | 52/80 · 65.0 [54.1, 74.5] | +7.5 [-2.0, 17.0] | 41/80 · 51.2 [40.5, 61.9] |
| Bigspin | spin | rare | 52/80 · 65.0 [54.1, 74.5] | +7.5 [-3.8, 18.8] | 40/80 · 50.0 [39.3, 60.7] |
| Blindside | spin | shop | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-7.6, 15.1] | 37/80 · 46.2 [35.7, 57.1] |
| Axle Turn | spin | shop | 44/80 · 55.0 [44.1, 65.4] | -2.5 [-15.8, 10.8] | 33/80 · 41.2 [31.1, 52.2] |
| Heelflip | flip | common | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-3.7, 16.2] | 40/80 · 50.0 [39.3, 60.7] |
| Kickflip | flip | common | 45/80 · 56.2 [45.3, 66.6] | -1.2 [-11.6, 9.1] | 33/80 · 41.2 [31.1, 52.2] |
| Pressure Flip | flip | common | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-9.1, 11.6] | 36/80 · 45.0 [34.6, 55.9] |
| Hospital Flip | flip | common | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-8.7, 13.7] | 36/80 · 45.0 [34.6, 55.9] |
| Impossible | flip | common | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-8.7, 13.7] | 36/80 · 45.0 [34.6, 55.9] |
| Varial Flip | flip | common | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-5.4, 15.4] | 37/80 · 46.2 [35.7, 57.1] |
| Double Kickflip | flip | uncommon | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-4.3, 16.8] | 38/80 · 47.5 [36.9, 58.3] |
| Late Flip | flip | uncommon | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-9.7, 12.2] | 34/80 · 42.5 [32.3, 53.4] |
| Hardflip | flip | uncommon | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-5.4, 15.4] | 39/80 · 48.8 [38.1, 59.5] |
| Inward Heel | flip | uncommon | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-10.1, 10.1] | 34/80 · 42.5 [32.3, 53.4] |
| Dolphin Flip | flip | uncommon | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-5.4, 15.4] | 41/80 · 51.2 [40.5, 61.9] |
| Casper Flip | flip | uncommon | 52/80 · 65.0 [54.1, 74.5] | +7.5 [-2.6, 17.6] | 42/80 · 52.5 [41.7, 63.1] |
| Triple Flip | flip | rare | 52/80 · 65.0 [54.1, 74.5] | +7.5 [-3.2, 18.2] | 42/80 · 52.5 [41.7, 63.1] |
| Nightmare Flip | flip | rare | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-3.7, 16.2] | 43/80 · 53.8 [42.9, 64.3] |
| Feather Flip | flip | shop | 52/80 · 65.0 [54.1, 74.5] | +7.5 [-2.6, 17.6] | 40/80 · 50.0 [39.3, 60.7] |
| Dragon Flip | flip | shop | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-3.1, 15.6] | 38/80 · 47.5 [36.9, 58.3] |
| Nose Hold | hands | common | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-5.8, 13.3] | 38/80 · 47.5 [36.9, 58.3] |
| Tail Hold | hands | common | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-3.7, 16.2] | 41/80 · 51.2 [40.5, 61.9] |
| Melon | hands | common | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-7.5, 12.5] | 38/80 · 47.5 [36.9, 58.3] |
| Indy | hands | common | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-7.5, 12.5] | 39/80 · 48.8 [38.1, 59.5] |
| Seatbelt | hands | common | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-11.8, 14.3] | 39/80 · 48.8 [38.1, 59.5] |
| Benihana | hands | common | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-7.5, 12.5] | 38/80 · 47.5 [36.9, 58.3] |
| Stalefish | hands | uncommon | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-10.8, 13.3] | 39/80 · 48.8 [38.1, 59.5] |
| Japan Air | hands | uncommon | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-5.8, 13.3] | 39/80 · 48.8 [38.1, 59.5] |
| Method | hands | uncommon | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-7.5, 12.5] | 38/80 · 47.5 [36.9, 58.3] |
| Mute | hands | uncommon | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-3.7, 16.2] | 39/80 · 48.8 [38.1, 59.5] |
| Rocket Air | hands | uncommon | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-7.6, 15.1] | 39/80 · 48.8 [38.1, 59.5] |
| Madonna | hands | uncommon | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-11.8, 11.8] | 35/80 · 43.8 [33.4, 54.7] |
| Triple Clutch | hands | rare | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-7.6, 17.6] | 44/80 · 55.0 [44.1, 65.4] |
| Wide Air | hands | rare | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-5.5, 18.0] | 43/80 · 53.8 [42.9, 64.3] |
| Crail | hands | shop | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-6.5, 14.0] | 40/80 · 50.0 [39.3, 60.7] |
| Airwalk | hands | shop | 52/80 · 65.0 [54.1, 74.5] | +7.5 [-3.8, 18.8] | 42/80 · 52.5 [41.7, 63.1] |
| Slappy | grind | common | 45/80 · 56.2 [45.3, 66.6] | -1.2 [-12.2, 9.7] | 31/80 · 38.8 [28.8, 49.7] |
| 50-50 | grind | common | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-6.0, 18.5] | 37/80 · 46.2 [35.7, 57.1] |
| Boardslide | grind | common | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-8.2, 15.7] | 33/80 · 41.2 [31.1, 52.2] |
| Nosegrind | grind | common | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-7.6, 17.6] | 40/80 · 50.0 [39.3, 60.7] |
| Lipslide | grind | common | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-9.4, 9.4] | 34/80 · 42.5 [32.3, 53.4] |
| Smith Grind | grind | common | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-7.8, 10.3] | 34/80 · 42.5 [32.3, 53.4] |
| Crooked Grind | grind | uncommon | 52/80 · 65.0 [54.1, 74.5] | +7.5 [-3.8, 18.8] | 38/80 · 47.5 [36.9, 58.3] |
| Overcrook | grind | uncommon | 45/80 · 56.2 [45.3, 66.6] | -1.2 [-12.2, 9.7] | 31/80 · 38.8 [28.8, 49.7] |
| Darkslide | grind | uncommon | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-5.4, 15.4] | 38/80 · 47.5 [36.9, 58.3] |
| Tail Slide | grind | uncommon | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-10.7, 10.7] | 33/80 · 41.2 [31.1, 52.2] |
| Five-O | grind | uncommon | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-4.3, 16.8] | 37/80 · 46.2 [35.7, 57.1] |
| Feeble | grind | uncommon | 45/80 · 56.2 [45.3, 66.6] | -1.2 [-10.3, 7.8] | 31/80 · 38.8 [28.8, 49.7] |
| Triple Kink | grind | rare | 56/80 · 70.0 [59.2, 78.9] | +12.5 [-0.1, 25.1] | 45/80 · 56.2 [45.3, 66.6] |
| Hurricane | grind | rare | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-6.6, 16.6] | 36/80 · 45.0 [34.6, 55.9] |
| Waxed Rail | grind | shop | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-10.7, 10.7] | 31/80 · 38.8 [28.8, 49.7] |
| Salad Grind | grind | shop | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-6.0, 18.5] | 37/80 · 46.2 [35.7, 57.1] |
| Carve | plain | common | 49/80 · 61.3 [50.3, 71.2] | +3.8 [-7.1, 14.6] | 35/80 · 43.8 [33.4, 54.7] |
| Duck | plain | common | 54/80 · 67.5 [56.6, 76.8] | +10.0 [-0.9, 20.9] | 39/80 · 48.8 [38.1, 59.5] |
| Shove It | plain | common | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-8.1, 13.1] | 34/80 · 42.5 [32.3, 53.4] |
| Manual | plain | common | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-6.0, 18.5] | 42/80 · 52.5 [41.7, 63.1] |
| Wallie | plain | common | 46/80 · 57.5 [46.6, 67.7] | +0.0 [-10.7, 10.7] | 33/80 · 41.2 [31.1, 52.2] |
| Lockdown | plain | common | 51/80 · 63.7 [52.8, 73.4] | +6.2 [-1.6, 14.1] | 36/80 · 45.0 [34.6, 55.9] |
| Wind Up | plain | uncommon | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-8.5, 11.0] | 34/80 · 42.5 [32.3, 53.4] |
| Roll Away | plain | uncommon | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-7.8, 10.3] | 35/80 · 43.8 [33.4, 54.7] |
| Hang On | plain | uncommon | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-7.8, 10.3] | 34/80 · 42.5 [32.3, 53.4] |
| Pop Out | plain | uncommon | 47/80 · 58.8 [47.8, 68.9] | +1.2 [-7.8, 10.3] | 33/80 · 41.2 [31.1, 52.2] |
| Mixtape | plain | uncommon | 50/80 · 62.5 [51.5, 72.3] | +5.0 [-6.6, 16.6] | 37/80 · 46.2 [35.7, 57.1] |
| Ask Them | plain | uncommon | 42/80 · 52.5 [41.7, 63.1] | -5.0 [-17.1, 7.1] | 30/80 · 37.5 [27.7, 48.5] |
| Everybody Falls | plain | rare | 53/80 · 66.2 [55.4, 75.7] | +8.8 [-1.5, 19.0] | 41/80 · 51.2 [40.5, 61.9] |
| Borrowed Air | plain | rare | 38/80 · 47.5 [36.9, 58.3] | -10.0 [-20.9, 0.9] | 30/80 · 37.5 [27.7, 48.5] |
| Owe It | plain | shop | 45/80 · 56.2 [45.3, 66.6] | -1.2 [-14.3, 11.8] | 32/80 · 40.0 [30.0, 51.0] |
| Drop In | plain | shop | 54/80 · 67.5 [56.6, 76.8] | +10.0 [0.3, 19.7] | 39/80 · 48.8 [38.1, 59.5] |

Common mean across cards 60.2%. Below the 57.5% skip control on 4 of 30 cards.

Rare mean across cards 63.1%. Below the 57.5% skip control on 1 of 10 cards.

Plain mean across cards 60.1%. Below the 57.5% skip control on 3 of 16 cards.

### Repricing after the first forced test

The pilot panel repeats 76000–76019. It uses the original third-round powers in variant.cpp and the full act toll on a missed Call. Air and Shelter overshot. Several damage blessings and the two Calls fell below walking or skipping. I changed those amounts. Both sets use identical cards and combat search. These are tuning rows. The main seeds were also used before that final adjustment. The detail rows on 77000–77047 were held back for the item check.

| First Rest or reward | Pilot wins | Current wins | Change |
| --- | --- | --- | --- |
| Walk | 42/80 · 52.5 [41.7, 63.1] | 51/80 · 63.7 [52.8, 73.4] | +11.2 [2.2, 20.3] |
| Skip | 43/80 · 53.8 [42.9, 64.3] | 46/80 · 57.5 [46.6, 67.7] | +3.8 [-2.7, 10.2] |
| Ask Them | 33/80 · 41.2 [31.1, 52.2] | 42/80 · 52.5 [41.7, 63.1] | +11.2 [2.2, 20.3] |
| Borrowed Air | 32/80 · 40.0 [30.0, 51.0] | 38/80 · 47.5 [36.9, 58.3] | +7.5 [-8.0, 23.0] |
| Speed | 35/80 · 43.8 [33.4, 54.7] | 40/80 · 50.0 [39.3, 60.7] | +6.2 [0.2, 12.3] |
| Luck | 57/80 · 71.2 [60.5, 80.0] | 61/80 · 76.2 [65.9, 84.2] | +5.0 [-0.7, 10.7] |
| Nerve | 55/80 · 68.8 [57.9, 77.8] | 53/80 · 66.2 [55.4, 75.7] | -2.5 [-7.4, 2.4] |
| Air | 69/80 · 86.2 [77.0, 92.1] | 54/80 · 67.5 [56.6, 76.8] | -18.8 [-29.9, -7.6] |
| Shelter | 65/80 · 81.2 [71.3, 88.3] | 58/80 · 72.5 [61.9, 81.1] | -8.8 [-15.2, -2.3] |
| Hunger | 31/80 · 38.8 [28.8, 49.7] | 43/80 · 53.8 [42.9, 64.3] | +15.0 [5.3, 24.7] |
| Spite | 28/80 · 35.0 [25.5, 45.9] | 42/80 · 52.5 [41.7, 63.1] | +17.5 [6.8, 28.2] |
| Silk | 44/80 · 55.0 [44.1, 65.4] | 46/80 · 57.5 [46.6, 67.7] | +2.5 [-3.6, 8.6] |
| Echo | 28/80 · 35.0 [25.5, 45.9] | 42/80 · 52.5 [41.7, 63.1] | +17.5 [8.0, 27.0] |
| Bone | 46/80 · 57.5 [46.6, 67.7] | 48/80 · 60.0 [49.0, 70.0] | +2.5 [-0.9, 5.9] |
| Thorns | 28/80 · 35.0 [25.5, 45.9] | 46/80 · 57.5 [46.6, 67.7] | +22.5 [10.8, 34.2] |
| Wings | 41/80 · 51.2 [40.5, 61.9] | 44/80 · 55.0 [44.1, 65.4] | +3.8 [-1.6, 9.1] |

### Larger checks on the criticisms of individual items

An independent set of 48 seeds per kind gives 192 starts per row. Use this panel to check the small census. It covers the old named extremes, all first Rest blessings, the rare triples and the six cards tested by rollout. Each difference has its own paired control. There is no weighting by how often the buyer picked an item. The base cards use zero-based rules.json indices. Fixed cards add 85. The masks for parts and blessings follow their arrays. The rows record the terminal result by code in spread.csv. Gate totals include the last park. The pre-park column hp is health just after Lord or zero on defeat.

| Item | Control | Through Lord | Change | Whole change | Rides/start |
| --- | --- | --- | --- | --- | --- |
| Folded Deck | randompart | 113/192 · 58.9 [51.8, 65.6] | -14.6 [-22.4, -6.7] | -17.7 [-26.7, -8.7] | 8.6 [7.7, 9.5] |
| Dark God’s Wheels | randompart | 138/192 · 71.9 [65.1, 77.8] | -1.6 [-8.3, 5.2] | -1.6 [-10.1, 7.0] | 8.2 [7.5, 8.9] |
| Cracked Deck | randompart | 117/192 · 60.9 [53.9, 67.6] | -12.5 [-19.9, -5.1] | -14.6 [-23.4, -5.7] | 8.3 [7.5, 9.2] |
| Trench Wheels | randompart | 122/192 · 63.5 [56.5, 70.0] | -9.9 [-17.3, -2.5] | -5.2 [-14.0, 3.5] | 9.1 [8.3, 9.9] |
| Wire Pads | randompart | 168/192 · 87.5 [82.1, 91.5] | +14.1 [8.1, 20.1] | +7.8 [-0.3, 16.0] | 9.3 [8.6, 10.1] |
| Bell Bearings | randompart | 135/192 · 70.3 [63.5, 76.3] | -3.1 [-11.2, 4.9] | -8.3 [-17.4, 0.7] | 8.0 [7.3, 8.8] |
| Hook Bearings | randompart | 151/192 · 78.6 [72.3, 83.9] | +5.2 [-1.0, 11.4] | +0.5 [-7.0, 8.0] | 8.7 [8.0, 9.5] |
| Patchwork Deck | randompart | 130/192 · 67.7 [60.8, 73.9] | -5.7 [-13.6, 2.2] | -10.9 [-19.2, -2.7] | 8.9 [8.0, 9.8] |
| Night Wheels | randompart | 144/192 · 75.0 [68.4, 80.6] | +1.6 [-4.3, 7.5] | +1.6 [-5.9, 9.1] | 9.4 [8.5, 10.2] |
| Speed | wp1 | 132/192 · 68.8 [61.9, 74.9] | -7.3 [-13.5, -1.1] | -6.8 [-13.6, 0.0] | 8.9 [8.1, 9.6] |
| Luck | wp1 | 164/192 · 85.4 [79.7, 89.7] | +9.4 [3.6, 15.1] | +14.6 [7.6, 21.6] | 8.2 [7.5, 8.8] |
| Nerve | wp1 | 152/192 · 79.2 [72.9, 84.3] | +3.1 [-2.5, 8.7] | +1.0 [-4.6, 6.7] | 9.7 [9.0, 10.4] |
| Air | wp1 | 147/192 · 76.6 [70.1, 82.0] | +0.5 [-5.2, 6.3] | +1.0 [-4.2, 6.3] | 10.6 [9.7, 11.4] |
| Shelter | wp1 | 159/192 · 82.8 [76.8, 87.5] | +6.8 [1.2, 12.4] | +0.5 [-6.1, 7.1] | 10.6 [9.9, 11.4] |
| Hunger | wp1 | 134/192 · 69.8 [63.0, 75.8] | -6.2 [-12.4, -0.1] | -12.0 [-18.7, -5.3] | 8.0 [7.4, 8.6] |
| Spite | wp1 | 133/192 · 69.3 [62.4, 75.4] | -6.8 [-11.8, -1.8] | -10.9 [-17.1, -4.8] | 7.3 [6.7, 7.8] |
| Silk | wp1 | 147/192 · 76.6 [70.1, 82.0] | +0.5 [-4.6, 5.7] | -7.3 [-12.5, -2.0] | 8.5 [7.8, 9.2] |
| Echo | wp1 | 138/192 · 71.9 [65.1, 77.8] | -4.2 [-9.7, 1.4] | -4.2 [-9.7, 1.4] | 7.2 [6.6, 7.8] |
| Bone | wp1 | 147/192 · 76.6 [70.1, 82.0] | +0.5 [-4.4, 5.5] | -0.5 [-5.9, 4.8] | 10.0 [9.2, 10.8] |
| Thorns | wp1 | 137/192 · 71.4 [64.6, 77.3] | -4.7 [-10.5, 1.1] | -5.7 [-12.1, 0.7] | 7.4 [6.8, 8.0] |
| Wings | wp1 | 128/192 · 66.7 [59.7, 73.0] | -9.4 [-16.5, -2.3] | -1.6 [-8.6, 5.5] | 9.8 [8.9, 10.6] |
| Backside 180 | skip | 133/192 · 69.3 [62.4, 75.4] | +9.4 [2.0, 16.8] | +7.8 [-0.1, 15.7] | 8.7 [7.9, 9.5] |
| 540 | skip | 154/192 · 80.2 [74.0, 85.2] | +20.3 [11.8, 28.8] | +19.3 [11.2, 27.3] | 8.0 [7.3, 8.7] |
| Triple Flip | skip | 148/192 · 77.1 [70.6, 82.5] | +17.2 [10.2, 24.2] | +21.4 [14.4, 28.3] | 7.8 [7.3, 8.4] |
| Triple Clutch | skip | 148/192 · 77.1 [70.6, 82.5] | +17.2 [9.3, 25.1] | +18.8 [10.6, 26.9] | 8.8 [8.2, 9.4] |
| Triple Kink | skip | 151/192 · 78.6 [72.3, 83.9] | +18.8 [10.6, 26.9] | +18.2 [10.1, 26.3] | 8.1 [7.5, 8.7] |
| Shove It | skip | 140/192 · 72.9 [66.2, 78.7] | +13.0 [7.2, 18.9] | +9.4 [3.4, 15.3] | 9.0 [8.1, 9.8] |
| Wallie | skip | 141/192 · 73.4 [66.8, 79.2] | +13.5 [7.0, 20.1] | +10.4 [3.1, 17.7] | 9.4 [8.5, 10.2] |
| Wind Up | skip | 139/192 · 72.4 [65.7, 78.2] | +12.5 [6.8, 18.2] | +9.4 [3.1, 15.7] | 9.2 [8.4, 10.0] |
| Everybody Falls | skip | 149/192 · 77.6 [71.2, 82.9] | +17.7 [10.6, 24.8] | +14.6 [7.5, 21.7] | 8.8 [8.0, 9.5] |
| Borrowed Air | skip | 107/192 · 55.7 [48.7, 62.6] | -4.2 [-11.1, 2.7] | -4.2 [-10.7, 2.4] | 10.3 [9.3, 11.4] |
| Drop In | skip | 155/192 · 80.7 [74.6, 85.7] | +20.8 [13.1, 28.6] | +18.2 [10.3, 26.2] | 9.5 [8.8, 10.3] |

### Do the starting parts work on a different route?

The route files pair the same 77000–77047 starts with the prepared Plan draft. Force the opening part in each row. Compare to one uniformly random opening part with the same draft. This is a follow-up to the weak parts on the splash panel. The player can still find other parts later.

| Opening part | Through Lord | vs random | Redeem | vs random | Rides in Bailiff lines/start |
| --- | --- | --- | --- | --- | --- |
| Random | 58/192 · 30.2 [24.2, 37.0] | +0.0 [0.0, 0.0] | 38/192 · 19.8 [14.8, 26.0] | +0.0 [0.0, 0.0] | 4.7 [4.2, 5.3] |
| One of three | 57/192 · 29.7 [23.7, 36.5] | -0.5 [-6.3, 5.2] | 36/192 · 18.8 [13.9, 24.9] | -1.0 [-5.4, 3.3] | 4.6 [3.9, 5.2] |
| Folded Deck | 51/192 · 26.6 [20.8, 33.2] | -3.6 [-10.2, 2.9] | 29/192 · 15.1 [10.7, 20.9] | -4.7 [-9.2, -0.2] | 4.3 [3.7, 4.9] |
| Dark God’s Wheels | 67/192 · 34.9 [28.5, 41.9] | +4.7 [-0.7, 10.1] | 40/192 · 20.8 [15.7, 27.1] | +1.0 [-4.0, 6.1] | 4.8 [4.2, 5.4] |
| Cracked Deck | 59/192 · 30.7 [24.6, 37.6] | +0.5 [-6.4, 7.4] | 37/192 · 19.3 [14.3, 25.4] | -0.5 [-6.1, 5.0] | 4.7 [4.1, 5.3] |
| Trench Wheels | 50/192 · 26.0 [20.3, 32.7] | -4.2 [-10.6, 2.2] | 32/192 · 16.7 [12.1, 22.6] | -3.1 [-8.3, 2.1] | 4.4 [3.8, 5.0] |
| Wire Pads | 72/192 · 37.5 [31.0, 44.5] | +7.3 [0.6, 14.0] | 49/192 · 25.5 [19.9, 32.1] | +5.7 [-0.2, 11.6] | 5.1 [4.4, 5.8] |
| Bell Bearings | 63/192 · 32.8 [26.6, 39.7] | +2.6 [-3.3, 8.5] | 44/192 · 22.9 [17.5, 29.4] | +3.1 [-1.6, 7.9] | 4.9 [4.3, 5.5] |
| Hook Bearings | 64/192 · 33.3 [27.0, 40.3] | +3.1 [-2.8, 9.1] | 46/192 · 24.0 [18.5, 30.5] | +4.2 [-1.5, 9.9] | 4.9 [4.2, 5.5] |
| Patchwork Deck | 51/192 · 26.6 [20.8, 33.2] | -3.6 [-11.1, 3.8] | 35/192 · 18.2 [13.4, 24.3] | -1.6 [-8.2, 5.0] | 4.4 [3.8, 4.9] |
| Night Wheels | 53/192 · 27.6 [21.8, 34.3] | -2.6 [-9.6, 4.4] | 32/192 · 16.7 [12.1, 22.6] | -3.1 [-9.1, 2.8] | 4.3 [3.7, 4.8] |

### 12 · Counts and text

Opening length, including heading, fell from 311 to 136 whitespace tokens. The same counter gives 340 for the old score passage.

The tests compare 24,000 disjoint feat allocations with a recursive reference and verify examples for decay, Grip, wipeout, the star and costs. The report checks the card multiset against the final physical deck. sim-base/audit.py independently reconstructs the shuffle, draw, payments and transitions for saved main, extra and planted park traces. It also checks all outcome counts, seed lists and health quartiles. Review the opening and shelf directly. Neither the simulation nor a word count measures comprehension.

## Limits

The fixed T3 route gives reliable matched comparisons under these rules. Several control intents use simple hits. The experiment omits adaptive routing, full engine effects and human play. The exposed Bailiff order is an intentional rule. Hiding it needs a different solver and retuning. A run that can reach a checkpoint is selected by survival. Late banks answer what a prepared entrant can do. They cannot estimate how often one arrives. The hardest next test is a fresh player drafting after learning these prices.
