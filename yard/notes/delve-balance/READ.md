# The Buried Sun on Hard: the balance read

For the owner, 2026-12-10. The page first; the detail for whoever builds from it is under it. Checked independently on other seeds and by other routes in [check.md](check.md); the corrections it made are marked *(check)*.

## 1. What decides a run

1. **Drive Home.** Raised at the first forge and laid last behind every card that fires, it dealt 69 to 74% of your damage in four of your five runs, counting overkill, and 44 to 63% of the health your hits actually took off foes, still your top card *(check)*. A strong player who builds only that wins 64% of Hard runs without taking a single card.
2. **Digging every seam.** That same player wins 64% when it digs out every seam for the forge and 8.5% when it digs only when it is cheap.
3. **The first Work.** 60% of the health you lost came on a fight's first Work, half of it with a wall already standing *(check)*, and the strong player wins 79.5% instead of 64% when its first hand always holds its wall.

<sub>Your five Hard runs. The strong player is the engine's own search made wider, digging out every seam, raising Drive Home first and taking no card; Hard, dev seeds 0 to 199, paired by seed: 64% [57, 70]; 8.5% [5, 13], 113 seeds gained and 2 lost going to 64%; 79.5% [73, 85], 50 gained and 19 lost. Again on confirm seeds 0 to 199 (check.md): 65.5% [59, 72]; 7.5%, 119 and 3; 79.5%, 47 and 19.</sub>

## 2. Your runs

| Run | Ended | What ended it | The decision that most led there |
|---|---|---|---|
| 1 | Lost: the Great Tor, Act 1 boss | Hail 13×2 at 5 health | Work 4: Swing Through then Pick. Swing Through then Drive Home kills the Tor and leaves you at 5. |
| 2 | Lost: Watch on the Shelf, Act 2 | Two Thrusts 8×2 past your wall at 32 health | You lifted Swing Through and Pick, the one row of 50 that lives, and laid a wall the Thrusts reach past. |
| 3 | Lost: Two Cage-Tenders, Act 3 elite | Two hidden Hammers at 15 health | You took the elite at 15 health, after the Hall's first two fights cost 70 to foes you could not read. |
| 4 | **Won** | Stowe fell in Work 3 to Drive Home's 512 and 576; he dealt 0 | Every card that hits raised to roots-metal, and Props widening the row in front of Drive Home. |
| 5 | **Won** | Stowe fell from 791 to 43 in Work 2 and died in Work 3; he dealt 0 | The same line, played at 16 seconds a Work. |

Run 5 is the game you said you would play with the strategy you had worked out: Drive Home last behind Swing Through, the row widened by Set a Prop, everything that hits raised to roots-metal, Struck Lode and Temper standing, and the Hall's foes met with walls, not a light. It won in 24 minutes. Act 1 cost you 60 health, your least. Every point you lost in Act 3 (84) came on a fight's first turn.

What you learned, first run to last:
- **The wall before the hits** (runs 2 and 3): the first fight cost 58, then 22, then 0. You dropped it in the first fight of runs 4 and 5 (36, 22), where you dug instead; across runs 3 to 5 you laid a wall on 72 to 83% of fights' first Works *(check)*.
- **Drive Home behind Swing Through** (run 3): 7 Drive Home rows in run 1, 27 to 33 in runs 3 to 5 *(check: run 3 has 27)*.
- **Width and the forge** (runs 4 and 5): Set a Prop on 11 of its 14 offers; 4 raises in run 1, 21 to 24 in runs 3 to 5.
- **What did not change:** one light laid a run (two in run 4), and 18 to 48 health a run lost to snaps in Act 1.

<sub>Your runs r-ff54ee30, r-533aafbe, r-dc17964d, r-23b58354, r-dec59f9b (Hard, 2026-12-10), replayed on the engine with 0 refused. The row that would have saved run 1 was checked by replaying it to the fight's end (any of the 12 rows holding Drive Home lived; the Work after it wins the fight at 17). Run 2's one living row was checked one Work further: alive at 16 with two Salt-Eels in, the fight not yet won *(check)*.</sub>

## 3. The players

