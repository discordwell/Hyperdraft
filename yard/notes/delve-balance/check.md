# The check of READ.md

An independent check of the balance read (`READ.md`, the page: sections 1 to 6). I wrote none of the page. Every
claim on it was derived again by another route: the owner's five runs replayed and read by my own scripts (not the
readers' tables), the players' rates from my own simulations on seeds no reader used (the **confirm** pool; every
reader used dev seeds), the solved lines played by hand in the text game on three seeds, and the dark priced by my own
paired run. Build: branch `yard-delve-balance` at 920dffec7 (game files as at 3842eef27, content hash bcb6d3d98d2a7de2).

## For the maintainer: what to repeat, and what is a guess

TBD

## 1. The owner's runs (page sections 1, 2, 5)

Route: `check/replay.ts` replays his five logs (`r-ff54ee30`, `r-533aafbe`, `r-dc17964d`, `r-23b58354`, `r-dec59f9b`,
Hard, read from big-fluffy's `yard/playtests/runlogs` at 23:11 and again at the end: the same five delve runs) through
the shell's own replay and dumps every step's observation before and after (11 s; 2,090 decisions, 0 refused).
`check/his_runs.py` reads health from the observations (health before a Work less health after it, a won fight's heal
added back) and damage from the narration, crediting a foe's hit to the last card that fired and capping it at what the
foe had left (Guard and health), so overkill shows apart. `check/whatif.ts` lays every row a hand allowed from his
replayed state and Works it. These are five runs: every number here describes him, not a rate.

| Page claim | My number | Verdict |
|---|---|---|
| §1.1 Drive Home dealt 69 to 74% of his damage in 4 of 5 runs | All hits, overkill counted: 74.3, 36.6, 68.4, 69.2, 74.0% (runs 1 to 5). Of the health actually taken off foes: 62.9, 22.1, 43.6, 43.8, 59.7%; it is still the top card in runs 1, 3, 4 and 5 (the next is at most 25.7%, Struck Lode in run 3). 43 to 70% of Drive Home's hits were overkill. | **Holds but weaker.** The 69 to 74% counts overkill. Of the damage that mattered it is 44 to 63%. |
| §1.3 60% of his health loss (622 of 1,029) came on a fight's first Work | 621 of 1,021 by the observations (60.8%); 622 of 1,029 by the narration, which writes a killing blow at full size (run 1: 12 at 5 health) | **Holds.** |
| §1.3 "before a wall could stand" | On the 46 first Works where he laid a wall it stood before the foes moved, and he still lost 289. The 17 first Works with no wall in hand lost 288. | **Does not hold** as the reason. Half the first-Work loss came with a wall standing. |
| §2 run 1: Hail 13×2 at 5 health; Swing Through then Drive Home kills the Tor and leaves him at 5 | Of 43 rows his hand allowed, 12 live, and every one of the 12 holds Drive Home and kills the Tor at 5. After Swing Through and Drive Home, 2 of the next turn's 22 rows win the fight (17 health after the heal). | **Holds.** Any row with Drive Home would have done. |
| §2 run 2: two Thrusts 8×2 past his wall at 32 health; "the one row of 50 that lives", which he lifted | 44 distinct rows (by name and tier); one lives: Swing Through on 4, Pick on 5, leaving 16 as two eels (80, 110) arrive. He staged it twice and lifted Swing Through both times. On the next Work all 32 rows live and none wins. | **Holds** (44 rows by my count, not 50). "Saved" (page footnote) is **not shown** for run 2: the row lives one Work longer. |
| §2 run 3: two hidden Hammers at 15; took the elite at 15 after the Hall's first two fights cost 70 to foes he could not read | He chose Two Cage-Tenders over the Kept Rooms at 15 health; the Household and the Heat-Hungry cost 70, all to foes whose intent was hidden | **Holds.** |
| §2 run 4: Stowe fell in Work 3 to 512 and 576; he dealt 0 | Stowe 825, 689, 608, then 512 and 576; Wren 40 health through all four Works | **Holds.** |
| §2 run 5: Stowe 791 to 43 in Work 2, dead in Work 3, 0 dealt; 16 seconds a Work; won in 24 minutes | 791 to 43 (352 and 396), dead in Work 3; Wren 38 throughout. Fight decisions: median 15.7 s a Work (mean 18.0). 24.4 minutes of his own time (32.8 on the clock). | **Holds** (the 16 s is a median). |
| §2 run 5 Act 1 cost 60, his least; all 84 of Act 3 on first turns | Act 1: 130, 109, 64, 89, 60. Run 5 Act 3: 84 on Work 1, 0 later | **Holds.** |
| §2 the first fight cost 58, 22, 0, then 36 and 22 when he "dropped" the wall | 58, 22, 0, 36, 22. A wall on the first fight's Work 1 in runs 2 and 3 only. Across all fights, he laid a wall on 2 of 6, 4 of 10, 12 of 15, 15 of 18 and 13 of 18 first Works. | **Holds but weaker.** He dropped it in the first fight only (he dug there instead); runs 3 to 5 walled most first Works. |
| §2 Drive Home rows: 7 in run 1, 29 to 33 in runs 3 to 5 | Works with Drive Home laid: 7, 6, 27, 29, 33 | **Does not hold for run 3** (27). Corrected to 27 to 33. |
| §2 Set a Prop on 11 of 14 offers; raises 4, then 21 to 24 | 11 of 14; raises 4, 12, 21, 21, 24 | **Holds.** |
| §2 one light laid a run; 18 to 48 health a run to snaps in Act 1 | Lampstone laid once each run, and Light the Room once more in run 4; snaps 24, 24, 30, 48, 18 | **Holds** (two lights in run 4). |
| §5 In the Hall 50 of his 64 foe turns were hidden; all 249 health lost there came from them, 189 on a first turn | Foes that made a visible move: 60, 50 hidden (the unit decides the denominator; four in five either way). Health lost in the Hall 249, all to foes hidden as he committed; 189 on a fight's first Work. | **Holds.** |
| §5 he laid a light twice in 40 Works with a hidden intent; in run 5 hidden foes dealt nothing after a first turn | 40 Hall Works with a hidden intent, 2 with a light laid (run 4); run 5 Hall: 84 on first Works, 0 later | **Holds.** |
| §6 390 lifts, 0 Undo, 2,090 decisions; Acts 2 and 3 first-Work shares 45% and 76% | 390, 0, 2,090; 45.3% and 75.9% | **Holds.** |
| §6 "you won 2 of 5, both of your last 2" | Runs 4 and 5 won | **Holds.** |

## 2. The players (page sections 1, 3, 4)

Route: the same players the page names, on seeds no reader used. The shipped players through plain `pnpm sim:runs`
(no reader's wrapper), confirm[0..500) on each difficulty, as many as the readers' dev[0..500). The strong player is
the page's definition (`drive.ts`: T2 at beam 60, ore priced 3 times, the forge raising Drive Home first, no card
taken; the readers' driver, run on new seeds), confirm[0..200), as many as their dev[0..200), each arm paired by seed
against it. My own driver (`check/dark.ts`, `check/salthand.ts`) plays the same policy and wins the same 131 of 200 on
these seeds. My reader is `check/acts.py` (Wilson 95% intervals; paired counts and an exact sign test). Two 500-seed
samples of one rate differ by up to about 6 points by chance, two 200-seed samples by about 9; a paired arm against
the base by about 7.

| Page claim | Page (dev seeds) | Mine (confirm seeds) | Verdict |
|---|---|---|---|
| §1.1 the strong player wins Hard without a card | 64% [57, 70] | 65.5% [58.7, 71.7], 131 of 200 | **Holds.** |
| §1.2 digging only when cheap (ore priced 1 time) | 8.5%; 113 gained, 2 lost going to 64% | 7.5% [4.6, 12.0]; 119 gained, 3 lost | **Holds.** |
| §1.3 first hand 3 in every act | 79.5%; 50 gained, 19 lost | 79.5% [73.4, 84.5]; 47 gained, 19 lost | **Holds.** |
| §3 random player, Hard and Regular | 0 / 0 / 0 | 0 / 0 / 0 | **Holds.** |
| §3 newcomer (= careless), Hard | 55 / 2 / 0 | 59.8 [55.4, 64.0] / 2.0 / 0 | **Holds** (inside seed noise). |
| §3 newcomer, Regular | 89 / 9 / 0 | 90.0 / 10.0 / 0.2 (1 win in 500) | **Holds.** |
| §3 expert (= greedy = mid = c3), Hard | 58 / 0 / 0 | 63.4 [59.1, 67.5] / 0 / 0 | **Holds** (inside seed noise). |
| §3 expert, Regular | 99 / 5 / 0 | 99.0 / 6.2 / 0 | **Holds.** |
| §3 look-ahead player (p4), Hard | 84 / 9 / 0 | 88.0 [84.9, 90.6] / 10.4 / 0; 4 runs capped | **Holds.** |
| §3 look-ahead player, Regular | 98 / 33 / 0 | TBD | TBD |
| §3 strong player, Hard | 95.5 / 91 / 64 | 95.0 / 90.0 / 65.5 | **Holds.** |
| §3 strong player, Regular | 97.5 / 97.5 / 91 | 99.0 / 97.0 / 90.5 | **Holds.** |
| §3 the owner: Act 1 4 of 5, Act 2 3 of 5, won 2 of 5 | | the same, from his logs | **Holds.** |
| §3 nothing the sim ships wins on Hard | 0 of 500 each | 0 of 500 for each of the eight | **Holds.** |
| §3 greedy, mid and c3 play the expert's exact runs; careless the newcomer's | | 500 of 500 runs identical, on both difficulties | **Holds.** |
| §3 Regular sits 27 points above Hard for the strong player; Rubble is 20.5 of them | 91 − 64; no Rubble 84.5 (54 gained, 13 lost) | 90.5 − 65.5 = 25 (60 gained, 10 lost); no Rubble 79.5 (43 gained, 15 lost): **14 points** | **Holds but weaker.** Rubble is 14 of 25 here. The two estimates differ by 6.5 points, inside either's noise (±7.5). Say "about half to three quarters". |
| §3 Act 1: newcomer 55%, strong 95.5% | | 59.8% and 95.0% | **Holds.** |
| §4 Drive Home raised last: 64% to 2% (124 lost, 0 gained) | | 3.0% (127 lost, 2 gained). But **126 of the 200 runs stall** (a fight cut at 60 Works, all in the Kept Rooms): the search player stops laying damage behind a wall. Runs lost outright: 68, against 66 in the base. | **Holds but weaker.** The arm shows that this player stalls without an early raise, not that a person who raises it last loses. "Raised first" is also more than the record shows: TBD |
| §4 no single card beats the bare starter; the best is a Brace at 67.5% | Brace 67.5% (26 gained, 19 lost) | Brace 67.5% (30 gained, 26 lost); a second Drive Home 63.0%, Swing Through 59.0%, Drystone Wall 52.5% (49 lost, 23 gained) | **Holds.** |
| §4 his wins' picks drop the strong player to 1 run in 100 | 1 of 100 (dev[0..100)) | 2 of 100 (confirm[0..100)); 64 lost, 0 gained; 4 stalls | **Holds** (the player cannot play Props and spikes: D10's caveat stands). |
| §4 noise takes 16 points of the 64% | silent digging 80% (38 gained, 6 lost) | 79.0% (34 gained, 7 lost): 13.5 points | **Holds.** |
| §4 never worth taking: ten kinds, each lowering the strong player | 29 to 51.5% against 64%, each p ≤ 0.001 | Topple 43.5, Sledge 51.0, Muffle 36.5, Lampstone 47.0, Mattock 32.5, Pick 35.5, Dazzle 47.0, Hone 35.5 (22 stalls), Chisel 28.0, Burst 42.5% against 65.5%; each p < 0.0001 | **Holds.** |
| §4 ... and the sim's expert (Act 1) | 38 to 48% against 58% | 38.8 to 56.8% against 63.4% (Chisel 56.8, p = 0.0025; the other nine 38.8 to 49.6, p < 1e-11) | **Holds** (Chisel's cost is small for the expert). |
| §4 Stowe: every run reaches him with the whole kit; he costs the strong player 2.7 | 281 of 281; 2.7 | 133 of 133 Stowe fights came after all four kit fights were won; 1.75 health on Hard (2 deaths in 133), 0.04 on Regular | **Holds.** |
| §6 first hand 3 lifts the newcomer's Act 1 from 55% to 73% (the expert's 58 to 86) | | newcomer 59.8 to 76.8% (135 gained, 50 lost); expert 63.4 to 88.2% (146 gained, 22 lost) | **Holds.** |

