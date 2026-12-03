# Forks 1 to 8 on Act 1 (2026-12-03)

Bible part 1 section 9 lists 13 forks, each with a default, alternatives, a measurement and a threshold. This report measures forks 1, 2, 3, 4, 6, 7 and 8 on Act 1 as it stands, so the maintainer can decide each one. No default was changed. Forks 9 and 10 were measured by the bot step (bible section 9, "Measured 2026-12-03"). Forks 5 and 11 need model players, 12 needs Hard and a frozen expert, and 13 is the owner's.

**Forks 1, 2, 4, 6, 7 and 8 were measured under rule 84's lost spends, the drinking rule before the bill; Fork 3 was measured again under the bill.** A cheap check that this matters little: Fork 1's default, played again under the bill on the same 200 dev seeds, moved under 1 point on every per-turn rate. Under T2, close turns went from 40.5% to 39.6% [38.4, 40.7], one-card turns from 24.7% to 24.4% [23.6, 25.3], one-card turns that did not end the encounter from 6.7% to 6.0% [5.2, 6.8], and agreement from 10.0% / 6.1% to 10.6% / 6.3%. Under the weaker policy close turns stayed at 42.5% [41.4, 43.5] and one-card turns went from 11.1% to 11.4% [10.6, 12.2]. Every pass and fail stayed as it was. Act 1 wins rose from 95.5% to 98.0% [96.1, 99.9] under T2 and from 89.0% to 91.0% [87.0, 95.0] under the weaker policy; the bill came with T2's new bill term, so the two causes are not told apart, and the first run's rows are not in git, so these are not paired by seed (measured).

## The answer

| Fork | Does the default clear its threshold? | Recommendation |
|---|---|---|
| 1. Spend limit | Close turns (40%) and agreement (10%) clear it under both policies. One-card turns fail under T2 (24.7%), but mostly on turns that end the encounter; on the other turns it is 6.7%. | Keep 2 spends on 5 draws. Read the one-card measure on turns that do not end the encounter. |
| 2. Variety trigger | Yes under T2. Under the weaker policy the lens deck fires Hunch on 4.2% of turns, under the 5% line. | Keep Hunch at 4. |
| 3. Drunk's bill | Two of four. Bots drink past 2 on 5% (T2) to 8% of turns with a Drink card in hand, inside 2 to 40%, and Bourbon is no auto-pick. Fighters drink past 2 in mid-fight, not to end it (7.6% of the boot deck's such turns win), and Reeling costs the boot deck 3.4 enemy HP a Reeling turn, under one Jab. Remeasured on the bill; the first run's reading was of rule 84, now retired. | Keep the bill as written: neither alternative meets more thresholds. Reeling's size is the maintainer's call; 1000/5000 doubles Reeling turns and T2 still loses under 6 a turn. |
| 4. Floor | Yes under T2. Under the weaker policy the book deck has 30% zero-progress turns. | Keep the Floor. |
| 6. Extra spends, Heat | One-turn closes fail on Act 1 (8.9%), two thirds of them in two cases. No death came from Heat on schedule (0 of 31). | Keep both. Look at the Jungle and the Water Tower, and measure one-turn closes again on Act 2. |
| 7. Elite and boss length | Yes under T2 (elite median 6, boss 8). The weaker policy takes 8 on elites. | Keep section 3.3's sizes. If the calibrated newcomer plays like the weaker policy, lower elite HP alone. |
| 8. Pairs | Yes, read per Paired instance: T2 plays a Paired "Paired:" card 53.4% of the time (58.7% in the key deck). Read per turn it is 43.8%, because a kept Pocket card counts again each turn. | Keep pairs. Sleeve Card is the dead one: spent in 3 of 4 Paired instances. |

Forks 1, 2, 4, 6 and 7 come from one run of the matrix (source stamp dbefdc5e0144), and Fork 3 from a run under the bill (stamp 294c1844fd75). Fork 8 was played again after its measure was changed to count Paired instances (stamp 7963b27f91ca); that run rewrote the default's natural and key-deck rows, which came out identical to the first run's apart from the new counters, so the meter's change did not touch play (measured, `raw/before-f8` against `raw/dev-200`).

## How it was measured

- **Rerun it** with `pnpm sim:forks` from `yard/` (`packages/sim/bin/forks.ts`). It writes the tables below to `packages/sim/out/forks/` (`dev-200.md`, `confirm-200.md`, `summary-200.json`). `--runs N`, `--forks 1,4` and `--no-confirm` narrow it, and `--cached --write` rebuilds the tables from the runs already played. The design is in `yard/DESIGN.md` section 5.6.
- **Seeds.** Every arm plays the same 200 dev seeds, dev[0..200), so each difference pairs run by run. An arm that met more of its fork's thresholds than the default, or won more with its whole interval above 0, was played again with the default on confirm[0..200). The frozen pool was not used.
- **Policies.** T2, the turn-search bot with the fitted run scorer, and T2 fallible at epsilon 10, the middle of the skill dial's 0, 1, 3, 10 and 30 (89.6% Act 1 wins in the bot step). Act 1, Regular. A Regular Act 1 is won 95.5% of the time by T2 and 89% by the weaker policy, so a win rate moves only for large changes; the forks are read mostly from per-turn rates, which have thousands of turns behind them.
- **Decks.** Forks 2, 3 and 4 set their thresholds per archetype, so they also run the five archetype-forced decks: the run scorer prefers cards of that symbol. The forcing is real but partial. In 12 T2 runs each, 76% of the cards the boot deck took showed a boot (38% for the natural deck), and 63% of the book deck's showed a book (19%). A run takes about 6 to 8 cards on top of the 10-card starter, so a forced deck reaches the boss about one third archetype cards, and splits by archetype are modest by construction. Fork 8 adds the key deck, which holds the Fixer's "Paired:" cards.
- **Intervals.** Every interval is 95%. A rate is a ratio of sums over runs, with the delta method's interval treating each run as a cluster. A difference between arms pairs runs by seed. A median carries a bootstrap interval resampling runs. A share of deaths carries Wilson's interval.
- **Alternatives that needed rules code** are optional `Tuning` knobs, off unless an arm sets them, each under 40 lines (`core/src/engine/forks.ts`, `mechanics/src/case/spend.ts`): draft C's margin (Fork 2), draft A's 3-for-1 and draft C's paid filing (Fork 4), and pairs off (Fork 8). Fork 3's arms are the bill's own tuning numbers. The first run's Fork 3 arms, draft A's Sloshed and draft C's leftmost-only spending, were alternatives to rule 84's lost spends; they went with that rule when the bill was merged. Two are approximations. C's margin marks only played cards, because spending here happens as the turn ends, when a scry and a draw have nothing left to feed. C's paid filing is a Floor that needs 2 energy left at the end of the turn and takes it, because spends here are placed together, not one card at a time.
- **Labels.** *Measured* is read off these runs. *Inferred* is reasoning from them.

## Fork 1: Spend limit

Default 2 spends on 5 draws. Alternatives: 2 on 6 draws, 3 on 5, and draft A's file-the-rest, played as a spend limit of 10 (spending every card is never worse here, and Pocket cards still stay, as in A). Threshold: close turns 20 to 50%, agreement of the search bot with "play the costliest effects, spend the best symbols" under 80%, and turns whose best plan plays one card or none under 15%.

**The default clears two of three** (measured). Close turns are 40.5% [39.3, 41.7] under T2 and 42.5% under the weaker policy. Agreement with either reading of the simple rule is about 10%, so the rule predicts T2's turn almost never; T2 does spend as well as the best spend of its starting hand on 70% of turns, so the gap is in what it plays and when it spends cards it drew. One-card turns are 24.7% [23.8, 25.7] under T2, over the line. On turns that did not end the encounter they are 6.7% [5.8, 7.7] (measured); the rest end the encounter, most of them, I expect, with a spend that closes the case and needs no play (inferred; the meter does not record how). The weaker policy plays cards it does not need and sits at 11.1%.

**The alternatives make the game easier and the turn less close** (measured). A third spend cuts close turns by 6.9 points [5.4, 8.4] under T2 and wins 4.0 points more [1.3, 6.7]; file-the-rest cuts them by 8.4 [6.8, 10.1] and wins 4.5 more [1.6, 7.4]. Six draws changes neither, and adds HP at the boss (+0.8 under T2, +5.6 under the weaker policy). Both held on the confirm pool: a third spend cut close turns by 5.8 points [4.3, 7.3] and won 2.5 more [0.3, 4.7], file-the-rest 7.6 [6.2, 9.1] and 2.5 more [0.3, 4.7] (measured). They went to confirm on win rate alone; both meet the same thresholds as the default.

**Recommendation: keep 2 on 5** (inferred from the above): it and six draws have the most close turns, with no measurable difference between them, which is the closeness the fork is for; six draws only adds HP to a game already won 95% of the time, and the two larger spend limits remove close turns and make it easier still. If the one-card line is to stay at 15%, measure it on turns that do not end the encounter, where the default is at 6.7%.

<!-- dev:1 -->
### On dev[0..200)

Close turns are T2's turn-start searches whose second-best distinct plan is within 1 HP-equivalent of the best (metrics.ts TURN_BANDS). Agreement compares T2's turn with two readings of "play the costliest effects, spend the best symbols" on the turn's starting hand: spend-first (the spend set that places the most, ties keeping the costlier cards, then the rest played by cost within the turn's energy) and play-first (cards costing 1 or more played by cost within energy, then the best spend of the rest). A turn agrees when T2 plays the same starting cards and its spend places as much as the heuristic's. "Spend only" asks just whether T2's spend places as much as the best spend of the starting hand. One-card turns play one card or none; the last column leaves out the turns that won or lost the encounter (a spend that closes the case needs no play).

| Arm | Policy | Close turns | minus default (points) | Agreement spend-first / play-first | Spend only | One-card turns | minus default (points) | One-card turns that did not end the encounter |
|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 40.5% [39.3, 41.7] |  | 10.0% / 6.1% | 70.2% [69.0, 71.4] | 24.7% [23.8, 25.7] |  | 6.7% [5.8, 7.7] |
| default (as written) | T2 fallible 10 | 42.5% [41.4, 43.6] |  | 10.4% / 8.1% | 65.4% [64.1, 66.7] | 11.1% [10.3, 11.9] |  | 6.2% [5.4, 6.9] |
| 2 spends on 6 draws | T2 | 40.1% [38.8, 41.4] | -0.3 [-2.0, 1.3] | 6.2% / 3.3% | 70.1% [68.8, 71.5] | 24.4% [23.4, 25.4] | -0.3 [-1.2, 0.6] | 4.9% [4.0, 5.8] |
| 2 spends on 6 draws | T2 fallible 10 | 43.3% [42.2, 44.5] | +0.8 [-0.6, 2.2] | 6.2% / 5.1% | 67.9% [66.5, 69.2] | 7.6% [6.9, 8.4] | -3.4 [-4.4, -2.5] | 4.0% [3.2, 4.7] |
| 3 spends on 5 draws | T2 | 33.6% [32.3, 34.9] | -6.9 [-8.4, -5.4] | 9.8% / 4.6% | 70.7% [69.3, 72.1] | 27.1% [26.2, 28.1] | +2.4 [1.4, 3.3] | 4.2% [3.4, 5.0] |
| 3 spends on 5 draws | T2 fallible 10 | 37.3% [36.1, 38.5] | -5.2 [-6.7, -3.8] | 10.0% / 6.7% | 66.9% [65.6, 68.2] | 9.9% [9.1, 10.6] | -1.2 [-2.2, -0.3] | 4.4% [3.7, 5.0] |
| A's file-the-rest (spend limit 10) | T2 | 32.0% [30.5, 33.5] | -8.4 [-10.1, -6.8] | 29.3% / 4.2% | 74.9% [73.6, 76.2] | 29.8% [28.8, 30.8] | +5.0 [3.9, 6.1] | 3.5% [2.9, 4.2] |
| A's file-the-rest (spend limit 10) | T2 fallible 10 | 36.5% [35.3, 37.8] | -6.0 [-7.5, -4.5] | 9.0% / 5.6% | 67.1% [65.7, 68.6] | 12.0% [11.2, 12.8] | +1.0 [0.0, 1.9] | 3.5% [2.9, 4.0] |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 95.5% [92.6, 98.4] |  |  |
| default (as written) | T2 fallible 10 | 89.0% [84.7, 93.3] |  |  |
| 2 spends on 6 draws | T2 | 96.0% [93.3, 98.7] | +0.5 [-2.1, 3.1] | +0.8 [0.3, 1.3] (197) |
| 2 spends on 6 draws | T2 fallible 10 | 91.5% [87.6, 95.4] | +2.5 [-2.0, 7.0] | +5.6 [3.6, 7.6] (176) |
| 3 spends on 5 draws | T2 | 99.5% [98.5, 100.0] | +4.0 [1.3, 6.7] | -0.1 [-0.6, 0.5] (198) |
| 3 spends on 5 draws | T2 fallible 10 | 91.5% [87.6, 95.4] | +2.5 [-2.6, 7.6] | +0.4 [-1.7, 2.5] (170) |
| A's file-the-rest (spend limit 10) | T2 | 100.0% [100.0, 100.0] | +4.5 [1.6, 7.4] | +0.1 [-0.4, 0.6] (198) |
| A's file-the-rest (spend limit 10) | T2 fallible 10 | 92.0% [88.2, 95.8] | +3.0 [-2.0, 8.0] | +0.6 [-1.4, 2.7] (172) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 | Threshold 3 |
|---|---|---|---|---|
| default (as written) | T2 | pass: close turns 20-50% (40.5% [39.3, 41.7]) | pass: agreement under 80% (10.0%) | FAIL: one-card turns under 15% (24.7% [23.8, 25.7]) |
| default (as written) | T2 fallible 10 | pass: close turns 20-50% (42.5% [41.4, 43.6]) | pass: agreement under 80% (10.4%) | pass: one-card turns under 15% (11.1% [10.3, 11.9]) |
| 2 spends on 6 draws | T2 | pass: close turns 20-50% (40.1% [38.8, 41.4]) | pass: agreement under 80% (6.2%) | FAIL: one-card turns under 15% (24.4% [23.4, 25.4]) |
| 2 spends on 6 draws | T2 fallible 10 | pass: close turns 20-50% (43.3% [42.2, 44.5]) | pass: agreement under 80% (6.2%) | pass: one-card turns under 15% (7.6% [6.9, 8.4]) |
| 3 spends on 5 draws | T2 | pass: close turns 20-50% (33.6% [32.3, 34.9]) | pass: agreement under 80% (9.8%) | FAIL: one-card turns under 15% (27.1% [26.2, 28.1]) |
| 3 spends on 5 draws | T2 fallible 10 | pass: close turns 20-50% (37.3% [36.1, 38.5]) | pass: agreement under 80% (10.0%) | pass: one-card turns under 15% (9.9% [9.1, 10.6]) |
| A's file-the-rest (spend limit 10) | T2 | pass: close turns 20-50% (32.0% [30.5, 33.5]) | pass: agreement under 80% (29.3%) | FAIL: one-card turns under 15% (29.8% [28.8, 30.8]) |
| A's file-the-rest (spend limit 10) | T2 fallible 10 | pass: close turns 20-50% (36.5% [35.3, 37.8]) | pass: agreement under 80% (9.0%) | pass: one-card turns under 15% (12.0% [11.2, 12.8]) |

