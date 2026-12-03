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