Seeds: confirm[0..500) are run seeds 2,000,003 to 2,003,496 in steps of 7; confirm[0..200) are the first 200 of them.

## 3. The solved lines, played by hand (page section 4)

I played Act 1 myself in the text game (`pnpm play:session`, through `check/play.sh`, which only trims the screen),
Hard, on confirm seeds 2000003, 2000010 and 2000017, by the page's line: raise Drive Home at the first forge, lay it
last behind Swing Through, Read the Grain, Chisel and the standing Cairn, dig when a digger is in hand, take no card. I
used the forecast verb before a few rows. Session logs: the scratchpad's `play/s1`, `s2`, `s3`.

| Fight | Seed 2000003 | Seed 2000010 | Seed 2000017 |
|---|---|---|---|
| Wolves at the Fold | 3 Works, −14 | 2 Works, −6 | 3 Works, −22 |
| second | the Stones: 2 Works, 0 (Cairn, Grain, Swing, Drive Home: 96) | Three Wolves: 2 Works, 0 | the Stones: 2 Works, 0 (the same row: 96) |
| third | the Ice Cave: 2 Works, −8 (96 and 120) | the Ice Cave: 2 Works, −8 (96 and 120) | the Ice Cave: 1 Work, 0 (170) |
| fourth | the Bread Store: 4 Works, −22 | the Bread Store: 3 Works, −23 | Three Wolves: 3 Works, −14 |
| the Woken Bear | 1 Work, 0 | 1 Work, 0 (136) | 3 Works, −14 (no Drive Home in the first hand) |
| the Great Tor | 2 Works, −44 (120, then 96) | 1 Work, −6 (24 and 136) | 4 Works, −34 (no Drive Home in Work 2; a noise wolf after it) |
| Act 1 | cleared at 38/70 | cleared at 70/70 | cleared at 36/70 |