Arms that look better than the default: spend3, fileRest.
<!-- /dev:1 -->

<!-- confirm:1 -->
### On confirm[0..200), the default and the arms that looked better on dev

Close turns are T2's turn-start searches whose second-best distinct plan is within 1 HP-equivalent of the best (metrics.ts TURN_BANDS). Agreement compares T2's turn with two readings of "play the costliest effects, spend the best symbols" on the turn's starting hand: spend-first (the spend set that places the most, ties keeping the costlier cards, then the rest played by cost within the turn's energy) and play-first (cards costing 1 or more played by cost within energy, then the best spend of the rest). A turn agrees when T2 plays the same starting cards and its spend places as much as the heuristic's. "Spend only" asks just whether T2's spend places as much as the best spend of the starting hand. One-card turns play one card or none; the last column leaves out the turns that won or lost the encounter (a spend that closes the case needs no play).

| Arm | Policy | Close turns | minus default (points) | Agreement spend-first / play-first | Spend only | One-card turns | minus default (points) | One-card turns that did not end the encounter |
|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 39.5% [38.2, 40.9] |  | 10.2% / 5.8% | 69.9% [68.6, 71.1] | 25.2% [24.3, 26.0] |  | 6.6% [5.6, 7.6] |
| default (as written) | T2 fallible 10 | 41.8% [40.7, 42.8] |  | 10.6% / 7.8% | 65.7% [64.3, 67.1] | 10.9% [10.1, 11.8] |  | 6.4% [5.7, 7.2] |
| 3 spends on 5 draws | T2 | 33.7% [32.5, 34.9] | -5.8 [-7.3, -4.3] | 9.7% / 5.0% | 70.1% [68.9, 71.3] | 26.9% [26.0, 27.7] | +1.7 [0.8, 2.6] | 3.4% [2.7, 4.1] |
| 3 spends on 5 draws | T2 fallible 10 | 36.8% [35.6, 37.9] | -5.0 [-6.4, -3.6] | 9.8% / 6.6% | 66.6% [65.3, 67.9] | 10.4% [9.6, 11.2] | -0.5 [-1.5, 0.5] | 4.8% [4.2, 5.5] |
| A's file-the-rest (spend limit 10) | T2 | 31.9% [30.7, 33.1] | -7.6 [-9.1, -6.2] | 30.1% / 4.7% | 73.9% [72.7, 75.1] | 30.8% [29.8, 31.7] | +5.6 [4.6, 6.6] | 3.6% [2.9, 4.3] |
| A's file-the-rest (spend limit 10) | T2 fallible 10 | 35.8% [34.6, 37.0] | -6.0 [-7.4, -4.5] | 9.5% / 5.8% | 68.8% [67.4, 70.2] | 12.7% [11.8, 13.6] | +1.8 [0.6, 2.9] | 4.3% [3.7, 4.9] |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 97.5% [95.3, 99.7] |  |  |
| default (as written) | T2 fallible 10 | 89.5% [85.2, 93.8] |  |  |
| 3 spends on 5 draws | T2 | 100.0% [100.0, 100.0] | +2.5 [0.3, 4.7] | +0.5 [0.1, 0.9] (198) |
| 3 spends on 5 draws | T2 fallible 10 | 92.5% [88.8, 96.2] | +3.0 [-2.0, 8.0] | +1.1 [-1.2, 3.4] (172) |
| A's file-the-rest (spend limit 10) | T2 | 100.0% [100.0, 100.0] | +2.5 [0.3, 4.7] | +0.6 [0.1, 1.0] (198) |
| A's file-the-rest (spend limit 10) | T2 fallible 10 | 91.5% [87.6, 95.4] | +2.0 [-2.8, 6.8] | +2.2 [-0.1, 4.6] (172) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 | Threshold 3 |
|---|---|---|---|---|
| default (as written) | T2 | pass: close turns 20-50% (39.5% [38.2, 40.9]) | pass: agreement under 80% (10.2%) | FAIL: one-card turns under 15% (25.2% [24.3, 26.0]) |
| default (as written) | T2 fallible 10 | pass: close turns 20-50% (41.8% [40.7, 42.8]) | pass: agreement under 80% (10.6%) | pass: one-card turns under 15% (10.9% [10.1, 11.8]) |
| 3 spends on 5 draws | T2 | pass: close turns 20-50% (33.7% [32.5, 34.9]) | pass: agreement under 80% (9.7%) | FAIL: one-card turns under 15% (26.9% [26.0, 27.7]) |
| 3 spends on 5 draws | T2 fallible 10 | pass: close turns 20-50% (36.8% [35.6, 37.9]) | pass: agreement under 80% (9.8%) | pass: one-card turns under 15% (10.4% [9.6, 11.2]) |
| A's file-the-rest (spend limit 10) | T2 | pass: close turns 20-50% (31.9% [30.7, 33.1]) | pass: agreement under 80% (30.1%) | FAIL: one-card turns under 15% (30.8% [29.8, 31.7]) |
| A's file-the-rest (spend limit 10) | T2 fallible 10 | pass: close turns 20-50% (35.8% [34.6, 37.0]) | pass: agreement under 80% (9.5%) | pass: one-card turns under 15% (12.7% [11.8, 13.6]) |

Arms that look better than the default: spend3, fileRest.
<!-- /confirm:1 -->

## Fork 2: Variety trigger

Default Hunch at 4 different symbols. Alternatives: Hunch at 3, and draft C's margin (the first time a turn's played cards show 3 different symbols, scry 1 and draw 1; no Hunch). Threshold: wilds 10 to 25% of case progress overall, no archetype above 40%, and the trigger fires on 5% or more of turns for every archetype.

**The default clears it under T2** (measured): wilds make 17.1% [16.1, 18.1] of case progress, no deck is above 18%, and Hunch fires on 6.3% (lens deck) to 9.6% (book deck) of turns. Under the weaker policy the lens deck fires on 4.2% [3.4, 4.9], under the line. Hunch's own wilds are about 5% of progress; the rest of the 17% is printed wilds, the Floor and Fills.

**Hunch at 3 overshoots** (measured): it fires on 37% of turns and wilds make 29% of progress, over 25%, with no change in wins or HP. **C's margin passes every line**, firing on 61 to 68% of turns with wilds at 12% (printed wilds and the Floor alone), and also changes nothing in wins or HP. On the confirm pool the margin again passed every line and changed no win rate (-1.0 [-3.4, 1.4] under T2), with 3.2 HP more at the boss [1.0, 5.4] under the weaker policy (measured); the default again fired on 4.1% of the lens deck's turns under that policy.

**Recommendation: keep Hunch at 4** (inferred). The margin's pass is hollow: a reward on two turns in three asks for no variety a deck does not already have, and with Hunch gone the three Scholar pieces that watch it, Eureka, Train of Thought and Reading Glasses, do nothing. Hunch at 4 is the one arm where variety is a choice. The lens deck under the weaker policy is the place to watch; a guess is that one more two-symbol Legwork card would lift it, if every deck is to clear 5% at every skill.

<!-- dev:2 -->
### On dev[0..200)

