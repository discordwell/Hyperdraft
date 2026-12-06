# tune-fit: labels a refit can trust, the refit, and Act 1 as it stands (retuning step 1 of the tuning run)

Task (2026-12-05): measure what a refit label's compute buys (options' values against their spread over shuffles;
how often a decision matters; what is dominated early); make labels cheaper per bit of signal, judged by split-half
agreement on decisions that matter and labels per worker-hour (target: 60% or more at no more compute a round); the
board view carries what Rest would heal (a contract change; the client's ask written); refit on the committed content
(b094d3a4 and after) as many rounds as agreement needs, and say whether the newcomer is calibrated; then the whole act
at every preset on 300 dev seeds paired with the trunk's committed table. Labels: measured, inferred, guess.

Scratch: the session scratchpad's `tf/`.

## Progress

- Merged hyperdraft-yard-design-64a80661 (fast-forward to fe383356). rulings.md identical to the main line's copy.
- The shipped run policy (policy/run-policy.json) is 2c5754fe's: fitted before b094d3a4 (tune-attrition), so every
  run-level number on the committed content so far was read on a table fitted to the older game.
- 18:27 measurement labels started: `sim:fit --runs 10 --rounds 1 --samples 16 --census-runs 20` (dev[5000..5010),
  the shipped table, the committed content; `tf/m16`). 194 decisions, 16 shuffles an option (samples 0-3 are the
  4-sample label's own, so the old labels nest inside). Scripts: `tf/an.ts` (noise, split-half at 2v2/4v4/8v8, early
  drops), `tf/tv.ts` (the options' true spread with the noise taken off, CRN-aware), `tf/race.ts` (label schemes run
  on each half of the samples alone: agreement and cost), `tf/dv.ts` (deaths and day).
- Built while it ran (not yet measured in a fit): `raceOptions` in fit.ts (every option plays `--samples`, then rivals
  plainly worse than the leader stop and the rest play on to a cap; `--race CAP,Z,FLOOR`; off by default, and off it
  plays exactly today's rollouts in today's order), the fit's reports read labels whose options played different
  counts (paired over the samples both played), `fit-race.test.ts`.
- Item 3 built: `BoardView.restHeals` (rule 110: what Rest would heal today; core `restHealOf`, which Rest's step now
  heals by), the text game's board says it, a truth test that it is what Rest's step heals
  (`protocol/test/truth/rest-heals.test.ts`), the client's ask in `notes/gameplay-client-asks.md`.

## 1. What a label's compute buys (measured, `tf/m16`: 184 labels of 194 decisions, 16 shuffles an option, the expert's T2 rollouts, the shipped table, committed content; `tf/m16-an.txt`, `m16-tv.txt`, `m16-clean.txt`)

- Cost: 2,895 s on 8 workers for 194 jobs of 16 shuffles: 119 worker-s a label, so about 30 at today's 4 (load 12 to 17).
- Noise: an option's act result over shuffles has an SD of 12.8 HP (median; mean 14.4, P90 21.1; day 2-4 17.8, day
  9-11 8.9). Paired by shuffle (common random numbers: the engine's rolls are keyed by case and card, rule 129) the best
  and second options differ with an SD of 12.1 against 16.3 unpaired: the pairing takes off a quarter, no more,
  because a different card or day sends T2 down a different path.
- The options' true spread (the per-shuffle noise taken off, CRN-aware): SD of the options' values 3.6 HP on a card
  reward, 4.3 at the Fence, 14.8 on a board day; but 80% of all the true spread sits in a tenth of the labels (90% in a
  fifth): an elite lead on days 2-4 at full HP is 64 HP worse than the best other lead (the starter deck dies at Big
  Sal), on days 5-8 25 worse. Per-shuffle noise of an option's centered value: card 7.7, board 13.4, Fence 9.4.
- How often a decision matters: on 16 shuffles the best option beats the second by more than 2 paired SEs in 15% of
  labels (median 0.85 SEs; best less second 2.3 HP median). In most decisions the top two are within noise of each
  other at any count a round can afford; a tenth hold most of what a label can tell.
- Split-half (each half picks its best): 2 v 2 shuffles (today's) 34%, 4 v 4 36%, 8 v 8 47%; on the 15% separated at
  16, 58% / 76% / 100%. By kind at 2 v 2: card 38%, board 31%, Fence 36%.
- Dominated early: after 2 shuffles, an option trailing the leader by more than 20 HP is 16% of options and the
  16-shuffle best 5% of the time (30 HP: 6%, never the best).
- Deaths: 1.2% of rollouts, in 27% of labels (most in an elite on days 2-4).
- Clean split-half (one set of 8 shuffles says whether a decision matters, the other 8 are the label under test, both
  ways round; cost weighted by the days a rollout plays): on decisions that matter (the reference's best past its
  second by 1.5 SEs; 31 of 184), today's 2 v 2 agrees 39% (a half finds the reference's best 47%); 4 v 4 fixed 45%
  (56%) at 2x the compute; a race (2 shuffles, rivals past 1 SE with the SD floored at 12 stopped, on to 4) 48% (60%)
  at 1.4x. More shuffles of today's rollouts alone cannot reach 60% at today's compute: the per-shuffle noise is the
  act's own (16 HP over seven fights), not something pairing or racing removes.

## 2. Cheaper labels: rollouts and races (measured)

- What a rollout costs (one label of 4 options x 2 shuffles, one thread, load 15): T2 as the expert plays 14.1-16.9 s;
  beam 5 / 60 nodes 10.0 s; one chance sample (chanceSamples 1) 5.5 s; both 4.5 s. A round's 16-shuffle labels on the
  same 194 decisions: 2,903 s at the expert's T2, 841 s at both cuts (3.45x).
- Is the cheap roller the same judge? `tf/c16` (both cuts, 16 shuffles, the same decisions, `tf/xr.ts`): the options'
  centered values against the expert roller's correlate as the two rollers' own reliabilities allow (r 0.943 against
  0.929 with no bias; card 0.78 against 0.66, board 0.95 against 0.95). On decisions that matter (the expert roller's
  16 shuffles separate its best by 1.5 SEs, 45 of 184), the cheap roller's two halves, each racing 3 to 8 shuffles
  (rivals 1 SE behind with the SD floored at 12 stopped), agree 69% and each finds the expert roller's best 80-84%, at
  0.66x of today's compute a label; today's 2 v 2 at the expert's T2 agrees 49% there (and that number leans its
  way: its halves are the reference's own shuffles).
- But both cuts together make a weaker player where it counts: made to take every elite, the expert with both cuts
  survives 53.3% against 62.0% (-8.7 points [-16.1, -1.3], dev[0..150), paired), loses 5.7 HP more [2.1, 9.3]; and
  the labels price elites lower (an elite lead on days 5-8 at 60-89% HP: -27.1 against the expert roller's -16.9; at
  90%+ -29.8 against -24.8). Each cut alone is inside the noise: one chance sample -1.3 points [-8.7, 6.1], -2.0 HP
  [-5.5, 1.6] on the risky route, -1.1 HP [-2.4, 0.3] on the expert's own; beam 5 / 60 nodes -1.3 points, -1.4 HP
  [-4.5, 1.9] and -0.5 [-1.5, 0.5]. One chance sample is the larger saving (2.6-3x), so it is the one kept; its
  labels on the same decisions are being measured (`tf/s16`).
- Finding for step 5 (measured, the shipped table on the committed content): the expert made to take every elite
  survives Act 1 62.0% (93 of 150, dev[0..150)). Elites are deadly now.
- One chance sample alone (`tf/s16`, the same 194 decisions, 16 shuffles; 1,083 s against the expert roller's 2,903:
  2.68x; `tf/xr-s16.txt`): the options' centered values correlate with the expert roller's as both rollers' noise
  allows (r 0.940 against 0.926; card 0.81 against 0.71, board 0.95 against 0.94). Clean split-half on the decisions
  that matter (the expert roller's 16 shuffles as the judge, 1.5 SEs, 45 decisions), cost against today's label
  (4 shuffles an option, expert roller) weighted by the days each rollout plays:

  | label | agrees, all 184 | agrees where it matters | finds the judge's best | compute |
  |---|---|---|---|---|
  | today: 4 shuffles, expert's T2 (halves 2 v 2, leaning toward the judge: its own shuffles) | 40% | 49% | 71-73% | 1.00x |
  | expert's T2, 8 shuffles (4 v 4) | 41% | 73% | 82-91% | 2.00x |
  | one chance sample, 8 (4 v 4) | 36% | 53% | 69-73% | 0.74x |
  | one chance sample, 12 (6 v 6) | 43% | 76% | 78-84% | 1.11x |
  | one chance sample, two races of 2 to 8 (rivals 1 SE behind stopped, SD floor 12) | 45% | 64% | 67-80% | 0.67x |
  | **one chance sample, two races of 3 to 8 (kept)** | 48% | 73% | 76-80% | 0.83x |
  | one chance sample, two races of 4 to 8 | 51% | 78% | 78-82% | 0.96x |

  At 2 SEs (27 decisions) the kept label agrees 85% (today's 56%). Kept: two races of 3 to 8, the most agreement under
  today's compute with room left; labels per worker-hour 1.2x today's.
- Its lean: the elite. On the 83 decisions with an elite lead, the one-chance-sample labels price the elite 3.1 HP
  [0.7, 5.4] lower against the best other lead than the expert's T2 does (both cuts: 5.4 [3.1, 7.6]). So the label's
  rollouts play an elite's fight with the expert's own T2 (fit.ts labelRoller, `fullTiers`), a few turns of a rollout;
  measured on the same 83 decisions (`tf/e16`).
  Result: with the elite's fight at the expert's T2, the labels price the elite as the expert's T2 does: 0.2 [-0.7,
  1.1] HP over the 83 decisions (days 5+: 0.0 [-0.9, 0.9]).