| Player, weakest to strongest | Hard: clears Act 1 | Act 2 | wins | Regular: clears Act 1 | Act 2 | wins |
|---|---|---|---|---|---|---|
| Random rows | 0% | 0% | 0% | 0% | 0% | 0% |
| The sim's newcomer | 55% | 2% | 0% | 89% | 9% | 0% |
| The sim's expert | 58% | 0% | 0% | 99% | 5% | 0% |
| The sim's look-ahead player | 84% | 9% | 0% | 98% | 33% | 0% |
| The strong player | 95.5% | 91% | 64% | 97.5% | 97.5% | 91% |
| You | 4 of 5 | 3 of 5 | 2 of 5 | not played | | |

- **Nothing the sim ships wins on Hard.** The strong player wins 64%. The gap is a wider search and two choices between fights, digging every seam and raising Drive Home first, and no shipped player makes either, so the harness's self-test cannot see the line you found.
- **Fight play does not separate the shipped players.** Greedy, mid and c3 play the expert's exact runs, and careless plays the newcomer's.
- **Regular sits 25 to 27 points above Hard** for the strong player, and Hard's Rubble is 14 to 20.5 of them *(check: 14 on confirm seeds; the two pools differ inside seed noise)*.
- **Act 1 keeps the curve you asked for:** the newcomer clears it 55%, the strong player 95.5%.

<sub>Sim players: dev seeds 0 to 499, each difficulty (±4 points). Strong player: dev seeds 0 to 199 (±7 points); Hard against Regular 14 seeds lost and 68 gained; Hard without Rubble 84.5%, 54 gained and 13 lost. You: runs 1 to 5. Again on confirm seeds (check.md), every row inside seed noise: newcomer Hard 60 / 2 / 0, Regular 90 / 10 / 0.2; expert 63 / 0 / 0 and 99 / 6 / 0; look-ahead Hard 88 / 10 / 0; strong 95 / 90 / 65.5 and 99 / 97 / 90.5; strong without Rubble 79.5%, 43 gained and 15 lost.</sub>

## 4. Where it is solved

- **Drive Home last, raised first: the only thing worth doing.** It dealt 69 to 74% of your damage in runs 1, 3, 4 and 5, and raised last instead of first it takes the strong player from 64% to 2%. *(check: most of that drop is the search player stalling in the Kept Rooms, 126 of 200 runs, not dying; raised second or third behind Chisel or the diggers it costs 5 to 7 points, p 0.02 to 0.04 on confirm seeds. First is the best order tried; last is ruinous for this player only.)*
- **Take no card: the only thing worth doing for the strong player.** No single card it is handed beats its 64%, and your two wins' picks drop it to 1 run in 100, while you won both of those runs drafting Props and spikes.
- **Dig every seam: the only thing worth doing.** 64% against 8.5%; noise takes 16 points of that back and never makes holding back right.
- **Act 1 after one raise: a walk, as you wanted.** Behind Cairn, Read the Grain and Swing Through, a Drive Home raised once kills every Act 1 fight but the two wolf packs in one Work, the Tor included. *(check: held on three seeds played by hand, Act 1 cleared each time with no card taken; in play the hand often lacks one of the four, so the Tor took 1, 2 and 4 Works.)*
- **Aldous Stowe: decided before he starts.** Every run reaches him with the whole kit, so he never uses his first blow, his call, his Guard or his mend: he cost you 0 health in both wins and the strong player 1.75 to 2.7 *(check: 133 of 133 Stowe fights held the whole kit on confirm seeds)*.
- **Never worth taking:** Topple, Sledge, Muffle, Lampstone, Mattock, Pick, Dazzle, Hone, Chisel and Burst the Vein. You never took them, and each one, added alone, lowers both the sim's expert and the strong player.

<sub>Strong player, Hard, dev seeds 0 to 199, paired: Drive Home raised last 2% (124 seeds lost, 0 gained); best single card a Brace, 67.5% (26 gained, 19 lost: noise); your wins' picks 1 of 100 (dev 0 to 99); silent digging 80% (38 gained, 6 lost). Never worth taking: the expert's Act 1 38 to 48% against 58% (dev 0 to 499), the strong player's wins 29 to 51.5% against 64% (each p ≤ 0.001). Again on confirm seeds (check.md): raised last 3% (127 lost, 2 gained; 126 of the 200 runs stall in the Kept Rooms rather than lose); Brace 67.5% (30 gained, 26 lost); your wins' picks 2 of 100; silent digging 79%; never worth taking, expert 39 to 57% against 63%, strong player 28 to 51% against 65.5%, each p < 0.003.</sub>