- **Act 1 after one raise is a walk: holds.** Three of three cleared with no card taken. Cairn, Read the Grain, Swing
  Through and a once-raised Drive Home came together four times in eighteen fights and killed each time (96 and 120 a
  Work, 216 in all, against the Tor's 143). "In one Work" holds per Work; in play the hand often lacks one of the four,
  so the Tor took 2 and 4 Works on two of the three seeds.
- **Drive Home last, raised first; dig every seam; take no card:** played through Act 1 only. Acts 2 and 3 of these
  lines rest on the simulations in section 2, not on my hands.
- **Stowe decided before he starts** and **never worth taking** were not played by hand: a person's three runs cannot
  price a card. Section 2 has them.

## 4. The dark (page section 5)

Route: `check/dark.ts`, my own paired run, not the readers' `hidden.ts`. It plays whole runs with the page's strong
player (Hard, confirm[0..200)); at the start of each Noon Hall fight before Stowe (fights 15 to 19) it forks the run and
plays that fight to its end from the same state four ways: **asis** (the strong player as it is), **shown** (its own
game says nothing in the Hall is hidden), **forget** (every hidden cycling foe's move redrawn at random in its samples:
a player who does not know the order), **light** (asis, held to rows that lay a light whenever one is in hand and none
stands). The run goes on from the asis end, so its main line is the strong player's own run (131 of 200 won, the same
131 as `drive.ts` on these seeds). 816 Hall fights, 71 s on 2 threads. Paired by fight, ±1.96 standard errors.

