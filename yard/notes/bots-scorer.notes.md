# bots-scorer notes (blind spot 4: the run policy, and a refit that can be run again)

Owner of this file: the bots-scorer step. Appended as work goes; continue from here.

Labels: measured (I ran it), inferred (read from code or reasoned from runs), guess.

## 2026-12-03 start

- Start of this step: 764e0f72 on `yard-bots` (the fight step's final head; its bot change is 91f2160f).
- Read: worker.md, act1-diagnosis-sim.md (1, 6, 7, limits), act1-diagnosis-content.md (3.2, 3.3), balance-bots.notes.md, fixes-check.md, the refuter's Batch 2 (big-fluffy act1-diagnosis.notes.md, read only).
- Base snapshot for paired comparison: `git archive 764e0f72` of core, mechanics, content-noir, protocol and sim into the scratchpad (`base/yard`); the scratch driver `m/measure.ts --root <tree>` plays whole runs with the fight log and the run stats in one pass, on either tree, 4 worker threads.
- Baseline set started (load 4): expert and mid, natural deck and the five forced decks, dev[0..500) each (`m/run-set.sh`).
- Already in the tree: `src/labels.ts` and `bin/run-labels.ts` (label / agree / fit by coordinate search on RUN_WEIGHTS), `src/lookahead.ts` (P4: option rollouts on public samples, horizon days then a boss probe, value = HP left or -100). The scorer (`src/run-policy.ts`) prices a card by `faceWorth` (one hand-weighted sum), every relic at one flat `relicValue`, the Fence by a gold threshold (150), Study flat, Rest by missing HP, elites by a fixed HP line (`eliteHpAbove` 0.9141).

## Design (2026-12-03)

- One linear policy over features read from the content's data, its weights in a JSON table (`packages/sim/policy/run-policy.json`) that the bots load; `--policy PATH` loads another (a table fit on overridden content).
- A card is a vector of what it does (`c.*`: damage, Block, draw, scry, energy, statuses on enemies and on you, Grit, Fill, spend limit, intents, drink, heal, cost, symbols and their fit to the deck); `per` amounts at the count's mean where cards are played, `if` branches at the condition's share, Spent: text at half. A Habit's passives and a relic's triggers and statics map into the same vector: a trigger's effect times how often its hook fires (per turn in play for a Habit; per encounter over a card's plays per encounter for a relic). So one set of fitted weights prices cards, upgrades (the upgrade's difference), Habits and relics.
- Board: follow (intercept, hint fit, expiring, soured, elite and elite x missing HP, the case's enemy HP), Rest (heal it gives, low HP), Study (the best upgrades' value difference in `c.*`, so its worth falls as the deck is upgraded), the Fence (the expected best purchase given gold: order statistics over the public stock pools), urgency (off-duty days left over days left), walk the beat. No fixed thresholds.
- Labels: at each card reward, board day and Fence screen of runs played by the policy, every option on the same S public samples (common random numbers), each rolled out to the end of the act by T2 with the policy; value = -(HP lost over the act's fights from the decision on, a death counting the HP going in) - 100 per death.
- Fit: ridge regression of each option's label minus its decision's mean on its features minus the decision's mean, toward priors that reproduce today's scorer (so a feature with no data keeps a sensible weight); study and Fence features depend on the card weights, so the fit alternates twice. Held out by seed: value lost against the label's best, strict agreement, the labels' own split-half ceiling, against today's scorer on the same decisions.
- Rates (hook fires per encounter, count means, condition shares) are measured by a census pass in the same command, so a content change moves them.

## Built (2026-12-03, commit c6f6dcec)

- `src/policy.ts` (features), `src/run-policy.ts` (scoring, the table, priors), `src/fit.ts` (census, labels, ridge fit, agreement, card and board verdicts), `bin/fit.ts` (`pnpm sim:fit`, staged and resumable under `--dir`, refuses a dir made with other flags). `src/labels.ts` and `bin/run-labels.ts` removed (the new command replaces them). `--policy PATH` on every sim command.
- The prior table plays like the old scorer (measured, T2 dev[0..40) against the base: 40 / 40 won both, act damage -1.70 [-4.20, 0.80], Study 3.95 -> 4.00 a run, Rest 0.05 -> 0, Fence 0 -> 0).
- Smoke fit (2 runs, 2 samples, 2 workers): 32 decisions in 179 s, so about 90 s a run at 2 samples on one thread (measured; load 9). Rollout cost from a board day to the act's end, T2 defaults: 679 ms (beam 5/50 nodes 539, beam 3/20 nodes 329 but 2.8 HP more lost a rollout; measured on 19 rollouts) -> keep full T2 in rollouts.
- Baseline (764e0f72, dev[0..500), measured): expert won 500, act damage 22.1, Study 3.94 / Rest 0.06 / Fence 0 a run; mid won 466, act damage 55.5, Study 3.76 / Rest 0.15 / Fence 0. Forced decks against the natural deck, act damage: expert boot -2.31 [-3.29, -1.32], key -3.86 [-4.83, -2.88], lens +1.50 [0.46, 2.54], book -1.95 [-3.01, -0.89], lips +2.50 [1.31, 3.69]; so the natural drafter already beats lens and lips at the expert. Cards taken at 5% or less at both skills: 24; at 12% or less: 33.
- The fit runs from a snapshot of the code (scratchpad `snap1`), because the pool's workers import the live sources and round 2's workers start later: `node packages/sim/bin/fit.ts --runs 60 --rounds 2 --samples 4 --workers 4 --dir fit1` (labels on dev[5000..5120), census dev[5120..5160)).

## Round 1 under load (2026-12-03 21:40-)

- Census (40 runs, measured): 3.78 player turns and 10.2 plays an encounter; spends 5.0, paired draws 6.8, enemy statuses applied 2.7, steps filled 2.3 (bar the last), drink plays 1.6 an encounter; window size where a card is played 0.07, Paired in hand 1.6, enemies 1.36; a play is Paired 47% of the time; the turn reach falls from 90% at turn 2 to 36% at turn 4.
- The machine's load went to 70-115 (other agents' probes and builds); a label job (2 runs) took 12-14 min against about 6.5 expected, so a 60-run round takes about 2 h at 4 workers (measured, at that load).
- Partial look at round 1 (8 runs, 78 board days, measured, noisy): against the best normal lead, Study days 2-4 +0.30 +- 2.00 (best on 42% of days), Rest -6.2 +- 2.2 at full HP, Fence -5.1 +- 2.5, an elite lead on days 2-4 -13.3 +- 4.8 (later -4.2 +- 2.3).
- Ridge penalty changed while round 1 ran: a feature's prior now counts as `lambda` pseudo-occurrences of that feature (mean square where present), not `lambda` rows of the whole set, so a rare feature (an elite at low HP) stays near its prior. The snapshot running round 1 has the old penalty, so the run is stopped after round 1 and refit with the live code before round 2 starts.
- 22:05: the 60-run fit was stopped at 6 of 30 round-1 jobs (load 117) and restarted as `--runs 40,20` in `fit2` from snapshot `snap2` (live code: new ridge, setPaired), with the 6 finished label files copied over (the same seeds, chunks and samples; their rollouts read census rates from seeds 5120-5160, the restart's from 7000-7040: the same game measured twice, inferred harmless).
- Fence exploration added (`FitParams.explore`, 0.15): a policy that never goes to the Fence gives no Fence-screen labels, so purchases (buyCard, buyRelic, removeCard, price) could never be fitted and the Fence would never be learned. On 15% of board days where the Fence can sell something, the labeled run goes there whatever its policy says; its own choice is still labeled. Round 2's workers load it (they start after the edit); round 1 has none.
