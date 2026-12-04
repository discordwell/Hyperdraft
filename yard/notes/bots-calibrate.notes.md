# bots-calibrate notes (blind spot 5: who the newcomer is, on the fixed simulator)

Owner of this file: the bots-calibrate step. Appended as work goes; continue from here.

Labels: measured (I ran it), inferred (read from code or reasoned from runs), guess.

## 2026-12-04 01:50 start

- Start of this step: a38d6b93 on `yard-bots` (the scorer step's notes; its last bot change 7cbe3837: the provisional newcomer plays by policy/prior.json with study=0).
- Read: worker.md, poteto-mode SKILL.md, README, act1-diagnosis-sim.md (1, 6, 7, limits), act1-diagnosis-content.md (1.3, 2, 3), balance-bots.notes.md, fixes-check.md, bots-scorer.notes.md, bots-leaf.notes.md (summary), bots-tools.notes.md, the refuter's Batch 2 (big-fluffy act1-diagnosis.notes.md, read only), tier2-pilot-1.md (process: codex-1 discounted for reading a forbidden file).
- The players: 15 runs in playtests/pilot-1 on seeds 101-104 (codex 101-103, haiku/opus/sonnet 101-104); 14 counted (codex-1 out). Pilot build 41e8f213, before the bill and rule 129's keyed rolls, so the current engine cannot replay their logs: their offers and screens can only be read by replaying on 41e8f213 itself.
- Scratch from the diagnosis still in the scratchpad (a1/players.py: parses HP and turns from the log text; no offers). It is the stale tool the task names.
- Load 5-16 on 16 cores at the start.

## Plan

1. Tools (committed): `--salt N` and an explicit seed list on the sim commands; a players' record read from the logs (encounters by case kind, HP, turns, deaths, off-duty, leads, takes and skips, plays, spends, drinks, Habits); the offers each player saw, read once by replaying the logs on 41e8f213 in scratch and kept as data; a calibration command that plays a candidate on the players' seeds with many salts and on dev, and prints each line against the players' mean and standard error.
2. The draft: fit the newcomer's card scoring to the players' takes on their own offers (conditional logit), in a small family (what a card says it does against the refit's lookahead weights, a temperature, a skip term).
3. The board: Study / Rest / Fence / follow terms to the players' off-duty mix and leads.
4. The fight dial: epsilon (and anything that fits better) to survival, HP and turns.
5. Presets: newcomer, mid, expert, careless; baselines on dev[0..500) and confirm[0..200) with sim:fights.

## 02:00-02:40 tools built (uncommitted yet)

- `packages/sim/bin/players-record.ts`: replays each log on the build it was played on (`--root`, a `git archive 41e8f213` in scratch `cal/pilot` with each package's node_modules/@yard linked), checking every line's state hash, and writes `packages/sim/players/pilot-1.json`: per run the fights (case, tier, day, HP in and out, turns, plays, spends, Habits and drinks played, the turn each enemy type was first killed), off-duty days, follows, HP as the boss starts, each card reward with its offer and pick, each Fence visit, and each board day (what the board's scoring reads, the actions offered, the one taken). 15 runs, every hash matched (measured).
- The record reproduces the diagnosis's numbers exactly (measured, 14 counted): 12 won; normal 93 fights 0.95 HP, median 3 turns; Big Sal 14 fights 24.64 HP, median 7; Twelve Dollars 8 fights 20.75, median 7; boss 12 fights 8.0, median 9.5; 9.07 fights a run; Study 14, Fence 11, Rest 7; 124 card rewards (6 skipped); 133 board days. Plays a turn 2.44, spends a turn 1.35; Big Sal killed on turn 5.8 on average.
- fight-log.ts now also books each fight's plays (cards played, spent, Habits, drinks, first kill turn by enemy type) and each run's card rewards (offer, deck, pick) and Fence visits, in the record's shapes (src/players.ts).
- `--salt N` (fallible and spread rolls) and `--run-temp T` (the run spread: on card rewards and board days an option is taken with probability proportional to exp(score / T), keyed by the public state; Fence, Study and relics stay the best) on every sim command.
- policy.ts: the board's scoring reads a narrow `BoardInput` (boardInput(obs) for the bot; the record gives the same), and `rewardFeatures` scores a recorded reward. Checked: the expert on dev[0..40) gives 40 of 40 identical fight rows before (scratch archive of a38d6b93) and after (measured).
- `pnpm sim:calibrate` (bin/calibrate.ts): plays a candidate on the players' seeds once per salt plus dev, prints every line against the players' mean and SE with z, the draft read on the players' card rewards, and take rates. `--fit PATH` writes a run policy table fitted to the players' own choices: card weights from the face prior on their 124 card rewards, board weights from the candidate's table on their 133 board days, each a conditional logit at the run temperature with its ridge by leave-one-run-out cross-validation and the one-SE rule.

## The draft and board fits (measured, T 4)

- Card rewards (124): mean log-likelihood a choice: uniform -1.386, the refit (lookahead) table -1.215 (its best option is the pick 41%), the face prior -1.166 (51%); fitted (ridge 1, held out) -1.105 (54%). So the players pick by what a card says it does more than by lookahead, as the task guessed; the fit adds that they value symbols and wilds more than the face prior does (sym 0.63 -> 1.24, wild 1.27 -> 2.71, symFit 3.16 -> 4.65, fill 3.5 -> 4.4, cost -2.19 -> -1.60, scry 0.88 -> 0.47, habit 2.0 -> 1.37).
- Board days (133): uniform -1.791, the refit table -1.828 (best option is the pick 26%); fitted (ridge 0.1, held out) -1.401 (53%). Fitted board terms against the refit table: follow 7.5 -> 10.6, followHint -0.75 -> 4.3, followExpiring 1.4 -> 6.9 (they chase a lead about to go cold), urgency -1.9 -> 8.5 (off duty when many off-duty days are left for the days left), study -0.8 -> -2.4 with studyDay 11.6 -> 10.1, fence 0.15 -> 1.55, restLow 0 -> 3.3; elite terms barely moved.
- Written to `packages/sim/policy/newcomer.json`.

## First candidates on the players' seeds (measured, 50 salts x 4 seeds, T2 --policy newcomer --run-temp 4)

| line | players | e0 | e4 | e8 |
|---|---|---|---|---|
| won | 0.86 +- 0.10 | 0.97 | 0.89 | 0.74 |
| HP normal / Big Sal / Twelve / boss | 0.95 / 24.6 / 20.8 / 8.0 | 0.33 / 16.0 / 21.6 / 7.6 | 0.73 / 24.3 / 30.1 / 9.9 | 1.35 / 34.8 / 39.2 / 16.4 |
| turns Big Sal (kill turn) | 6.9 (5.8) | 8.8 (7.9) | 10.2 (8.7) | 11.0 (9.3) |
| Study / Rest / Fence a run | 1.00 / 0.50 / 0.79 | 1.00 / 0.49 / 0.68 | 0.80 / 0.72 / 0.57 | 0.74 / 0.82 / 0.56 |
| fights a run | 9.07 | 9.72 | 9.35 | 8.80 |
| HP as the boss starts | 67.0 | 62.4 | 58.9 | 54.6 |
| plays / spends a turn | 2.44 / 1.35 | 3.29 / 1.21 | 3.17 / 1.11 | 3.02 / 1.09 |

- The off-duty mix and fights a run now match within about one SE (the provisional newcomer: Study 1.78, Rest 0, Fence 0, z 4.2 / -3.6 / -6.9). The draft's log-likelihood on the players' rewards is -1.055 (provisional: -1.193).
- What no epsilon fixes: the players kill Big Sal two to three turns sooner than the bot at any epsilon, even 0 (5.8 against 7.9), for the same HP; they play fewer cards a turn and spend more. That is a style, not a skill level. Next: eval-weight style arms at e4.

## 02:15-02:35 the fight side: the players rush the named enemy (measured, players' seeds x 50 salts)

- Why the bot is slow at Big Sal (turn log, T2 e0 on dev seed 1000003): it spends each Haymaker on the Goon that has just arrived (Call the Boys, the Scene's "Another of his boys") and takes 0 HP, while the players hit Big Sal and let the Goons punch (opus-3: Rough Up and Brass Tacks into Big Sal on turn 1). The leaf values a Goon's death at enemyHp x 14 + enemyAlive 4 + the punch it saves, against enemyHp x 15 for the same Haymaker on Big Sal.
- enemyHp 0.6 -> 0.9 / 1.2 (e4): Big Sal kill turn 8.7 -> 8.4 / 7.6, wins 89 -> 96 / 97%: a stronger bot, still slow at Big Sal.
- New leaf weight `defeatTarget` (eval.ts, default 0, so the expert and every other preset play as before): per HP left on an enemy an unfilled step's Defeat way names, on top of enemyHp, read from the case's steps. At e4: 0 / 0.6 / 1.2 / 2.4 -> Big Sal kill turn 8.7 / 5.3 / 4.5 / 4.2 (players 5.8 +- 0.5), Big Sal turns 10.2 / 6.3 / 5.4 / 5.1 (6.9 +- 0.7), deaths at the elites 23 / 2 / 2 / 3 of 200, Sorkin's Vault HP 10 / 13 / 16 / 18 (players 8.0 +- 2.3). So the rush at the named enemy is what the players do, it makes the bot much safer at the elites, and it costs HP at the boss, where the Debtors keep hitting while the Ragman is rushed.
- Boss fights are now read case by case: the players met only Sorkin's Vault (the pilot build read Sorkin's tickets before the runner's warning); the bots' runs on the same seeds meet the Vault 42%, the Ledger Cage 47% and the Roofs 11% (boss order changed since 41e8f213, spine.ts).
- Grid (dt = defeatTarget, e = fallible; won / Big Sal HP, turns, kill turn / Twelve HP / Vault HP / sum of z^2 over the 13 survival, HP, turn and off-duty lines): d0.3 e4 98% / 23.4, 7.6, 6.6 / 23.2 / 10.4 / 14.2; d0.3 e6 92% / 28.1, 8.1, 7.1 / 29.5 / 13.8 / 21.2; d0.45 e5 95% / 25.2, 7.1, 6.1 / 25.6 / 12.5 / 15.5; d0.6 e5 97% / 25.5, 6.4, 5.6 / 25.7 / 13.4 / 18.5; d0.6 e6 95% / 27.5, 6.8, 5.8 / 26.4 / 14.1 / 19.1; d0.6 e7 92% / 27.5, 6.8, 5.6 / 28.7 / 13.5 / 17.6; d0.6 e8 93% / 29.6, 7.3, 6.2 / 30.0 / 14.8 / 28.4; d0.6 e10 86% / 32.8, 7.7, 6.5 / 34.3 / 13.2 / 32.9; d0.6 e12 80% / 36.9, 8.5, 7.2 / 38.7 / 19.9 / 70.7; d0.9 e6 96% / 25.8, 5.7, 5.0 / 26.2 / 16.8 / 27.8. One arm is 200 runs on 4 seeds, so survival moves +-3 points between arms by chance (inferred) and sums of z^2 within about 5 of each other are not told apart.
- defeatTarget 0.6 is the one that matches the kill turn (5.6-5.8 at e5-e7 against 5.8); 0.3 is too slow (6.6-7.1), 0.9 too fast (5.0).
- Persistent misses at every arm: HP as the boss starts 55-60 against 67.0 +- 1.2 (every player's last fight before the boss was the midpoint and none came in below 58; the bots fight Twelve Dollars on days 9-10 where the players fought it on days 7-8, and 15% of the bots' runs fight it right before the boss); Rest a run 0.7-0.9 against 0.50 +- 0.14; plays a turn about 3.1 against 2.44 and spends about 1.25 against 1.35.

## 02:35 the newcomer chosen: T2, fallible 7, defeatTarget 0.6, policy/newcomer.json, run temperature 4 (committed 7fc183bd)

Epsilon 7 against 8 on the players' seeds with 100 salts each (400 runs): 94% against 92% won; sum of z^2 over the 13 survival, HP, turn and off-duty lines 22.9 against 32.3; Big Sal turns 6.87 against 7.45 (players 6.86). Epsilon 10 matches survival alone (86%) but every elite's HP is 1.7-2.0 SE high. Kept 7 (measured; the choice between 6, 7 and 8 is inside the noise of 400 runs on 4 seeds, inferred).

The match, line by line (measured; z = (newcomer - players) over both SEs; the players' SE is over their 14 runs, or their fights for a fight line, so it treats 14 runs on 4 seeds as independent and is too small by an unknown seed-clustering factor):

| line | players (mean +- SE, n) | newcomer, players' seeds (100 salts) | z | provisional newcomer (25 salts), z |
|---|---|---|---|---|
| won | 0.86 +- 0.10 (14) | 0.94 (400) | +0.9 | 1.00, +1.5 |
| HP lost: normal | 0.95 +- 0.19 (93) | 1.23 (2748) | +1.5 | 0.68, -1.4 |
| HP lost: Big Sal | 24.64 +- 4.78 (14) | 28.66 (338) | +0.8 | 16.41, -1.7 |
| HP lost: Twelve Dollars | 20.75 +- 6.78 (8) | 28.60 (324) | +1.2 | 20.59, -0.0 |
| HP lost: Sorkin's Vault | 8.00 +- 2.34 (12) | 14.12 (145) | +2.5 | 7.44 (every boss case), -0.2 |
| turns: normal | 2.66 +- 0.08 (93, median 3) | 2.60 (2748) | -0.7 | 2.31, -4.0 |
| turns: Big Sal | 6.86 +- 0.70 (14, median 7) | 6.87 (338) | +0.0 | 9.59, +3.7 |
| turns: Twelve Dollars | 7.62 +- 1.13 (8, median 7) | 6.82 (324) | -0.7 | 7.09, -0.5 |
| turns: Sorkin's Vault | 9.25 +- 0.64 (12, median 9.5) | 8.58 (145) | -1.0 | 7.15 (every boss case), -3.2 |
| kill turn: Big Sal | 5.77 +- 0.53 (13) | 5.77 (329) | +0.0 | 8.54, +4.7 |
| kill turn: the Peacoat | 5.50 +- 0.38 (8) | 5.92 (314) | +1.1 | 6.39, +2.2 |
| kill turn: the Ragman (Vault) | 8.00 +- 0.52 (12) | 7.22 (145) | -1.4 | 5.93 (every boss case), -3.9 |
| fought a run: Big Sal | 1.00 +- 0.27 | 0.84 | -0.6 | 1.00, +0.0 |
| fought a run: Twelve Dollars | 0.57 +- 0.20 | 0.81 | +1.2 | 0.95, +1.7 |
| fought a run: Sorkin's Vault | 0.86 +- 0.25 | 0.36 | -2.0 (the boss order changed since the pilot build: the bots meet the Ledger Cage and the Roofs too) | 1.00 (every boss case) |
| Study a run | 1.00 +- 0.18 | 0.92 | -0.4 | 1.78, +4.2 |
| Rest a run | 0.50 +- 0.14 | 0.82 | +2.2 | 0.00, -3.6 |
| Fence a run | 0.79 +- 0.11 | 0.57 | -1.8 | 0.00, -6.9 |
| fights a run | 9.07 +- 0.37 | 9.48 | +1.1 | 10.22, +3.1 |
| leads followed a run | 7.21 +- 0.30 | 7.53 | +1.0 | 8.22, +3.3 |
| HP as the boss starts | 67.00 +- 1.15 (12) | 57.06 (381) | -7.6 | 63.60, -2.5 |
| cards played a turn | 2.44 +- 0.09 | 3.11 | +7.7 | 3.19, +8.6 |
| cards spent a turn | 1.35 +- 0.05 | 1.23 | -2.3 | 1.18, -3.3 |
| drink cards a fight | 0.61 +- 0.10 (127) | 0.49 | -1.2 | 0.48, -1.2 |
| Habits played a run | 0.57 +- 0.40 | 0.47 | -0.3 | 0.00, -1.4 |
| card rewards skipped | 0.05 +- 0.02 (124) | 0.07 | +1.2 | 0.00, -2.5 |

Card picks (measured): over the 44 cards the players were offered 4 times or more, take rate against theirs: the provisional newcomer compared on 32 (sum of z^2 345.9, mean |difference| 0.32), the newcomer on 43 (105.9, 0.22); a sum near the number of cards is what chance alone gives, so the draft is about 2.5 times chance away from theirs, against 11 times before. Deduce 6/9 taken by the players: provisional 0%, newcomer 19%; Jimmy 5/9: 0% -> 33%; Night Owl 4/8: 100% -> 39%; Con Artist 5/7: 0% -> 32%; Loose Thread 5/8: 0% -> 43%; Lateral Thinking 6/9: 31% -> 56%; Cross-Reference 4/6: 100% -> 51%; Fire Escape 3/16: 64% -> 49%. Read on the players' own 124 rewards, the newcomer's table gives mean log-likelihood -1.055 a pick (its best option is the pick 56%; provisional -1.193, 48%; the expert's -1.289, 41%; uniform -1.386). Their 133 board days: -1.339 (56%; provisional -1.580, 33%; expert -2.125, 19%; uniform -1.791).

Lines it misses, and why (inferred unless marked):
- Sorkin's Vault costs 14 HP against 8: the rush at the named enemy that matches Big Sal and the Peacoat costs HP at the boss, where the Debtors keep hitting while the Ragman is rushed (measured: Vault HP 10 at defeatTarget 0 and e4, 13 at 0.6). One style term fits the elites and not the boss; the players may have played the boss differently (several named "fill or hold Read the debts" a hardest decision).
- HP as the boss starts 57 against 67: every player's last fight before the boss was the midpoint and none came in below 58; the bots fight Twelve Dollars on days 9-10 where the players fought it on days 7-8 and arrive hurt more often. Part of it is the game since the pilot build (lead windows), part the dial (the bots lose more at the elites), unsplit.
- Rest 0.82 against 0.50 a run: the same cause; hurt more, it rests more.
- Plays and spends a turn: the bot plays about 3.1 cards a turn and spends 1.23 where the players played 2.44 and spent 1.35. No knob tried moves it (epsilon, enemyHp, defeatTarget leave plays at 3.0-3.3). It is a style the leaf does not have (play the card or spend it); it did not change survival, HP or turns enough to show.

## The presets (cli.ts SKILLS; `--skill NAME` on every sim command)

| skill | flags | fitted to |
|---|---|---|
| expert | `--bot t2` | lookahead (EVAL_WEIGHTS on fights, the run policy by `pnpm sim:fit`) |
| mid | `--bot t2 --fallible 10` | nothing: the dial's middle |
| newcomer | `--bot t2 --fallible 7 --eval defeatTarget=0.6 --policy newcomer --run-temp 4` | the 14 counted model-player runs of pilot-1 |
| careless | `--bot t2 --fallible 14 --eval defeatTarget=0.6 --policy newcomer --run-temp 4` | nothing: the newcomer with twice its fight dial |
| greedy | `--bot greedy` | nothing: G1, kept as the old proxy |

**expert.** T2's one-turn search, its leaf (EVAL_WEIGHTS) tuned on harvested fights and kept only where whole runs on the confirm pool agreed, with the run policy `pnpm sim:fit` fitted to lookahead labels (policy/run-policy.json: what a card, Habit or relic does, read from the content's data, and the board's terms, fitted on 1,072 decisions with the act's build carried one more act). Every decision is the best it can find; nothing is random. It is what the bible's expert targets read off: it wins every Act 1 run on both pools, Studies three times and goes to the Fence once, and skips Big Sal in two runs of three (lookahead says an early elite costs more HP than it pays while Act 1 is the last act; carry 1 keeps the late one).

**mid.** The expert's run policy with the fight dial at 10: each turn it plays a plan picked at random among those within 10 HP-equivalents of the best (a keyed roll on the public state; since the plan cache, about one fallible pick a turn). It is fitted to nothing. It is the second policy every fork arm runs under, and it plans its run like the expert (three Studies and a Fence a run) while fighting loosely, so it shows what fight skill alone is worth: 23 HP of act damage over the expert, 1.4 points of survival.

**newcomer.** A first-timer as the model players of pilot-1 played (14 counted runs on seeds 101-104, build 41e8f213; players/pilot-1.json). Its run policy (policy/newcomer.json) is fitted to their own choices on their own screens: card weights from the face prior (what a card says it does) by a conditional logit on their 124 card rewards, board weights from the expert's table on their 133 board days, ridge by leave-one-run-out cross-validation; it takes each card reward and board day by sampling at temperature 4 (`--run-temp`), as their choices spread. Its fights are T2 with the dial at 7 and `defeatTarget` 0.6, its rush at the case's named enemy (the leaf counts each HP left on an enemy a Defeat step names at 1.2 in place of 0.6), both fitted by playing the players' own seeds with 50-100 salts against survival, HP, turns and the named enemy's kill turn at each fight (`pnpm sim:calibrate`). It matches them within about one of their standard errors on survival, HP and turns at normal cases, Big Sal and Twelve Dollars, Big Sal's kill turn, Study and leads; within about two on the Fence and Rest; it misses at Sorkin's Vault (+6 HP, z 2.5), HP as the boss starts (-10, z -7.6) and cards played a turn (z 7.7).

**careless.** The newcomer's draft, board days and rush with twice its fight dial (fallible 14). Fitted to nothing: a floor for a player who fights worse than the model players, to check a change does not only work for the newcomer. It survives 23 to 30 points less than the newcomer on the same seeds and loses 15-17 HP more over the act, nearly all of it at the two elites.

## Act 1 baselines (measured, `pnpm sim:fights --skill NAME --seeds dev --runs 500` and `--seeds confirm --runs 200`, --workers 4, rows in scratch `cal/base-out/`)

dev[0..500) (measured; HP lost a fight, a death counting the HP going in / median turns / deaths of fights):

| | expert | mid | newcomer | careless |
|---|---|---|---|---|
| won | 500/500 (100.0%) | 493/500 (98.6%) | 469/500 (93.8%) | 356/500 (71.2%) |
| act damage (95%) | 22.1 [21.2, 22.9] | 45.0 [43.4, 46.5] | 69.9 [67.7, 72.0] | 87.1 [84.8, 89.4] |
| HP as the boss starts | 69.0 | 59.6 | 58.8 | 52.1 |
| Study / Rest / Fence a run | 3.00 / 0.00 / 1.00 | 3.00 / 0.00 / 1.00 | 1.21 / 0.95 / 0.49 | 0.92 / 1.03 / 0.40 |
| fights / leads followed a run | 8.00 / 6.00 | 7.95 / 5.96 | 9.13 / 7.18 | 8.10 / 6.36 |
| normal cases | 0.4 / 2 / 0 of 2835 | 1.2 / 3 / 0 of 2835 | 1.2 / 3 / 0 of 3186 | 1.7 / 3 / 0 of 2881 |
| Big Sal's Back Office | 7.3 / 6 / 0 of 169 | 17.6 / 7 / 1 of 169 | 30.2 / 6 / 7 of 448 | 43.5 / 8.5 / 76 of 434 |
| Twelve Dollars and a Watch | 11.8 / 5 / 0 of 496 | 23.2 / 7 / 6 of 479 | 25.2 / 6 / 19 of 456 | 36.3 / 7 / 50 of 363 |
| Sorkin's Vault (boss) | 5.7 / 7 / 0 of 296 | 11.0 / 9 / 0 of 254 | 13.1 / 8 / 2 of 219 | 17.2 / 9 / 6 of 156 |
| The Ledger Cage (boss) | 5.3 / 7 / 0 of 126 | 9.7 / 9 / 0 of 118 | 12.2 / 8 / 2 of 200 | 16.1 / 10 / 6 of 153 |
| The Roofs (boss) | 4.6 / 8 / 0 of 78 | 10.0 / 9 / 0 of 121 | 16.6 / 9 / 1 of 55 | 21.9 / 10 / 6 of 65 |
| fulton_street_at_dawn | 1.1 / 4 / 0 of 166 | 4.0 / 4 / 0 of 166 | 3.4 / 4 / 0 of 166 | 4.0 / 4 / 0 of 166 |
| night_court | 2.0 / 2 / 0 of 174 | 2.1 / 3 / 0 of 174 | 2.3 / 2 / 0 of 174 | 1.9 / 3 / 0 of 174 |
| ninth_street_shakedown | 0.3 / 2 / 0 of 428 | 1.2 / 2 / 0 of 420 | 1.5 / 3 / 0 of 466 | 2.1 / 3 / 0 of 410 |
| somebodys_been_in_her_room | 0.8 / 3 / 0 of 160 | 2.3 / 3 / 0 of 160 | 1.6 / 3 / 0 of 160 | 2.4 / 3 / 0 of 160 |
| the_jungle_under_the_viaduct | 0.0 / 2 / 0 of 500 | 0.1 / 2 / 0 of 495 | 0.0 / 2 / 0 of 486 | 0.2 / 2 / 0 of 422 |
| chalk_on_the_water_tower | 0.0 / 2 / 0 of 306 | 0.3 / 2 / 0 of 300 | 1.0 / 2 / 0 of 356 | 1.5 / 3 / 0 of 333 |

confirm[0..200) (measured; HP lost a fight, a death counting the HP going in / median turns / deaths of fights):

| | expert | mid | newcomer | careless |
|---|---|---|---|---|
| won | 200/200 (100.0%) | 197/200 (98.5%) | 195/200 (97.5%) | 136/200 (68.0%) |
| act damage (95%) | 22.3 [21.0, 23.7] | 46.1 [43.8, 48.4] | 71.2 [67.6, 74.7] | 85.7 [82.3, 89.1] |
| HP as the boss starts | 68.7 | 59.0 | 59.2 | 55.8 |
| Study / Rest / Fence a run | 3.00 / 0.00 / 1.00 | 3.00 / 0.00 / 1.00 | 1.14 / 1.03 / 0.48 | 0.91 / 0.99 / 0.45 |
| fights / leads followed a run | 8.00 / 6.00 | 7.96 / 5.97 | 9.22 / 7.24 | 8.02 / 6.30 |
| normal cases | 0.4 / 2 / 0 of 1133 | 1.2 / 3 / 0 of 1133 | 1.2 / 3 / 0 of 1292 | 1.8 / 3 / 0 of 1142 |
| Big Sal's Back Office | 7.2 / 6 / 0 of 68 | 17.4 / 7 / 0 of 67 | 30.5 / 7 / 2 of 180 | 41.5 / 8 / 29 of 173 |
| Twelve Dollars and a Watch | 12.3 / 5 / 0 of 199 | 23.8 / 6 / 2 of 195 | 25.5 / 6 / 2 of 176 | 37.4 / 8 / 29 of 146 |
| Sorkin's Vault (boss) | 5.3 / 7 / 0 of 111 | 10.2 / 8 / 1 of 99 | 13.3 / 8 / 0 of 93 | 16.4 / 10 / 1 of 61 |
| The Ledger Cage (boss) | 4.7 / 7 / 0 of 51 | 8.7 / 9 / 0 of 49 | 11.7 / 9 / 1 of 72 | 14.6 / 9 / 3 of 52 |
| The Roofs (boss) | 5.7 / 8 / 0 of 38 | 12.4 / 10 / 0 of 50 | 21.7 / 9 / 0 of 31 | 24.3 / 10 / 2 of 29 |
| fulton_street_at_dawn | 1.4 / 4 / 0 of 60 | 4.8 / 4 / 0 of 60 | 3.4 / 4 / 0 of 60 | 5.2 / 4 / 0 of 60 |
| night_court | 2.0 / 2 / 0 of 74 | 1.8 / 3 / 0 of 74 | 1.9 / 2 / 0 of 74 | 1.8 / 3 / 0 of 74 |
| ninth_street_shakedown | 0.2 / 2 / 0 of 175 | 1.1 / 2 / 0 of 169 | 1.8 / 3 / 0 of 174 | 2.4 / 3 / 0 of 162 |
| somebodys_been_in_her_room | 0.5 / 3 / 0 of 66 | 2.1 / 3 / 0 of 66 | 1.4 / 3 / 0 of 66 | 2.2 / 3 / 0 of 66 |
| the_jungle_under_the_viaduct | 0.1 / 2 / 0 of 200 | 0.0 / 2 / 0 of 198 | 0.1 / 2 / 0 of 198 | 0.0 / 2 / 0 of 166 |
| chalk_on_the_water_tower | 0.1 / 2 / 0 of 123 | 0.5 / 2 / 0 of 122 | 0.9 / 2 / 0 of 147 | 1.8 / 3 / 0 of 128 |

Paired by seed (measured, 95%): dev, mid minus expert -1.4 [-2.4, -0.4] points won, +22.9 [+21.5, +24.3] act damage; newcomer minus mid -4.8 [-7.2, -2.4], +24.9 [+22.4, +27.5]; newcomer minus expert -6.2 [-8.3, -4.1], +47.8 [+45.5, +50.1]; careless minus newcomer -22.6 [-26.7, -18.5], +17.2 [+14.4, +20.1]. Confirm: mid minus expert -1.5 [-3.2, +0.2], +23.8 [+21.3, +26.2]; newcomer minus mid -1.0 [-3.8, +1.8], +25.1 [+20.8, +29.3]; newcomer minus expert -2.5 [-4.7, -0.3], +48.8 [+44.9, +52.8]; careless minus newcomer -29.5 [-35.8, -23.2], +14.6 [+10.3, +18.8].

- The newcomer's survival differs by pool: 93.8% on dev, 97.5% on confirm, 94% on the players' seeds; the players 86% +- 10 (12 of 14; 13 of 14 without sonnet-2's H1 lock, which the bill removed). The pools differ by about 4 points for every skill here (the sim diagnosis saw 5).
- Where each skill dies (dev): the newcomer at Twelve Dollars 19 and Big Sal 7 of about 450 fights each, the boss 5; careless 76 and 50 at the elites, 18 at the boss; mid 7, all but one at Twelve Dollars; the expert never.
- Card picks against the players' (take rate on the cards they were offered 4+ times, dev rows): sum of z^2 over 44 cards expert 318.9, mid 317.4, newcomer 91.6, careless 95.5 (chance alone gives about 44). Deduce: players 6/9, expert 0%, newcomer 17%; Jimmy 5/9: 13% -> 23%; Cross-Reference 4/6: 29% -> 54%; Loose Thread 5/8: 23% -> 56%; Con Artist 5/7: 62% -> 17% (the expert's refit over-takes it; the players took it as a boss rare); Haymaker 2/2: 100% -> 73%.
- The expert's and mid's numbers reproduce the scorer step's report for the expert (dev 500/500, act damage 22.1) but not for mid (493 and 45.0 here, 496 and 41.5 there). This step leaves mid's play unchanged (dev[0..60): 60 of 60 runs identical, fight by fight, against a scratch archive of a38d6b93; measured), so the difference is in what that report measured, not here.
- Time a run a thread at 4 workers (load 10-35): expert 0.55-0.70 s, mid 0.65-0.67 s, newcomer 1.13-1.35 s, careless 1.38-1.43 s; all under 2.5 s (measured).
- The rush is a style, not a blind spot of T2 (measured, `sim:fights --a "--skill expert" --b "--skill expert --eval defeatTarget=0.6"`, dev[0..300), paired): wins 300 -> 300, act damage +6.2 [+5.1, +7.4], Big Sal +5.8 HP and 2.3 turns sooner, the boss +4.2 HP. A sound player gains nothing by rushing; a fallible one gains because each turn it stays it leaks HP (at e4 the rush took elite deaths from 23 to 2 of 200). So `defeatTarget` stays 0 for the expert.

## What this calibration cannot know

- **14 runs by model players, on 4 seeds, are the whole evidence.** Their survival (12 of 14) is known to about +-15 points at 95% before counting that runs on one seed share their offers and cold open, so a newcomer anywhere from about 75% to 98% is consistent with them; their HP and turn lines carry SEs of 20-35% (Big Sal 24.6 +- 4.8, Twelve Dollars 20.8 +- 6.8 over 8 fights, the boss 8.0 +- 2.3 over 12). The fit fixes a style and a skill level, not a number to tune to (inferred).
- **No human is in it.** The players were Claude, GPT and Codex models reading the manual; a human first-timer may draft, rest and fight differently in ways no line here can see (guess).
- **The players played build 41e8f213**, before the bill, rule 129's keyed rolls, the boss order (the Roofs first) and the lead windows of today. Their offers, their seeds' boss case (all Sorkin's Vault) and their elite days are that build's; the bots play today's game on the same seeds, so a line can differ because the game changed (inferred: HP as the boss starts and Twelve Dollars' day are the likeliest).
- **The run policy's fit is on their screens, read by today's features.** Card features use today's card texts (five cards changed since the pilot build); board features read their leads with today's case data. The fits are conditional logits: 124 card rewards and 133 board days, ridge by leave-one-run-out cross-validation; held out, a card pick is read at -1.105 a choice (uniform -1.386) and a board day at -1.401 (uniform -1.791). About half of their picks are still the model's second choice or worse.
- **Lines the newcomer misses** (above): Sorkin's Vault HP (+6), HP as the boss starts (-10), Rest (+0.3 a run), plays and spends a turn. Survival on dev (93.8%) and confirm (97.5%) sits above the players' 86%, inside their uncertainty and near 93% without the lock the bill removed.
- **Mid's and the expert's lines are not fitted to anyone**; careless is a floor by construction (twice the newcomer's dial), not a measured kind of player.

## Checks (measured)

- The expert plays as before this step: dev[0..40), 40 of 40 runs identical fight by fight against a scratch archive of a38d6b93; mid likewise on dev[0..60) (60 of 60). `defeatTarget` 0 and no run spread leave every default bot's arithmetic unchanged (inferred from the code: 0.6 + 0 is 0.6 exactly; the spread is off unless `--run-temp` is given).
- Tests (packages/sim/test/players.test.ts; each fails before this step, as the record, the spread and the fitted table did not exist and the provisional newcomer read the players' board days at -1.580 and their rewards at -1.193): the record equals the logs as written (every take and skip, off-duty day, "Case closed on turn N" and result); the record counts 12 of 14 won with both deaths at an elite; a bot's rewards are booked with the offer the screen showed and its pick; the newcomer reads the players' rewards above -1.11 and their board days above -1.41, and beats the expert's table by 0.15 and 0.5 a choice; the spread takes each option as often as exp(score / T) says over 4,000 salts and without it always the best. skills.test.ts names the new presets.
