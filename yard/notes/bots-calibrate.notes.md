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