Fires: turns with a Hunch (with a margin reward under C's margin) per turn. Wilds: the share of case progress (symbols and wilds placed, the optional step included) that wilds made: wilds a Fill placed during the turn, plus, at the end of the turn, the printed wilds spent, Hunch and Floor wilds, up to what was placed then (an upper bound, tight unless the case could not take every symbol). "Hunch" is the Hunch wilds' share by the same bound.

**Fire rate per turn**

| Arm | Policy | natural | boot deck | lens deck | lips deck | key deck | book deck | natural, minus default (points) |
|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 7.1% [6.2, 8.0] | 8.8% [7.7, 9.9] | 6.3% [5.3, 7.2] | 7.7% [6.7, 8.7] | 8.8% [7.7, 9.8] | 9.6% [8.4, 10.7] |  |
| default (as written) | T2 fallible 10 | 5.4% [4.6, 6.1] | 6.3% [5.5, 7.2] | 4.2% [3.4, 4.9] | 5.8% [4.9, 6.6] | 6.3% [5.5, 7.1] | 6.9% [6.0, 7.8] |  |
| Hunch at 3 | T2 | 36.6% [35.1, 38.1] | 41.0% [39.5, 42.4] | 38.3% [37.1, 39.5] | 37.3% [35.8, 38.9] | 38.6% [37.3, 40.0] | 38.8% [37.4, 40.3] | +29.5 [28.2, 30.9] |
| Hunch at 3 | T2 fallible 10 | 31.2% [29.9, 32.4] | 33.4% [32.0, 34.8] | 30.8% [29.7, 31.8] | 31.1% [29.7, 32.5] | 32.4% [31.1, 33.7] | 32.0% [30.7, 33.2] | +25.8 [24.6, 27.0] |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | 62.7% [61.5, 63.8] | 61.1% [59.9, 62.3] | 65.5% [64.5, 66.6] | 65.1% [64.1, 66.2] | 66.4% [65.3, 67.5] | 65.8% [64.7, 66.8] | +55.5 [54.2, 56.9] |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | 64.5% [63.3, 65.8] | 61.8% [60.6, 63.0] | 65.1% [63.8, 66.4] | 65.2% [63.9, 66.4] | 65.6% [64.3, 67.0] | 67.9% [66.8, 69.0] | +59.2 [57.8, 60.5] |

**Share of case progress from wilds**

| Arm | Policy | natural | boot deck | lens deck | lips deck | key deck | book deck | natural, minus default (points) |
|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 17.1% [16.1, 18.1]; Hunch 5.3% | 18.0% [16.9, 19.0]; Hunch 6.3% | 13.7% [12.7, 14.6]; Hunch 4.1% | 13.9% [13.0, 14.9]; Hunch 6.1% | 15.7% [14.8, 16.6]; Hunch 5.9% | 17.7% [16.7, 18.7]; Hunch 6.9% |  |
| default (as written) | T2 fallible 10 | 17.8% [16.6, 18.9]; Hunch 4.7% | 18.6% [17.5, 19.7]; Hunch 5.6% | 14.9% [13.9, 15.9]; Hunch 3.5% | 14.7% [13.7, 15.7]; Hunch 5.5% | 16.2% [15.3, 17.1]; Hunch 5.2% | 19.0% [17.9, 20.1]; Hunch 6.2% |  |
| Hunch at 3 | T2 | 28.9% [28.3, 29.6]; Hunch 21.3% | 29.0% [28.2, 29.7]; Hunch 22.1% | 27.8% [27.1, 28.5]; Hunch 22.1% | 26.7% [26.0, 27.4]; Hunch 21.7% | 27.2% [26.5, 27.8]; Hunch 21.5% | 28.9% [28.3, 29.6]; Hunch 21.9% | +11.9 [11.1, 12.6] |
| Hunch at 3 | T2 fallible 10 | 29.0% [28.2, 29.9]; Hunch 21.4% | 29.8% [29.0, 30.7]; Hunch 21.8% | 28.4% [27.7, 29.1]; Hunch 21.9% | 27.6% [26.9, 28.2]; Hunch 21.9% | 27.9% [27.3, 28.6]; Hunch 22.1% | 30.3% [29.6, 31.1]; Hunch 22.1% | +11.3 [10.3, 12.2] |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | 11.8% [10.5, 13.0]; Hunch 0.0% | 11.3% [10.1, 12.4]; Hunch 0.0% | 9.0% [7.9, 10.0]; Hunch 0.0% | 7.5% [6.4, 8.6]; Hunch 0.0% | 9.6% [8.6, 10.6]; Hunch 0.0% | 10.9% [9.7, 12.1]; Hunch 0.0% | -5.3 [-6.2, -4.4] |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | 13.4% [12.2, 14.7]; Hunch 0.0% | 13.1% [11.8, 14.3]; Hunch 0.0% | 10.6% [9.4, 11.7]; Hunch 0.0% | 8.7% [7.7, 9.8]; Hunch 0.0% | 10.5% [9.5, 11.4]; Hunch 0.0% | 12.6% [11.2, 13.9]; Hunch 0.0% | -4.3 [-5.3, -3.4] |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 95.5% [92.6, 98.4] |  |  |
| default (as written) | T2 fallible 10 | 89.0% [84.7, 93.3] |  |  |
| Hunch at 3 | T2 | 96.0% [93.3, 98.7] | +0.5 [-2.4, 3.4] | -0.3 [-0.9, 0.3] (197) |
| Hunch at 3 | T2 fallible 10 | 88.5% [84.1, 92.9] | -0.5 [-5.2, 4.2] | +1.1 [-1.4, 3.5] (169) |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | 96.0% [93.3, 98.7] | +0.5 [-2.4, 3.4] | +0.5 [-0.1, 1.1] (196) |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | 90.0% [85.8, 94.2] | +1.0 [-3.8, 5.8] | +1.4 [-1.0, 3.7] (174) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 | Threshold 3 |
|---|---|---|---|---|
| default (as written) | T2 | pass: wilds 10-25% of progress overall (17.1% [16.1, 18.1]) | pass: no archetype's wilds above 40% (highest 18.0%) | pass: fires on 5%+ of turns for every archetype (lowest 6.3%) |
| default (as written) | T2 fallible 10 | pass: wilds 10-25% of progress overall (17.8% [16.6, 18.9]) | pass: no archetype's wilds above 40% (highest 19.0%) | FAIL: fires on 5%+ of turns for every archetype (lowest 4.2%) |
| Hunch at 3 | T2 | FAIL: wilds 10-25% of progress overall (28.9% [28.3, 29.6]) | pass: no archetype's wilds above 40% (highest 29.0%) | pass: fires on 5%+ of turns for every archetype (lowest 37.3%) |
| Hunch at 3 | T2 fallible 10 | FAIL: wilds 10-25% of progress overall (29.0% [28.2, 29.9]) | pass: no archetype's wilds above 40% (highest 30.3%) | pass: fires on 5%+ of turns for every archetype (lowest 30.8%) |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | pass: wilds 10-25% of progress overall (11.8% [10.5, 13.0]) | pass: no archetype's wilds above 40% (highest 11.3%) | pass: fires on 5%+ of turns for every archetype (lowest 61.1%) |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | pass: wilds 10-25% of progress overall (13.4% [12.2, 14.7]) | pass: no archetype's wilds above 40% (highest 13.1%) | pass: fires on 5%+ of turns for every archetype (lowest 61.8%) |

Arms that look better than the default: margin.
<!-- /dev:2 -->

<!-- confirm:2 -->
### On confirm[0..200), the default and the arms that looked better on dev

Fires: turns with a Hunch (with a margin reward under C's margin) per turn. Wilds: the share of case progress (symbols and wilds placed, the optional step included) that wilds made: wilds a Fill placed during the turn, plus, at the end of the turn, the printed wilds spent, Hunch and Floor wilds, up to what was placed then (an upper bound, tight unless the case could not take every symbol). "Hunch" is the Hunch wilds' share by the same bound.

**Fire rate per turn**

| Arm | Policy | natural | boot deck | lens deck | lips deck | key deck | book deck | natural, minus default (points) |
|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 7.2% [6.3, 8.2] | 7.6% [6.6, 8.7] | 5.9% [4.9, 6.8] | 7.8% [6.9, 8.8] | 9.6% [8.6, 10.6] | 9.0% [7.9, 10.1] |  |
| default (as written) | T2 fallible 10 | 5.1% [4.4, 5.8] | 5.3% [4.5, 6.1] | 4.1% [3.4, 4.8] | 5.4% [4.7, 6.2] | 6.9% [6.2, 7.6] | 6.5% [5.6, 7.4] |  |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | 62.9% [61.8, 64.0] | 59.9% [58.8, 61.0] | 64.7% [63.6, 65.8] | 64.0% [62.8, 65.1] | 65.7% [64.5, 66.8] | 65.4% [64.3, 66.5] | +55.7 [54.3, 57.0] |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | 64.1% [62.9, 65.3] | 61.2% [60.0, 62.5] | 64.8% [63.6, 66.0] | 65.8% [64.6, 66.9] | 66.4% [65.1, 67.6] | 67.4% [66.2, 68.5] | +59.0 [57.7, 60.3] |

**Share of case progress from wilds**

| Arm | Policy | natural | boot deck | lens deck | lips deck | key deck | book deck | natural, minus default (points) |
|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 16.3% [15.3, 17.3]; Hunch 4.9% | 16.7% [15.6, 17.7]; Hunch 5.4% | 13.9% [12.9, 14.9]; Hunch 4.0% | 13.2% [12.2, 14.2]; Hunch 6.0% | 15.5% [14.6, 16.4]; Hunch 6.4% | 18.0% [16.8, 19.3]; Hunch 6.3% |  |
| default (as written) | T2 fallible 10 | 16.3% [15.3, 17.3]; Hunch 4.2% | 17.5% [16.4, 18.5]; Hunch 4.5% | 15.0% [14.0, 16.0]; Hunch 3.4% | 14.0% [13.0, 15.1]; Hunch 5.4% | 16.2% [15.3, 17.2]; Hunch 5.7% | 18.8% [17.6, 20.0]; Hunch 5.7% |  |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | 11.4% [10.3, 12.6]; Hunch 0.0% | 11.0% [9.8, 12.1]; Hunch 0.0% | 9.1% [8.0, 10.2]; Hunch 0.0% | 6.3% [5.3, 7.3]; Hunch 0.0% | 8.9% [7.8, 9.9]; Hunch 0.0% | 11.4% [10.0, 12.8]; Hunch 0.0% | -4.9 [-5.7, -4.0] |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | 12.4% [11.3, 13.6]; Hunch 0.0% | 12.5% [11.4, 13.7]; Hunch 0.0% | 10.2% [9.1, 11.2]; Hunch 0.0% | 8.5% [7.4, 9.6]; Hunch 0.0% | 10.1% [9.0, 11.1]; Hunch 0.0% | 12.8% [11.3, 14.3]; Hunch 0.1% | -3.9 [-4.8, -2.9] |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 97.5% [95.3, 99.7] |  |  |
| default (as written) | T2 fallible 10 | 89.5% [85.2, 93.8] |  |  |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | 96.5% [93.9, 99.1] | -1.0 [-3.4, 1.4] | +0.2 [-0.5, 0.8] (198) |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | 89.0% [84.7, 93.3] | -0.5 [-4.8, 3.8] | +3.2 [1.0, 5.4] (175) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 | Threshold 3 |
|---|---|---|---|---|
| default (as written) | T2 | pass: wilds 10-25% of progress overall (16.3% [15.3, 17.3]) | pass: no archetype's wilds above 40% (highest 18.0%) | pass: fires on 5%+ of turns for every archetype (lowest 5.9%) |
| default (as written) | T2 fallible 10 | pass: wilds 10-25% of progress overall (16.3% [15.3, 17.3]) | pass: no archetype's wilds above 40% (highest 18.8%) | FAIL: fires on 5%+ of turns for every archetype (lowest 4.1%) |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 | pass: wilds 10-25% of progress overall (11.4% [10.3, 12.6]) | pass: no archetype's wilds above 40% (highest 11.4%) | pass: fires on 5%+ of turns for every archetype (lowest 59.9%) |
| C's margin (scry 1, draw 1 at 3 different symbols played; no Hunch) | T2 fallible 10 | pass: wilds 10-25% of progress overall (12.4% [11.3, 13.6]) | pass: no archetype's wilds above 40% (highest 12.8%) | pass: fires on 5%+ of turns for every archetype (lowest 61.2%) |

Arms that look better than the default: margin.
<!-- /confirm:2 -->

## Fork 3: Drunk's bill

Default: the bill (rules 165 to 174). Drunk above 2, read as the next turn starts, gives each card of that turn's draw a 20% chance a point of coming up Blurred (it can be neither played nor spent that turn) and the player a 25% chance a point of being Reeling (the first Attack card played misses). Alternatives: a Blurred card can still be spent (`blurSpendable`), and 10% Blur and 50% Reeling a point (1000/5000), which moves the bill's weight from Blur to Reeling. Each arm also plays with Bourbon preferred and with it omitted. Threshold: fighters drink past 2 mostly on a turn that ends the fight; bots drink past 2 on some turns with a Drink card in hand (over 2%) but not on most (under 40%); a gain of 5 points or more from preferring Bourbon under every bot makes it an auto-pick; and a fighter that loses under 6 damage (one Jab) a Reeling turn flags Reeling as too small, for the maintainer. The fighter here is the boot deck.

**This section replaces the first run's Fork 3, which measured a rule the game no longer has.** That run played rule 84's lost spends against draft A's Sloshed and draft C's leftmost-only spending. The owner retired rule 84 for the bill (BRIEF section 5.1, 2026-12-03), and both drafts' penalties were deleted when the bill was merged. The first run's Fork 3 tables are still in `packages/sim/out/forks/dev-200.md` and `confirm-200.md`. This run is `pnpm sim:forks --forks 3` (source stamp 294c1844fd75; 48 configurations in 58 minutes on 6 workers), with its tables in `dev-200-f3.md` and `summary-200-f3.json`. No arm looked better than the default, so none went to the confirm pool. Drinking relics were not forced in or out; their fire gate is in `drunk-build.notes.md`.

**The bill seldom binds, and the bots neither ignore it nor drink through it** (measured). T2 starts 2.9% [2.1, 3.6] of its turns with a bill on the natural deck and 1.1% to 2.6% on the forced decks; the weaker policy starts 4.4% [3.4, 5.4]. Under T2 that is 0.03 Blurred cards a turn and a Reeling turn in 125. Of the turns with a Drink card in hand, T2 drinks past 2 on 5.0% [3.8, 6.1] and the weaker policy on 8.4% [6.7, 10.2], inside the 2 to 40% band.

**The split by step type is the first run's** (measured). T2 plays 0.53 to 0.62 drinks per Defeat turn against 0.35 to 0.37 per Symbols turn, in every deck and under every arm. Under the weaker policy the split is 0.00 to 0.07. The decks drink alike, so the split comes from energy demand on Defeat turns, not from what Drunk costs (inferred, as in the first run).

**Fighters do not drink past 2 to end a fight** (measured; the threshold fails under every arm and policy). Of the boot deck's turns that drank past 2, 7.6% [2.5, 12.7] won the encounter under T2 and 13.3% [8.7, 18.0] under the weaker policy. Only 1.1% of T2's won encounters were won on a turn that drank past 2, and 4.5% of the weaker policy's. The bots drink past 2 in the middle of a fight and pay on the next turn.

**Reeling is small by the threshold** (measured, for the maintainer). The boot deck loses 3.4 [1.7, 5.1] enemy HP a Reeling turn under T2 and 3.6 [1.9, 5.3] under the weaker policy, under one Jab's 6. A miss itself costs about a Jab (5.1 to 6.6 HP a miss under the default), but T2 misses only 0.44 times a Reeling turn: on most Reeling turns it plays no Attack card. 1000/5000 doubles T2's Reeling turns (48 to 95 on the natural deck). It lifts the boot deck's loss under the weaker policy from 3.6 to 4.5 [3.3, 5.8] a Reeling turn, still under 6, and leaves T2's at 2.5 [1.0, 4.0]. The independent check of the bill found 2.5 a Reeling turn for T2 by the same copy-without-Reeling method (`drunk-verify.md` item 17).

**`blurSpendable` changes little** (measured). T2 starts more turns with a bill (3.8% [2.9, 4.7] against 2.9%), since a Blurred card costs it less, and wins no more: +0.0 [-1.4, 1.4] points under T2 and +0.5 [-1.7, 2.7] under the weaker policy.

**Bourbon is no auto-pick** (measured). Preferring it gains 0.0 points under T2 and 0.5 [-0.5, 1.5] under the weaker policy, and no more than 0.5 under any arm. **No arm moves the win rate**: T2 wins 98.0% under every arm, and the weaker policy 91.0% under the default, 91.5% with `blurSpendable` and 90.0% under 1000/5000 (-1.0 [-3.0, 1.0]).

**Recommendation: keep the bill as written** (inferred). Neither alternative meets more thresholds than the default or wins more. Reeling's size is the maintainer's call, as the fork says. 1000/5000 does not settle it: Reeling becomes twice as common and still costs T2 under one Jab a Reeling turn, because the bot steers around it. The fighter line fails because the bots drink in the middle of Defeat turns for energy. Whether a finishing burst should pay is a question for the bots and the cards, not for the bill's numbers.

<!-- dev:3 -->
### On dev[0..200)

Turns are split by the current step as the turn starts: Defeat (a kill or Survive step only, where a drink costs nothing), Either (a two-way step), Symbols. Drinks: Drink cards played per turn. The last drinks column is Defeat minus Symbols on the same runs. A turn drinks past 2 when Drunk rises above the free line in one of its plays or choices. A miss's cost is the enemy HP the same play takes on a copy that is not Reeling, minus what it took (Bootlegger's Truck's hits count against it), up to any choice the play pauses for. The thresholds read every run, drinking relics held or not.

**Drinks per turn**

| Arm | Policy | Deck | Defeat | Either | Symbols | Defeat minus Symbols | All turns, minus default |
|---|---|---|---|---|---|---|---|
| default (as written) | T2 | natural | 0.61 [0.58, 0.64] | 0.43 [0.38, 0.47] | 0.37 [0.35, 0.39] | +0.24 [0.21, 0.27] |  |
| default (as written) | T2 | boot deck | 0.57 [0.55, 0.60] | 0.42 [0.38, 0.46] | 0.35 [0.33, 0.36] | +0.23 [0.20, 0.26] |  |
| default (as written) | T2 | lens deck | 0.57 [0.54, 0.59] | 0.41 [0.37, 0.45] | 0.36 [0.34, 0.38] | +0.21 [0.18, 0.23] |  |
| default (as written) | T2 | lips deck | 0.56 [0.53, 0.59] | 0.38 [0.34, 0.43] | 0.36 [0.34, 0.38] | +0.20 [0.18, 0.23] |  |
| default (as written) | T2 | key deck | 0.58 [0.55, 0.60] | 0.40 [0.36, 0.44] | 0.35 [0.33, 0.36] | +0.23 [0.21, 0.25] |  |
| default (as written) | T2 | book deck | 0.53 [0.51, 0.55] | 0.37 [0.33, 0.41] | 0.35 [0.34, 0.37] | +0.18 [0.16, 0.20] |  |
| default (as written) | T2 fallible 10 | natural | 0.49 [0.46, 0.52] | 0.47 [0.42, 0.51] | 0.45 [0.42, 0.47] | +0.04 [0.02, 0.07] |  |
| default (as written) | T2 fallible 10 | boot deck | 0.44 [0.42, 0.47] | 0.43 [0.39, 0.47] | 0.38 [0.35, 0.40] | +0.07 [0.04, 0.09] |  |
| default (as written) | T2 fallible 10 | lens deck | 0.42 [0.40, 0.45] | 0.45 [0.41, 0.49] | 0.39 [0.37, 0.42] | +0.03 [0.00, 0.05] |  |
| default (as written) | T2 fallible 10 | lips deck | 0.46 [0.44, 0.49] | 0.45 [0.40, 0.49] | 0.41 [0.38, 0.43] | +0.06 [0.03, 0.08] |  |
| default (as written) | T2 fallible 10 | key deck | 0.44 [0.41, 0.47] | 0.41 [0.37, 0.45] | 0.40 [0.37, 0.42] | +0.04 [0.01, 0.07] |  |
| default (as written) | T2 fallible 10 | book deck | 0.39 [0.37, 0.41] | 0.40 [0.37, 0.44] | 0.39 [0.36, 0.41] | +0.01 [-0.02, 0.03] |  |
| a Blurred card can be spent | T2 | natural | 0.62 [0.59, 0.65] | 0.43 [0.39, 0.48] | 0.37 [0.35, 0.39] | +0.26 [0.23, 0.29] | +0.00 [0.00, 0.01] |
| a Blurred card can be spent | T2 | boot deck | 0.57 [0.55, 0.60] | 0.43 [0.39, 0.47] | 0.35 [0.33, 0.37] | +0.23 [0.20, 0.25] | +0.00 [0.00, 0.01] |
| a Blurred card can be spent | T2 | lens deck | 0.57 [0.55, 0.60] | 0.41 [0.37, 0.45] | 0.36 [0.34, 0.38] | +0.22 [0.19, 0.24] | +0.00 [-0.00, 0.00] |
| a Blurred card can be spent | T2 | lips deck | 0.57 [0.54, 0.59] | 0.39 [0.34, 0.44] | 0.36 [0.34, 0.38] | +0.21 [0.18, 0.24] | +0.01 [0.00, 0.01] |
| a Blurred card can be spent | T2 | key deck | 0.58 [0.55, 0.60] | 0.40 [0.36, 0.44] | 0.35 [0.33, 0.36] | +0.23 [0.21, 0.25] | +0.00 [-0.00, 0.00] |
| a Blurred card can be spent | T2 | book deck | 0.54 [0.52, 0.55] | 0.38 [0.34, 0.42] | 0.36 [0.34, 0.37] | +0.18 [0.16, 0.20] | +0.00 [0.00, 0.01] |
| a Blurred card can be spent | T2 fallible 10 | natural | 0.49 [0.46, 0.52] | 0.50 [0.45, 0.54] | 0.45 [0.42, 0.47] | +0.05 [0.02, 0.07] | +0.00 [-0.00, 0.01] |
| a Blurred card can be spent | T2 fallible 10 | boot deck | 0.44 [0.41, 0.46] | 0.42 [0.38, 0.47] | 0.38 [0.36, 0.41] | +0.06 [0.03, 0.08] | +0.00 [-0.00, 0.01] |
| a Blurred card can be spent | T2 fallible 10 | lens deck | 0.43 [0.40, 0.45] | 0.45 [0.41, 0.48] | 0.39 [0.37, 0.41] | +0.04 [0.01, 0.06] | -0.00 [-0.01, 0.01] |
| a Blurred card can be spent | T2 fallible 10 | lips deck | 0.45 [0.43, 0.47] | 0.45 [0.40, 0.49] | 0.41 [0.38, 0.43] | +0.04 [0.02, 0.07] | -0.01 [-0.02, 0.00] |
| a Blurred card can be spent | T2 fallible 10 | key deck | 0.43 [0.40, 0.45] | 0.41 [0.37, 0.45] | 0.39 [0.36, 0.41] | +0.04 [0.02, 0.07] | -0.01 [-0.02, -0.00] |
| a Blurred card can be spent | T2 fallible 10 | book deck | 0.39 [0.37, 0.41] | 0.40 [0.36, 0.43] | 0.39 [0.37, 0.41] | +0.00 [-0.02, 0.03] | -0.00 [-0.01, 0.00] |
| 10% Blur and 50% Reeling a point | T2 | natural | 0.61 [0.58, 0.64] | 0.43 [0.39, 0.48] | 0.37 [0.35, 0.39] | +0.24 [0.21, 0.27] | +0.00 [-0.00, 0.00] |
| 10% Blur and 50% Reeling a point | T2 | boot deck | 0.57 [0.55, 0.60] | 0.42 [0.38, 0.46] | 0.35 [0.33, 0.36] | +0.23 [0.20, 0.26] | +0.00 [-0.00, 0.00] |
| 10% Blur and 50% Reeling a point | T2 | lens deck | 0.57 [0.55, 0.60] | 0.41 [0.37, 0.45] | 0.36 [0.34, 0.38] | +0.22 [0.19, 0.24] | +0.00 [-0.00, 0.00] |
| 10% Blur and 50% Reeling a point | T2 | lips deck | 0.56 [0.54, 0.59] | 0.38 [0.34, 0.43] | 0.36 [0.34, 0.38] | +0.21 [0.18, 0.23] | +0.00 [-0.00, 0.00] |
| 10% Blur and 50% Reeling a point | T2 | key deck | 0.58 [0.55, 0.60] | 0.40 [0.36, 0.44] | 0.35 [0.33, 0.36] | +0.23 [0.21, 0.25] | -0.00 [-0.00, 0.00] |
| 10% Blur and 50% Reeling a point | T2 | book deck | 0.54 [0.52, 0.55] | 0.37 [0.33, 0.41] | 0.35 [0.33, 0.37] | +0.19 [0.16, 0.21] | +0.00 [-0.00, 0.00] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | natural | 0.49 [0.46, 0.52] | 0.46 [0.42, 0.50] | 0.44 [0.42, 0.47] | +0.05 [0.02, 0.07] | -0.00 [-0.01, 0.00] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | boot deck | 0.44 [0.42, 0.47] | 0.43 [0.39, 0.48] | 0.37 [0.35, 0.40] | +0.07 [0.04, 0.10] | -0.00 [-0.00, 0.00] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | lens deck | 0.42 [0.40, 0.45] | 0.44 [0.40, 0.48] | 0.39 [0.37, 0.41] | +0.04 [0.01, 0.06] | -0.00 [-0.01, 0.00] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | lips deck | 0.46 [0.43, 0.49] | 0.45 [0.40, 0.50] | 0.41 [0.38, 0.44] | +0.05 [0.02, 0.08] | +0.00 [-0.01, 0.01] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | key deck | 0.43 [0.41, 0.46] | 0.41 [0.36, 0.45] | 0.40 [0.37, 0.42] | +0.04 [0.01, 0.06] | -0.00 [-0.01, 0.00] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | book deck | 0.39 [0.37, 0.41] | 0.41 [0.38, 0.45] | 0.39 [0.37, 0.41] | +0.00 [-0.02, 0.03] | +0.00 [-0.00, 0.01] |

**The bill**: turns that started with a bill (rule 165), Blurred cards per turn, Reeling turns, misses per turn, and enemy HP the misses cost per Reeling turn.

| Arm | Policy | Deck | Turns with a bill | Blurred per turn | Reeling turns | Misses per turn | HP lost per Reeling turn |
|---|---|---|---|---|---|---|---|
| default (as written) | T2 | natural | 2.9% [2.1, 3.6] | 0.032 [0.022, 0.042] | 0.8% [0.5, 1.1] | 0.003 [0.002, 0.005] | 2.4 [1.0, 3.8] |
| default (as written) | T2 | boot deck | 1.5% [1.0, 2.1] | 0.016 [0.009, 0.023] | 0.6% [0.3, 0.9] | 0.003 [0.001, 0.006] | 3.4 [1.7, 5.1] |
| default (as written) | T2 | lens deck | 1.4% [0.9, 1.9] | 0.015 [0.009, 0.021] | 0.4% [0.2, 0.6] | 0.003 [0.001, 0.004] | 3.1 [1.5, 4.8] |
| default (as written) | T2 | lips deck | 2.0% [1.3, 2.6] | 0.022 [0.014, 0.030] | 0.5% [0.3, 0.7] | 0.002 [0.001, 0.003] | 3.7 [1.8, 5.6] |
| default (as written) | T2 | key deck | 1.1% [0.7, 1.6] | 0.013 [0.008, 0.019] | 0.4% [0.2, 0.5] | 0.002 [0.001, 0.003] | 2.1 [0.9, 3.3] |
| default (as written) | T2 | book deck | 2.6% [1.9, 3.4] | 0.032 [0.022, 0.042] | 0.9% [0.6, 1.2] | 0.004 [0.002, 0.006] | 3.9 [2.8, 5.0] |
| default (as written) | T2 fallible 10 | natural | 4.4% [3.4, 5.4] | 0.050 [0.036, 0.063] | 1.3% [0.9, 1.7] | 0.007 [0.005, 0.010] | 2.9 [1.9, 3.8] |
| default (as written) | T2 fallible 10 | boot deck | 2.3% [1.5, 3.0] | 0.025 [0.016, 0.035] | 0.8% [0.5, 1.1] | 0.004 [0.002, 0.007] | 3.6 [1.9, 5.3] |
| default (as written) | T2 fallible 10 | lens deck | 2.3% [1.4, 3.1] | 0.024 [0.015, 0.033] | 0.6% [0.3, 0.9] | 0.005 [0.002, 0.007] | 5.9 [4.2, 7.6] |
| default (as written) | T2 fallible 10 | lips deck | 3.4% [2.4, 4.5] | 0.043 [0.029, 0.057] | 1.1% [0.7, 1.5] | 0.006 [0.004, 0.009] | 4.0 [3.0, 5.0] |
| default (as written) | T2 fallible 10 | key deck | 2.6% [1.7, 3.5] | 0.031 [0.019, 0.042] | 0.7% [0.5, 1.0] | 0.004 [0.002, 0.006] | 3.3 [1.7, 4.8] |
| default (as written) | T2 fallible 10 | book deck | 3.5% [2.6, 4.4] | 0.039 [0.028, 0.050] | 1.2% [0.8, 1.6] | 0.007 [0.004, 0.009] | 4.0 [3.0, 5.0] |
| a Blurred card can be spent | T2 | natural | 3.8% [2.9, 4.7] | 0.046 [0.033, 0.060] | 1.1% [0.7, 1.4] | 0.005 [0.003, 0.006] | 2.5 [1.5, 3.4] |
| a Blurred card can be spent | T2 | boot deck | 2.1% [1.4, 2.7] | 0.023 [0.015, 0.032] | 0.7% [0.4, 1.0] | 0.004 [0.002, 0.006] | 2.6 [1.3, 3.9] |
| a Blurred card can be spent | T2 | lens deck | 2.1% [1.4, 2.8] | 0.023 [0.015, 0.031] | 0.7% [0.4, 1.0] | 0.005 [0.003, 0.007] | 3.4 [1.6, 5.3] |
| a Blurred card can be spent | T2 | lips deck | 3.0% [2.0, 4.0] | 0.037 [0.023, 0.051] | 0.7% [0.4, 1.0] | 0.004 [0.002, 0.006] | 3.8 [2.2, 5.4] |
| a Blurred card can be spent | T2 | key deck | 1.5% [1.0, 2.0] | 0.018 [0.011, 0.024] | 0.4% [0.2, 0.6] | 0.002 [0.001, 0.003] | 2.2 [0.7, 3.7] |
| a Blurred card can be spent | T2 | book deck | 3.3% [2.4, 4.2] | 0.041 [0.029, 0.054] | 1.2% [0.8, 1.6] | 0.006 [0.003, 0.008] | 2.8 [1.8, 3.7] |
| a Blurred card can be spent | T2 fallible 10 | natural | 5.1% [3.8, 6.4] | 0.061 [0.043, 0.079] | 1.5% [1.0, 2.0] | 0.009 [0.006, 0.012] | 4.1 [3.2, 5.1] |
| a Blurred card can be spent | T2 fallible 10 | boot deck | 2.8% [1.9, 3.8] | 0.030 [0.019, 0.041] | 0.9% [0.6, 1.3] | 0.005 [0.003, 0.008] | 3.1 [1.8, 4.5] |
| a Blurred card can be spent | T2 fallible 10 | lens deck | 2.8% [1.8, 3.7] | 0.035 [0.022, 0.048] | 0.8% [0.4, 1.1] | 0.005 [0.002, 0.008] | 3.8 [2.2, 5.5] |
| a Blurred card can be spent | T2 fallible 10 | lips deck | 3.8% [2.5, 5.1] | 0.051 [0.031, 0.070] | 1.1% [0.7, 1.6] | 0.006 [0.003, 0.009] | 4.5 [3.2, 5.7] |
| a Blurred card can be spent | T2 fallible 10 | key deck | 2.4% [1.6, 3.2] | 0.029 [0.018, 0.040] | 0.6% [0.3, 0.9] | 0.003 [0.001, 0.004] | 3.2 [1.6, 4.8] |
| a Blurred card can be spent | T2 fallible 10 | book deck | 4.4% [3.2, 5.6] | 0.055 [0.039, 0.071] | 1.3% [0.9, 1.8] | 0.008 [0.005, 0.011] | 3.8 [2.8, 4.9] |
| 10% Blur and 50% Reeling a point | T2 | natural | 2.7% [2.0, 3.4] | 0.013 [0.008, 0.017] | 1.5% [1.1, 2.0] | 0.007 [0.004, 0.010] | 2.8 [1.5, 4.1] |
| 10% Blur and 50% Reeling a point | T2 | boot deck | 1.5% [1.0, 2.1] | 0.008 [0.004, 0.011] | 0.9% [0.5, 1.3] | 0.004 [0.002, 0.006] | 2.5 [1.0, 4.0] |
| 10% Blur and 50% Reeling a point | T2 | lens deck | 1.5% [1.0, 2.0] | 0.007 [0.004, 0.010] | 0.9% [0.5, 1.3] | 0.006 [0.003, 0.009] | 4.3 [2.1, 6.5] |
| 10% Blur and 50% Reeling a point | T2 | lips deck | 1.9% [1.3, 2.6] | 0.013 [0.008, 0.018] | 1.0% [0.6, 1.4] | 0.006 [0.003, 0.008] | 4.3 [3.1, 5.6] |
| 10% Blur and 50% Reeling a point | T2 | key deck | 1.1% [0.7, 1.6] | 0.007 [0.003, 0.010] | 0.7% [0.4, 1.0] | 0.004 [0.001, 0.006] | 2.9 [1.4, 4.4] |
| 10% Blur and 50% Reeling a point | T2 | book deck | 3.0% [2.2, 3.9] | 0.019 [0.012, 0.026] | 2.0% [1.4, 2.6] | 0.011 [0.007, 0.015] | 4.0 [3.0, 4.9] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | natural | 4.7% [3.5, 5.8] | 0.027 [0.019, 0.035] | 2.9% [2.1, 3.7] | 0.018 [0.012, 0.024] | 4.3 [3.4, 5.3] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | boot deck | 2.4% [1.6, 3.2] | 0.012 [0.007, 0.016] | 1.5% [0.9, 2.0] | 0.010 [0.006, 0.015] | 4.5 [3.3, 5.8] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | lens deck | 2.3% [1.5, 3.2] | 0.012 [0.007, 0.018] | 1.4% [0.8, 1.9] | 0.009 [0.005, 0.014] | 5.1 [3.9, 6.2] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | lips deck | 3.3% [2.3, 4.3] | 0.020 [0.013, 0.026] | 2.1% [1.4, 2.7] | 0.013 [0.009, 0.018] | 4.1 [3.4, 4.8] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | key deck | 2.5% [1.7, 3.2] | 0.014 [0.009, 0.019] | 1.4% [0.9, 1.9] | 0.009 [0.006, 0.013] | 4.5 [3.5, 5.5] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | book deck | 3.8% [2.8, 4.7] | 0.021 [0.015, 0.028] | 2.2% [1.6, 2.8] | 0.014 [0.010, 0.019] | 3.9 [3.0, 4.7] |

**Drinking past 2**: share of turns with a Drink card in hand that drank past 2, share of those that won the encounter, and share of won encounters won on such a turn.

| Arm | Policy | Deck | Drank past 2 (turns with a Drink in hand) | Of them, won the encounter | Encounters won on such a turn |
|---|---|---|---|---|---|
| default (as written) | T2 | natural | 5.0% [3.8, 6.1] | 9.7% [5.5, 14.0] | 1.1% [0.5, 1.6] |
| default (as written) | T2 | boot deck | 2.9% [1.8, 4.0] | 7.6% [2.5, 12.7] | 0.4% [0.1, 0.8] |
| default (as written) | T2 | lens deck | 2.5% [1.7, 3.4] | 7.0% [1.9, 12.1] | 0.4% [0.1, 0.7] |
| default (as written) | T2 | lips deck | 4.0% [2.8, 5.1] | 15.3% [9.5, 21.1] | 1.3% [0.8, 1.9] |
| default (as written) | T2 | key deck | 2.2% [1.4, 3.0] | 10.8% [4.8, 16.8] | 0.5% [0.2, 0.8] |
| default (as written) | T2 | book deck | 5.4% [4.1, 6.6] | 17.4% [11.7, 23.2] | 1.9% [1.1, 2.8] |
| default (as written) | T2 fallible 10 | natural | 8.4% [6.7, 10.2] | 20.1% [16.2, 24.0] | 4.5% [3.1, 5.9] |
| default (as written) | T2 fallible 10 | boot deck | 4.4% [3.1, 5.8] | 13.3% [8.7, 18.0] | 1.4% [0.7, 2.1] |
| default (as written) | T2 fallible 10 | lens deck | 4.7% [3.2, 6.2] | 18.5% [14.3, 22.8] | 2.3% [1.4, 3.2] |
| default (as written) | T2 fallible 10 | lips deck | 6.8% [5.1, 8.6] | 18.4% [14.1, 22.8] | 3.3% [2.2, 4.5] |
| default (as written) | T2 fallible 10 | key deck | 5.2% [3.7, 6.8] | 18.0% [14.2, 21.8] | 2.5% [1.5, 3.4] |
| default (as written) | T2 fallible 10 | book deck | 7.9% [6.2, 9.7] | 24.0% [19.4, 28.5] | 4.9% [3.3, 6.5] |
| a Blurred card can be spent | T2 | natural | 6.3% [5.0, 7.7] | 7.3% [3.9, 10.6] | 1.0% [0.5, 1.5] |
| a Blurred card can be spent | T2 | boot deck | 3.7% [2.6, 4.9] | 7.6% [3.2, 12.0] | 0.6% [0.2, 1.0] |
| a Blurred card can be spent | T2 | lens deck | 3.5% [2.5, 4.5] | 6.8% [2.9, 10.6] | 0.5% [0.2, 0.8] |
| a Blurred card can be spent | T2 | lips deck | 5.4% [3.8, 7.0] | 11.2% [6.9, 15.6] | 1.3% [0.7, 1.9] |
| a Blurred card can be spent | T2 | key deck | 2.8% [1.9, 3.6] | 8.6% [3.6, 13.6] | 0.5% [0.2, 0.8] |
| a Blurred card can be spent | T2 | book deck | 6.5% [5.0, 8.0] | 14.4% [9.6, 19.1] | 1.9% [1.1, 2.8] |
| a Blurred card can be spent | T2 fallible 10 | natural | 9.3% [7.3, 11.3] | 18.7% [15.3, 22.2] | 4.7% [3.3, 6.1] |
| a Blurred card can be spent | T2 fallible 10 | boot deck | 5.2% [3.6, 6.8] | 10.9% [6.8, 15.1] | 1.3% [0.6, 2.1] |
| a Blurred card can be spent | T2 fallible 10 | lens deck | 5.3% [3.7, 6.9] | 17.8% [12.2, 23.4] | 2.5% [1.3, 3.6] |
| a Blurred card can be spent | T2 fallible 10 | lips deck | 6.9% [4.9, 8.8] | 16.5% [12.1, 20.9] | 3.0% [2.0, 4.1] |
| a Blurred card can be spent | T2 fallible 10 | key deck | 4.6% [3.2, 6.0] | 14.8% [10.1, 19.4] | 1.7% [1.0, 2.5] |
| a Blurred card can be spent | T2 fallible 10 | book deck | 9.0% [6.9, 11.1] | 20.2% [17.2, 23.3] | 4.6% [3.2, 6.0] |
| 10% Blur and 50% Reeling a point | T2 | natural | 4.8% [3.7, 6.0] | 11.2% [6.7, 15.6] | 1.2% [0.6, 1.8] |
| 10% Blur and 50% Reeling a point | T2 | boot deck | 2.8% [1.8, 3.9] | 4.4% [0.7, 8.2] | 0.3% [0.0, 0.5] |
| 10% Blur and 50% Reeling a point | T2 | lens deck | 2.8% [1.8, 3.7] | 7.5% [2.0, 13.1] | 0.4% [0.1, 0.8] |
| 10% Blur and 50% Reeling a point | T2 | lips deck | 3.9% [2.7, 5.0] | 14.9% [9.3, 20.6] | 1.3% [0.7, 1.8] |
| 10% Blur and 50% Reeling a point | T2 | key deck | 2.3% [1.4, 3.1] | 10.4% [4.7, 16.1] | 0.5% [0.2, 0.8] |
| 10% Blur and 50% Reeling a point | T2 | book deck | 5.9% [4.5, 7.4] | 15.7% [10.9, 20.5] | 1.9% [1.2, 2.7] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | natural | 9.0% [7.1, 10.9] | 20.1% [16.2, 23.9] | 4.8% [3.5, 6.2] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | boot deck | 4.7% [3.2, 6.2] | 14.9% [9.7, 20.0] | 1.7% [0.9, 2.4] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | lens deck | 4.6% [3.1, 6.0] | 16.8% [11.7, 22.0] | 2.0% [1.2, 2.8] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | lips deck | 6.8% [5.0, 8.6] | 21.0% [16.6, 25.4] | 3.8% [2.5, 5.1] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | key deck | 4.8% [3.5, 6.2] | 16.0% [11.2, 20.8] | 2.0% [1.2, 2.8] |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | book deck | 8.3% [6.4, 10.2] | 20.1% [16.1, 24.1] | 4.3% [2.9, 5.7] |

**Bourbon forced in and out (natural decks)**: win and HP as the boss starts, each minus the same arm without the force.

| Arm | Policy | Prefer: won (points) | Prefer: boss HP | Omit: won (points) | Omit: boss HP |
|---|---|---|---|---|---|
| default (as written) | T2 | +0.0 [0.0, 0.0] | +0.0 [-0.1, 0.1] (199) | +0.0 [0.0, 0.0] | -0.0 [-0.1, 0.0] (199) |
| default (as written) | T2 fallible 10 | +0.5 [-0.5, 1.5] | +0.1 [-0.4, 0.6] (183) | +0.0 [-1.4, 1.4] | -0.3 [-0.7, 0.1] (183) |
| a Blurred card can be spent | T2 | +0.0 [0.0, 0.0] | +0.1 [-0.1, 0.3] (199) | +0.0 [0.0, 0.0] | +0.1 [-0.1, 0.2] (199) |
| a Blurred card can be spent | T2 fallible 10 | +0.5 [-1.2, 2.2] | -0.0 [-0.5, 0.5] (184) | -0.5 [-1.5, 0.5] | -0.2 [-0.8, 0.3] (185) |
| 10% Blur and 50% Reeling a point | T2 | +0.0 [0.0, 0.0] | +0.0 [-0.0, 0.1] (199) | +0.0 [0.0, 0.0] | -0.0 [-0.1, 0.0] (199) |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | +0.5 [-0.5, 1.5] | +0.3 [-0.2, 0.8] (184) | +0.0 [-1.4, 1.4] | -0.3 [-0.7, 0.1] (184) |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 98.0% [96.1, 99.9] |  |  |
| default (as written) | T2 fallible 10 | 91.0% [87.0, 95.0] |  |  |
| a Blurred card can be spent | T2 | 98.0% [96.1, 99.9] | +0.0 [-1.4, 1.4] | -0.4 [-0.8, 0.1] (199) |
| a Blurred card can be spent | T2 fallible 10 | 91.5% [87.6, 95.4] | +0.5 [-1.7, 2.7] | +0.5 [-0.3, 1.3] (183) |
| 10% Blur and 50% Reeling a point | T2 | 98.0% [96.1, 99.9] | +0.0 [0.0, 0.0] | -0.0 [-0.2, 0.1] (199) |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | 90.0% [85.8, 94.2] | -1.0 [-3.0, 1.0] | +0.3 [-0.3, 0.9] (183) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 | Threshold 3 | Threshold 4 |
|---|---|---|---|---|---|
| default (as written) | T2 | FAIL: the boot deck drinks past 2 mostly on a turn that wins the encounter (7.6% [2.5, 12.7]) | pass: turns with a Drink card in hand that drink past 2, 2-40% (natural deck) (5.0% [3.8, 6.1]) | FAIL: the boot deck loses 6+ enemy HP a Reeling turn (under 6 flags Reeling as small, for the maintainer) (3.4 [1.7, 5.1]) | pass: Prefer Bourbon gains under +5 points (not an auto-pick) (+0.0 [0.0, 0.0]) |
| default (as written) | T2 fallible 10 | FAIL: the boot deck drinks past 2 mostly on a turn that wins the encounter (13.3% [8.7, 18.0]) | pass: turns with a Drink card in hand that drink past 2, 2-40% (natural deck) (8.4% [6.7, 10.2]) | FAIL: the boot deck loses 6+ enemy HP a Reeling turn (under 6 flags Reeling as small, for the maintainer) (3.6 [1.9, 5.3]) | pass: Prefer Bourbon gains under +5 points (not an auto-pick) (+0.5 [-0.5, 1.5]) |
| a Blurred card can be spent | T2 | FAIL: the boot deck drinks past 2 mostly on a turn that wins the encounter (7.6% [3.2, 12.0]) | pass: turns with a Drink card in hand that drink past 2, 2-40% (natural deck) (6.3% [5.0, 7.7]) | FAIL: the boot deck loses 6+ enemy HP a Reeling turn (under 6 flags Reeling as small, for the maintainer) (2.6 [1.3, 3.9]) | pass: Prefer Bourbon gains under +5 points (not an auto-pick) (+0.0 [0.0, 0.0]) |
| a Blurred card can be spent | T2 fallible 10 | FAIL: the boot deck drinks past 2 mostly on a turn that wins the encounter (10.9% [6.8, 15.1]) | pass: turns with a Drink card in hand that drink past 2, 2-40% (natural deck) (9.3% [7.3, 11.3]) | FAIL: the boot deck loses 6+ enemy HP a Reeling turn (under 6 flags Reeling as small, for the maintainer) (3.1 [1.8, 4.5]) | pass: Prefer Bourbon gains under +5 points (not an auto-pick) (+0.5 [-1.2, 2.2]) |
| 10% Blur and 50% Reeling a point | T2 | FAIL: the boot deck drinks past 2 mostly on a turn that wins the encounter (4.4% [0.7, 8.2]) | pass: turns with a Drink card in hand that drink past 2, 2-40% (natural deck) (4.8% [3.7, 6.0]) | FAIL: the boot deck loses 6+ enemy HP a Reeling turn (under 6 flags Reeling as small, for the maintainer) (2.5 [1.0, 4.0]) | pass: Prefer Bourbon gains under +5 points (not an auto-pick) (+0.0 [0.0, 0.0]) |
| 10% Blur and 50% Reeling a point | T2 fallible 10 | FAIL: the boot deck drinks past 2 mostly on a turn that wins the encounter (14.9% [9.7, 20.0]) | pass: turns with a Drink card in hand that drink past 2, 2-40% (natural deck) (9.0% [7.1, 10.9]) | FAIL: the boot deck loses 6+ enemy HP a Reeling turn (under 6 flags Reeling as small, for the maintainer) (4.5 [3.3, 5.8]) | pass: Prefer Bourbon gains under +5 points (not an auto-pick) (+0.5 [-0.5, 1.5]) |

Arms that look better than the default: none.
<!-- /dev:3 -->


## Fork 4: Floor

Default: 2 or more spent cards and nothing placed give 1 wild. Alternatives: draft A's 3-for-1 substitution, draft C's paid filing (here a Floor at 1 spent card that takes 2 unspent energy), and more printed wilds (both Ducks show a wild instead of a key, no Floor). A plain "no Floor" arm is added for reference. Threshold: zero-progress turns under 25% for every archetype, and the Floor under 15% of spends.

**The default clears it under T2** (measured): zero-progress turns are 13.9% (boot deck) to 21.9% (book deck), and the Floor fires on 9.2% of spending turns, 4% of case progress. Under the weaker policy the lips, key and book decks are over 25% (book 30.3% [28.9, 31.7]), so the default fails there.

**The Floor matters to the weaker player only** (measured). Removing it changes nothing under T2 (-0.3 points of zero-progress turns) and, under the weaker policy, adds 1.7 points [0.5, 2.8] of zero-progress turns and costs 2.4 HP at the boss [0.3, 4.6]. A's 3-for-1 and C's paid filing behave like no Floor under the weaker policy (+2.5 and +1.9 points of zero-progress turns; C's also -3.5 HP at the boss). Printed wilds cost the weaker policy 7.5 points of wins [2.3, 12.7]. No arm looked better than the default.

**Recommendation: keep the Floor** (measured as the best of the five for the weaker player, no worse for T2). The lips, key and book decks cross the line only under the weaker policy, and every Floor variant crosses it there too (inferred: a matter for those decks' cards, the book deck's being the Scholar's known weakness in fights, bible section 4). The printed-wilds loss is large and unexplained; a guess is that a wild Duck pulls the weaker policy toward spending its Block card.

<!-- dev:4 -->
### On dev[0..200)

Zero-progress turns: turns in which nothing went onto the case, no step filled, no enemy was defeated and no Survive step gained (a turn that won the encounter is never one). Floor share: turns the Floor (or under A's 3-for-1, a substitution) gave wilds, per turn that spent a card; then the Floor's wilds as a share of case progress.

**Zero-progress turns** (last column: natural deck minus default, points)

| Arm | Policy | natural | boot deck | lens deck | lips deck | key deck | book deck | natural, minus default |
|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 18.6% [16.9, 20.2] | 13.9% [12.8, 15.0] | 16.6% [15.6, 17.7] | 19.8% [18.4, 21.3] | 18.4% [17.3, 19.4] | 21.9% [20.4, 23.3] |  |
| default (as written) | T2 fallible 10 | 23.0% [21.7, 24.4] | 20.8% [19.5, 22.1] | 24.2% [22.9, 25.5] | 26.0% [24.7, 27.3] | 26.6% [25.2, 27.9] | 30.3% [28.9, 31.7] |  |
| no Floor | T2 | 18.2% [16.8, 19.7] | 14.8% [13.9, 15.7] | 17.9% [16.7, 19.0] | 20.0% [18.7, 21.2] | 19.6% [18.5, 20.7] | 22.1% [20.7, 23.4] | -0.3 [-1.2, 0.5] |
| no Floor | T2 fallible 10 | 24.7% [23.3, 26.1] | 22.5% [21.1, 23.8] | 26.1% [24.9, 27.3] | 27.7% [26.3, 29.1] | 27.4% [26.1, 28.6] | 31.7% [30.2, 33.3] | +1.7 [0.5, 2.8] |
| A's 3-for-1 (no Floor) | T2 | 18.6% [17.0, 20.2] | 14.5% [13.6, 15.5] | 17.8% [16.7, 19.0] | 21.1% [19.6, 22.6] | 19.2% [18.1, 20.3] | 22.0% [20.6, 23.3] | +0.0 [-0.8, 0.9] |
| A's 3-for-1 (no Floor) | T2 fallible 10 | 25.6% [24.1, 27.0] | 22.3% [21.0, 23.7] | 26.2% [24.8, 27.5] | 28.1% [26.7, 29.4] | 28.0% [26.7, 29.3] | 30.9% [29.6, 32.1] | +2.5 [1.3, 3.7] |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 | 18.0% [16.5, 19.4] | 14.4% [13.4, 15.3] | 17.8% [16.6, 18.9] | 19.5% [18.2, 20.8] | 19.3% [18.0, 20.5] | 22.0% [20.7, 23.3] | -0.6 [-1.5, 0.3] |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 fallible 10 | 24.9% [23.5, 26.4] | 21.5% [20.2, 22.9] | 25.9% [24.6, 27.1] | 27.3% [25.9, 28.6] | 27.2% [25.9, 28.6] | 30.5% [29.2, 31.9] | +1.9 [0.7, 3.0] |
| printed wilds (Duck shows a wild; no Floor) | T2 | 18.3% [16.9, 19.7] | 14.8% [13.6, 15.9] | 18.0% [16.9, 19.1] | 20.5% [19.3, 21.8] | 19.3% [18.0, 20.5] | 20.8% [19.6, 22.1] | -0.3 [-1.8, 1.3] |
| printed wilds (Duck shows a wild; no Floor) | T2 fallible 10 | 26.5% [25.0, 28.0] | 22.5% [21.1, 23.8] | 26.9% [25.5, 28.2] | 29.0% [27.4, 30.5] | 28.0% [26.6, 29.5] | 30.6% [29.3, 31.9] | +3.5 [2.1, 4.8] |

**Floor share of spending turns**

| Arm | Policy | natural | boot deck | lens deck | lips deck | key deck | book deck |
|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 9.2% [8.2, 10.3]; 4.2% of progress | 11.8% [10.6, 13.0]; 5.6% of progress | 11.1% [10.1, 12.2]; 5.3% of progress | 9.8% [8.6, 10.9]; 4.1% of progress | 12.2% [11.0, 13.4]; 5.5% of progress | 8.8% [7.7, 9.9]; 3.3% of progress |
| default (as written) | T2 fallible 10 | 13.1% [12.0, 14.2]; 6.1% of progress | 14.6% [13.3, 16.0]; 7.2% of progress | 14.6% [13.4, 15.9]; 7.2% of progress | 12.1% [10.8, 13.4]; 5.7% of progress | 15.7% [14.4, 17.0]; 7.1% of progress | 13.0% [11.6, 14.4]; 5.0% of progress |
| no Floor | T2 | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress |
| no Floor | T2 fallible 10 | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress |
| A's 3-for-1 (no Floor) | T2 | 9.5% [8.5, 10.5]; 4.4% of progress | 11.7% [10.7, 12.8]; 5.5% of progress | 10.9% [9.9, 11.8]; 5.2% of progress | 9.4% [8.5, 10.3]; 4.3% of progress | 13.9% [12.8, 15.0]; 6.5% of progress | 9.3% [8.4, 10.2]; 4.1% of progress |
| A's 3-for-1 (no Floor) | T2 fallible 10 | 10.3% [9.3, 11.3]; 5.2% of progress | 11.6% [10.6, 12.5]; 5.9% of progress | 12.2% [11.2, 13.2]; 6.3% of progress | 10.3% [9.3, 11.3]; 5.1% of progress | 13.0% [11.9, 14.0]; 6.5% of progress | 10.7% [9.8, 11.7]; 5.1% of progress |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 | 7.1% [6.2, 7.9]; 3.6% of progress | 7.5% [6.6, 8.3]; 3.8% of progress | 6.9% [6.0, 7.7]; 3.6% of progress | 6.5% [5.8, 7.3]; 3.2% of progress | 7.3% [6.5, 8.2]; 3.7% of progress | 5.6% [4.8, 6.3]; 2.6% of progress |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 fallible 10 | 5.9% [5.0, 6.7]; 3.0% of progress | 5.9% [5.1, 6.7]; 3.1% of progress | 5.3% [4.6, 6.0]; 2.9% of progress | 5.0% [4.1, 5.8]; 2.6% of progress | 5.7% [5.0, 6.4]; 3.0% of progress | 3.5% [2.9, 4.1]; 1.7% of progress |
| printed wilds (Duck shows a wild; no Floor) | T2 | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress |
| printed wilds (Duck shows a wild; no Floor) | T2 fallible 10 | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress | 0.0% [0.0, 0.0]; 0.0% of progress |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 95.5% [92.6, 98.4] |  |  |
| default (as written) | T2 fallible 10 | 89.0% [84.7, 93.3] |  |  |
| no Floor | T2 | 96.5% [93.9, 99.1] | +1.0 [-0.4, 2.4] | -0.1 [-0.4, 0.2] (198) |
| no Floor | T2 fallible 10 | 88.0% [83.5, 92.5] | -1.0 [-5.6, 3.6] | -2.4 [-4.6, -0.3] (171) |
| A's 3-for-1 (no Floor) | T2 | 95.5% [92.6, 98.4] | +0.0 [-1.4, 1.4] | +0.3 [-0.1, 0.6] (198) |
| A's 3-for-1 (no Floor) | T2 fallible 10 | 86.5% [81.8, 91.2] | -2.5 [-7.0, 2.0] | -1.5 [-3.4, 0.3] (173) |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 | 96.5% [93.9, 99.1] | +1.0 [-0.4, 2.4] | -0.1 [-0.4, 0.2] (198) |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 fallible 10 | 86.0% [81.2, 90.8] | -3.0 [-8.0, 2.0] | -3.5 [-5.7, -1.3] (170) |
| printed wilds (Duck shows a wild; no Floor) | T2 | 97.5% [95.3, 99.7] | +2.0 [-0.8, 4.8] | -0.0 [-0.7, 0.6] (197) |
| printed wilds (Duck shows a wild; no Floor) | T2 fallible 10 | 81.5% [76.1, 86.9] | -7.5 [-12.7, -2.3] | -0.3 [-2.6, 2.1] (163) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 |
|---|---|---|---|
| default (as written) | T2 | pass: zero-progress turns under 25% for every archetype (highest 21.9%) | pass: Floor under 15% of spends (9.2% [8.2, 10.3]) |
| default (as written) | T2 fallible 10 | FAIL: zero-progress turns under 25% for every archetype (highest 30.3%) | pass: Floor under 15% of spends (13.1% [12.0, 14.2]) |
| no Floor | T2 | pass: zero-progress turns under 25% for every archetype (highest 22.1%) | pass: Floor under 15% of spends (0.0% [0.0, 0.0]) |
| no Floor | T2 fallible 10 | FAIL: zero-progress turns under 25% for every archetype (highest 31.7%) | pass: Floor under 15% of spends (0.0% [0.0, 0.0]) |
| A's 3-for-1 (no Floor) | T2 | pass: zero-progress turns under 25% for every archetype (highest 22.0%) | pass: Floor under 15% of spends (9.5% [8.5, 10.5]) |
| A's 3-for-1 (no Floor) | T2 fallible 10 | FAIL: zero-progress turns under 25% for every archetype (highest 30.9%) | pass: Floor under 15% of spends (10.3% [9.3, 11.3]) |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 | pass: zero-progress turns under 25% for every archetype (highest 22.0%) | pass: Floor under 15% of spends (7.1% [6.2, 7.9]) |
| C's pay 2 energy (Floor at 1 spent card for 2 energy) | T2 fallible 10 | FAIL: zero-progress turns under 25% for every archetype (highest 30.5%) | pass: Floor under 15% of spends (5.9% [5.0, 6.7]) |
| printed wilds (Duck shows a wild; no Floor) | T2 | pass: zero-progress turns under 25% for every archetype (highest 20.8%) | pass: Floor under 15% of spends (0.0% [0.0, 0.0]) |
| printed wilds (Duck shows a wild; no Floor) | T2 fallible 10 | FAIL: zero-progress turns under 25% for every archetype (highest 30.6%) | pass: Floor under 15% of spends (0.0% [0.0, 0.0]) |

Arms that look better than the default: none.
<!-- /dev:4 -->

## Fork 6: Extra spends, Heat

Default as written. Alternatives: each one step weaker, played as every increase to the spend limit 1 smaller (Grease Palm, Double Shift, Case Board and the relics that raise it) and Heat 1 turn later. Threshold: Act 2 cases closed in 1 turn under 5%, and deaths with Heat active before the target length under 10% of deaths. Act 2 does not exist yet, so both are read on Act 1.

**One-turn closes fail on Act 1** (measured): 8.9% [7.5, 10.4] of encounters under T2 and 7.9% under the weaker policy, all in normal cases. Two cases make two thirds of them: the Jungle under the Viaduct (49 of 198) and Chalk on the Water Tower (48 of 124). Without them it is 3.6% (45 of 1,267) under T2 and 3.0% under the weaker policy. Weaker extra spends lower it by 1.3 points [0.6, 1.9] under T2 and 0.7 [0.1, 1.3] under the weaker policy; only 2.6% of turns end with a spend limit above 2, so the extra spends reach few turns. Heat a turn later changes it by 0.2 points or less.

**No death came from Heat on schedule** (measured). Every one of the 31 deaths came on or after its case's Heat turn, but none within the case's turns to close: the earliest elite death was turn 10 (target 6) and the earliest boss death turn 11 (target 10) under the weaker policy, and turns 18 and 21 under T2. These are the stalled fights Heat is for. Read literally, "deaths with Heat active" is 100% of deaths, since only a long fight kills.

No arm looked better than the default, so none went to confirm.

**Recommendation: keep both** (inferred). The one-turn closes are two cases' sizes, not the extra spends or Heat; the Jungle and the Water Tower are content for the balance of Act 1's early cases (section 3.3 asks 4 to 7 symbols in the first three cases), and the fork's own measure waits for Act 2.

<!-- dev:6 -->
### On dev[0..200)

Act 2 does not exist yet, so the one-turn measure is taken on Act 1's cases: encounters won on turn 1, per encounter played. A Heat death is a death on or after the case's Heat turn as played. The threshold's "Heat active before the target length" is read as a Heat death no later than section 3.3's upper turns to close (normal 3, elite 6, boss 10), the deaths Heat causes on schedule rather than in a stalled fight. The earliest death turn is per tier.

| Arm | Policy | Closed in 1 turn | minus default (points) | normal % | elite % | boss % | Deaths | On or after Heat (share) | Heat death within the target length (share) | Earliest death turn | Turns ending with a spend limit above the tuning's |
|---|---|---|---|---|---|---|---|---|---|---|---|
| default (as written) | T2 | 8.9% [7.5, 10.4] |  | 13.5 | 0.0 | 0.0 | 9 | 9 (100% [70, 100]) | 0 (0% [0, 30]) | elite 18, boss 21 | 2.6% [1.6, 3.7] |
| default (as written) | T2 fallible 10 | 7.9% [6.4, 9.4] |  | 11.5 | 0.0 | 0.0 | 22 | 22 (100% [85, 100]) | 0 (0% [0, 15]) | elite 10, boss 11 | 1.9% [1.1, 2.7] |
| extra spends 1 weaker | T2 | 7.7% [6.3, 9.1] | -1.3 [-1.9, -0.6] | 11.6 | 0.0 | 0.0 | 9 | 9 (100% [70, 100]) | 0 (0% [0, 30]) | elite 18, boss 21 | 0.2% [-0.1, 0.4] |
| extra spends 1 weaker | T2 fallible 10 | 7.1% [5.7, 8.6] | -0.7 [-1.3, -0.1] | 10.5 | 0.0 | 0.0 | 20 | 20 (100% [84, 100]) | 0 (0% [0, 16]) | elite 10, boss 11 | 0.1% [-0.1, 0.4] |
| Heat 1 turn later | T2 | 8.8% [7.3, 10.2] | -0.2 [-0.3, 0.0] | 13.2 | 0.0 | 0.0 | 8 | 8 (100% [68, 100]) | 0 (0% [0, 32]) | elite 22, boss 22 | 2.6% [1.6, 3.6] |
| Heat 1 turn later | T2 fallible 10 | 8.3% [6.8, 9.8] | +0.4 [-0.2, 1.1] | 12.2 | 0.0 | 0.0 | 18 | 18 (100% [82, 100]) | 0 (0% [0, 18]) | elite 10, boss 18 | 1.9% [1.1, 2.7] |

**Which cases close in 1 turn** (default, natural deck): closes in 1 turn / played; the last column is the share of all one-turn closes the top two cases make.

| Policy | Cases | Top two |
|---|---|---|
| T2 | the_jungle_under_the_viaduct 49/198, chalk_on_the_water_tower 48/124, wine_cellar 13/118, somebodys_been_in_her_room 9/66, smoke_over_tar_street 6/101, ninth_street_shakedown 5/147, the_gray_homburg 4/29, sorkin_writes_everything_down 4/45, closing_time_at_the_anchor 1/58, ashworth_study 1/23, a_clean_pair_of_hands 1/4, shell_game_act1 1/1 | 68% |
| T2 fallible 10 | chalk_on_the_water_tower 44/117, the_jungle_under_the_viaduct 39/190, wine_cellar 10/115, somebodys_been_in_her_room 9/66, smoke_over_tar_street 5/96, sorkin_writes_everything_down 4/50, ninth_street_shakedown 3/144, the_gray_homburg 2/27, closing_time_at_the_anchor 1/59, ashworth_study 1/24, a_clean_pair_of_hands 1/6, shell_game_act1 1/1 | 69% |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 95.5% [92.6, 98.4] |  |  |
| default (as written) | T2 fallible 10 | 89.0% [84.7, 93.3] |  |  |
| extra spends 1 weaker | T2 | 95.5% [92.6, 98.4] | +0.0 [0.0, 0.0] | +0.1 [-0.1, 0.3] (198) |
| extra spends 1 weaker | T2 fallible 10 | 90.0% [85.8, 94.2] | +1.0 [-0.4, 2.4] | +0.1 [-0.2, 0.4] (182) |
| Heat 1 turn later | T2 | 96.0% [93.3, 98.7] | +0.5 [-1.7, 2.7] | -0.2 [-0.5, 0.2] (198) |
| Heat 1 turn later | T2 fallible 10 | 91.0% [87.0, 95.0] | +2.0 [-1.4, 5.4] | -0.4 [-1.8, 1.0] (178) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 |
|---|---|---|---|
| default (as written) | T2 | FAIL: one-turn closes under 5% (8.9% [7.5, 10.4]) | pass: Heat deaths before the target length under 10% of deaths (0 of 9) |
| default (as written) | T2 fallible 10 | FAIL: one-turn closes under 5% (7.9% [6.4, 9.4]) | pass: Heat deaths before the target length under 10% of deaths (0 of 22) |
| extra spends 1 weaker | T2 | FAIL: one-turn closes under 5% (7.7% [6.3, 9.1]) | pass: Heat deaths before the target length under 10% of deaths (0 of 9) |
| extra spends 1 weaker | T2 fallible 10 | FAIL: one-turn closes under 5% (7.1% [5.7, 8.6]) | pass: Heat deaths before the target length under 10% of deaths (0 of 20) |
| Heat 1 turn later | T2 | FAIL: one-turn closes under 5% (8.8% [7.3, 10.2]) | pass: Heat deaths before the target length under 10% of deaths (0 of 8) |
| Heat 1 turn later | T2 fallible 10 | FAIL: one-turn closes under 5% (8.3% [6.8, 9.8]) | pass: Heat deaths before the target length under 10% of deaths (0 of 18) |

Arms that look better than the default: none.
<!-- /dev:6 -->

## Fork 7: Elite and boss length

Default section 3.3's sizes. Alternatives: smaller cases or HP, played as elite and boss HP at 80%, and every elite and boss case's largest symbol step 1 smaller. Threshold: median turns with real decks, elites 5 to 6 and bosses 8 to 10.

**The default clears it under T2** (measured): elites take a median 6 turns (interquartile 5 to 7), bosses 8 (7 to 8). The weaker policy takes 8 on elites (6 to 10), over the band, and 10 on bosses. HP at 80% shortens both by a turn and wins 4.5 points more under T2 [1.6, 7.4], but puts T2's bosses at 7, under the band. One symbol fewer moves only T2's boss median, by a turn [-1.0, 0.0]. On the confirm pool the default's medians were the same (6 and 8 under T2, 8 and 10 under the weaker policy), and HP at 80% won 5.5 points more under the weaker policy [1.8, 9.2] and none more under T2 [-2.0, 2.0] (measured).

**Recommendation: keep section 3.3's sizes for now** (measured for T2): the default is the only arm inside both bands for T2. Section 3.3 sets turns as newcomer targets, and which rung of the skill dial plays like a newcomer waits for review stop 2's human runs (BRIEF section 6). If the newcomer plays like epsilon 10, elites run 2 turns long; the weaker policy's elite length follows the elites' HP, not the case size (inferred: HP at 80% shortens it by a turn, one symbol fewer does not), so elite HP is the number to move then, and only elite HP, since the same cut puts T2's bosses under 8.

<!-- dev:7 -->
### On dev[0..200)

Median turns of every encounter played (won or lost) by tier, with a 95% bootstrap interval over runs, the interquartile range and the number of encounters; for an arm, the median minus the default's on the same seeds. Deaths: deaths/played in elite and in boss cases.

| Arm | Policy | Normal | Elite | Boss | Deaths (elite, boss) |
|---|---|---|---|---|---|
| default (as written) | T2 | 2.0 [2.0, 2.0]; IQR 2-3; n 1055 | 6.0 [6.0, 6.0]; IQR 5-7; n 336 | 8.0 [7.0, 8.0]; IQR 7-8; n 198 | 2/336, 7/198 |
| default (as written) | T2 fallible 10 | 3.0 [2.0, 3.0]; IQR 2-3; n 1039 | 8.0 [8.0, 8.0]; IQR 6-10; n 302 | 10.0 [10.0, 11.0]; IQR 9-12; n 183 | 17/302, 5/183 |
| elite and boss HP x0.8 | T2 | 2.0 [2.0, 2.0]; IQR 2-3; n 1061; minus default +0.0 [0.0, 0.0] | 5.0 [5.0, 6.0]; IQR 4-6; n 339; minus default -1.0 [-1.0, 0.0] | 7.0 [6.0, 7.0]; IQR 6-7; n 200; minus default -1.0 [-2.0, 0.0] | 0/339, 0/200 |
| elite and boss HP x0.8 | T2 fallible 10 | 2.0 [2.0, 3.0]; IQR 2-3; n 1033; minus default -1.0 [-1.0, 1.0] | 7.0 [6.0, 7.0]; IQR 5-8; n 316; minus default -1.0 [-2.0, -1.0] | 9.0 [8.0, 9.0]; IQR 7-10; n 188; minus default -1.0 [-2.0, -1.0] | 12/316, 3/188 |
| elite and boss largest symbol step -1 | T2 | 2.0 [2.0, 2.0]; IQR 2-3; n 1055; minus default +0.0 [0.0, 0.0] | 6.0 [6.0, 6.0]; IQR 5-7; n 339; minus default +0.0 [0.0, 0.0] | 7.0 [7.0, 8.0]; IQR 6-8; n 198; minus default -1.0 [-1.0, 0.0] | 2/339, 3/198 |
| elite and boss largest symbol step -1 | T2 fallible 10 | 2.0 [2.0, 3.0]; IQR 2-3; n 1021; minus default -1.0 [-1.0, 0.0] | 8.0 [8.0, 8.0]; IQR 6-10; n 307; minus default +0.0 [0.0, 0.0] | 10.0 [9.0, 10.0]; IQR 8-11; n 180; minus default +0.0 [-1.0, 0.0] | 18/307, 5/180 |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 95.5% [92.6, 98.4] |  |  |
| default (as written) | T2 fallible 10 | 89.0% [84.7, 93.3] |  |  |
| elite and boss HP x0.8 | T2 | 100.0% [100.0, 100.0] | +4.5 [1.6, 7.4] | +0.5 [0.0, 1.0] (198) |
| elite and boss HP x0.8 | T2 fallible 10 | 92.5% [88.8, 96.2] | +3.5 [-1.2, 8.2] | +4.2 [2.2, 6.3] (173) |
| elite and boss largest symbol step -1 | T2 | 97.5% [95.3, 99.7] | +2.0 [-0.4, 4.4] | +0.1 [-0.5, 0.7] (197) |
| elite and boss largest symbol step -1 | T2 fallible 10 | 87.5% [82.9, 92.1] | -1.5 [-6.6, 3.6] | -0.7 [-2.9, 1.5] (169) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 |
|---|---|---|---|
| default (as written) | T2 | pass: elite median 5-6 turns (6.0) | pass: boss median 8-10 turns (8.0) |
| default (as written) | T2 fallible 10 | FAIL: elite median 5-6 turns (8.0) | pass: boss median 8-10 turns (10.0) |
| elite and boss HP x0.8 | T2 | pass: elite median 5-6 turns (5.0) | FAIL: boss median 8-10 turns (7.0) |
| elite and boss HP x0.8 | T2 fallible 10 | FAIL: elite median 5-6 turns (7.0) | pass: boss median 8-10 turns (9.0) |
| elite and boss largest symbol step -1 | T2 | pass: elite median 5-6 turns (6.0) | FAIL: boss median 8-10 turns (7.0) |
| elite and boss largest symbol step -1 | T2 fallible 10 | FAIL: elite median 5-6 turns (8.0) | pass: boss median 8-10 turns (10.0) |

Arms that look better than the default: ebHp.
<!-- /dev:7 -->

<!-- confirm:7 -->
### On confirm[0..200), the default and the arms that looked better on dev

Median turns of every encounter played (won or lost) by tier, with a 95% bootstrap interval over runs, the interquartile range and the number of encounters; for an arm, the median minus the default's on the same seeds. Deaths: deaths/played in elite and in boss cases.

| Arm | Policy | Normal | Elite | Boss | Deaths (elite, boss) |
|---|---|---|---|---|---|
| default (as written) | T2 | 2.0 [2.0, 2.0]; IQR 2-3; n 1054 | 6.0 [6.0, 6.0]; IQR 5-7; n 343 | 8.0 [7.0, 8.0]; IQR 7-8; n 199 | 1/343, 4/199 |
| default (as written) | T2 fallible 10 | 3.0 [2.0, 3.0]; IQR 2-3; n 1037 | 8.0 [7.0, 8.0]; IQR 6-10; n 303 | 10.0 [10.0, 11.0]; IQR 9-12; n 186 | 13/303, 7/186 |
| elite and boss HP x0.8 | T2 | 2.0 [2.0, 2.0]; IQR 2-3; n 1057; minus default +0.0 [0.0, 0.0] | 5.0 [5.0, 6.0]; IQR 4-6; n 343; minus default -1.0 [-1.0, 0.0] | 7.0 [6.0, 7.0]; IQR 6-8; n 200; minus default -1.0 [-1.0, 0.0] | 0/343, 5/200 |
| elite and boss HP x0.8 | T2 fallible 10 | 3.0 [2.0, 3.0]; IQR 2-3; n 1055; minus default +0.0 [-1.0, 1.0] | 7.0 [6.0, 7.0]; IQR 5-8; n 322; minus default -1.0 [-2.0, 0.0] | 9.0 [8.0, 9.0]; IQR 8-10; n 195; minus default -1.0 [-2.0, -1.0] | 5/322, 5/195 |

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 97.5% [95.3, 99.7] |  |  |
| default (as written) | T2 fallible 10 | 89.5% [85.2, 93.8] |  |  |
| elite and boss HP x0.8 | T2 | 97.5% [95.3, 99.7] | +0.0 [-2.0, 2.0] | +0.6 [0.2, 1.1] (198) |
| elite and boss HP x0.8 | T2 fallible 10 | 95.0% [92.0, 98.0] | +5.5 [1.8, 9.2] | +5.4 [3.4, 7.4] (181) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 |
|---|---|---|---|
| default (as written) | T2 | pass: elite median 5-6 turns (6.0) | pass: boss median 8-10 turns (8.0) |
| default (as written) | T2 fallible 10 | FAIL: elite median 5-6 turns (8.0) | pass: boss median 8-10 turns (10.0) |
| elite and boss HP x0.8 | T2 | pass: elite median 5-6 turns (5.0) | FAIL: boss median 8-10 turns (7.0) |
| elite and boss HP x0.8 | T2 fallible 10 | FAIL: elite median 5-6 turns (7.0) | pass: boss median 8-10 turns (9.0) |

Arms that look better than the default: ebHp.
<!-- /confirm:7 -->

## Fork 8: Pairs

Default pairs on. Alternative: off (no drawn card is ever Paired, and nothing makes one Paired). Threshold: the play rate of "Paired:" cards when Paired; under 50% means dead, cut first (section 10).

**The default clears it, read per Paired instance** (measured). Each time a "Paired:" card becomes Paired, it counts once when it leaves the hand. T2 plays it in 53.4% [49.4, 57.3] of instances in the natural deck, just over the line with an interval that reaches below it, and 58.7% [55.1, 62.3] in the key deck; the weaker policy in 62.8% and 70.0%. Read per turn, counting the card at every end of turn it sits Paired, T2's rate is 43.8% and 41.1%, under the line, because three of the seven cards are Pocket cards that are kept Paired from turn to turn and count again each time. The per-instance reading is the one that asks whether the text is used; the per-turn one counts holding a card as not using it.

**Pairing changes what T2 does with these cards** (measured): per turn it plays them 43.8% of the time while Paired and 21.9% while not (the weaker policy 56.6% and 48.6%). Turning pairs off moves no win rate measurably: +2.0 [-0.8, 4.8] under T2 and -4.0 [-8.8, 0.8] under the weaker policy, whose HP at the boss changes by -2.0 [-4.4, 0.4]; in the key deck +0.5 and -2.5 [-8.0, 3.0].

**Per card** (measured, T2, natural and key decks): Pick the Lock is played in 93 to 100% of its Paired instances, Ace in the Hole 83 to 84%, Double Cross 68 to 69%, Squeeze 57 to 60%, Inside Man 41 to 47%. Marked Bill is played 32% and spent 64 to 68%, which is its use: its Spent: text draws next turn. **Sleeve Card** is played in 20 to 28% of its Paired instances and spent in 71 to 80%: its "Paired: gain 8 Block instead" is the one text the bots seldom use.

No arm looked better than the default, so none went to confirm.

**Recommendation: keep pairs** (measured above the line per instance, and pairing doubles its cards' play rate under T2). If the maintainer wants the per-turn reading instead, the line fails under T2, and the fix is a card, not the mechanic: Sleeve Card's Paired bonus is too small to beat spending a Pocket card that has already sat a turn (inferred). Section 10 still puts pairs first to cut under overload; this measurement says they are not dead.

<!-- dev:8 -->
### On dev[0..200)

A "Paired:" card is one whose text prints "Paired:": Pick the Lock, Inside Man, Sleeve Card, Ace in the Hole, Marked Bill, Double Cross and Squeeze (the middle three are Pocket cards). The threshold's rate is per instance: each time such a card becomes Paired it counts once, when it leaves the hand, as played, spent or discarded; a Pocket card kept Paired into the next turn is still the same instance, and one in hand when the encounter ends is left out. The per-turn reading counts the card once at every end of turn it sits Paired in hand (so a kept Pocket card counts again), and the last column is the same per-turn rate while not Paired.

| Arm | Policy | Deck | Played when Paired, per instance (instances) | Spent / discarded when Paired | Played when Paired, per turn | Played when not Paired, per turn |
|---|---|---|---|---|---|---|
| default (as written) | T2 | natural | 53.4% [49.4, 57.3] (682) | 27.1% / 19.5% | 43.8% [40.3, 47.3] | 21.9% [15.5, 28.2] |
| default (as written) | T2 | key deck | 58.7% [55.1, 62.3] (1387) | 27.3% / 14.1% | 41.1% [37.3, 44.9] | 31.6% [25.6, 37.7] |
| default (as written) | T2 fallible 10 | natural | 62.8% [59.4, 66.2] (769) | 21.6% / 15.6% | 56.6% [53.3, 59.9] | 48.6% [42.0, 55.2] |
| default (as written) | T2 fallible 10 | key deck | 70.0% [67.6, 72.3] (1811) | 18.2% / 11.8% | 58.3% [55.8, 60.8] | 54.2% [50.3, 58.1] |
| pairs off | T2 | natural | - | - | - | 23.3% [19.8, 26.7] |
| pairs off | T2 | key deck | - | - | - | 24.9% [21.8, 27.9] |
| pairs off | T2 fallible 10 | natural | - | - | - | 45.7% [42.1, 49.2] |
| pairs off | T2 fallible 10 | key deck | - | - | - | 51.8% [49.2, 54.4] |

**Per card** (default arm): each card's Paired instances by how they ended.

| Policy | Deck | Cards |
|---|---|---|
| T2 | natural | ace_in_the_hole 83% played, 17% spent (29); double_cross 68% played, 16% spent (134); inside_man 41% played, 29% spent (277); marked_bill 32% played, 64% spent (28); pick_the_lock 100% played, 0% spent (22); sleeve_card 20% played, 80% spent (25); squeeze 60% played, 25% spent (167) |
| T2 | key deck | ace_in_the_hole 84% played, 16% spent (135); double_cross 69% played, 16% spent (151); inside_man 47% played, 23% spent (428); marked_bill 32% played, 68% spent (104); pick_the_lock 93% played, 0% spent (227); sleeve_card 28% played, 71% spent (154); squeeze 57% played, 28% spent (188) |
| T2 fallible 10 | natural | ace_in_the_hole 79% played, 21% spent (42); double_cross 57% played, 19% spent (159); inside_man 69% played, 16% spent (325); marked_bill 44% played, 56% spent (32); pick_the_lock 71% played, 12% spent (17); sleeve_card 57% played, 43% spent (47); squeeze 55% played, 24% spent (147) |
| T2 fallible 10 | key deck | ace_in_the_hole 81% played, 19% spent (165); double_cross 63% played, 16% spent (188); inside_man 70% played, 15% spent (554); marked_bill 58% played, 42% spent (95); pick_the_lock 77% played, 5% spent (292); sleeve_card 74% played, 26% spent (304); squeeze 58% played, 23% spent (213) |

**Pairs off against on**

| Arm | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 95.5% [92.6, 98.4] |  |  |
| default (as written) | T2 fallible 10 | 89.0% [84.7, 93.3] |  |  |
| pairs off | T2 | 97.5% [95.3, 99.7] | +2.0 [-0.8, 4.8] | +0.4 [-0.2, 0.9] (197) |
| pairs off | T2 fallible 10 | 85.0% [80.0, 90.0] | -4.0 [-8.8, 0.8] | -2.0 [-4.4, 0.4] (165) |

| Arm (key deck) | Policy | Act 1 won | Won, minus default (points) | HP as the boss starts, minus default (pairs) |
|---|---|---|---|---|
| default (as written) | T2 | 99.0% [97.6, 100.0] |  |  |
| default (as written) | T2 fallible 10 | 91.0% [87.0, 95.0] |  |  |
| pairs off | T2 | 99.5% [98.5, 100.0] | +0.5 [-1.2, 2.2] | +0.1 [-0.5, 0.6] (198) |
| pairs off | T2 fallible 10 | 88.5% [84.1, 92.9] | -2.5 [-8.0, 3.0] | -1.7 [-4.4, 1.0] (172) |

**Thresholds**

| Arm | Policy | Threshold 1 | Threshold 2 |
|---|---|---|---|
| default (as written) | T2 | pass: "Paired:" cards played when Paired, 50%+ (natural) (53.4% [49.4, 57.3]) | pass: "Paired:" cards played when Paired, 50%+ (key deck) (58.7% [55.1, 62.3]) |
| default (as written) | T2 fallible 10 | pass: "Paired:" cards played when Paired, 50%+ (natural) (62.8% [59.4, 66.2]) | pass: "Paired:" cards played when Paired, 50%+ (key deck) (70.0% [67.6, 72.3]) |

Arms that look better than the default: none.
<!-- /dev:8 -->

## Limits

- Act 1 only, Regular only. Forks 2 and 6 name Act 2 in their measures, and an Act 1 won 95% of the time hides win-rate effects under about 4 points.
- Two policies, both T2. A human newcomer is not among them; the skill dial's epsilon 10 is a stand-in.
- Archetype forcing is partial (see above), so the per-archetype lines are read on decks about one third of their archetype.
- The 3-for-1 and paid filing are close readings of the drafts, not the drafts' whole systems (A's filing had no spend limit and Hunch at 3; C filed one card a turn).