| Seat | Health lost a Hall fight | Against asis | Against shown | Fights won | Discordant fights |
|---|---|---|---|---|---|
| asis | 16.44 | | +0.17 ±0.27 | 769 of 816 | 1 vs 2 against shown |
| shown | 16.28 | −0.17 ±0.27 | | 770 | |
| forget | 18.99 | +2.55 ±0.73 | +2.72 ±0.78 | 731 | 4 won only by forget, 43 only by shown |
| light | 17.45 | +1.00 ±0.73 | +1.17 ±0.75 | 777 | 11 won only by light, 3 only by asis |

The asis seat lays a light in 32 of the 816 fights (3.9%). 94.4% of its Hall health loss came on a fight's first Work.

**Why the counting player loses nothing.** A cycling foe's pattern starts at its first listed move (core
`engine/intents.ts` `nextAction`: `order[index % length]`, index 0 at the fight's start, no Hall foe has an opener). So
the Household always opens with Strike and a Cage-Tender with Hammer; a newcomer from the noise starts its cycle the
same way. The first turn is the most readable turn there is, for a player who knows the order. Only the Heat-Hungry
picks at random (weights 5, 3, 2), and it is the one fight where shown and asis differ (26.3 against 25.5 health). The
screen never lists the order; the owner did not know it and lost 189 of his 249 Hall health on first turns.