## 5. Hidden intent

- **What it costs.** In the Noon Hall 50 of your 64 foe turns were hidden, and all 249 health you lost there came from them, 189 of it on a fight's first turn. A player who does not count each foe's moves loses 2.3 health a Hall fight to the dark and clears 7.5% of Hall acts against 13.8% when shown. On the Fell it costs 0.02 health a fight, and the Salt hides nothing.
- **Its answer.** A light shows nothing on the turn it is laid and holds one of the Hall's six blocks for the whole fight. Laid as soon as it is held, it costs the reference player 2.6 health a Hall fight, and the strong player 1.0, who wins a few more fights with it (11 against 3 of 816) *(check)*. The engine's player lays one in at most 1.2% of Hall fights (the strong player 3.9%), and you laid one twice in 40 Works. Your answer was a row that holds whatever comes: in run 5 the hidden foes dealt you nothing after each first turn.
- **Verdict** *(check: rewritten)*. Today the glare is a tax on not knowing each foe's moves, not the point. A foe that cycles always opens with its first move, so the first turn is the most readable one for a player who knows the order: the strong player, which counts, loses nothing to the dark (0.2 ±0.3 health a Hall fight against being shown). The screen never shows that order, and a player who does not know it pays about 2.5 health a Hall fight. Only the Heat-Hungry picks at random.

<sub>Your five runs, every recorded state hash matching. The engine's reference player, Hard, dev seeds 0 to 199, the four Hall decks, 4,800 paired fights a seat: ±0.35 and ±0.39 health; Hall acts −6.2 ±2.1 points over 800 acts. Again with the strong player, confirm seeds 0 to 199, 816 Hall fights forked from its own runs and paired (check.md): not knowing the order +2.7 ±0.8 health a fight against shown, the light +1.0 ±0.7 against as is, shown against as is −0.2 ±0.3.</sub>

## 6. What I would change

| # | The smallest change | What it is meant to do | The measure that shows it did |
|---|---|---|---|
| 1 | Drive Home counts the edges fired before it (Pick, Mattock, Chisel, Sledge, and its own first fire), not every card. Sledge gets the same count and strikes every foe. | Its height comes from a row you built (your ask after run 5), with a second scaler for crowds, where Drive Home is weakest. Its ceiling stays. | Two or more drafted decks beat the bare starter for the strong player (none does today). Drive Home's share of your damage falls under half (69 to 74% today with overkill counted; 44 to 63% of the health it took off foes *(check)*: name the unit). |
| 2 | From the Salt on, a fight's first hand holds every built thing in the deck (first hand 2 → 3 in Acts 2 and 3). | The draw stops deciding the first turn, and Act 1 keeps its lesson. *(check: as written, Acts 2 and 3 only, it lifts the strong player's Hard wins from 65.5% to 77.5%, 41 seeds gained and 17 lost, Act 1 unchanged: Hard gets about 12 points easier for the best play, which is his to choose. "Every built thing" is more than 3 in a deck with spikes.)* | Your health lost on first Works in Acts 2 and 3 (45% and 76% today). The newcomer's Act 1 stays at 55%. |
| 3 | Every foe's first move shows in the glare, its tip lists its moves in order, and a Hall Lampstone leaves its block after its Work, as on the Fell. | The dark hides what a careful player can count or light, not the one turn nothing can read. *(check: the first turn can be read. A foe that cycles opens with its first listed move, so the tip listing the moves in order answers the first turn by itself; showing the first move as well removes what a player who learned the order can already read. Only the Heat-Hungry picks at random. See section 5.)* | Hall health lost to hidden foes on first turns (189 of 249 for you). A non-counting player's Hall acts cleared (7.5% today, 13.8% shown). How often a light is laid there (at most 1.2% today). |
| 4 | The Noon Hall offers five leads for its four lead days. | One piece of the kit is given up, so Stowe meets you with one of his moves live, and you choose which. | Stowe fights held with the whole kit (all of them today). What he costs: 0 for you, 1.75 to 2.7 health for the strong player. |
| 5 | At most four arrivals from noise in one fight. | Every fight ends. Today spikes and mending Folds can fill five of six blocks while a bigger eel arrives every Work, forever. | Runs that never end: 5 of 500 for a player drafting your picks on Hard, then 0. The strong player's 64% holds. *(check: 2 of 500 on confirm seeds. Four arrivals are passed in 8% of the fights the strong player plays with your picks, so the cap also cheapens noise for spike decks, against "Noise" below.)* |

