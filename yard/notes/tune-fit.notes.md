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
  today's compute with room left; labels per worker-hour about 1.13x today's (inferred from two measures: the refit's
  labels played 2.36x today's rollouts, each 2.68x cheaper; an interleaved timing was started and stopped at 00:10 for
  the machine's load, its one finished batch dominated by the longest jobs).
- Its lean: the elite. On the 83 decisions with an elite lead, the one-chance-sample labels price the elite 3.1 HP
  [0.7, 5.4] lower against the best other lead than the expert's T2 does (both cuts: 5.4 [3.1, 7.6]). So the label's
  rollouts play an elite's fight with the expert's own T2 (fit.ts labelRoller, `fullTiers`), a few turns of a rollout;
  measured on the same 83 decisions (`tf/e16`).
  Result: with the elite's fight at the expert's T2, the labels price the elite as the expert's T2 does: 0.2 [-0.7,
  1.1] HP over the 83 decisions (days 5+: 0.0 [-0.9, 0.9]).

## 4. The refit (measured; `tf/fit1`, `tf/fit1.log`)

- `sim:fit --runs 40,20 --rounds 2` with the new labels, from the shipped table (2c5754fe's), on the committed content.
  Round 1: 729 labels from 40 runs (769 jobs, 40 with no consequence), 3,289 s on 8 workers at load 20 to 109 (another
  project's jobs; today's round took 2,330 to 2,668 s at load 10 to 14, so the wall times do not compare: a paired
  timing is below). Rollouts a label 39.0 against today's 16.5 (2.36x), each 2.68x cheaper: 0.88x of today's compute.
- Round 1's held-out fifth (143 decisions): the start table loses 2.75 HP a decision against the labels' best, the
  fit 2.27, a random pick 7.46; r2 0.41 to 0.53 by lambda (before: negative at every lambda). Held-out loss by lambda:
  3: 2.30, 10: 2.32, 30: 2.27, 100: 2.10, 300: 2.15, 1000: 2.27 (SE about 0.28 each). The one-SE rule kept 1000
  again: but every lambda is read on the same decisions, and the SE it used is the spread of one lambda's losses over
  decisions (how much each decision can lose), not the error of the difference between two. Fixed: the rule reads the
  paired error (`chooseLambda`, a test that bites: a lambda worse by 1 on every decision is never kept). The tables are
  fitted again from the saved labels with it (`--refit`) once round 2 is in.
- Round 2: 362 labels from 20 runs played by round 1's table (382 jobs), 2,690 s at load 30 to 130 (other projects).
- The tables fitted again from the saved labels with the paired rule (`--refit`, from the trunk's table as the start,
  `tf/fit1-refit.log`): round 1 keeps lambda 300, round 2 1000 (held-out loss 3: 2.43, 10: 2.35, 30: 2.20, 100: 2.31,
  300: 2.32, 1000: 2.21, r2 0.47 to 0.54: flat from 30 up, so 1000 is within the paired error of the best, a reading
  of the labels now and not of their noise). Round 2's held-out fifth (218 decisions): the trunk's table loses 2.91 HP
  a decision against the labels' best, the refit 2.21, a random pick 8.49; cards 3.40 -> 1.67, board 2.31 -> 2.43
  (inside the noise), Fence 4.19 -> 3.17.
- The labels' own agreement over all 1,091: split-half 37.9% (card 40.0%, board 37.6%, Fence 30.8%); where the decision
  matters by its own samples (best 1.5 paired SEs past its second, 222 of 1,091) 92.8% (that reading leans its way;
  the clean one, a held-out judge, is section 2's 73%). Two rounds: a third round's labels are as good as these, and
  round 2 already plays by a refit table; agreement is the labels', not a count of rounds.
- What moved (trunk's table -> refit): heal 63.0 -> 0.9 (its prior: the labels see no heal worth paying for), elite
  3.80 -> 0.0, eliteDay 0.93 -> 16.8 (an elite later in the act is worth far more), eliteDeath -130 -> -150, eliteCost
  -9.6 -> -11.1, urgency 1.7 -> 6.3, grit 4.9 -> 1.7, spend 3.5 -> 1.6, followHint 1.9 -> 3.8, takeDay -0.06 -> -1.9,
  fence 0.93 -> 1.92, sym 0.25 -> 1.07, symFit 1.75 -> 2.66, dmg 0.92 -> 0.44, energy 3.2 -> 2.2.
- What the labels say of each board day (option less the best other lead, HP, 95%): an elite lead on days 2-4 at
  full HP -69.4 +- 4.6 (n 93); days 5-8 at 90%+ -30.6 +- 2.1 (268), at 60-89% -21.9 +- 6.3; days 9-11 at 90%+ -13.3
  +- 1.6 (131), at 60-89% -11.7 +- 4.2. Study +2.4 (days 2-4), +1.9 (5-8), -0.2 (9-11); the Fence +2.3, -0.7, -4.5;
  Rest -5.9, -5.6, -5.8 at 90%+ HP and -5.4 / -4.5 at 60-89% (n 9 each). On act damage alone no elite is worth its
  fight at any day or HP the expert reaches: the labels value Act 1 only (bench weight 0), and an elite's relic pays
  in later acts.

## 5. Act 1 as it stands, the expert first (measured, dev[0..300), the committed content, the refit table; the expert and mid paired by seed with the trunk's committed table; `tf/s5/`, `tf/tbl.ts`)

Refit needed and done (the table was fitted before b094d3a4 changed what every ordinary case costs). Every number below
is measured unless marked.

### The expert, refit table (B) against the trunk's table (A), paired

| line | trunk's table | refit | B - A (95%) | target |
|---|---|---|---|---|
| survival | 300 of 300 | 300 of 300 | 0 | about 90-95% at the risk it chooses |
| act damage | 44.7 | 27.0 | -17.6 [-19.6, -15.7] | |
| ordinary: clean (0-1 HP) | 28% | 44% | | 30-40% |
| ordinary: median / mean HP | 3.0 / 4.4 | 2.0 / 2.9 | -10.1 [-11.6, -8.6] HP a run | near 2 / about 4 |
| ordinary: P90 / 11+ | 10 / 9% | 8 / 4% | | near 11 / one in ten |
| ordinary: deaths | 0 | 0 | | a rare death |
| ordinary: turns median / mean / one-turn | 3 / 3.4 / 0% | 3 / 3.2 / 1% | | 3 / 3.3-3.7 / 5% at most |
| growth thirds (bottom / middle / top) | 4.4 / 3.9 / 4.8 | 2.9 / 2.9 / 2.9 | | top about half the bottom |
| lethal left standing (turn ends) | 15% | 9% | | |
| HP an enemy turn costs after the kill was left in hand | 0.3 (of 2.2) | 0.1 (of 1.6) | | |
| passed by fighting | 3 of 2,099 | 0 of 2,099 | | |
| boss: HP / turns (median) | 13.9 / 7 | 6.5 / 12 | -7.4 [-8.4, -6.4] | 15-22 / 8-10 |
| boss: no-progress turns | 32% | 64% | | |
| HP as the boss starts | 64.6 | 68.3 | +3.6 [2.8, 4.5] | |
| elites a run | 0.003 | 0.003 | | the risk a strong player chooses |
| Study / Rest / Fence a run | 2.90 / 0.10 / 1.00 | 3.00 / 0.06 / 0.93 | Study +0.10, Rest -0.04, Fence -0.07 | Rest on one free day in five |
| Rest: share of days off, HP, day | 3%, 56.1, 8.9 | 2%, 57.7, 7.1 | | 20% |
| boss forms (Cage / Vault / Roofs) | 91% / 7% / 2% | 84% / 13% / 3% | | each in one run in ten |

Why the refit expert has Act 1 cheaper (measured from the runs' picks and fight rows): it drafts defence. Most taken
(taken / offered, 300 runs): trunk's table Cheap Shot 127/145, Haymaker 126/126, Coffee Royale 109/126, Fire Escape
102/117, Flurry 94/127, Sucker Punch 86/139; the refit Sleeve Card 112/141, Index Cards 108/117, Fire Escape 106/117,
Applejack 105/122, Coffee Royale 99/126, Inside Man 98/114, Walk It Off 85/120, Bluff 77/117 (Haymaker and Sucker
Punch out of its top sixteen, Cheap Shot 51/147); it skips 392 of 2,400 offers (trunk's 243). Its fitted weights say
so: dmg 0.92 -> 0.44, block 0.97 -> 1.11, grit 4.9 -> 1.7. Block covers the ordinary cases' hits (clean 28% -> 44%) and
the boss is turtled: 12 turns, a Defeat step open on 80% of turns, no progress on 64% (trunk's 7 turns, 32%), for
6.5 HP. No timer, so a deck with little damage outlasts the Ragman (inferred: Hooked Pole and Count It Twice are
blocked turn after turn, 3.5 and 2.6 HP a fight).

### The build each leaves Act 1 with, on the STAND-IN bench (40 builds of dev[300..340), T2 on 2 shuffles a fight; value = mean over the ten fights of minus HP lost, a death 100 more)

| preset (table) | left alive | deck, upgraded, relics | Big Sal: HP, deaths | the Peacoat: HP, deaths | the Cage: HP, turns | bench value |
|---|---|---|---|---|---|---|
| expert (trunk's table) | 40 | 16.8, 5.8, 1.4 | 46.4, 29 of 80 | 45.4, 29 of 80 | 20.5, 10.1 | -24.9 [-28.2, -21.6] |
| expert (refit) | 39 | 16.8, 5.8, 1.3 | 63.0, 62 of 78 | 57.3, 55 of 78 | 7.4, 14.3 | -31.5 [-34.4, -28.6] |
| expert, every elite (refit) | 14 | 16.9, 2.0, 3.1 | 63.1, 23 of 28 | 68.1, 24 of 28 | 18.6, 14.6 | -36.0 [-40.2, -31.8] |
| mid (refit) | 30 | 16.7, 5.3, 1.3 | 63.6, 50 of 60 | 60.1, 44 of 60 | 7.5, 13.4 | -33.6 [-37.5, -29.7] |
| newcomer | 10 | 19.3, 0.6, 3.0 | 65.1, 16 of 20 | 65.3, 15 of 20 | 37.6, 10.3 | -39.0 [-45.6, -32.3] |
| careless | 5 | 18.8, 1.6, 2.8 | 52.0, 6 of 10 | 53.3, 6 of 10 | 40.2, 11.0 | -31.6 [-46.7, -16.5] |

**Finding (measured): the refit scrapes by.** Its builds are 6.6 a bench fight worse than the trunk table's (unpaired,
[-11.0, -2.2]): they lose the bench's elite races (Big Sal's deaths 29 -> 62 of about 80) because they hold no damage,
and turtle its Cage. By the labels' own units (a death 100, one act of later fights = the bench's eight fights, the
stand-in's meaning), the refit is 17.6 HP better in Act 1 and 53 worse after it; the two break even at a bench weight
of about 0.27. The fit's labels value Act 1 only (`--bench-acts 0`, game2-players' choice, because G1 judging builds
inside the labels was noisier and more biased than useful), and its procedure was to judge the fitted table on the
T2-played bench instead and keep a table no worse there. This one is worse there.

### The table kept, and why (measured)

| table (expert, dev[0..300); bench on dev[300..340)) | act damage | ordinary mean / clean | boss HP / turns | bench value |
|---|---|---|---|---|
| trunk's (2c5754fe, kept) | 44.7 [42.8, 46.5] | 4.4 / 28% | 13.9 / 7 | -24.9 [-28.2, -21.6] |
| refit on the new labels (`policy/act1-only.json`, not shipped) | 27.0 [25.6, 28.4] | 2.9 / 44% | 6.5 / 12 | -31.5 [-34.4, -28.6] |
| refit with the draft held at its prior (`tf/hold-table.json`) | 52.1 [50.2, 54.0] | 4.8 / 26% | 18.4 / 7 | -26.7 [-30.2, -23.2] |

The procedure game2-players set (fit on the act, keep the table best on the act and no worse on the T2-played bench)
keeps the trunk's table: the refit is worse on the bench, the held-draft table worse on the act and no better on the
bench. So the shipped run policy is unchanged and every baseline below is the trunk table's. The refit is kept in
`policy/act1-only.json` (`--policy act1-only`) for the next step: it is the measure of what an Act-1-only label buys
and costs. What would fix it (inferred, not done here: a round with bench values in its labels is about 1.2x a round,
and the table must still be judged on the T2 bench): labels that see the build, at a bench weight near the 0.27 the
two tables break even at, judged by T2 rather than G1.

### The baseline: Act 1 at every preset, the trunk's table (dev[0..300), measured; `tf/s5/*-trunk*`, `newcomer.txt`, `careless.txt`)

The ordinary cases against the targets (the expert first; Spire's Act 1 hallway fights beside: median 3 turns, mean
3.3 / 3.7 first runs; no damage 40% / 16%; median HP 1.8 / 5.3 of 70; P90 11 / 14; deaths 0.5% a fight):

| line | target (expert) | expert | mid | newcomer | careless |
|---|---|---|---|---|---|
| fights | | 2,099 | 2,095 | 1,649 | 1,403 |
| clean (0-1 HP) | 30-40% | 28% | 13% | 18% | 12% |
| median / mean HP | near 2 / about 4 | 3.0 / 4.4 | 7.0 / 8.6 | 6.0 / 7.0 | 7.0 / 9.0 |
| P90 / 11+ | near 11 / one in ten | 10 / 9% | 17 / 30% | 15 / 23% | 19 / 32% |
| deaths | rare | 0 | 6 | 7 | 12 |
| turns median / mean / one-turn | 3 / 3.3-3.7 / <=5% | 3 / 3.4 / 0% | 4 / 3.8 / 0% | 3 / 3.4 / 1% | 4 / 3.6 / 1% |
| growth thirds (bottom / middle / top) | top about half the bottom | 4.4 / 3.9 / 4.8 | 9.8 / 8.1 / 8.1 | 7.6 / 7.1 / 6.4 | 10.2 / 8.2 / 8.6 |
| lethal left standing (turn ends) | | 15% | 7% | 4% | 4% |
| enemy turn after the kill was left in hand, against all | | 0.3 of 2.2 HP | 0.7 of 3.7 | 0.7 of 3.4 | 1.1 of 4.0 |
| passed by fighting (of won) | | 3 of 2,099 | 7 of 2,089 | 3 of 1,642 | 2 of 1,391 |

The draw's spread (expert, 60 runs, each followed ordinary case on 8 shuffles from its board): 4.7 HP a shuffle; within
a fight SD 3.2, best to worst 9.1; between fights SD 2.8; best and worst 5+ apart in 85% of fights, a clean shuffle
and a costly one (5+) on the same board in 57%. Wide, as the rulings ask.

Per case (expert): the costliest the Dips 6.3 (P90 11), the Jungle 6.0 (300 fights, 7% clean, 4 turns), the Ragman's
Cart 5.8, the Water Tower 5.4 (11+ 21%), A Clean Pair of Hands 5.3, Ninth Street 5.3; the cheapest Night Court 0.9 (84%
clean), Fulton 2.3, the Truck 3.0, the Paddy Wagon 3.4. Met in 300 runs: the Jungle 300, Tar Street 292, the wine
cellar 260, Ninth Street 242, the Water Tower 210, Night Court 106, Fulton 99, Her Room 95, the Anchor 94, Ashworth 78,
the coal cellar 59, the Truck 55, the Homburg 40, the Dips 30, Coffee 30, Sorkin 27, the Paddy Wagon 25, Two Drunks 19,
the Shell Game 19, A Clean Pair 14, the Ragman's Cart 5. The whole table: `tf/s5/expert-trunk.txt`.

The act at each preset:

| | expert | expert, every elite | mid | newcomer (not calibrated) | careless |
|---|---|---|---|---|---|
| survival | 300 of 300 | 195 of 300, 65.0% [59.6, 70.4] (-35.0 [-40.4, -29.6] paired) | 265, 88.3% [84.7, 92.0] | 94, 31.3% [26.1, 36.6] | 25, 8.3% [5.2, 11.5] |
| deaths: where | none | Big Sal 86, Peacoat 13, boss 3, ordinary 3 (mean day 3.5, HP going in 62) | boss 28, ordinary 6, elite 1 | Big Sal 89, Peacoat 38, boss 72, ordinary 7 | Big Sal 153, Peacoat 54, boss 56, ordinary 12 |
| act damage | 44.7 [42.8, 46.5] | 82.7 (+38.0 [35.0, 41.0]) | 87.8 [84.9, 90.7] | 113.0 [109.9, 116.1] | 108.9 [105.7, 112.1] |
| elites a run; HP and day the first starts | 0.003; - | 1.70; 69.1, day 3.4 | 0.003 | 1.55; 62.4, day 5.0 | 1.28; 59.0, day 5.2 |
| elite fights: HP, turns, deaths | (1 fight) | 31.7, 6, 99 of 511 | (1) | 37.4, 5, 127 of 465 | 45.6, 6, 207 of 385 |
| boss: HP, turns, deaths | 13.9, 7, 0 | 16.9, 7, 3 of 198 | 27.9, 10, 28 of 293 | 29.5, 8, 72 of 166 | 30.0, 8, 56 of 81 |
| HP as the boss starts | 64.6 | 61.6 | 54.1 | 39.9 | 33.5 |
| Study / Rest / Fence a run | 2.90 / 0.10 / 1.00 | 0.78 / 1.03 / 0.71 | 2.24 / 0.75 / 1.00 | 0.27 / 1.13 / 0.24 | 0.20 / 0.91 / 0.15 |
| Rest: share of days off, at HP | 3%, 56.1 | 41%, 39.5 | 19%, 52.0 | 69%, 35.1 | 72%, 33.6 |
| boss forms Cage / Vault / Roofs | 91% / 7% / 2% | 64% / 2% / 0% of runs | 89% / 7% / 2% | 27% / 23% / 5% | 14% / 8% / 6% |
| leaving build: deck, upgraded, relics | 16.8, 5.8, 1.4 | 16.8, 1.9, 3.4 | 16.9, 4.6, 1.4 | 19.3, 0.6, 3.0 | 18.8, 1.6, 2.8 |
| bench (40 builds, dev[300..340)) | -24.9 [-28.2, -21.6] (40 alive) | -28.0 [-32.5, -23.5] (26 alive) | -28.0 [-31.7, -24.4] (36) | -39.0 [-45.6, -32.3] (10) | -31.6 [-46.7, -16.5] (5) |

- Each weaker preset pays more than the one above it in survival (100%, 88%, 31%, 8%) and act damage (44.7, 87.8,
  113.0, 108.9: careless's runs end sooner). In ordinary cases mid pays more than the newcomer (8.6 against 7.0 HP):
  mid follows the expert's table into every ordinary case with a fallible hand, the newcomer dies at an elite first
  and Rests at low HP (inferred from where each dies and Rests).
- The newcomer is not calibrated, only a weaker player (`sim:calibrate --skill newcomer --salts 20 --dev 0`, on its
  own table): sum of z squared 533.5 over the 13 lines (203 before b094d3a4); its record (pilot-1's 14 runs) was
  played under rules before 16 to 29 and before ordinary cases cost health (the players lost 0.95 HP an ordinary
  fight; the newcomer now 7.46, z 18.9), so no table can match it now. Won 35% against their 86% (z -4.6); HP as the
  boss starts 43 against 67 (z -9.4). A calibration needs a new record of model players on the game as it is.

### Where the expert stands against the targets, and why (the trunk's table; measured unless marked)

1. Ordinary cases are on the targets' spread: clean 28% (30-40%), median 3 (near 2), mean 4.4 (about 4), P90 10 (near
   11), 11+ 9% (one in ten), median 3 turns and mean 3.4 (3 and 3.3-3.7), no one-turn closes, no deaths (a rare
   death: none in 2,099). The draw is wide (best to worst 9.1 HP on one board). What misses: **the deck's growth for
   the day pays nothing** (4.4 / 3.9 / 4.8; the top should pay about half the bottom): the day sizes each case
   (rule 185), but the expert's decks grow alike (Study on the same days, 5.8 upgrades), so growth for the day barely
   varies (inferred), and the expert's kill left in hand costs 0.3 HP an enemy turn against 2.2 in all.
2. **Elites are a death sentence, not a chosen risk.** The expert takes 0.003 a run. Made to take every one, it
   survives 65% (-35 points), loses 31.7 HP an elite over 6 turns (target 10-18 over 5-6), and Big Sal on days 2-4 with
   the starter deck kills it 86 times in 300 (the elite arrives on day 3.4 at 69 HP); the 3.4 relics it leaves with buy
   a build no better on the bench (-28.0 against -24.9, with 1.9 upgrades against 5.8). The labels price an elite lead
   at -69 HP on days 2-4, -31 on 5-8, -13 on 9-11. Big Sal's damage is his Goons' Punches (15.7) and his Shakedown
   (15.1); the waves are 27.7 HP a fight. The newcomer and careless follow elites (1.55 and 1.28 a run) and die there
   (127 and 207 elite deaths), which is where their survival goes (31% and 8%, against a first-timer band of 70-90%).
3. **The boss is short and cheap**: 13.9 HP over 7 turns (15-22 over 8-10), no deaths; HP as it starts 64.6. A defensive
   draft turtles it for 6.5 over 12 turns (the refit), so its length is set by the deck's damage, not the fight.
4. **Rest has no job for the expert**: 3% of its days off (one in five asked), at 56 HP; it is never hurt enough.
5. The expert never dies on its own route (300 of 300), so its survival target (90-95% at the risk it chooses) is met
   only by never choosing the risk.

## Commits and gates

- a315c531 BoardView.restHeals (rule 110) and the client's ask; de35d29c the raced labels, one chance sample, elite
  fights at the expert's T2, the split-half where it matters; bea2b8fc the defaults' numbers; then the paired lambda
  rule (`chooseLambda`), `policy/act1-only.json` (the refit, not shipped) and these notes.
- Trace gate identical at every commit: no play changed (the shipped table is the trunk's; restHealOf heals what Rest
  healed). `pnpm game` ok (22.5 s), `pnpm game:soak` ok (84.4 s, load 11 to 40), `pnpm game:frames` ok (45.2 s; the
  board's view gained a field, so the frames were played again).

## Open, for the next steps (each measured above)

1. The refit's horizon. Act-1-only labels draft defence: 17.6 HP cheaper Act 1, a build 6.6 a bench fight worse, a
   boss turtled in 12 turns. Labels that see the build (bench values judged by T2, a weight near 0.27) are the fix to
   try before the next refit; `policy/act1-only.json` is the comparison.
2. Elites: forced, the expert survives 65%, Big Sal on days 2-4 kills it 86 times in 300, 31.7 HP an elite over 6
   turns, and the relics leave no better build. Not a chosen risk yet.
3. The boss: 13.9 HP over 7 turns for the expert (15-22 over 8-10); turtleable by a defensive draft.
4. Growth for the day pays nothing in ordinary cases (4.4 / 3.9 / 4.8).
5. Rest: 3% of the expert's days off (one in five asked).
6. The newcomer is not calibrated (z squared 533.5): its record predates rules 16 to 29 and ordinary cases that cost
   health; it needs a new record of model players.
7. Label noise left: on 85% of decisions the top two options are within noise of each other at any count a round can
   afford (15% separate by 2 SEs at 16 shuffles); the clean agreement where it matters is 73%, overall 48%.
