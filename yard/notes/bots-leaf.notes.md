# bots-leaf notes (blind spots 1-3: the fight search and its evaluation)

Owner of this file: the bots-leaf run. Appended as work goes; continue from here.

Task: (1) a Habit in play has value; (2) Stalling and arrivals: the search sees what an empty board and an unfilled step cost over the turns ahead; (3) statuses, draw and the bill measured and refit only where off. Then the whole picture against 954bee49 at expert, mid and newcomer.

## 2026-12-03 17:28 start

- Branch yard-bots at c1f32253 (the tools step done). Load 18-37.
- Read: worker.md, poteto SKILL.md, act1-diagnosis-sim.md (all), act1-diagnosis-content.md (s1-3), balance-bots.notes.md, fixes-check.md, bots-tools.notes.md, the main line's act1-diagnosis.notes.md (Batch 2: ja/jb/wav are Stalling artifacts).

## 17:30-17:50 setup, reproduction, first root causes

- Base for every comparison: c1f32253 (this branch's head before my work) exported with `git archive` to scratch `leaf/basec1/yard` (node_modules linked to yard-bots'). It plays as 954bee49 does: the only bot-path change since 954bee49 is planKey's `r${missesLeft ?? ""}`, which reads "r" under the default reelMisses (bots-tools: 20 of 20 identical fight rows). Scratch tools in `leaf/` (fights.sh, runs.sh, trace.ts, habitfix.ts, arms.json = the refuter's Batch 2 overrides, copied from scratch m1/arms-b2.json).
- Mistake, mine, recorded: I first exported into the shared scratch `base/` (an old copy from 08:53, not mine) and overwrote its tracked files; and my `ln -s` there hit a pre-existing self-link `node_modules/node_modules` in the main line's node_modules, which I then deleted by mistake and restored at once (same target). Nothing else in the main line was touched.
- Base batch (chain-b1, base code): ja/jb/wav at three skills dev[0..100), habits prefer-all at T2 and mid dev[0..300), dev[0..500) and confirm[0..200) at expert/mid/newcomer.
- Reproduced ja at T2 (measured, base): the Jungle 32 deaths of 100, Stalling 26.9 HP a fight (refuter: 30 of 100).
- Root cause of the Jungle stall (trace, dev index 4 under ja): T2 placed 1 of Dot's bedroll's 2 and ended every turn spending nothing; filling brings a Yard Bull (16 HP) and a Goon (14 HP), which the leaf priced at -(0.6 HP + 4) each = -26 the moment they arrive, against +14 for the step. Not foresight: the leaf priced enemies the case will certainly bring at zero until they came.
- Root cause of T2's boss deaths (trace, dev index 14, Sorkin's Vault, base): from turn 9 the Ragman stood at 6 HP with "Defeat the Ragman" current, and T2 never killed him. He carried Shaken 27, Exposed 7, Grit 5: the leaf's flat status weights (+2 a stack of Exposed or Shaken) held +60 on him, so the Jab that killed him scored 37 below the best plan (105.3 against 142.2 on turn 12). T2 kept stacking Sweet Talk and Get Under His Skin on him. This is blind spot 3 (statuses over-valued), not Stalling foresight: the diagnosis's inference ("the leaf will not empty the board") was wrong about the cause. Rules 74-76: Exposed and Shaken change a hit by a factor whatever their stacks and lose one a turn, so stacks past the enemy's life do nothing.
- Fixes written (packages/sim/src/eval.ts, turn-search.ts):
  - a pace read from the deck and the rules (damage a turn = mean card damage x draw x 0.6 played; symbols a turn = spend limit x 1.25), and caseTurnsLeft (each step's soonest way at that pace);
  - enemy Exposed, Shaken and Bleeding count only up to the enemy's life at that pace;
  - an unfilled step's on-fill summons count as enemies on the board;
  - a Habit in hand at the root is tried by a probe (end the turn, then G1 plays the next turn twice from one draw, with and without it, on 3 samples) and is worth its case-progress difference over the turns symbols count for plus the rest over every turn left; a loss elsewhere that buys case progress (Old Partner holding an energy) is paid only on symbol turns. Passed to every leaf of the search as a LeafContext.
- First readings (fixtures, measured): Big Sal turn 1, the starter deck plus a Habit: Filing System 37.6 (4 a turn over 9.4 turns), Con Artist 25.1, Double Dealing 13.0, the Long Con 15.7, Old Partner 4.4, Mind Palace 5.6, Night Shift -0.7, Mean Drunk / Bad Temper / Master Plan / Eureka / Train of Thought 0 (nothing in a starter deck feeds them). Ninth Street (2 turns left): every Habit 0-2.7. T2 now plays Con Artist, Filing System (after Snoop) and Double Dealing on Big Sal's turn 1. ja trace: fills Dot's bedroll on turn 2, wins at 70 HP; the boss trace (dev 14) is won.

## 17:50-18:05 tests, commits, base readings

- packages/sim/test/leaf.test.ts: 5 behaviour tests through observe and step (Filing System and Con Artist played on Big Sal's turn 1; the Habit that closes the case is spent, not played; Dot's bedroll filled under ja; the 6 HP Ragman killed). On base code (basec1) 4 of 5 fail, the closing-turn guard passes (measured); on the fix all 5 pass. search.test's brute force now reads the root's LeafContext too. Committed 4a64805f.
- --relic id (Overrides.relics; newRun's setup) for the Rosa's Tab arms; test in skills.test.ts. Committed 837f54e9. Scratch copies: v1 = 4a64805f, v1r = 837f54e9, baser = c1f32253 + the relic patch.
- Base stalling arms, dev[0..100) (measured; Stalling and enemy damage are HP a fight in the case named):
```
b      expert   ja  won  68/100  the_jungle_under_the_viadu fights 100 deaths 32 HP  27.0 Stalling 26.94 enemies+Heat  0.25 turns 5.0
b      expert   jb  won  72/100  the_jungle_under_the_viadu fights 100 deaths 27 HP  26.1 Stalling 26.30 enemies+Heat  0.06 turns 5.0
b      expert   wav won  99/100  chalk_on_the_water_tower   fights  63 deaths  0 HP  -0.2 Stalling  0.00 enemies+Heat  0.00 turns 3
b      expert   wav won  99/100  somebodys_been_in_her_room fights  36 deaths  0 HP   0.2 Stalling  0.00 enemies+Heat  0.17 turns 4.0
b      expert   wav won  99/100  closing_time_at_the_anchor fights  22 deaths  0 HP   6.1 Stalling  5.64 enemies+Heat  0.45 turns 2.0
b      mid      ja  won  73/100  the_jungle_under_the_viadu fights  97 deaths 18 HP  24.7 Stalling 24.39 enemies+Heat  0.49 turns 6
b      mid      jb  won  78/100  the_jungle_under_the_viadu fights  97 deaths 15 HP  23.8 Stalling 23.95 enemies+Heat  0.06 turns 6
b      mid      wav won  91/100  chalk_on_the_water_tower   fights  61 deaths  0 HP   0.3 Stalling  0.07 enemies+Heat  0.46 turns 3
b      mid      wav won  91/100  somebodys_been_in_her_room fights  36 deaths  0 HP   2.3 Stalling  1.00 enemies+Heat  1.31 turns 5.0
b      mid      wav won  91/100  closing_time_at_the_anchor fights  25 deaths  1 HP  13.2 Stalling 12.52 enemies+Heat  0.72 turns 3
b      newcomer ja  won  73/100  the_jungle_under_the_viadu fights  90 deaths 13 HP  19.7 Stalling 19.37 enemies+Heat  0.49 turns 5.0
b      newcomer jb  won  76/100  the_jungle_under_the_viadu fights  90 deaths 11 HP  19.4 Stalling 19.36 enemies+Heat  0.20 turns 5.0
b      newcomer wav won  87/100  chalk_on_the_water_tower   fights  80 deaths  0 HP   1.1 Stalling  0.00 enemies+Heat  1.21 turns 3.0
b      newcomer wav won  87/100  somebodys_been_in_her_room fights  36 deaths  0 HP   0.7 Stalling  0.33 enemies+Heat  0.33 turns 4.0
b      newcomer wav won  87/100  closing_time_at_the_anchor fights  15 deaths  0 HP   3.5 Stalling  3.00 enemies+Heat  0.47 turns 3
```
- Base Habit play rates, every Habit preferred, dev[0..300) (measured; played/drawn):
```
habit                             b/expert                 b/mid
con_artist                  3/   76   3.9%       14/   76  18.4%
the_long_con                1/   47   2.1%        6/   53  11.3%
long_way_round             11/  265   4.2%       55/  217  25.3%
ahead_of_the_story          0/   80   0.0%       16/   72  22.2%
case_board                  2/   65   3.1%        9/   59  15.3%
old_partner                 3/   24  12.5%        4/   28  14.3%
night_shift                 2/  109   1.8%       18/   88  20.5%
mean_drunk                 45/  296  15.2%      100/  286  35.0%
bad_temper                  5/   41  12.2%       13/   45  28.9%
back_alley_rules           16/   70  22.9%       28/   55  50.9%
filing_system              17/  239   7.1%       62/  188  33.0%
train_of_thought           31/  363   8.5%      126/  313  40.3%
eureka                      4/   55   7.3%       20/   57  35.1%
mind_palace                 9/   83  10.8%       17/   90  18.9%
rainy_day_fund             26/  342   7.6%      112/  297  37.7%
master_plan                 1/   71   1.4%       16/   70  22.9%
double_dealing             19/   47  40.4%       14/   38  36.8%
the_fix_is_in               8/   90   8.9%       12/   70  17.1%
('b', 'expert') won 298 300 s/run 0.898
('b', 'mid') won 285 300 s/run 1.024
```

## 18:00 jb's second bull

- v1 at T2 (measured, dev[0..100)): ja the Jungle 0 deaths, Stalling 0.00, HP 0.6; wav: Stalling 0 everywhere, arrivals cost the Water Tower 0.2, the Room 1.8, the Anchor 0.9 HP a fight; jb: 0 deaths but Stalling 0.95 a fight, in 40 of 100 fights T2 still filled Dot's bedroll on turns 6-9. jb's fill also swaps the Scene's Quiet for "another bull, up to 2", which v1 did not price, so the fill still read as a bull's loss.
- Fix: fillArrivals also prices, once, the summons of an action an on-fill swapAction puts in (for the Scene, or an enemy type on the board). Read from the case's data like the summons. 30 seeds single thread (measured): Stalling fights 11 -> 0. Test "T2 fills Dot's bedroll once the Buzzards are gone, though the fill sets the Scene calling bulls" fails on v1, passes now. Committed 380d60ac.
- Not done, and why (inferred): a Stalling-foresight term (future Stalling over the turns left with an empty board). With the two leaf errors fixed the measured Stalling is gone in ja and wav, and such a term alone is one-sided: it would charge an empty board's future turns but not a live enemy's future hits, and so pay T2 to keep the last enemy alive past Heat, the boss stall again from the other side.
- Load rose to 65-78 (another project's processes) at 18:00; per-run times in these arms are not comparable to base's (base ran at load 15-35). A side-by-side timing comes at the end.

## 18:05 Habit play rates before and after (measured, every Habit preferred, dev[0..300), played/drawn; v1 = 4a64805f, which plays as 380d60ac does outside override arms)
```
habit                             b/expert                 b/mid             v1/expert                v1/mid
con_artist                  3/   76   3.9%       14/   76  18.4%       15/   54  27.8%       22/   69  31.9%
the_long_con                1/   47   2.1%        6/   53  11.3%        9/   36  25.0%        9/   35  25.7%
long_way_round             11/  265   4.2%       55/  217  25.3%       18/  242   7.4%       51/  230  22.2%
ahead_of_the_story          0/   80   0.0%       16/   72  22.2%        1/   79   1.3%       12/   69  17.4%
case_board                  2/   65   3.1%        9/   59  15.3%        2/   65   3.1%       16/   69  23.2%
old_partner                 3/   24  12.5%        4/   28  14.3%        6/   20  30.0%        6/   26  23.1%
night_shift                 2/  109   1.8%       18/   88  20.5%       15/   79  19.0%       21/   71  29.6%
mean_drunk                 45/  296  15.2%      100/  286  35.0%      104/  201  51.7%      116/  209  55.5%
bad_temper                  5/   41  12.2%       13/   45  28.9%        5/   45  11.1%       13/   48  27.1%
back_alley_rules           16/   70  22.9%       28/   55  50.9%       23/   48  47.9%       26/   39  66.7%
filing_system              17/  239   7.1%       62/  188  33.0%       54/  167  32.3%       75/  171  43.9%
train_of_thought           31/  363   8.5%      126/  313  40.3%       69/  320  21.6%      115/  308  37.3%
eureka                      4/   55   7.3%       20/   57  35.1%       10/   40  25.0%       18/   54  33.3%
mind_palace                 9/   83  10.8%       17/   90  18.9%       20/   68  29.4%       18/   63  28.6%
rainy_day_fund             26/  342   7.6%      112/  297  37.7%       68/  264  25.8%      118/  260  45.4%
master_plan                 1/   71   1.4%       16/   70  22.9%        3/   73   4.1%        8/   84   9.5%
double_dealing             19/   47  40.4%       14/   38  36.8%       20/   40  50.0%       20/   44  45.5%
the_fix_is_in               8/   90   8.9%       12/   70  17.1%       18/   55  32.7%       17/   58  29.3%
('b', 'expert') won 298 300 s/run 0.898
('b', 'mid') won 285 300 s/run 1.024
('v1', 'expert') won 300 300 s/run 1.537
('v1', 'mid') won 289 300 s/run 1.719

[exited with code 0]
```
- Still low at T2, and read as right (inferred from the cards and Act 1's content): Ahead of the Story and Case Board need a window, Master Plan needs Paired text or Matchbook, Bad Temper needs an enemy that applies a status to you (Act 1 Regular has almost none), Long Way Round draws 1 a scry. The probe gives each about 0 in a starter-like deck.
- s/run 0.90 -> 1.54 (T2) here is not a cost reading: base ran at load 15-30, v1 at 50-78, and these decks hold several Habits each.
- v1 stalling arms, dev[0..100) (measured):
```
v1     expert   ja  won 100/100  the_jungle_under_the_viadu fights 100 deaths  0 HP   0.6 Stalling  0.00 enemies+Heat  0.89 turns 3.0
v1     expert   jb  won 100/100  the_jungle_under_the_viadu fights 100 deaths  0 HP   0.7 Stalling  0.95 enemies+Heat  0.00 turns 4.0
v1     expert   wav won 100/100  chalk_on_the_water_tower   fights  63 deaths  0 HP   0.2 Stalling  0.00 enemies+Heat  0.22 turns 2
v1     expert   wav won 100/100  somebodys_been_in_her_room fights  36 deaths  0 HP   1.8 Stalling  0.00 enemies+Heat  1.81 turns 3.0
v1     expert   wav won 100/100  closing_time_at_the_anchor fights  21 deaths  0 HP   0.9 Stalling  0.00 enemies+Heat  0.90 turns 2
v1     mid      ja  won  97/100  the_jungle_under_the_viadu fights  97 deaths  0 HP   1.5 Stalling  0.01 enemies+Heat  1.78 turns 3
v1     mid      jb  won  95/100  the_jungle_under_the_viadu fights  97 deaths  0 HP   1.1 Stalling  1.35 enemies+Heat  0.04 turns 5
v1     mid      wav won  97/100  chalk_on_the_water_tower   fights  63 deaths  0 HP   0.6 Stalling  0.00 enemies+Heat  0.59 turns 3
v1     mid      wav won  97/100  somebodys_been_in_her_room fights  36 deaths  0 HP   2.7 Stalling  0.00 enemies+Heat  2.67 turns 3.0
v1     mid      wav won  97/100  closing_time_at_the_anchor fights  25 deaths  0 HP   2.9 Stalling  0.00 enemies+Heat  2.88 turns 3
v1     newcomer ja  won  92/100  the_jungle_under_the_viadu fights  93 deaths  0 HP   1.3 Stalling  0.00 enemies+Heat  1.39 turns 3
v1     newcomer jb  won  93/100  the_jungle_under_the_viadu fights  93 deaths  0 HP   1.0 Stalling  1.13 enemies+Heat  0.03 turns 4
v1     newcomer wav won  92/100  chalk_on_the_water_tower   fights  78 deaths  0 HP   2.6 Stalling  0.00 enemies+Heat  2.72 turns 3.0
v1     newcomer wav won  92/100  somebodys_been_in_her_room fights  36 deaths  0 HP   3.0 Stalling  0.00 enemies+Heat  2.97 turns 3.0
v1     newcomer wav won  92/100  closing_time_at_the_anchor fights  20 deaths  0 HP   3.5 Stalling  0.00 enemies+Heat  3.45 turns 3.0
```

## 18:30 blind spot 3, first arms (measured, T2, dev[0..300), each arm paired with its own code's unforced run on the seeds where the two runs differ; act damage = HP lost over the act's fights, a death counting the HP going in)

| arm | base c1f32253 | v1 (status cap) |
|---|---|---|
| Get Under His Skin in | +4.2 [+1.7, +6.8] (67 seeds) | +4.4 [+1.5, +7.3] (65) |
| Get Under His Skin out | -6.3 [-11.7, -0.8] (42; deaths 3 -> 0) | -1.7 [-4.4, +1.1] (41; 0 -> 0) |
| Make the Connection in | +3.6 [+0.6, +6.5] (82) | +3.2 [+0.9, +5.5] (84) |
| Make the Connection out | -5.5 [-10.8, -0.2] (42; deaths 2 -> 0) | -2.0 [-5.2, +1.2] (42; 0 -> 0) |
| Clear Your Head in | -1.3 [-7.5, +5.0] (26) | +0.8 [-1.5, +3.1] (27) |
| Clear Your Head out | -0.8 [-8.0, +6.4] (24) | -0.9 [-2.6, +0.8] (24) |
| Dig Up Dirt in | +8.0 [+2.1, +14.0] (22; deaths 0 -> 1) | +0.4 [-2.3, +3.0] (22) |
| Dig Up Dirt out | -6.8 [-16.9, +3.4] (17; deaths 2 -> 0) | +1.0 [-1.4, +3.4] (17) |

- Reading (inferred): the base's "better left" verdicts on both cards rode on boss deaths (the out arms remove 2-3 deaths each, the status-banking stalls); with the status cap the out arms sit inside zero. The in arms still cost 3-4 HP, but an in arm pays the slot: on each differing seed it gives up the card the scorer would have taken. So the in arms alone cannot say the leaf over-plays these cards. Next: sim:ab with the status weights lowered, unforced and forced in (chain-st).

- Dig Up Dirt (Shaken = the window's size, so big stacks) is cleared by the status cap. Clear Your Head is noise at both codes (24-27 seeds).

## 18:40 draws: a calibration probe (scratch leaf/optimism.ts, measured)

- For every player turn: the first search's best value against the last search's best value of the same turn (a later search knows what was drawn). Turns whose first plan draws (a chance plan) against the rest; T2 v2, dev[0..40), single thread:
  - chanceSamples 3 (today): chance turns +7.93 [5.93, 9.93] (692 turns); other turns 0.00 (507).
  - chanceSamples 8: +3.67 [1.78, 5.56] (671).
  - chanceSamples 3, chance value = mean - 1 standard error: +4.49 [2.43, 6.55] (652).
- Reading (inferred): the search values a draw on 3 samples and plays it whenever its samples come up lucky against plans valued exactly: a winner's curse, shrinking as 1/sqrt(samples) (7.9 x sqrt(3/8) = 4.8 against 3.7 measured). This is the first place draws go wrong, for every draw card, not a per-card weight. Knob added: --chance-shrink X (standard errors off the mean), default 0 until sim:ab picks it (committed cf869f06).

## 18:45 Rosa's Tab (measured, T2, held from the run's start with --relic, dev[0..300), every seed paired; "relief" is the leaf's bill relief for it, eval blurWild 3; "no relief" sets blurWild 0)

| arm | base c1f32253 | v1 |
|---|---|---|
| Rosa's Tab against no relic: act damage | +1.6 [+0.2, +2.9]; deaths 5 -> 5; Reeling 0.76% -> 1.67% of turns | +0.4 [-0.7, +1.5]; 0 -> 0; 0.79% -> 1.52% |
| Rosa's Tab without relief against no relic | +0.9 [-0.4, +2.2]; 5 -> 4; 0.76% -> 0.81% | +0.2 [-0.9, +1.2]; 0 -> 0; 0.79% -> 0.84% |
| relief against no relief | +0.6 [-0.3, +1.5]; 4 -> 5; 0.81% -> 1.67% | +0.2 [-0.3, +0.6]; 0 -> 0; 0.84% -> 1.52% |

- The relief does make T2 drink into Reeling about twice as often, which is what the maintainer's ruling asked of the relic ("their finder wants more booze"), and it costs no measurable HP: +0.2 [-0.3, +0.6] at v1, and no deaths. The diagnosis's "holders died twice as often" (27 seeds, base) does not reproduce here: 5 deaths against 5 over 300 seeds at base. No refit of the bill term.

## 18:45 jb with the swap priced (v2 = 380d60ac, measured, dev[0..100))
```
v2     expert   jb  won 100/100  the_jungle_under_the_viadu fights 100 deaths  0 HP   0.0 Stalling  0.00 enemies+Heat  0.31 turns 3.0
v2     mid      jb  won  97/100  the_jungle_under_the_viadu fights  97 deaths  0 HP   0.3 Stalling  0.00 enemies+Heat  0.57 turns 3
v2     newcomer jb  won  93/100  the_jungle_under_the_viadu fights  93 deaths  0 HP   0.6 Stalling  0.00 enemies+Heat  0.80 turns 3
```
- Stalling 0.00 at every skill (v1: 0.95 / 1.35 / 1.13).

## 18:55 status weights by sim:ab (v2 code, T2, dev, measured; act damage from the rows, last-fight HP is sim:ab's headline)

- enemyStatus.shaken 2 -> 1, dev[0..500): act damage +0.04 [-0.68, +0.77], last-fight HP +0.00 [-0.39, +0.39]. Nothing: Shaken is not off once capped.
- enemyStatus.exposed 2 -> 1, dev[0..500): act damage -1.02 [-1.58, -0.47], last-fight HP +0.46 [+0.14, +0.78], boss-start HP +0.18 [-0.02, +0.39]. Exposed is over-valued even capped. Next: 0.5 and 0, then the confirm pool.
- Get Under His Skin forced in, with Shaken and Exposed both at 1, dev[0..300): act damage -0.53 [-1.54, +0.47]. So most of the card's forced-in cost (+4.4) is the slot it takes, not the leaf playing it.
- T2 at v2 wins 500 of 500 on dev[0..500) (base 98%).

## 19:20 refit candidates on dev (v3 = cf869f06, T2, dev[0..500), measured)

- Exposed: 2 -> 1: act damage -1.02 [-1.58, -0.47]; -> 0.5: -1.33 [-1.98, -0.68], last-fight HP +0.53 [+0.15, +0.92]; -> 0: -1.28 [-1.99, -0.57], +0.41 [+0.00, +0.82]. 0.5 is the best point; 0 is no better, and Exposed does raise next turn's hits, so 0.5.
- Draws (chanceShrink): 0 -> 1: act damage -0.35 [-1.08, +0.38], last-fight HP +0.32 [-0.11, +0.74], boss-start HP +0.21 [-0.07, +0.50]; 0 -> 2: -0.50 [-1.36, +0.36], +0.13 [-0.35, +0.62], +0.32 [+0.06, +0.58]. Both lean the right way, neither is clear on dev; T2 has about 23 HP of act damage to save in Act 1.
- Load hit 280 at 19:15 (not mine); runs slowed, results unaffected (deterministic).
- Confirm pool next (chain-conf): Exposed 0.5 alone; shrink 1 on top; and mid with both.

## 19:35 confirm pool and the refits taken (v3 code with flags, sim:ab, confirm[0..400), measured)

- T2, Exposed 2 -> 0.5: act damage -1.22 [-1.93, -0.50], last-fight HP +0.54 [+0.17, +0.90], boss-start HP +0.25 [+0.03, +0.48]. Holds.
- T2, chanceShrink 0 -> 1 with Exposed 0.5: act damage -0.74 [-1.46, -0.02], last-fight HP +0.31 [-0.04, +0.66]. Holds in direction, just past zero on act damage.
- mid (fallible 10), both: act damage +1.30 [-0.83, +3.43], last-fight HP -0.99 [-2.88, +0.90], wins 372 -> 369. Inside zero, leaning the other way: the dial picks uniformly among plans within 10 of the best, so lowering draws and Exposed changes which plans it can pick, not only how well it plays. Read in the whole picture.
- Taken as defaults (committed 91f2160f): EVAL_WEIGHTS.enemyStatus.exposed 0.5; T2_DEFAULTS.chanceShrink 1. Shaken, the bill and the Rosa's Tab relief unchanged.
- Draw test (leaf.test.ts): 100 random noir turns; where T2's best plan draws, its value minus the same plan's 24-sample value averages 2.9 at shrink 1 and 6.6 at shrink 0 (fails on v3 as expected, "expected 6.635 to be less than 4.5"). 19-24 s.
- Final version for the whole picture: vf = 91f2160f. chain-all: dev[0..500) and confirm[0..200) at three skills, the stalling arms, Habit play rates, six Habits forced in on dev[0..700), and the side-by-side timing.
- vf_dev500_expert crashed at start (exit 132, SIGILL, no output) while the full test suite ran beside it; queued to rerun alone after chain-all.

## 19:50 final version vf = 91f2160f: stalling arms (measured, dev[0..100))
```
vf     expert   ja  won 100/100  the_jungle_under_the_viadu fights 100 deaths  0 HP   0.9 Stalling  0.00 enemies+Heat  1.12 turns 3.0
vf     expert   jb  won 100/100  the_jungle_under_the_viadu fights 100 deaths  0 HP  -0.0 Stalling  0.00 enemies+Heat  0.15 turns 3.0
vf     expert   wav won 100/100  chalk_on_the_water_tower   fights  62 deaths  0 HP   0.3 Stalling  0.00 enemies+Heat  0.32 turns 2.0
vf     expert   wav won 100/100  somebodys_been_in_her_room fights  36 deaths  0 HP   1.8 Stalling  0.00 enemies+Heat  1.83 turns 3.0
vf     expert   wav won 100/100  closing_time_at_the_anchor fights  22 deaths  0 HP   1.3 Stalling  0.00 enemies+Heat  1.32 turns 2.0
vf     mid      ja  won  97/100  the_jungle_under_the_viadu fights  98 deaths  0 HP   1.1 Stalling  0.00 enemies+Heat  1.46 turns 4.0
vf     mid      jb  won  96/100  the_jungle_under_the_viadu fights  98 deaths  0 HP   0.5 Stalling  0.00 enemies+Heat  0.78 turns 3.0
vf     mid      wav won 100/100  chalk_on_the_water_tower   fights  65 deaths  0 HP   0.5 Stalling  0.00 enemies+Heat  0.80 turns 3
vf     mid      wav won 100/100  somebodys_been_in_her_room fights  36 deaths  0 HP   3.1 Stalling  0.00 enemies+Heat  3.11 turns 3.0
vf     mid      wav won 100/100  closing_time_at_the_anchor fights  29 deaths  0 HP   3.3 Stalling  0.00 enemies+Heat  3.34 turns 3
vf     newcomer ja  won  94/100  the_jungle_under_the_viadu fights  95 deaths  0 HP   1.7 Stalling  0.00 enemies+Heat  1.85 turns 3
vf     newcomer jb  won  95/100  the_jungle_under_the_viadu fights  95 deaths  0 HP   0.4 Stalling  0.00 enemies+Heat  0.56 turns 3
vf     newcomer wav won  94/100  chalk_on_the_water_tower   fights  79 deaths  0 HP   2.2 Stalling  0.00 enemies+Heat  2.25 turns 3
vf     newcomer wav won  94/100  somebodys_been_in_her_room fights  36 deaths  0 HP   2.6 Stalling  0.00 enemies+Heat  2.56 turns 3.0
vf     newcomer wav won  94/100  closing_time_at_the_anchor fights  17 deaths  0 HP   1.8 Stalling  0.00 enemies+Heat  1.82 turns 3
```
- Stalling 0.00 HP a fight in every arm at every skill (base: ja 27.0 / 24.4 / 19.4, jb 26.3 / 24.0 / 19.4, the Anchor under wav 5.6 / 12.5 / 3.0 at expert / mid / newcomer).

## 19:55 Habit play rates, base against vf (measured, every Habit preferred, dev[0..300), played/drawn)
```
habit                             b/expert                 b/mid             vf/expert                vf/mid
con_artist                  3/   76   3.9%       14/   76  18.4%       14/   62  22.6%       15/   50  30.0%
the_long_con                1/   47   2.1%        6/   53  11.3%        9/   33  27.3%        7/   26  26.9%
long_way_round             11/  265   4.2%       55/  217  25.3%       27/  240  11.2%       61/  213  28.6%
ahead_of_the_story          0/   80   0.0%       16/   72  22.2%        6/   79   7.6%       13/   89  14.6%
case_board                  2/   65   3.1%        9/   59  15.3%        2/   59   3.4%        8/   61  13.1%
old_partner                 3/   24  12.5%        4/   28  14.3%        3/   14  21.4%        6/   20  30.0%
night_shift                 2/  109   1.8%       18/   88  20.5%       18/   74  24.3%       22/   75  29.3%
mean_drunk                 45/  296  15.2%      100/  286  35.0%      100/  199  50.3%      117/  232  50.4%
bad_temper                  5/   41  12.2%       13/   45  28.9%        3/   42   7.1%       14/   50  28.0%
back_alley_rules           16/   70  22.9%       28/   55  50.9%       21/   49  42.9%       23/   40  57.5%
filing_system              17/  239   7.1%       62/  188  33.0%       56/  166  33.7%       83/  159  52.2%
train_of_thought           31/  363   8.5%      126/  313  40.3%       60/  322  18.6%      134/  303  44.2%
eureka                      4/   55   7.3%       20/   57  35.1%        5/   56   8.9%       17/   46  37.0%
mind_palace                 9/   83  10.8%       17/   90  18.9%       19/   68  27.9%       17/   60  28.3%
rainy_day_fund             26/  342   7.6%      112/  297  37.7%       72/  251  28.7%      108/  223  48.4%
master_plan                 1/   71   1.4%       16/   70  22.9%        3/   69   4.3%        9/   60  15.0%
double_dealing             19/   47  40.4%       14/   38  36.8%       17/   41  41.5%       18/   27  66.7%
the_fix_is_in               8/   90   8.9%       12/   70  17.1%       21/   53  39.6%       20/   58  34.5%
('b', 'expert') won 298 300 s/run 0.898
('b', 'mid') won 285 300 s/run 1.024
('vf', 'expert') won 300 300 s/run 1.197
('vf', 'mid') won 282 300 s/run 1.23
```

## 20:10 the whole picture, base c1f32253 (plays as 954bee49) against vf 91f2160f, paired by seed (measured; sim:fights rows paired with scratch leaf/pair.ts, which calls fight-table's pairFights). T2 dev from the dev[0..700) run's first 500 seeds.

### dev500 expert
```
pairs 500; every difference is B - A with its 95% interval
won: A 493, B 500; B - A +1.4 [0.4, 2.4] points
act 1 damage: A 25.9, B 22.1; B - A -3.9 [-5.0, -2.7]
HP as the boss starts: A 69.1, B 69.5; B - A +0.4 [0.1, 0.6] over 500 pairs that both reached it
HP as the boss fight ends (0 if it killed): A 62.9, B 64.9; B - A +2.1 [1.2, 2.9]
normal   2655/2651         0/0      0.5 -> 0.4    2.0 -> 2.0  -0.3 [-0.5, -0.2]  -0.01 [-0.02, 0.00]
elite      845/849         0/0     10.0 -> 8.9    6.0 -> 6.0  -1.8 [-2.6, -1.0]  +0.01 [-0.00, 0.02]
boss       500/500         7/0      6.2 -> 4.5    7.0 -> 8.0  -1.7 [-2.5, -1.0]   +0.00 [0.00, 0.00]
twelve_dollars_and_a_watch        498/500         0/0    11.2 -> 10.0    6.0 -> 6.0     498  -1.1 [-1.8, -0.5]    +0.1 [0.0, 0.2]        +0.0 [0.0, 0.0]
big_sals_back_office              347/349         0/0      8.4 -> 7.4    6.0 -> 7.0     346  -1.0 [-1.6, -0.4]    +0.5 [0.3, 0.6]        +0.0 [0.0, 0.0]
sorkins_vault                     108/108         4/0      8.3 -> 4.7    7.0 -> 8.0     103  -3.1 [-5.2, -1.0]   -0.4 [-0.9, 0.2]       -2.9 [-6.2, 0.4]
the_roofs                             9/8         0/0      3.3 -> 6.1    7.0 -> 8.0       5    +2.0 [0.6, 3.4]   +1.0 [-0.8, 2.8]        +0.0 [0.0, 0.0]
the_ledger_cage                   383/384         3/0      5.7 -> 4.4    7.0 -> 7.0     381  -1.3 [-2.0, -0.5]   +0.0 [-0.2, 0.2]       -0.8 [-1.7, 0.1]
```

### dev500 mid
```
pairs 500; every difference is B - A with its 95% interval
won: A 466, B 466; B - A +0.0 [-2.7, 2.7] points
act 1 damage: A 54.8, B 55.5; B - A +0.7 [-1.1, 2.5]
HP as the boss starts: A 58.8, B 58.8; B - A -0.1 [-1.4, 1.2] over 456 pairs that both reached it
HP as the boss fight ends (0 if it killed): A 47.2, B 47.2; B - A -0.2 [-1.8, 1.4]
normal   2617/2615         0/0      1.1 -> 1.1    2.0 -> 2.0  -0.1 [-0.5, 0.4]  -0.00 [-0.09, 0.09]
elite      772/777       26/27    24.4 -> 24.8    8.0 -> 8.0  +0.8 [-0.8, 2.4]  +0.01 [-0.02, 0.04]
boss       474/473         8/7    11.6 -> 11.6   9.5 -> 10.0  -0.1 [-1.0, 0.9]  -0.00 [-0.03, 0.02]
twelve_dollars_and_a_watch        442/452       10/15    25.9 -> 26.8    7.0 -> 7.0     414  +0.3 [-1.4, 2.0]  +0.2 [-0.0, 0.4]       +1.2 [-1.1, 3.5]
big_sals_back_office              330/325       16/12    22.5 -> 22.0    8.0 -> 8.0     321  -0.3 [-1.9, 1.2]  +0.3 [-0.1, 0.7]       -1.2 [-3.4, 0.9]
the_roofs                           13/19         0/0    11.5 -> 13.0  10.0 -> 11.0       8  +1.4 [-5.7, 8.5]  +0.6 [-1.4, 2.7]        +0.0 [0.0, 0.0]
sorkins_vault                      100/99         2/2    12.8 -> 12.7  10.0 -> 10.0      77  +0.9 [-1.7, 3.6]  +0.3 [-0.4, 1.0]       +1.3 [-3.1, 5.7]
the_ledger_cage                   361/355         6/5    11.3 -> 11.2   9.0 -> 10.0     331  -0.2 [-1.2, 0.9]   +0.5 [0.3, 0.8]       +0.0 [-1.9, 1.9]
```

### dev500 newcomer
```
pairs 500; every difference is B - A with its 95% interval
won: A 448, B 462; B - A +2.8 [-0.2, 5.8] points
act 1 damage: A 59.3, B 57.9; B - A -1.3 [-3.4, 0.7]
HP as the boss starts: A 62.9, B 62.8; B - A -0.3 [-1.2, 0.6] over 432 pairs that both reached it
HP as the boss fight ends (0 if it killed): A 53.5, B 54.8; B - A +1.3 [0.1, 2.5]
normal   2685/2711         0/0      1.0 -> 0.9    2.0 -> 2.0  -0.4 [-0.8, -0.0]  +0.05 [-0.07, 0.18]
elite      834/845       45/38    27.1 -> 26.9    9.0 -> 9.0   +0.3 [-1.7, 2.2]  +0.02 [-0.02, 0.07]
boss       455/462         7/0      9.5 -> 8.0    8.0 -> 8.0  -1.2 [-2.0, -0.4]  +0.01 [-0.01, 0.04]
big_sals_back_office              499/499       37/31    30.3 -> 30.0  10.0 -> 11.0     499   -0.3 [-1.6, 1.0]   +0.3 [0.0, 0.5]       -1.2 [-3.7, 1.3]
twelve_dollars_and_a_watch        335/346         8/7    22.3 -> 22.4    6.0 -> 7.0     269   +0.3 [-1.4, 1.9]   +0.3 [0.1, 0.5]       -0.4 [-2.3, 1.6]
sorkins_vault                       57/62         3/0     12.4 -> 7.9    9.0 -> 9.0      38   -2.7 [-6.1, 0.7]  -0.2 [-1.0, 0.7]       -2.6 [-7.8, 2.5]
the_ledger_cage                   395/399         4/0      9.1 -> 8.1    8.0 -> 8.0     360  -1.2 [-2.0, -0.4]  +0.1 [-0.1, 0.3]       -0.8 [-1.8, 0.1]
the_roofs                             3/1         0/0      6.3 -> 5.0  10.0 -> 12.0       1    +4.0 (one pair)   +2.0 (one pair)        +0.0 (one pair)
```

### conf200 expert
```
pairs 200; every difference is B - A with its 95% interval
won: A 190, B 200; B - A +5.0 [2.0, 8.0] points
act 1 damage: A 27.8, B 21.9; B - A -5.9 [-8.3, -3.4]
HP as the boss starts: A 69.2, B 69.6; B - A +0.5 [0.1, 0.8] over 200 pairs that both reached it
HP as the boss fight ends (0 if it killed): A 61.4, B 65.3; B - A +3.9 [1.8, 5.9]
normal   1062/1060         0/0      0.5 -> 0.4    2.0 -> 2.0  -0.4 [-0.7, -0.1]  -0.01 [-0.02, 0.00]
elite      338/340         0/0     10.3 -> 9.0    6.0 -> 6.0  -2.0 [-3.2, -0.9]  +0.01 [-0.00, 0.02]
boss       200/200        10/0      7.8 -> 4.4    8.0 -> 7.0  -3.4 [-5.4, -1.4]   +0.00 [0.00, 0.00]
twelve_dollars_and_a_watch        199/200         0/0     11.5 -> 9.9    6.0 -> 6.0     199  -1.6 [-2.5, -0.7]   -0.0 [-0.2, 0.1]        +0.0 [0.0, 0.0]
big_sals_back_office              139/140         0/0      8.5 -> 7.8    7.0 -> 7.0     139   -0.7 [-1.8, 0.3]    +0.3 [0.0, 0.6]        +0.0 [0.0, 0.0]
sorkins_vault                       47/46         2/0      8.1 -> 5.2    7.0 -> 7.5      45   -2.9 [-7.1, 1.2]   -0.3 [-1.2, 0.6]      -4.4 [-10.5, 1.6]
the_ledger_cage                   151/151         8/0      7.7 -> 4.1    8.0 -> 7.0     150  -3.2 [-5.4, -1.1]  -0.7 [-1.2, -0.3]      -4.7 [-8.1, -1.3]
the_roofs                             2/3         0/0      5.0 -> 5.0    8.0 -> 9.0       2    +0.0 [0.0, 0.0]    +0.0 [0.0, 0.0]        +0.0 [0.0, 0.0]
```

### conf200 mid
```
pairs 200; every difference is B - A with its 95% interval
won: A 185, B 185; B - A +0.0 [-3.9, 3.9] points
act 1 damage: A 56.6, B 56.3; B - A -0.3 [-3.8, 3.1]
HP as the boss starts: A 58.7, B 59.7; B - A +1.1 [-1.2, 3.4] over 182 pairs that both reached it
HP as the boss fight ends (0 if it killed): A 47.1, B 48.4; B - A +1.0 [-1.6, 3.6]
normal   1038/1035         0/0      1.1 -> 1.1    2.0 -> 2.0  -0.1 [-0.9, 0.6]  -0.01 [-0.15, 0.12]
elite      316/316       11/12    25.2 -> 25.2    8.0 -> 8.0  +0.1 [-3.2, 3.3]  +0.00 [-0.06, 0.06]
boss       189/188         4/3    11.6 -> 11.4  10.0 -> 10.0  -0.3 [-1.9, 1.3]  -0.01 [-0.04, 0.03]
twelve_dollars_and_a_watch        180/182         5/7    26.2 -> 26.7    7.0 -> 8.0     168  +0.4 [-2.6, 3.3]  +0.1 [-0.2, 0.5]       +1.2 [-2.5, 4.9]
big_sals_back_office              136/134         6/5    23.9 -> 23.3    9.0 -> 9.0     132  -0.5 [-2.9, 1.9]  +0.3 [-0.3, 0.9]       -0.8 [-3.3, 1.8]
the_roofs                             8/7         0/0    14.0 -> 16.4  11.5 -> 11.0       4  +9.0 [3.2, 14.8]  +1.3 [-0.2, 2.7]        +0.0 [0.0, 0.0]
sorkins_vault                       43/42         1/0    13.7 -> 11.9   9.0 -> 10.5      32  -3.0 [-6.6, 0.5]  +0.5 [-0.6, 1.6]        +0.0 [0.0, 0.0]
the_ledger_cage                   138/139         3/3    10.8 -> 10.9  10.0 -> 10.0     126  +0.5 [-1.1, 2.1]  +0.4 [-0.0, 0.8]       +0.8 [-1.9, 3.5]
```

### conf200 newcomer
```
pairs 200; every difference is B - A with its 95% interval
won: A 179, B 182; B - A +1.5 [-3.4, 6.4] points
act 1 damage: A 58.6, B 56.1; B - A -2.5 [-5.6, 0.7]
HP as the boss starts: A 63.2, B 63.0; B - A -0.3 [-1.6, 1.1] over 171 pairs that both reached it
HP as the boss fight ends (0 if it killed): A 54.4, B 55.6; B - A +1.1 [-0.8, 3.0]
normal   1074/1077         0/0      1.0 -> 1.0    3.0 -> 3.0   +0.1 [-0.5, 0.6]  +0.01 [-0.19, 0.22]
elite      337/340       18/17    27.0 -> 26.0    9.0 -> 9.0   -1.4 [-4.3, 1.6]  +0.01 [-0.05, 0.08]
boss       182/183         3/1      8.8 -> 7.4    8.0 -> 8.0  -1.2 [-2.3, -0.1]  +0.01 [-0.04, 0.05]
big_sals_back_office              199/199       14/14    29.5 -> 29.0  11.0 -> 11.0     199   -0.4 [-2.6, 1.8]  +0.1 [-0.3, 0.5]       +0.0 [-4.2, 4.2]
twelve_dollars_and_a_watch        138/141         4/3    23.5 -> 21.7    6.0 -> 6.0     118   -2.3 [-4.9, 0.3]  -0.1 [-0.4, 0.3]       -1.7 [-5.0, 1.6]
sorkins_vault                       17/17         0/0     7.8 -> 10.1    7.0 -> 9.0      11   +1.3 [-2.0, 4.5]  +0.4 [-0.6, 1.4]        +0.0 [0.0, 0.0]
the_ledger_cage                   163/166         2/1      8.9 -> 7.1    8.0 -> 8.0     152  -1.3 [-2.4, -0.2]  -0.1 [-0.5, 0.2]       +0.0 [-1.8, 1.8]
the_roofs                             2/0         1/0        7.5 -> -     11.0 -> -       0                  -                 -                      -
```

## 20:20 the six most played Habits forced in (--prefer), vf, T2, dev[0..700), seeds where the arm differs from unforced T2 (measured)

```
forced in mean_drunk               differ  76/700  act dmg B-A  +3.2 [+1.4, +5.1]  deaths 0->0  Reeling share 0.43%->0.98%
forced in train_of_thought         differ  93/700  act dmg B-A  +1.5 [-0.0, +3.1]  deaths 0->0  Reeling share 0.55%->0.51%
forced in rainy_day_fund           differ  95/700  act dmg B-A  +1.6 [+0.1, +3.0]  deaths 0->0  Reeling share 0.55%->0.33%
forced in filing_system            differ  47/700  act dmg B-A  -1.9 [-4.4, +0.6]  deaths 0->0  Reeling share 0.36%->0.21%
forced in back_alley_rules         differ  28/700  act dmg B-A  +1.0 [-1.2, +3.2]  deaths 0->0  Reeling share 0.80%->0.56%
forced in double_dealing           differ  32/700  act dmg B-A  +2.1 [-0.4, +4.5]  deaths 0->0  Reeling share 0.60%->0.50%
```

- A --prefer arm differs only where the Habit is offered before the boss (4-14% of seeds), so three Habits stay under 100 differing seeds even at 700, and each arm pays the slot (the card the scorer would have taken). Extended to dev[700..1000) (chain-harm2), and a cleaner arm added: `--card id` puts the Habit in every run's starting deck (committed a65ffca7), compared on all 300 seeds with --habit-samples 0 (the Habit has no value in play, as before the fix) and with no card. That reads what playing it now does, apart from the slot.

## 20:22 time per run (measured: base and vf side by side, 2 worker threads each, dev[0..300), load 7-9; sim:runs' per-run seconds, paired by seed)

- T2: 0.853 -> 1.025 s a run, +0.172 [+0.127, +0.217] (+20%); p90 1.51 -> 1.67; runs over 2.5 s 6 -> 12 of 300; the slowest 4.53 -> 7.76 (the same seed, dev index 126).
- mid: 0.935 -> 1.062, +0.127 [+0.085, +0.169]; p90 1.59 -> 1.84; over 2.5 s 4 -> 10 of 300.
- Inferred cost sources: the Habit probe (3 samples x two G1 turns each time a Habit is in hand at a search's root) and the pace read at every leaf (a pass over the deck). The mean is well under 2.5 s; the tail doubled.

## 20:25 what the arrivals cost, vf (measured, dev[0..100): HP lost in the case under the arm minus the same case with no override, paired by seed)
```
vf expert   ja  won 100->100/100  the_jungle_under_the_viaduct paired 100  HP -0.1 ->  0.9  arrivals cost +1.1 [+0.6, +1.5]  Stalling 0.00 a fight  deaths 0
vf expert   jb  won 100->100/100  the_jungle_under_the_viaduct paired 100  HP -0.1 -> -0.0  arrivals cost +0.1 [-0.1, +0.3]  Stalling 0.00 a fight  deaths 0
vf expert   wav won 100->100/100  chalk_on_the_water_tower     paired  62  HP  0.0 ->  0.3  arrivals cost +0.3 [+0.0, +0.6]  Stalling 0.00 a fight  deaths 0
vf expert   wav won 100->100/100  somebodys_been_in_her_room   paired  36  HP  0.7 ->  1.8  arrivals cost +1.1 [+0.3, +1.9]  Stalling 0.00 a fight  deaths 0
vf expert   wav won 100->100/100  closing_time_at_the_anchor   paired  22  HP  0.1 ->  1.3  arrivals cost +1.2 [+0.1, +2.3]  Stalling 0.00 a fight  deaths 0
vf mid      ja  won 95->97/100  the_jungle_under_the_viaduct paired  98  HP -0.2 ->  1.1  arrivals cost +1.3 [+0.6, +1.9]  Stalling 0.00 a fight  deaths 0
vf mid      jb  won 95->96/100  the_jungle_under_the_viaduct paired  98  HP -0.2 ->  0.5  arrivals cost +0.7 [+0.2, +1.1]  Stalling 0.00 a fight  deaths 0
vf mid      wav won 95->100/100  chalk_on_the_water_tower     paired  64  HP -0.1 ->  0.5  arrivals cost +0.7 [+0.1, +1.2]  Stalling 0.00 a fight  deaths 0
vf mid      wav won 95->100/100  somebodys_been_in_her_room   paired  36  HP  2.2 ->  3.1  arrivals cost +0.9 [-0.0, +1.8]  Stalling 0.00 a fight  deaths 0
vf mid      wav won 95->100/100  closing_time_at_the_anchor   paired  29  HP  0.3 ->  3.3  arrivals cost +3.0 [+1.6, +4.5]  Stalling 0.00 a fight  deaths 0
vf newcomer ja  won 95->94/100  the_jungle_under_the_viaduct paired  95  HP -0.1 ->  1.7  arrivals cost +1.7 [+1.1, +2.3]  Stalling 0.00 a fight  deaths 0
vf newcomer jb  won 95->95/100  the_jungle_under_the_viaduct paired  95  HP -0.1 ->  0.4  arrivals cost +0.4 [+0.0, +0.8]  Stalling 0.00 a fight  deaths 0
vf newcomer wav won 95->94/100  chalk_on_the_water_tower     paired  78  HP  1.0 ->  2.2  arrivals cost +1.2 [+0.5, +1.9]  Stalling 0.00 a fight  deaths 0
vf newcomer wav won 95->94/100  somebodys_been_in_her_room   paired  36  HP  0.7 ->  2.6  arrivals cost +1.9 [+0.9, +2.8]  Stalling 0.00 a fight  deaths 0
vf newcomer wav won 95->94/100  closing_time_at_the_anchor   paired  17  HP  0.2 ->  1.8  arrivals cost +1.6 [+0.2, +3.1]  Stalling 0.00 a fight  deaths 0
```
- The rerun of vf dev[0..500) at expert gave the same 500 rows as the dev[0..700) run's first 500 (deterministic).
- Reading (measured): once the bots fill the steps, the refuter's waves cost a normal case 0.1-3.0 HP a fight (the Anchor's two Goons at mid the most), still under the bible's 2-5.6 band for most cells, and they kill no one at any skill.

## 20:45 the six Habits in every starting deck (--card), vf, T2, dev[0..300), every seed paired (measured)
```
mean_drunk: valued vs no value     differ 300/300  act dmg B-A  -1.5 [-2.7, -0.2]  wins B-A  +0.3 [-0.3, +1.0] pts  deaths 1->0  Reeling share 0.66%->0.81%
mean_drunk: in deck, valued vs no card differ 300/300  act dmg B-A  +7.7 [+6.1, +9.3]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.81%
mean_drunk: in deck, no value vs no card differ 300/300  act dmg B-A  +9.1 [+7.2, +11.0]  wins B-A  -0.3 [-1.0, +0.3] pts  deaths 0->1  Reeling share 0.67%->0.66%
train_of_thought: valued vs no value differ 300/300  act dmg B-A  -0.3 [-1.0, +0.3]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.32%->0.46%
train_of_thought: in deck, valued vs no card differ 300/300  act dmg B-A  +1.6 [+0.0, +3.1]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.46%
train_of_thought: in deck, no value vs no card differ 300/300  act dmg B-A  +1.9 [+0.3, +3.5]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.32%
rainy_day_fund: valued vs no value differ 300/300  act dmg B-A  -0.5 [-1.5, +0.5]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.34%->0.46%
rainy_day_fund: in deck, valued vs no card differ 300/300  act dmg B-A  +0.2 [-1.3, +1.6]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.46%
rainy_day_fund: in deck, no value vs no card differ 300/300  act dmg B-A  +0.6 [-0.9, +2.2]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.34%
filing_system: valued vs no value  differ 300/300  act dmg B-A  -5.7 [-6.7, -4.6]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.59%->0.46%
filing_system: in deck, valued vs no card differ 300/300  act dmg B-A  -6.5 [-7.9, -5.1]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.46%
filing_system: in deck, no value vs no card differ 300/300  act dmg B-A  -0.8 [-2.4, +0.8]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.59%
back_alley_rules: valued vs no value differ 300/300  act dmg B-A  -1.3 [-2.2, -0.4]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.56%->0.59%
back_alley_rules: in deck, valued vs no card differ 300/300  act dmg B-A  -1.6 [-3.2, -0.1]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.59%
back_alley_rules: in deck, no value vs no card differ 300/300  act dmg B-A  -0.3 [-1.9, +1.2]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.56%
double_dealing: valued vs no value differ 300/300  act dmg B-A  +1.3 [+0.4, +2.2]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.53%->0.57%
double_dealing: in deck, valued vs no card differ 300/300  act dmg B-A  +3.0 [+1.4, +4.5]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.57%
double_dealing: in deck, no value vs no card differ 300/300  act dmg B-A  +1.7 [+0.2, +3.2]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.67%->0.53%
```
- "valued vs no value" is the fix itself: the same deck, the Habit worth its probe in play against worth nothing (--habit-samples 0, as before). Playing them as valued now lowers act damage for Filing System (-5.7 [-6.7, -4.6]), Mean Drunk (-1.5 [-2.7, -0.2]) and Back Alley Rules (-1.3 [-2.2, -0.4]); Train of Thought and Rainy Day Fund sit inside zero; Double Dealing costs +1.3 [+0.4, +2.2]. Inferred for Double Dealing: its worth is case progress (a Fill a paired spend), and the leaf's progress weights (about 8 a symbol on a 3-symbol step) were fitted as a one-turn proxy; summed over the turns symbols count for, they over-price a Fill. Not fixed here.
- "in deck, no value vs no card" says what holding the card costs when T2 never plays it: Mean Drunk +9.1 [+7.2, +11.0] is large and not the fight search's doing (the arm gives it no value); not investigated (inferred: outside packages/sim's fight code, perhaps the run policy's picks around a lips card).

## 20:58 --prefer arms on dev[0..1000) (measured, vf, seeds where the arm differs)
```
in mean_drunk vs unforced          differ 109/1000  act dmg B-A  +3.6 [+1.9, +5.2]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.42%->0.92%
in train_of_thought vs unforced    differ 138/1000  act dmg B-A  +1.4 [+0.1, +2.7]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.52%->0.46%
in rainy_day_fund vs unforced      differ 125/1000  act dmg B-A  +1.5 [+0.2, +2.8]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.52%->0.35%
in filing_system vs unforced       differ  66/1000  act dmg B-A  -2.7 [-4.9, -0.6]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.30%->0.20%
in back_alley_rules vs unforced    differ  44/1000  act dmg B-A  +0.8 [-1.1, +2.7]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.50%->0.56%
in double_dealing vs unforced      differ  41/1000  act dmg B-A  +2.6 [+0.6, +4.6]  wins B-A  +0.0 [+0.0, +0.0] pts  deaths 0->0  Reeling share 0.62%->0.63%
```
- Filing System, Back Alley Rules and Double Dealing are offered before the boss on 4-7% of seeds, so a --prefer arm reaches 41-66 differing seeds even at 1000; the --card arms (300 seeds each, all differing) are the 100-seed reading for them.
- Mean Drunk costs +3.6 [+1.9, +5.2] forced in and doubles the Reeling share (0.42% -> 0.92%): T2 drinks to feed it. Valuing it is still better than not (--card: -1.5 [-2.7, -0.2]), and holding it costs most of the HP whether valued or not (+7.7 / +9.1), so the cost is the card in this act, not the leaf (inferred).

## 20:58 the Roofs

- dev[0..500) gave T2 +2.0 HP at the Roofs over 5 pairs (t interval with 4 df [0.0, 4.0]), the one cell where T2 looked weaker. Forced (acts.0.boss.variants=[], fallback the_roofs) on dev[0..150) (measured): base 6.9 -> vf 4.6 HP, -2.3 [-4.0, -0.6], deaths 4 -> 0, Act 1 wins 146 -> 150 (+2.7 [0.1, 5.3]). So the 5-pair reading was noise. The decomposition arms (Exposed 2, shrink 0, no Habit value) were stopped as not needed.

## Summary (for the report)

- Blind spot 1, Habits: valued in play by a probe (end the turn; G1 plays the next turn from one draw with and without the Habit on 3 samples; case-progress part over the turns symbols count for, the rest over the turns left at the deck's pace). T2's play rate rose for 14 of 18 Habits (Filing System 7 -> 34%, Con Artist 4 -> 23%, Rainy Day Fund 8 -> 29%, Mean Drunk 15 -> 50%); Case Board, Master Plan, Ahead of the Story and Bad Temper stay low, and their enablers are missing from Act 1 decks. Behaviour tests: Filing System and Con Artist played on Big Sal's turn 1; the Habit that closes the case spent, not played.
- Blind spot 2, Stalling and arrivals: two leaf errors, not foresight. (a) an unfilled step's on-fill summons, and the summons of an action a fill swaps in, now count as enemies on the board; (b) the boss stall was blind spot 3's: 27 Shaken and 7 Exposed on a 6 HP Ragman held +60 in the leaf, so T2 never killed him. A better evaluation sufficed: no deeper search, and no Stalling-foresight term (a one-sided one would pay to keep the last enemy alive). Stalling 0.00 HP a fight in ja, jb and wav at every skill; the arrivals then cost 0.1-3.0 HP a fight and kill no one.
- Blind spot 3: Exposed, Shaken and Bleeding stacks count only for the enemy's life at the pace; Exposed refit 2 -> 0.5 (sim:ab dev -1.33, confirm -1.22 act damage); Shaken unchanged (no effect); draws: a winner's curse (a turn begun with a draw delivered 7.9 HP-eq less than expected at 3 samples), fixed by valuing a chance play at its mean less one standard error (confirm -0.74 act damage); the bill with Rosa's Tab doubles Reeling and costs no HP, so no refit.
- Whole picture against 954bee49 (via c1f32253): T2 dev500 wins 493 -> 500 (+1.4 [0.4, 2.4]), act damage -3.9 [-5.0, -2.7], boss deaths 7 -> 0; confirm200 190 -> 200 (+5.0 [2.0, 8.0]), act damage -5.9 [-8.3, -3.4], boss deaths 10 -> 0. mid: dev +0.0 points, act damage +0.7 [-1.1, 2.5]; confirm +0.0, -0.3. newcomer: dev +2.8 [-0.2, 5.8], -1.3 [-3.4, 0.7]; confirm +1.5, -2.5 [-5.6, 0.7]. Time a T2 run +20% (0.85 -> 1.03 s side by side), runs over 2.5 s 6 -> 12 of 300.