**What I would leave alone:**
- **Act 1's curve.** You lost blind and walked it once you knew it. That is why change 2 starts at the Salt: in every act, it lifts the newcomer's Act 1 from 55% to 73%.
- **No Undo button.** You lifted a laid card 390 times and pressed Undo 0 times in 2,090 decisions.
- **Drive Home's ceiling.** Stowe falling to 512 and 576 is the breaking-the-game-a-little you asked for. Change 1 changes what feeds it, not what it hits, and not for variety: today it is free.
- **Noise.** It takes 13.5 to 16 points off the best line and never makes holding back right: a price paid on purpose.
- **Hard.** The strong player wins 64 to 65.5%, and you won 2 of 5, both of your last 2.

<sub>Change 2 in every act (first hand 3, all acts): strong player 79.5% against 64% (50 gained, 19 lost); newcomer's Act 1 73.2% against 54.6% and the expert's 86.4% against 58.2% (dev seeds 0 to 499, Hard). Your lifts and Undo: all five runs. Change 5's 5 of 500: the sim's expert drafting your picks, Hard, dev seeds 0 to 499.</sub>

---

# The detail

Build: branch `yard-delve-balance` at 3842eef27, content hash bcb6d3d98d2a7de2, the build all five of the owner's runs share. Four readers measured first (his-runs.md, players.md, solved.md, hidden.md); this part settles where they disagree and adds what the page needed. The owner's runlog folder was read at the start and again at the end: five delve runs, none new since run 5 ended at 02:49Z.

## D1. Where the readers disagreed, and which is right

| Claim | One reader | The other | Right | How it was settled |
|---|---|---|---|---|
| Drive Home's share of his damage, runs 1 to 5 | his-runs: 74, 37, 69, 69, 74% | solved: 68, 32, 66, 69, 72% | his-runs | `read-damage.py` (D2). solved's parse credits hits on Wren's own walls ("Drystone Wall on block 4 takes 8.") to the last card that fired and drops every hit that met Guard ("takes 64: 10 into Guard, 54 off its HP."). |
| Hidden share in the Hall | his-runs: 99 of 128 | hidden: 50 of 64 | both: 78% | Different units. his-runs counts foes on the board at each commit, hidden counts foes that acted. The page uses foes that acted. |
| Health lost to hidden Hall foes | his-runs: 250 | hidden: 249 | hidden | The narration writes the killing Hammer of run 3 as 16 off his health at 15. `read-turn1.py` reads 190 of 250 on first Works by the narration; hidden's dry runs read 189 of 249. |
| What is worth taking | players: Wall, Pail, Drive Home lift the sim expert's Act 1 to 75 to 78%; Temper and Fold carry it through Act 2 | solved: no card beats taking nothing | solved, for the player the game is tuned against | The sim expert digs 0.1 ore a run in the Salt and never raises Drive Home, so any card that patches those holes helps it. The strong player has no such holes: no card raises its wins beyond noise, and every one but a Brace, a Drive Home, a Swing Through and a Drystone Wall lowers them beyond it (D5). |
| Digging | players: a real trade (pricing ore 2 or 4 times costs the expert Act 1: 38%, 23%) | solved: dig everything (8.5% to 64%) | solved | `read-acts.py` on the strong player: digging every seam costs it 4 points of Act 1 (8 seeds lost, 0 gained) and buys 55.5 points of wins (113 gained, 2 lost). The trade is real only for a player too narrow to use the ore (D4). |
| The light in the Hall | his-runs: the answer exists, its price swings 0 to 28 health, and he paid it 2 times in 40 | hidden: a tax | hidden | 4,800 paired fights a seat against two measured Works, and 189 of his 249 Hall health came on first turns, which no light reaches (D8). |
| Spikes (Temper, Struck Lode, Raise the Fold, Light the Room) | his-runs: width and spikes are what he learned for runs 4 and 5 | solved: every spike is a trap | solved for the engine's player; the owner's two wins for a person | Traced (D5): the strong player stands Cairn, Lampstone and Temper on 3 of 5 blocks in its first Work and lays walls to Temper's right, where it raises nothing. With up to three Props as well it wins 5.5%. |

## D2. Drive Home's share of the owner's damage