| Page claim (§5) | My number | Verdict |
|---|---|---|
| A player who does not count loses 2.3 health a Hall fight to the dark | Strong player not knowing the order: +2.72 ±0.78 against shown; 43 Hall fights lost against 4 won | **Holds** (a different player; the same size). Hall acts cleared (7.5% against 13.8%) not re-derived: my forks keep one run line. |
| (the counting player loses little) | Strong player: −0.17 ±0.27, nothing measurable | **Holds.** |
| The light, laid as soon as held, costs 2.6 health a Hall fight | Strong player: +1.00 ±0.73 against asis, and it wins 11 fights asis loses against 3 the other way | **Holds but weaker.** For the strong player it is about 1 health a fight and a few more fights won: close to even. |
| The engine's player lays a light in at most 1.2% of Hall fights | Strong player: 3.9% (32 of 816) | **Holds but weaker** (still rare). |
| A light shows nothing the turn it is laid and holds one of six blocks | By the rules: intents are read off what is built, and a Hall Lampstone keeps its block | **Holds.** |
| On the Fell it costs 0.02 health a fight; the Salt hides nothing | Salt: 0 of 105 of his foe turns hidden. Fell not re-derived. | Salt **holds**; Fell **not checked**. |
| Verdict: "it hides the one turn nothing can read, and its answer costs more than it shows" | Turn 1 of every cycling foe is fixed; the counting player reads it and loses nothing. What the dark taxes is not knowing the order, which the screen never shows. | **Does not hold** as written. "A tax on not knowing the order" holds. |

## 5. The changes against the owner's words (page section 6)

Read against his words of 2026-12-10 (BRIEF 5.23: Act 1 a pushover once known is right; no Undo button needed while a
laid card can be lifted; hidden intent "really annoying. Maybe that's kind of the point"), his words after run 5 (5.24:
Drive Home "kind of solved", "you want them to have more than one way"; the first turn without defence "really rough";
"the final boss just kind of sits around"), and the standing ones (5.10 build bold, no cap that only keeps a card safe,
crowds stay; 5.11 tune on Hard against the best play, Regular derived, a good player beats Hard).

| Change | Hardens Act 1 for the expert? | Nerfs the best option for variety? | Undo button? | Removes the dark? | Rests on a claim that failed? |
|---|---|---|---|---|---|
| 1. Drive Home counts edges only; Sledge gets the count | No | No: 5.24 asks for exactly this ("stays strong and stops being free", its count from something built or chosen). But 5.24 also asks for **at least two** rivals raised to its level beside Temper; the change names one (Sledge). | No | No | Its measure "Drive Home's share falls under half (69 to 74% today)" counts overkill: of the damage that mattered it is already 44% in runs 3 and 4. The measure needs its unit stated. The starter's Picks and Chisel are edges, so the bare starter still feeds it. |
| 2. First hand 3 from the Salt on | No: Act 1 is left as built (my run of it as written: Act 1 95.0% either way, 0 seeds changed) | No | No | No | The first-turn claim holds. But the page measured only first hand 3 in every act. **As written** (Acts 2 and 3 only) it lifts the strong player's Hard wins from 65.5% to **77.5%** [71.2, 82.7] (41 gained, 17 lost; confirm[0..200), `check/salthand.ts`), halving Hard's gap to Regular (90.5%). His run-5 words ask for this direction, and 5.11's "a good player should be able to beat hard" allows it, but 5.10 says Hard was right as he played it: the page should say the change makes Hard about 12 points easier for the best play and let him choose. Its wording "holds every built thing" is not first hand 3 for a drafted deck: a deck with spikes holds more than three built things. |
| 3. First move shown in the glare; tips list moves; Hall Lampstone leaves its block | No | No | No | **Partly.** Showing every first move removes the turn where 189 of his 249 Hall health went. | **Yes.** It rests on "the one turn nothing can read", which does not hold: a cycling foe always opens with its first listed move, and the strong player that knows the order loses nothing to the dark (−0.17 ±0.27 a Hall fight). The tip that lists the moves in order (and says a foe starts at its first) answers the first turn on its own, keeps the dark, and passes 5.23's test (an answer he can see). Showing the first move as well would take away the part a learned player can already read; only the Heat-Hungry picks at random. The light half rests on a cost that is smaller than the page says (1.0 ±0.7 health a fight for the strong player, and 11 fights won against 3 lost). |
| 4. The Hall offers five leads for four days | No | No | No | No | No: every Stowe fight in my runs held the whole kit (133 of 133), and he cost 1.75 health. It answers 5.24's "just kind of sits around" only in part (one live move); his own direction was a boss that calls many. |
| 5. At most four noise arrivals a fight | No | No | No | No | It states its job (every fight ends), as 5.10 asks of a cap. It also caps crowds, which 5.10 keeps ("Crowds stay"). TBD |

The leave-alone list holds against his words: Act 1's curve is his ask; no Undo button is his ask (0 Undo in 2,090
decisions); Drive Home's ceiling is 5.10's "break the game a little"; Hard as it is matches "a good player should be
able to beat hard".

## 6. What I changed on READ.md

TBD

## 7. Scripts, seeds and times

TBD
