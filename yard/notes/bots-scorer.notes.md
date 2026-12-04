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

## The fit (2026-12-03 23:20)

- Labels (measured): round 1, 40 runs (dev[5000..5040)) played by the prior table, 666 decisions, 2,067 s at 4 workers (load 7-130); round 2, 20 runs (dev[5040..5060)) played by the round-1 table with Fence exploration, 358 decisions, 1,582 s at load 7-8. So about 1 run a minute at 4 workers on a quiet machine, 2-3 times that at load 70-130. Census 40 runs, 18 s.
- Board verdicts over all 1,024 labels (measured; value less the best normal lead on the same samples, HP of act damage, 95%): Study days 2-4 -1.18 +- 0.69 (the best option on 36% of those days), days 5-8 -1.94 +- 1.10 (21%); Rest at 90%+ HP -5.77 +- 0.75 / -5.49 +- 1.12; the Fence -5.43 +- 0.83 / -6.15 +- 1.11 (best 7% / 2%); an elite lead days 2-4 -15.62 +- 1.75, days 5-8 -4.20 +- 0.65, days 9-12 -5.29 +- 0.90. Almost every board day is at 90%+ HP under T2, so the labels say nothing about Rest or elites when hurt (n 1-2): those weights stay near their priors (inferred from the penalty).
- Final table (live code, refit from the saved labels with `--refit`; elite x day and Study x day features added before it, which need no new labels): lambda 100. Held out (every 5th seed, 208 decisions; measured): value lost against the label's best 2.72 HP (start) -> 2.10 (fit), random pick 3.05; cards 2.12 -> 1.72 (84), board 3.20 -> 2.32 (116), Fence 1.91 -> 3.06 (8; too few to read). Strict agreement 28.8% -> 32.2% against the labels' split-half 28.4%: one 4-sample label cannot say more (inferred).
- Weights that moved most (prior -> fit): elite 3 -> -6.86 with eliteDay 0 -> +6.37 (an elite early in the act costs, later it is near a normal lead), studyDay 0 -> -3.17 (Study earlier), study 6 -> 3.59, urgency 0 -> 2.45, fence 0 -> 1.25, card weights shrink about 2-3x (dmg 0.875 -> 0.30, block 0.79 -> 0.56, draw 2.6 -> 1.4, cost -2.19 -> -1.09), symFit 3.16 -> -0.24 and wild 1.27 -> 0.12 (the deck's symbol fit and wilds buy nothing measurable), price -0.06 -> -0.76 per 100 gold. Rest's weight on HP healed stays 57.6 (prior 63.3): the labels never saw a hurt board day.
- Relics now score by what they do (measured values, the fitted table, a 10-card deck): Matchbook 7.2, Forged Warrant 6.3, Prize Belt 5.7, Telephone Slug 5.2, Typewriter 4.9, Lead Pipe 4.8, Umbrella 4.5 ... Pawn Ticket 0.2, Hair of the Dog 0.0. The diagnosis's seed-clustered relic screen found Matchbook (-5.6 +- 2.0 HP after the grant), Telephone Slug (-3.6), Lead Pipe (-5.3) among the clearly helpful: the same top.

## Act damage alone makes the expert skip both elites (2026-12-03, measured)

- The table fitted to act damage (survival first, then act damage, as the task words the label) played expert dev[0..500): won 500 -> 500, act damage 22.1 -> 6.4 (-15.68 [-16.71, -14.64]), HP as the boss starts +0.49 [0.28, 0.70], Study 3.94 -> 3.91 a run, Rest 0.06 -> 0, Fence 0 -> 0; elite fights 1.70 -> 0.03 a run: Big Sal's Back Office 349 -> 0 fights, Twelve Dollars 500 -> 14, Ninth Street (its lead) 379 -> 39. Elites can be left to go cold on Regular, and with Act 1 the run's last act a relic, an elite's gold and its card are worth nothing after the boss, so lookahead is right that skipping them loses less HP (labels: an elite lead costs 4-5 HP against the best normal lead on days 5-12, 15.6 on days 2-4).
- That would leave the retuning with no elite fights to read, and it is the objective's blind spot, not the game's: the owner's ruling is that an act is judged by the build that leaves it. So each label sample now keeps the build its act left (run cards, relics, gold), and the fit adds `--carry` (default 1) times its worth for one more act like this one under the policy itself (policy.ts buildValue: each card's and relic's value, gold at its weight). Labels without ends (fit2's) cannot carry it, so the 60 runs are labeled again (`fit3`, snapshot `snap4`, the prior table as the start, Fence exploration in both rounds). The no-carry table is kept at scratchpad `m/new-nocarry/table.json`.
- First carry attempt diverged (measured on 14 seeds of fit3's labels): valuing the build with the weights being fitted puts a card's own weight in its label, so each pass solves w = e + w (carry 1 has no fixed point); symFit went 3.2 -> 11.2 and the Fence rose to +6.7 over the best lead (gold turned into self-valued cards). Fix: fit the weights to the act alone first, and value every label's build with those, held fixed (`FitResult.actWeights`). With that (16 seeds): an elite lead on days 9-12 -0.28 +- 2.86 against the best normal lead (days 5-8 -4.45 +- 1.84, days 2-4 -15.9), Rest -8.8, the Fence -4.6, Study days 2-4 -1.23 +- 1.65. fit3 was stopped after round 1's labels and resumed with the fix, so round 2 plays by a sound round-1 table.

## The final fit and what held it back (2026-12-04 00:00-01:00)

- fit3 (60 runs, prior table as start, Fence exploration both rounds, builds kept) round 2 under the first carry code went wrong in a second way (measured): the build was valued with `gold` at its fitted weight, which no label pins (gold appears only in Pawn Ticket's trigger), so spending gold read as +90 HP (the Fence +92 over the best lead on days 2-4). Gold now stays at its prior (0.02 a gold) like the archetype terms.
- Then lambda: the held-out loss picks lambda 3-10, and at those a handful of hurt board days set the HP terms (Rest's weight went 63 -> -39 and restLow to -36 from one decision whose Rest sample died: Rest never taken at any HP). Three changes, each general: lambda by the one-standard-error rule (largest within one SE of the least loss); a feature carried by fewer than 25 options counted by weight share ((sum |v|)^2 / sum v^2) keeps its prior; and `--hold rest,restLow,eliteMiss` (default) keeps the missing-HP terms at their priors, because T2's labels hold 6 board days under 90% HP in 1,072 (measured). Rest therefore still follows the old scorer's HP slope; to fit it, label a weaker player (`pnpm sim:fit --skill mid`), not done here.
- Final table (fit3, refit from its labels with the live code): lambda 10. Held out (216 decisions): value lost 4.39 (start) -> 3.42 (fit), random 7.36; cards 1.09 -> 1.00, board 5.74 -> 5.48, Fence 11.21 -> 1.73 (18). Strict agreement 48% -> 54% against the labels' split-half 38%. With the build in the label, card decisions repeat better (split-half 61%) since part of each label is the act-only value of the card.
- Weights (prior -> fit): elite 3 -> -30.2 with eliteDay 0 -> +48.0 (an elite is worth following from about day 7.5 on, more later; it was -15 to -21 HP against the best lead on days 2-4), study 6 -> -0.80 with studyDay 0 -> +11.6 and urgency 0 -> -1.9, followSoured -3 -> -13.5, followHint 2.19 -> -0.75 (the hint's fit to the deck buys nothing), take -2 -> -2.26 with takeDay +3.07, buyCard -6.75 -> +1.26 and price -0.06 -> -5.50 per 100 gold, buyRelic 0 -> -1.05, fence 0 -> 0.15; card terms dmg 0.875 -> 1.59, block 0.79 -> 0.93, draw 2.62, energy 3.5 -> 4.57, grit 3.5 -> 7.58, intent 5.25 -> 9.31, cost -2.19 -> -2.88, habit 2 -> 3.55, symFit 3.16 -> 2.64, wild 1.27 -> 1.42, scry 0.875 -> -1.26, fill 3.5 -> 1.23, spend 3.5 -> 0.16.

## Report: the refit table against the start of this step (764e0f72), paired by seed (measured)

dev[0..500), 95% intervals; act damage = HP lost over the act's fights, a death counting the HP going in.

| | expert (T2) base -> new | mid (T2 fallible 10) base -> new |
|---|---|---|
| won | 500 -> 500 (+0.0) | 466 -> 496 (+6.0 [3.6, 8.4] points) |
| act damage | 22.1 -> 22.1 (-0.00 [-1.27, 1.26]) | 55.5 -> 41.5 (-13.98 [-16.24, -11.73]) |
| HP as the boss starts | -0.42 [-0.77, -0.06] | +4.22 [2.86, 5.58] |
| Study / Rest / Fence a run | 3.94 / 0.06 / 0.00 -> 3.00 / 0.00 / 1.00 | 3.76 / 0.15 / 0.00 -> 4.00 / 0.00 / 0.00 |
| Fence buys a run | 0 -> 1.94 cards, 0 relics | 0 -> 0 |
| elite fights a run | 1.70 -> 1.33 (Big Sal 349 -> 169 of 500, on day 5.6 -> 7.0; Twelve Dollars 500 -> 496) | 1.55 -> 1.63 (Big Sal 325 -> 320, day 5.5 -> 6.5, 22.0 -> 12.6 HP, deaths 12 -> 0; Twelve Dollars 26.8 -> 19.0 HP, deaths 15 -> 2) |
| deaths by tier | 0 | elite 27 -> 2, boss 7 -> 2 |

Confirm pool, confirm[0..200): expert won 200 -> 200, act damage +0.41 [-1.49, 2.31], HP as the boss starts -0.90 [-1.41, -0.39]; mid won 185 -> 197 (+6.0 [1.9, 10.1]), act damage -10.16 [-14.38, -5.95], elite deaths 12 -> 2, boss 3 -> 1. Off duty on confirm: expert Study 3.00 / Fence 1.00 a run, mid Study 3.63 -> 3.00, Fence 0 -> 1.00.

Forced decks against the natural deck, act damage, forced minus natural (dev[0..500)):
- expert base: boot -2.31 [-3.29, -1.32], key -3.86 [-4.83, -2.88], book -1.95 [-3.01, -0.89], lens +1.50, lips +2.50 (three forced decks beat the natural drafter). New: boot -0.36 [-1.15, 0.44], key -0.77 [-1.69, 0.14], lens +3.35 [2.45, 4.26], book +1.20 [0.24, 2.16], lips +0.91 [0.01, 1.82] (none beats it past its interval). Wins 500 everywhere bar base lens 499.
- mid base: boot -4.49 [-6.43, -2.56] (+3.0 win points), key -0.45, lens +10.32, book +3.91, lips +8.14. New: boot +3.37 [1.44, 5.30], key +6.57, lens +11.19, book +9.19, lips +6.77: the natural drafter takes less damage than every forced deck, and wins more than each (forced minus natural -0.6 to -3.6 points).

Pick rates that moved more than 20 points (picked / offered), expert: Back Alley Rules 23 -> 80%, Bathtub Gin 83 -> 58, Beat Him to It 81 -> 4, Bluff 9 -> 37, Cheap Shot 67 -> 87, Clear Your Head 45 -> 0, Closing In 88 -> 49, Cold Feet 100 -> 17, Combination 22 -> 44, Con Artist 2 -> 62, Crime Scene 100 -> 28, Cross-Check 41 -> 0, Dig Up Dirt 45 -> 0, Double Shift 32 -> 0, Dutch Courage 79 -> 17, Every Angle 92 -> 70, Flurry 69 -> 92, Knuckle Up 16 -> 64, Lateral Thinking 54 -> 29, Low Blow 78 -> 51, Mean Drunk 14 -> 50, Mutual Friend 7 -> 38, Needle Beer 57 -> 79, Night Owl 6 -> 26, Night Shift 41 -> 67, Rainy Day Fund 14 -> 47, Rotgut 75 -> 21, Smoking Gun 55 -> 93, Spit on Your Hands 34 -> 69, Squeeze 84 -> 49, Telegraphed 92 -> 63, The Long Con 17 -> 45, Theory 13 -> 93, Tip-Off 74 -> 26, Twist the Knife 54 -> 14 (35 cards). Mid: the same direction for 30 cards, plus Crime Scene 100 -> 0, Inside Man 67 -> 34, Loose Lips 11 -> 32, Master Plan 22 -> 0. Cards taken at 5% or less at both skills: 24 -> 24, a different set (Clear Your Head, Dig Up Dirt, Beat Him to It, Cross-Check, Coffee Royale, Double Shift, The Fix Is In and Master Plan now among them; Con Artist, Walk It Off, Shoe Leather, Iron Jaw, Mind Palace and others out).

## The 32 cards the old scorer almost never took (measured unless marked)

Three readings, then a verdict. (1) Pick rate at the expert, base -> refit (dev[0..500)). (2) Lookahead, act damage only: taking it less skipping, on the same samples, pooled over every card label of fit2 and fit3 (840 card labels, offers in brackets; + means taking it lost less HP). (3) Forced in: the card added to the starting deck, expert on the refit table, act damage against the natural deck on dev[0..100) (+ costs HP). For scale, forced in the same way: Jab (a starter card) +5.19 +- 2.33, Cheap Shot +3.71 +- 2.08, Haymaker +2.16 +- 2.20, Throw Him Out +2.20 +- 2.07, Fire Escape -3.13 +- 2.42: every card costs something from turn 1 (its draw displaces an upgraded card), so a card is weak by (3) when it sits at or past Jab's +5, and fine at Haymaker's +2 or better.

| card | expert picks | lookahead take-skip | forced in | verdict |
|---|---|---|---|---|
| Ahead of the Story | 1% -> 0% | -0.52 +- 1.29 (11) | +4.72 +- 2.35 | weak: the card's |
| Black Coffee | 0% -> 0% | -0.85 +- 1.00 (41) | +3.67 +- 2.16 | weak: the card's |
| Canvass | 1% -> 0% | -0.84 +- 1.27 (44) | +6.88 +- 2.59 | weak: the card's |
| Con Artist | 2% -> 62% | -1.13 +- 2.03 (6) | +5.43 +- 2.30 | weak: the card's; the refit now over-takes it (its passives read well, 6 labels cannot correct them) |
| Deduce | 0% -> 0% | -2.92 +- 1.69 (58) | +4.88 +- 2.17 | weak: the card's |
| Dragnet | 2% -> 0% | -2.26 +- 1.81 (19) | +7.35 +- 2.31 | weak: the card's |
| Elementary | 0% -> 0% | +0.68 +- 3.83 (30) | +4.88 +- 2.33 | weak: the card's |
| Eyes Open | 1% -> 0% | -1.08 +- 3.32 (12) | +5.87 +- 2.10 | weak: the card's |
| Follow the Trail | 0% -> 0% | -0.78 +- 1.82 (16) | +5.32 +- 2.23 | weak: the card's |
| Inside Job | 2% -> 0% | -1.94 +- 1.33 (26) | +4.27 +- 2.54 | weak: the card's |
| Leap of Logic | 0% -> 0% | -0.25 +- 2.06 (6) | +3.22 +- 2.42 | weak: the card's (thin) |
| Lucky Break | 0% -> 6% | -0.55 +- 1.76 (22) | +2.44 +- 1.99 | middling: Haymaker's level forced in, nothing by lookahead |
| Paper Trail | 0% -> 0% | -1.10 +- 1.81 (18) | +4.18 +- 2.32 | weak: the card's |
| Peephole | 0% -> 0% | -1.31 +- 0.88 (50) | +4.24 +- 2.31 | weak: the card's |
| Sacramental Wine | 8% -> 6% | +0.66 +- 1.34 (20) | +2.96 +- 2.48 | middling |
| Second Opinion | 1% -> 6% | -1.80 +- 4.56 (20) | +3.16 +- 2.10 | weak: the card's |
| Shoe Leather | 4% -> 9% | -1.73 +- 0.99 (54) | +3.75 +- 2.36 | weak: the card's |
| Stack the Deck | 4% -> 0% | -5.09 +- 5.74 (16) | +5.40 +- 2.46 | weak: the card's |
| Stakeout | 1% -> 1% | -1.80 +- 0.98 (62) | +3.85 +- 2.30 | weak: the card's |
| Walk It Off | 4% -> 20% | -0.87 +- 1.91 (42) | +0.02 +- 2.19 | not weak: the scorer's (better than Haymaker forced in) |
| Case Board | 10% -> 0% | -1.13 +- 3.50 (2) | +3.38 +- 2.32 | weak: the card's (lookahead too thin) |
| Crowd Control | 1% -> 6% | -2.65 +- 1.73 (24) | +1.85 +- 2.25 | split: lookahead says weak, forced in says fine |
| Double Dealing | 2% -> 0% | -2.75 +- 4.49 (2) | +7.34 +- 2.51 | weak: the card's |
| Jimmy | 6% -> 13% | +1.29 +- 1.91 (72) | +0.02 +- 2.25 | not weak: the scorer's |
| Loose Lips | 10% -> 16% | +0.60 +- 1.55 (20) | +2.62 +- 2.24 | middling |
| Mean Drunk | 14% -> 50% | +1.80 +- 2.68 (10) | +4.73 +- 2.17 | weak by forced in, unread by lookahead; the refit takes it more on its passives' reading |
| Mind Palace | 4% -> 0% | no label | +4.89 +- 2.32 | weak: the card's |
| Mutual Friend | 7% -> 38% | +0.58 +- 1.83 (22) | +1.41 +- 1.82 | not weak: the scorer's |
| Night Owl | 6% -> 26% | +0.64 +- 2.13 (16) | +1.13 +- 2.18 | not weak: the scorer's |
| Off the Books | 4% -> 2% | -2.04 +- 1.69 (50) | +4.84 +- 2.45 | weak: the card's |
| Pick the Lock | 16% -> 19% | +1.30 +- 1.68 (42) | -0.23 +- 2.20 | not weak: the scorer's |
| Theory | 13% -> 93% | -1.25 +- 1.55 (16) | +2.23 +- 2.20 | middling; the refit over-takes it (damage per symbol in hand reads as 7.8) |

So 22 of the 32 are weak in Act 1 for the expert on both readings or the one that has data (the card's fault: Ahead of the Story, Black Coffee, Canvass, Con Artist, Deduce, Dragnet, Elementary, Eyes Open, Follow the Trail, Inside Job, Leap of Logic, Paper Trail, Peephole, Second Opinion, Shoe Leather, Stack the Deck, Stakeout, Case Board, Double Dealing, Mean Drunk, Mind Palace, Off the Books), 5 were the scorer's fault (Walk It Off, Jimmy, Mutual Friend, Night Owl, Pick the Lock; each now taken more), and 5 sit between (Lucky Break, Sacramental Wine, Loose Lips, Crowd Control, Theory). Limits: one forced-in arm per card on 100 seeds (+-2.2 HP), about one in twenty of the 37 arms off by chance; lookahead offers for Habits are few (2-11), so their reading leans on forced in; both are the expert's, not the newcomer's.

The diagnosis's other named cards (expert picks, base -> refit): rarely taken but good, now taken more: Applejack 37 -> 56%, Needle Beer 57 -> 79, Fire Escape 20 -> 36, Spit on Your Hands 34 -> 69, Cheap Shot 67 -> 87, Jimmy 6 -> 13. Taken often, better left: Make the Connection 31 -> 13, Clear Your Head 45 -> 0, Dig Up Dirt 45 -> 0; Get Under His Skin 41 -> 47 (not corrected). Always-picks the lookahead did not want: Crime Scene 100 -> 28, Cold Feet 100 -> 17.

## Off-duty days, the Fence, elites and relics: what lookahead supports (measured on fit3's 1,072 labels, carry 1)

Value less the best normal lead on the same samples (95%), at 90%+ HP (T2's board days are almost all there):
- Study: days 2-4 -1.79 +- 1.36 (the best option on 28% of days), 5-8 -1.78 +- 2.41 (31%), 9-12 -3.51 +- 2.56. Study is a close call against following, not an always-pick, once the deck's later Studies are counted (the continuation studies too); the refit Studies 3.0 times a run at the expert (base 3.94) and puts the fourth off-duty day into the Fence. The players' one Study a run is not supported either: Study is best on about a third of days.
- The Fence: days 2-4 -3.80 +- 2.00 (best on 31%), 5-8 -8.07 +- 3.92. The expert now goes once a run and buys 1.9 cards (Sucker Punch, Haymaker, Cheap Shot, Needle Beer, Flurry...), never a relic: relics cost 150-300 gold, the fitted price is -5.5 per 100 gold, and the best relics are worth 2-7 (Matchbook 7.2).
- Rest at 90%+ HP: -12.15 +- 1.79 / -14.42 +- 3.36: never at full health. Hurt board days: 6 in 1,072, so Rest's HP terms keep the old scorer's slope (held); the refit rests 0 times a run at both skills on dev (base 0.06 / 0.15).
- An elite lead: days 2-4 -21.17 +- 4.81, 5-8 -6.65 +- 2.34, 9-12 -2.21 +- 2.06 (best on 35%). The fixed 91.4% HP line is gone; elites are now taken by day (from about day 7.5) with a smooth HP term (eliteMiss -3 a tenth missing, held at its prior: hurt elite days are 14 in the labels). The expert plays Big Sal in 169 of 500 runs (349 before) a day and a half later and Twelve Dollars as before; the mid dial plays both as before but later. Lookahead supports skipping an early elite outright, and the retuning should know: with a run that ends at Act 1's boss, only `carry` makes an elite's relic count.
- Relics by what they do: the fitted table ranks Matchbook 7.2, Forged Warrant 6.3, Prize Belt 5.7, Telephone Slug 5.2, Typewriter 4.9, Lead Pipe 4.8, Umbrella 4.5 at the top of the buyable ones, which matches the diagnosis's seed-clustered screen (Matchbook, Telephone Slug, Lead Pipe among the clearly helpful). Fence relic purchases have 18 held-out labels; buyRelic stayed near its prior (-1.05).

## Time (measured)

- T2 a run, side by side with 2 worker threads each on dev[1000..1200) at load 13-22: base 1.060 s, refit 0.536 s (paired -0.524 [-0.603, -0.445]); p90 1.97 -> 0.96 s, slowest refit run 3.30 s. Inferred: the refit's runs are shorter (one elite fewer in half the expert's runs, a Fence day for a Study day); the policy's own scoring costs about 1 ms a run.
- `pnpm sim:fit` default (40 + 20 runs, 4 samples): round 1 2,067 s for 34 new runs at load 7-130, round 2 1,582 s (fit2) and 3,199 s (fit3, load 10-140) for 20 runs; census 18 s; `--refit` 1-2 s. About 65 min at 4 workers on a quiet machine.

## The newcomer (measured, dev[0..100), T2 fallible 4)

- Base N4 (`--run study=7.5 --run rest=20` on the old scorer): won 95, act damage 54.8, Study 2.06 / Rest 0.45 / Fence 0.95, elites 1.70.
- The same dial on the refit table wins 100 of 100 (Study -3.8: act damage 25.9, Study 2.99; Study -6.8: 27.8, 2.51): the refit run policy alone takes the newcomer out of its calibration, as it took the mid dial from 466 to 496 of 500. The newcomer therefore plays by `policy/prior.json` (`--policy prior`, the priors, close to the old scorer) with `study=0`: won 97, act damage 52.0, Study 1.86, Rest 0.02, Fence 0.05, elites 1.74. Rest and the Fence differ from the old N4 (the prior's Fence term needs a purchase worth its price; its Rest weight is per HP healed, capped). Blind spot 5's recalibration should start from the refit table.

## What limits these numbers

- Labels are the expert's (T2): Rest, hurt elites and every HP-scaled term are unread (6 hurt board days in 1,072). `pnpm sim:fit --skill mid` would label a player who gets hurt.
- One label is 4 samples: split-half agreement 38% (24% on board days), so a single decision is barely readable; the fit pools 1,072 of them and is read on 216 held-out ones (value lost 4.39 -> 3.42 HP against the label's best, random 7.36).
- `carry 1` values the build for one more act with the act-only weights, fitted from an average decision day: an estimate, not a measurement of Act 2 (which does not exist). It is why elites are still fought; it also lets a card's feature reading (Theory, Con Artist, Mean Drunk) outweigh its thin act evidence.
- Every comparison above is one realization per arm on dev[0..500) and confirm[0..200); win rates sit at the ceiling for the expert.

## Checks on the command itself (measured)

- Resumable: fit1 was stopped and its six finished label files carried into fit2; fit3 was stopped after round 1 and resumed (census and 20 label files read back, nothing replayed); `--refit` refits from saved labels in 1-2 s. A dir made with other flags is refused.
- Overridden content: `pnpm sim:fit --runs 2 --census-runs 4 --samples 2 --content enemies.peacoat.hp=42 --dir fit-ov` labeled 36 decisions in 152 s and wrote `fit-ov/table.json` (about: "t2 enemies.peacoat.hp=42"); `pnpm sim:runs --policy fit-ov/table.json --content enemies.peacoat.hp=42` plays by it.
- Suite: `pnpm typecheck` clean, `pnpm lint` 20 passed, `pnpm test` 2,725 passed and 2 expected fail (F1, F2). One test moved with the refit: fork-meter's "finds no Paired card with pairs off" needs a "Paired:" card in two runs' decks and the refit drafted none on dev seeds 0-1; its runs now draft by the prior table.

## Summary

- Built: the run policy as features of what things do (`src/policy.ts`), its weights and play rates in `policy/run-policy.json`; `pnpm sim:fit` (census, lookahead labels to the act's end with the build carried, ridge fit, held-out report, card and board verdicts), resumable, overridable, `--policy PATH|NAME`.
- Found on the way: an Act-1-only objective makes the bot skip both elites (fixed with carry); a build valued by the weights being fitted diverges (fixed by act-only weights); a free gold weight and a handful of hurt labels can drive the fit (gold held, the one-SE rule, support by weight share, the HP terms held).
- Against 764e0f72: expert unchanged in wins and act damage on dev and confirm, now Studies 3, goes to the Fence once and fights Big Sal in a third of runs; mid +6 win points and -10 to -14 act damage on both pools; the natural drafter is no longer beaten by any forced deck past its interval at either skill; T2 runs take half the time.
- Open: Rest and HP-dependent elite terms need labels from a hurt player (`--skill mid`); the newcomer needs recalibrating on the refit table; Habits and `per` cards with few labels (Con Artist, Mean Drunk, Theory) are taken on their feature reading more than their measured worth.