`read-damage.py` over the turn accounts of `node packages/sim/bin/runlog.ts <his five logs> --out DIR --bot none` (8 s). "All hits" counts every hit on a foe, Guard and overkill included; "off HP" leaves the Guard part out.

| Run | Result | Drive Home, all hits | Drive Home, off HP | solved's parse | Next card |
|---|---|---|---|---|---|
| 1 | lost, Great Tor | 74.3% of 689 | 74.3% | 68.2% | Mattock 11.3% |
| 2 | lost, Watch on the Shelf | 37.2% of 2,438 | 37.3% | 32.2% | Mattock 24.6% |
| 3 | lost, Two Cage-Tenders | 68.8% of 6,775 | 69.3% | 65.8% | Struck Lode 13.5% |
| 4 | won | 69.4% of 17,694 | 69.8% | 68.6% | Mattock 8.0% |
| 5 | won | 74.2% of 10,637 | 74.5% | 72.3% | Pick 7.1% |

Run 2 is the run where he passed a second Drive Home three times. In runs 4 and 5 the drafted cards' own hits are 13.5% and 12.2% of the total (Struck Lode; Raise the Fold, with the hits its walls' mends make, which the narration writes after the wall; Pail of Daylight; Light the Room). Each of their fires also adds one to Drive Home's count, which this share does not credit to them.

Why it is the game's damage (work.ts `follow`): Drive Home hits for M at its tier times one plus every fire before it in the Work. Swing Through fires it twice and the second fire counts the first. Tiers raised to its left stack with no top and also raise M. Its damage grows with the square of the row's length; every other card's grows with its length.

## D3. The first Work

`read-turn1.py` over the same turn accounts. A point lost is a foe's hit or a snap off his health during a Work.

| Act | Fights | Fights that cost health on Work 1 | Health lost on Work 1 | Of all health lost in the act |
|---|---|---|---|---|
| 1, the Fell | 25 | 17 | 287 | 63% of 459 |
| 2, the Salt | 22 | 8 | 145 | 45% of 320 |
| 3, the Noon Hall | 15 | 9 | 190 | 76% of 250 |
| All | 62 | 34 | 622 | 60% of 1,029 |

By run (Work 1 / later Works): run 1, Act 1 89/48; run 2, 67/42 and 30/66; run 3, 32/32, 28/32 and 54/32; run 4, 75/14, 41/32 and 52/28; run 5, 24/36, 46/45 and 84/0.

Three of his first Works were decided by the draw before he laid a card (his-runs, `brute.ts`, every row his hand allowed): the Tor in run 1 took 26 whatever he laid; the Watch in run 2 left 32 health on all 3,620 rows; Two Cage-Tenders in run 5 left 22 on all 2,474.

The rule behind it (course/index.ts, tuning `firstHand: 2`): a fight's first hand holds up to two of the deck's built things, in the shuffle's order. The starter has three (Cairn, Drystone Wall, Lampstone), so the wall is left out of the two a third of the time. The strong player met the Tor without a wall in 56 of its 193 first hands, and lost 30.8 health to it against 13.0 with one (solved.md finding 8).

**The probe** (`--set tuning.mech.course.firstHand=3`, every act; a probe, not a game change):

| Player | Hard, measure | First hand 2 (as built) | First hand 3 | Seeds gained / lost |
|---|---|---|---|---|
| Strong player, dev 0 to 199 | wins | 64.0% [57, 70] | 79.5% [73, 85] | 50 / 19 (p < 0.001) |
| | clears Act 2 | 91.0% | 96.5% | 15 / 4 |
| | clears Act 1 | 95.5% | 96.5% | 6 / 4 |
| Sim expert, dev 0 to 499 | clears Act 1 | 58.2% | 86.4% | 169 / 28 |
| Sim newcomer, dev 0 to 499 | clears Act 1 | 54.6% | 73.2% | 147 / 54 |

So the first hand decides Act 1 for weak players and the run for the strong one. The page's change 2 keeps Act 1 as built for that reason; the version from the Salt on was not measured.

## D4. The players

Sim players: players.md, `players-run.ts` through `players-batch.sh` (50 minutes on 2 threads, players.md), dev seeds 0 to 499 on both difficulties, Wilson 95% intervals:

