# balance-bots notes (calibrating the bots before balance numbers)

Owner of this file: the balance-bots run. Appended as work goes; continue from here.

## 2026-12-03 start

- Read worker.md, poteto-mode SKILL.md, README, sim.notes.md, integrate-4a.notes.md.
- Paths: packages/core, mechanics, sim, content-noir, bible 01 + 04, DESIGN.md.
- Other runs in the tree: balance (core rules/sim/content numbers), model-player (protocol/players/wiki), client, review. core/src/examples/{run,types}.ts and new examples/{checks,run-level}.ts are another run's uncommitted work: do not commit them.

## Baseline (2026-12-03, this tree, before any change)

- `pnpm typecheck` clean (1.1 s).
- T2 dev[0..300) Regular: 246/300 won (82%; the 86% in integrate-4a was older content). 0.945 s per run per thread. Turns: forced 1%, clear 4%, close 84%, trap 10%, 59.7 plans per turn.
  Deaths: Twelve Dollars 10% (28/280), Big Sal 7%, Ledger Cage 3%, Sorkin's Vault 1%. HP lost: Twelve Dollars 29.1, Big Sal 25.9, Ledger Cage 11.3, Vault 9.7, normal cases <= 1.8.
- Never-picked cards confirmed: their faceWorth is low because the cheap scorer prices window counts as 2 (amountOf base + per*2) and scry at 1 per card; Crime Scene (scry 5 draw 5) prices at 18.5.

## Plan

1. BotSpec gets `eval` and `run` weight overrides (dotted paths), CLI `--eval k=v`, `--run k=v`.
2. Fight-level tuner for EVAL_WEIGHTS: harvest encounter starts from T2 dev runs, coordinate search on paired fights (score = HP after the fight, -100 on a death), confirm with sim:ab on the confirm pool.
3. P4 lookahead (src/lookahead.ts): per option, S resampled futures (CRN: same sample k for every option), play H days with a cheap T2, optional boss probe; label dataset + offline RUN_WEIGHTS fit for agreement.
4. Turn classes: best value per first-action class through the transposition DAG, targets canonical up to symmetric enemies; bands from the gap distribution.
5. Forks 9/10 tool, 6. dial, 7. card arms.

## Progress 2026-12-03 (session 1, ~2 h in)

- Long jobs run from a frozen snapshot (scratchpad bb/snap1: core, mechanics, content-noir, sim as of the start), because the pool starts fresh workers per job batch that import the live sources, and other runs are editing core/content now. snap.sh NAME = snap1's core/content + the live sim.
- Built: BotSpec `eval`/`run` overrides + CLI `--eval`, `--run`; `--bot p4` (src/lookahead.ts, LookaheadBot); generic job pool (src/jobs.ts: runs, harvest, fights, labels, forks); src/fights.ts (harvest encounter starts, replay fights); bin/tune-eval.ts; src/labels.ts + bin/run-labels.ts (label, agree, fit); src/forks.ts + bin/forks.ts; bin/card-arms.ts; RunRow.bossHp and Stats.bossReached/bossHpSum; fallible now dials plans only (run decisions take the best).
- Turn classes: "distinct plan" was "a different first action". Merging symmetric targets alone is not enough: with transpositions counted, commuting plays make different first actions reach the same plan (gap 0 on half the turns). Now plans carry outcomeKey (model.ts): where the plan leaves the encounter after the enemy turn, uids replaced by what they are; a won fight keyed by its result (HP, gold, flags, rewards); a chance play keyed by its per-sample outcomes. SearchResult.second = best plan with another key. 60 dev runs: no second 9%, exact ties 19% (mostly damage splits the linear enemyHp term cannot tell apart), body 0.01-12 HP-eq, a cluster >= 30 (win now vs not, 15%).
- Fork 10 first look (2 runs, 43 scries): greedy loses 3.5% of the expected window objective against expectimax over the unseen pile (threshold 2%); hindsight bound 3.8%.
- P4 cost (one thread): S=4, H=1, boss probe, rollout T2 beam 3 / 12 nodes: 8.8-12 s per run; S=3: ~6 s.
- Lookahead noise: 2-run smoke label (S=6): card split-half 22% (noise), board 45%. Engine shuffle note: rollShuffle is position-keyed Fisher-Yates, so adding a card (largest uid, last) changes the order of one other card only: rollouts are already well paired at encounter starts.
- EVAL tuner (fights from 200 dev runs, 2,099 fights; score = HP when the fight ends, -100 on a loss): enemyHp 0.4 -> 0.6 (+1.21 +- 0.39, deaths 39 -> 24), window 0.35 -> 0.175 (+0.66 +- 0.25, deaths -> 15). survive has no effect on Act 1 (no Survive steps reached).

