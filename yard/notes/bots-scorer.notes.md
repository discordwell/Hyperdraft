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