| Player | Hard: Act 1 / Act 2 / win | Regular: Act 1 / Act 2 / win |
|---|---|---|
| random | 0 / 0 / 0% | 0 / 0 / 0% |
| careless = newcomer | 55 [50, 59] / 2 [1, 3] / 0 | 89 [86, 92] / 9 [7, 12] / 0 |
| greedy = mid = expert = c3 | 58 [54, 62] / 0 [0, 1] / 0 | 99 [97, 99] / 5 [3, 7] / 0 |
| p4 (look-ahead run policy) | 84 [81, 87] / 9 [7, 12] / 0 | 98 [96, 99] / 33 [29, 37] / 0 |

The strong player: solved.md's `drive.ts`, T2's turn search at beam 60, its leaf pricing ore at 3 times the course's price (so it digs out every seam), the forge raising Drive Home first, no card taken. Read with `read-acts.py`, which cuts a fight of more than 60 Works as a stall (1 of 200 on Hard):

| Strong player | Act 1 | Act 2 | Win | Paired against Hard |
|---|---|---|---|---|
| Hard, dev 0 to 199 | 95.5% [92, 98] | 91.0% [86, 94] | 64.0% [57, 70] | |
| Regular | 97.5% [94, 99] | 97.5% [94, 99] | 91.0% [86, 94] | wins 68 gained, 14 lost |
| Hard without Rubble | 97.0% | 95.5% | 84.5% [79, 89] | wins 54 gained, 13 lost |

Wider searches of the sim's own player, from his-runs.md (dev 0 to 39, Hard, a hint at n = 40): beam 300 / 12,000 nodes and 1,000 / 50,000 each won 2 of 40; the gain over the expert is 5.9 fights reached (95% interval 4.9 to 6.9). The owner's own seeds: no sim player and no wider search won any of his five on Hard.

Where the strong player's runs end (Hard, deaths over fights played): the Kept Rooms 23 of 173, Two Cage-Tenders 16 of 150, Maren 8 of 190, the Heat-Hungry 8 of 182, Aldous Stowe 5 of 133 (2.7 health lost on average), Wolves at the Fold 3 of 200, the Great Tor 2 of 193. On Regular no fight kills more than 3% of the runs that reach it.

**Digging** (strong player, no card, Hard, dev 0 to 199, paired against ore priced 1 time):

| Ore priced at | Act 1 | Act 2 | Win | Wins gained / lost |
|---|---|---|---|---|
| 1 time | 99.5% | 68.0% | 8.5% | |
| 2 times | 94.5% | 93.0% | 38.0% | 65 / 6 |
| 3 times | 95.5% | 91.0% | 64.0% | 113 / 2 |
| 5 times | 94.5% | 92.0% | 68.0% | 120 / 1 |
| 3 times, digging silent (a rule probe) | 99.5% | 98.0% | 80.0% | 144 / 1 (38 / 6 against 3 times with noise) |

Ore past the forge: the owner ended runs 3, 4 and 5 holding 21, 31 and 29 salt-iron ore the forge could no longer spend (every card it raises was already at salt-iron or above), and run 4 also 35 roots-metal (his-runs.md).

## D5. The draft