## Labels, first set (2026-12-03)

- 16 dev runs (seeds 300..316), T2 + cheap scorer playing, P4 lookahead S=16, H=1, boss probe, rollout T2 beam 3/12 nodes, no chance: 335 decisions in 555 s on 2 workers.
- Agreement (strict / within 2 paired SE / lookahead split-half 8 vs 8): board 10% / 58% / 53%; card 44% / 88% / 56%; fence 43% / 100% / 29% (n 7); relic 100% (Act 1's boss relic choice ends the run: all options equal). All: 31% / 76% / 56%.
- Split-half ~55% means one 8-sample label is barely reliable; strict agreement of any scorer is capped near that. Card effects on one boss probe are small against the probe's spread.
- Board disagreements are systematic: the cheap scorer almost never goes off duty (off-duty left stays 3.7-4.0 to day 11; rest only below ~75% HP, study 7 < follow 10, the Fence only at 150 gold), so 4 off-duty actions per act are wasted. Lookahead: study on day 2 is +9.6 HP over following, day 3 +3.6; rest at full HP -15, below half HP +2; the Fence on day 2 +4.2.

## EVAL_WEIGHTS settled, P4 measured (2026-12-03)

- Tuner pass 0 over 22 weights kept enemyHp 0.6 and window 0.175; a refinement pass (enemyHp 0.84/0.36, window 0.245/0.105, enemyAlive 5.6/2.4) found nothing past 2 SE. survive, junk, optionalFilled, playerStatus.bleeding, meter barely move fights in Act 1.
- Confirm pool (live content as of 36a987bb, snapshot snap2): T2 86.4% -> 92.1% (+5.7 [1.8, 9.6], 280 pairs, SPRT b-better), final HP +4.1. Greedy 32% -> 66% (50 pairs). Applied in eval.ts (committed 26d21ffc).
- P4 (S=4, H=1, boss probe) vs T2+cheap, dev[300..400), old EVAL: 100/100 vs 86/100 (+14 [7.2, 20.8]); HP at the boss 68.9 vs 59.8; 8.2 encounters vs 10.9 (P4 uses its off-duty days). 17.8 s per run under a machine load of 30-80 (T2 1.74 s in the same run, 0.95 s unloaded): about 9-10 s unloaded. Over the 6 s budget: cut samples.
- Noise floor for turn classes: the leaf value of a non-chance plan is the same on every sample (8 samples, 174 turns: SD 0), because evaluate reads nothing the samples redraw. So "close" cannot be anchored on sampling noise; it is anchored on the eval's unit (under 1 HP-equivalent).
- Labels with every option equal on every sample (the reward after the act's boss) are dropped: they are moot.
- RUN_WEIGHTS fit round 1 (regret on 335 labels): board strict 10% -> 58% (split-half 53%), tied 92%; all tied 90%. Fitted: follow 4.22, hintMatch -0.56, eliteHealthy 3.38, rest 63.3, restBase -0.25, study 10.5, studyPerDay 0.625, offDutyUrgency -0.625, fence 10.1, expiring 2.5, fenceGold 187.5. Labels came from a policy that never went off duty, so round 2 labels states the fitted policy reaches (DAgger).

## RUN_WEIGHTS, turn classes and forks settled (2026-12-03)

- Labels round 2: 42 dev runs (400..442) played by the round-1 fitted policy, S=12: 868 decisions in 315 s on 6 workers. Union fit (1,175 non-moot choices, regret): all strict 45.1% (lookahead split-half 48.6%), tied 88.6%, value lost 2.82 HP (was 5.05); board strict 53% (split-half 51%), tied 90%; card strict 38.5% (split-half 48%), tied 87%; fence tied 97% (n 29).
- So the 80% target holds within two paired SE (88.6%); strict agreement (45%) is at the lookahead's own repeatability (48.6%), which caps any scorer.
- Dev A/B (1000..1220): T2 90.5% -> 97.3% (+6.8 [2.6, 11.0]), HP at boss 63.4 -> 69.2, encounters 11.3 -> 8.0. Confirm (1000..1400): T2 +3.3 [0.4, 6.1], HP +4.6; greedy 46% -> 96% (50 pairs). studyPerDay fitted 0 and offDutyUrgency -0.06: both features removed, and the weights without them confirmed again (confirm 1400..1740): +4.1 [1.3, 6.9], HP +5.3, SPRT b-better.
- Regression test test/run-policy.test.ts: greedy with RUN_WEIGHTS takes >= 2.5 off-duty days per run (old weights 0.875, new 4).
- T2 final on dev[0..300): 96% won, 99% reach the boss at 68.8 HP. Gaps of 9,337 turns: no second 10.7%, exact ties 14.2%, [0, 1) 39.9% (ties included), [1, 20) 31.6%, >= 20 17.7%; valley at [12, 30). TURN_BANDS = forced 20, clear 1, trap 20.
- Fork 9: 1,039 turn starts from 100 dev runs, grouped spends = full enumeration on 100% (Grease Palm 11, Both 5, Pocket 36, optional 89, Spent: text 57 turns); grouping saves 13% of step calls. Passes.
- Fork 10: 723 scries: greedy insertion loses 3.46% of the expected window objective against expectimax over the unseen pile (719 searched; any loss on 26%; scry 2 loses 10.7%, scry 3 3.3%). Fails the 2% threshold. Hindsight bound (knows the reveal order): 3.78% window, 8.7 HP-eq turn value. The alternative (T2 --exact-scry 1, expectimax at the bot's own scry decisions, 10,000 objective evaluations then greedy) is play-neutral on dev[2000..2400): -0.3 [-0.7, 0.2], HP -0.2, +7% bot time. Not adopted as default (no improvement to hold).

## Greedy, P4 budget, item 6 setup (2026-12-03)

- Greedy with the fitted run scorer and tuned EVAL: dev[0..500) 96% won (478/500), HP at the boss 60.1 (T2: 96%, 68.8). auto-balance's "choices don't matter" flag (G1 within 3 points of P4) now trips on win rate: Act 1 Regular is won by any bot that spends its off-duty days; fight skill shows only in HP at the boss (about 9 HP).
- P4 cost under a machine load of ~40 (T2 1.5 s/run in the same minute): S=3, rollout beam 3/12: 9.5 s/run; S=3, beam 2/6: 7.7 s/run (board days 470 ms each, card rewards 225 ms). Unloaded that is about 5.4 s (T2 is about 1.0 s unloaded). LOOKAHEAD_DEFAULTS now S=3, beam 2, 6 nodes.
- Per-card lookahead advantage over skipping, from the two label sets (HP at the boss probe, mean +- SE over offers x samples): Every Angle +12.5 +- 3.4, Throw Him Out +10.2 +- 2.7, Haymaker +6.3 +- 1.4, Double Cross +5.2 +- 2.2, Telegraphed +2.2 +- 2.9, Crime Scene +2.2 +- 2.3, Paper Trail +0.2 +- 3.4, Double Dealing -0.1, Lucky Break -0.1 +- 1.7, Deduce -0.2 +- 1.7, Follow the Trail -1.3 +- 2.1, Stakeout -1.3 +- 1.8, Beat Him to It -1.7 +- 3.6, Ahead of the Story -2.2 +- 3.1, Con Artist -2.9 +- 2.3, Inside Job -3.0 +- 2.5, Second Opinion -3.0 +- 1.8, Rumor Mill -3.6 +- 2.7, Peephole -5.1 +- 1.8, Cold Feet -7.6 +- 3.1.

## Dial, P4 runs (2026-12-03)

- Dial, T2 with fallible epsilon on dev[0..500) each (won / reached the boss / HP as the boss starts; deaths/played in the cases with any):
  - 0: 96.2% / 99.2% / 69.1; Big Sal 1/344, Sorkin's Vault 3/103, Ledger Cage 12/384, Twelve Dollars 3/498.
  - 1: 96.4% / 99.0% / 69.0; Vault 3/103, Ledger 11/382, Twelve Dollars 4/498.
  - 3: 95.4% / 98.8% / 68.1; Big Sal 2/346, Vault 4/101, Ledger 13/383, Twelve Dollars 3/496, wine cellar 1/321.
  - 10: 89.6% / 92.0% / 58.4; Big Sal 14/326, Vault 2/91, Ledger 12/345, Roofs 2/24, Twelve Dollars 21/440, wine cellar 1/302.
  - 30: 65.8% / 75.8% / 47.9; Big Sal 63/313, Ledger 39/279, Twelve Dollars 51/271, Vault 8/72, Roofs 5/28, others 1-2.
  - Greedy for comparison: 96% / 96% / 60.1. Greedy's HP at the boss sits near epsilon 10; its win rate near epsilon 0-3.
- P4 (S=3, beam 2/6, every option) on dev[0..150): 146/150 won, HP at the boss 69.2; paired with T2 (fitted scorer) on the same seeds 146 vs 143 (P4-only 6, T2-only 3), final HP +1.3 +- 2.7: the fitted scorer took most of P4's edge.
- P4 cost, one thread, back to back with T2 on dev[600..604) at load 14-24: every option rolled out 7.0 s vs T2 1.2 s; best 4 options (new default) 5.5 s vs T2 1.17 s. T2 is ~0.95 s on an idle machine, so P4 is about 4.5 s.
- Pick rates (picked/offered) of the 20 named cards, new cheap scorer (T2 dev[0..300)) vs P4 (dev[0..150)): Inside Job 0/49 vs 7/22; Paper Trail 0/43 vs 5/18; Stakeout 0/107 vs 10/55; Deduce 0/108 vs 9/61; Ahead of the Story 0/56 vs 1/33; Follow the Trail 0/50 vs 3/32; Peephole 1/113 vs 5/64; Con Artist 1/60 vs 0/28; Double Dealing 3/52 vs 1/31; Lucky Break 0/51 vs 4/23; Crime Scene 61/61 vs 22/25; Rumor Mill 46/46 vs 4/20; Cold Feet 62/63 vs 2/25; Throw Him Out 46/50 vs 15/30; Double Cross 34/38 vs 9/24; Haymaker 100/108 vs 9/51 (+5 bought); Every Angle 49/54 vs 12/27; Telegraphed 30/35 vs 5/17; Second Opinion 1/39 vs 2/17; Beat Him to It 37/43 vs 4/22.

## Correction (2026-12-03)

- run-labels.ts label mode parsed `--run` into the agreement report only; the playing bot never got it. So "round 2" (labels-b, dev 400..442) was played by the old weights too, not by the round-1 fit, and the RUN_WEIGHTS fit is on 1,175 choices from the old policy's states (not DAgger). The fitted weights were validated by play regardless (dev and confirm A/Bs). Fixed: label mode now passes `--run` to the playing bot. A held-out label set under the final scorer measures agreement on its own choices.

## Card arms, first pass (2026-12-03)

- bin/card-arms.ts, T2 with the fitted scorer, dev[0..200), all 20 named cards, prefer and omit arms (41 arms, 1,600 s on 6 workers at load 10-40). Base 191/200 (95.5%). Base turn classes (6,187 turns, new bands): forced 23.9%, clear 29.1%, close 40.5%, trap 6.5%.
- No arm moves the Act 1 win rate: every 95% CI includes 0; the largest are Stakeout forced in +1.5 [-0.2, 3.2] (3/0), Deduce forced in -1.0 [-2.4, 0.4] (0/2), Haymaker forced out +1.0 [-1.0, 3.0] (3/1). At 95.5% base wins a 200-pair arm cannot see a card.
- Final HP is no measure at all here: rule 101's boss heal leaves every winner near full, so final HP only restates the wins. ab.ts now also reports HP as the boss starts over pairs that both reached it; a second pass uses it on dev[200..500) for the cards the lookahead never wants and the always-picked ones it does not want.

## Agreement, held out and on policy (2026-12-03)

- labels-c: the final scorer playing dev[3000..3040), S=12, every option, rollout beam 3/12: 658 choices in 191 s on 6 workers. All: strict 43.0%, within 2 paired SE 90.9%, lookahead split-half 37.7%, value lost 1.65 HP (old scorer on its own states: 5.05). Board: 52.6% / 93.4% / 39.2%, lost 1.27. Card: 30.0% / 87.5% / 35.7%, lost 2.17. Strict agreement is at the labels' own repeatability, so the 80% target is met in the only sense the labels can support (a pick the lookahead cannot tell from its best).

## Card arms, second pass and difficulty (2026-12-03)

- dev[200..500), T2, 11 cards, win and HP as the boss starts: base 290/300 (96.7%); turn classes on 9,246 turns forced 24.5%, clear 29.2%, close 39.5%, trap 6.9%. Every arm's win change and boss-HP change has a CI around 0: forced in, Con Artist 0.0, Double Dealing +0.3, Ahead of the Story 0.0, Peephole +0.3 (boss HP -0.2 [-0.4, 0.0]), Follow the Trail 0.0, Deduce +1.0 [-0.1, 2.1], Inside Job +0.7, Stakeout +0.3; forced out, Cold Feet +0.3, Rumor Mill +0.7, Haymaker -0.7 [-2.0, 0.6]. HP at the boss saturates as well: the fitted scorer rests before the boss, so the base reaches it at about 69 of 70.
- T2 on Hard, dev[0..120): 113/120 (94%), HP at the boss 58.1. The bible's targets are an expert at 75%+ on Regular and about 25% on Hard; a bot that spends its off-duty days is far above both. Content numbers are the balance run's, so this is a report, not a change.
- So by the task's rule (lookahead never wants it and forcing it in lowers the win rate) no card can be called a problem yet: the win rate cannot move. The candidates, by lookahead alone: Con Artist (P4 0/28; take - skip -2.9 +- 2.3), Ahead of the Story (1/33; -2.2 +- 3.1), Double Dealing (1/31; -0.1), Peephole (5/64; -5.1 +- 1.8), and among the always-picked, Cold Feet (2/25; -7.6 +- 3.1) and Rumor Mill (4/20; -3.6 +- 2.7). A third pass runs these under the epsilon-30 dial (66% wins).
- Third pass, T2 fallible 30 on dev[500..800): base 217/300 (72.3%); turn classes forced 18.4%, clear 32.0%, close 43.1%, trap 6.5%. Forced in: Peephole 0.0 [-2.9, 2.9] (10/10), HP at the boss -0.9 [-1.8, 0.1]; Con Artist +0.3; Ahead of the Story -0.3 [-1.0, 0.3]; Double Dealing 0.0. Forced out: Cold Feet -0.7 [-2.5, 1.2] (3/5). Still no card moves the win rate. Written into bible part 4 section 13.

## Not done

- The cheap scorer's card terms: card labels are noisy (split-half 36-48%) and the fit found no better card weights; the scorer still never takes the ten "never picked" cards and always takes Cold Feet and Rumor Mill, which the lookahead does not want. A per-card value table distilled from many more labels is the next lever.
- Fork 10's alternative is built (--exact-scry 1) but not the default: play-neutral.
- A forced-arm measure that can see a card at this difficulty: per-fight HP lost in elite and boss fights, or arms on content made harder (the balance run's numbers).