Each kind three ways: what the owner did (his five runs), the sim expert's Act 1 when it always takes that kind (players.md, dev 0 to 499, against 58%), and the strong player's wins with one extra copy and nothing else (solved.md's runs, read with `read-acts.py`, dev 0 to 199, paired against 64%).

| Kind | Owner took / offered | Expert, Act 1 | Strong player, wins | Gained / lost | Stalled |
|---|---|---|---|---|---|
| Brace | 0 / 3 | 67% | 67.5% | 26 / 19 | 3 |
| Drive Home | 1 / 7 | 75% | 63.0% | 30 / 32 | 0 |
| Swing Through | 3 / 5 | 49% | 61.0% | 21 / 27 | 2 |
| Drystone Wall | 2 / 8 | 78% | 57.0% | 26 / 40 | 14 |
| Read the Grain | 4 / 15 | 48% | 53.0% | 16 / 38 | 0 |
| Sledge | 0 / 12 | 41% | 51.5% | 14 / 39 | 0 |
| Pail of Daylight | 4 / 10 | 76% | 49.5% | 13 / 42 | 0 |
| Set a Prop (one; dev 0 to 99, against 65) | 11 / 14 | 61% | 45.0% | 7 / 27 | 12 |
| Muffle | 0 / 11 | 41% | 45.0% | 12 / 50 | 2 |
| Burst the Vein | 0 / 4 | 39% | 44.5% | 12 / 51 | 0 |
| Topple | 0 / 13 | 46% | 44.0% | 13 / 53 | 1 |
| Dazzle | 0 / 8 | 43% | 44.0% | 14 / 54 | 1 |
| Raise the Fold | 3 / 9 | 68% | 43.5% | 17 / 58 | 0 |
| Lampstone | 0 / 9 | 38% | 41.5% | 8 / 53 | 0 |
| Hone | 0 / 6 | 43% | 41.0% | 10 / 56 | 11 |
| Pick | 0 / 8 | 41% | 35.0% | 5 / 63 | 1 |
| Chisel | 0 / 5 | 48% | 34.5% | 6 / 65 | 0 |
| Mattock | 0 / 9 | 41% | 29.0% | 7 / 77 | 2 |
| Cairn (up to 2) | 1 / 8 | 68% | 17.0% | 4 / 98 | 81 |
| Temper | 3 / 6 | 59% (Act 2: 12%) | 11.0% | 1 / 107 | 11 |
| Light the Room | 2 / 8 | 49% | 7.5% | 0 / 113 | 0 |
| Struck Lode | 4 / 8 | 47% | 3.5% | 0 / 121 | 0 |

Whole drafts for the strong player (dev 0 to 99, where taking nothing wins 65): one more each of Drive Home, Swing Through, Cairn and Read the Grain 50; the owner's two wins' picks 1; the plan's mason deck 18; lamplight, lode and edge 0 to 1 each (solved.md).

New this read (Hard, dev 0 to 199, beam 60, ore 3 times, Drive Home first):

| Strong player takes | Act 2 | Win | Gained / lost against no card | Stalled | Wall time, 2 threads |
|---|---|---|---|---|---|
| nothing | 91.0% | 64.0% | | 1 | |
| up to three Set a Prop | 88.5% | 40.0% [33, 47] | 6 / 54 | 22 | 150 s |
| up to three Set a Prop and a Temper | 53.5% | 5.5% [3, 10] | 1 / 118 | 16 | 146 s |
| a Temper | 50.5% | 11.0% | 1 / 107 | 11 | (solved.md) |

What the rules make of it: the draw is the course's length plus two, and the row takes one card a block, so a card added to the deck adds no play; it only lowers the chance that the five-card starter row (Cairn, Read the Grain, Chisel, Swing Through, Drive Home) comes together. An 11th dead card (Hard's Rubble) costs the strong player 20.5 points, and a 12th that it almost never lays, a Lampstone, costs 22.5. Set a Prop is the one card that adds a block, and the strong player stalls with it (D7).

**What the strong player does with a spike** (`read-trace.ts 1000059 7 --take temper:1`, the run's 7th fight, Salt-Eels, Hard): in Work 1 it stands Cairn on block 1, a Lampstone on 2 and Temper on 3, leaving two blocks of five for the fight. Temper raises only the edges to its right, and the player lays walls there ("Temper on block 3: nothing is to its right for it to change"). Temper rings every Work, an eel arrives every second Work, and the fight runs 18 Works to Wren's death. The owner stood Temper with a row of 7 to 8 blocks and Drive Home to its right.

## D6. Aldous Stowe

The Noon Hall's four leads are its four lead days (acts.ts, the stand-in for the unbuilt run layer), so every run that reaches Stowe holds the kit's four pieces: dew, song, colour and warmth. With all four his first blow does nothing, his call brings no one, he takes no Guard and he never mends. 281 of 281 Stowe fights in solved.md's runs held the whole kit; the strong player loses 2.7 health to him on Hard and 0.1 on Regular. The owner lost 0 in both wins, 3 Works each. BRIEF 5.24 already decided that the last boss acts; change 4 is the kit's half of that.

## D7. A fight that never ends

Re-traced (`salt-probe.ts --seed 1000927 --fight 10`, the sim expert drafting the owner's picks, Hard; 22 s): by Work 10 of the Road-Crawlers the course is 6 blocks with 5 things standing on it (Raise the Fold, Cairn, Raise the Fold, Temper, Light the Room), so Wren lays one card a Work. The Folds mend and Wren holds at 3 health; the spikes ring and a heavier eel arrives in almost every Work. By Work 10,000 the eels have 150,000 to 200,000 health and the run stops at the sim's cap of 20,000 actions. A person in that state is stuck the same way: a standing thing cannot be lifted. Runs that ended this way (players.md): 5 of 500 for that player on Hard, 10 of 500 with ore priced 4 times.

A different stall belongs to the strong player, not the game: behind a strong wall its leaf values the standing wall over damage that ends the fight, and it lays nothing (solved.md finding 9). Its stalled counts in D5 are read as "not won", which understates wall-heavy drafts.

## D8. Hidden intent

From hidden.md (reference player = sim T2 at the expert's weights; Hard; dev seeds 0 to 199; the four Hall decks; paired; ±1.96 standard errors) and his five runs:

| Seat | Hall health a fight against shown | Hall fights won | Hall acts cleared |
|---|---|---|---|
| Shown every intent | 0 | 63.9% | 13.8% |
| Reference player (counts each foe's cycle) | +0.23 ±0.10 | 62.9% | 10.4% |
| Does not count | +2.29 ±0.35 | 59.8% | 7.5% (−6.2 ±2.1) |
| Reference, laying a light as soon as held | +2.59 ±0.39 | 59.1% | |
| Does not count, laying a light as soon as held | +3.40 ±0.42 | 59.1% | |
| Does not count, a Hall Lampstone that leaves its block after its Work (a rule probe) | | 61.9% (265 / 161 discordant) | |

His runs: 80 of 224 foe turns hidden (Fell 30 of 85, Salt 0 of 75, Hall 50 of 64). In the Hall he held a light in 26 of the 40 Works with a hidden intent and laid one twice (run 4). He never took a Lampstone (0 of 9 offers) and took Light the Room twice. The Heat-Hungry is the one fight where reading changes the right row for a counting player (14.5% of its commits), and no light rescues it (49.8% won when lit by force).

The screen never puts the answer in one place: the Unread stamp says only "What it will do cannot be seen from here", and only the Lit mark says what lit means. He looked at a Lampstone's tip 17 to 34 times a run and at the Unread or glare tips 0 to 6 times.

## D9. Scripts, times, and how to remake every number

From `yard/` in the worktree `yard-bal`. Raw run files are in the session's scratchpad, not committed; each command remakes them.

| Script | What it does | Time |
|---|---|---|
| `node packages/sim/bin/runlog.ts <his five logs> --out DIR --bot none` | replays his runs; turn accounts | 8 s |
| `python3 notes/delve-balance/read-damage.py DIR` | D2: damage by card, three ways | under 1 s |
| `python3 notes/delve-balance/read-turn1.py DIR` | D3: health lost on Work 1 by act | under 1 s |
| `python3 notes/delve-balance/read-acts.py RUNS BASE ARM...` | act clears, Wilson intervals, paired counts of `drive.ts` runs | under 1 s |
| `node notes/delve-balance/drive.ts --name r-prop3 --beam 60 --ore-share 3 --take prop:3 --forge drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace --runs 200 --workers 2 --out RUNS` | D5 | 150 s |
| same with `--take prop:3,temper:1` | D5 | 146 s |
| same with `--take none --set tuning.mech.course.firstHand=3` | D3 | 54 s |
| `node notes/delve-balance/players-run.ts --label L --out F --workers 2 --skill expert\|newcomer --runs 500 --hard --tuning mech.course.firstHand=2\|3` | D3 | 33, 35, 29 and 160 s |
| `node notes/delve-balance/read-trace.ts 1000059 7 --take temper:1` | D5's trace | under 1 s |
| `node notes/delve-balance/salt-probe.ts --seed 1000927 --fight 10 --forge-first drive,mattock,fold,temper --skill expert --hard --prefer delve_prop --prefer delve_fold --prefer delve_temper --prefer delve_lode --prefer delve_lightroom --prefer delve_drive --prefer delve_swing` | D7 | 22 s |

Every batch ran on at most 2 threads, under a load average of 17 to 18 on the shared machine. The other numbers come from the four readers' files, which name their own scripts and times.

## D10. Not measured

- Every change on the page as a whole, and change 2 from the Salt on only. The probe in D3 sets the first hand in every act.
- A drafting player as strong as the owner. The strong player cannot play Props, spikes or wall-heavy decks (D5, D7), so "no draft beats the bare starter" is measured on it and on whole drafts it plays, and the owner's two drafted wins are the evidence on the other side.
- The owner on Regular.
