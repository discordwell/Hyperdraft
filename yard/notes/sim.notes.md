# sim notes (playtest bots and measurement harness)

Owner of this file: the sim unit. Appended as work goes; continue from here.

## 2026-12-03 start

- Read: README, DESIGN, research auto-balance + gap-search-bot-cost ("What
  this means"), bible 03 section 4, bible 01 rules 1-158, sections 4 and 9.
- Baseline: `pnpm bench` 9.36 µs/step, 12.70 µs choose+step (M-series, 16 cores).
- Content at start: 36 cards, 10 relics, 14 enemies, 12 cases, 1 act. Other
  units are adding the full card/relic set in the same tree right now, so
  "real content" moves under these measurements.

## Design decisions

- **Observation only.** A bot's `decide(obs, model)` gets the `Observation`
  and a `PublicModel`. The model hands out *determinized* samples: a clone
  with the run seed replaced, forced rolls cleared and the unseen draw pile
  re-shuffled from its sorted uids, all keyed by a fingerprint of public
  information. So the sample is a function of what the player can see, and a
  test perturbs the hidden parts (seed, unseen order) and checks every
  decision is unchanged.
- **Leaf = end the turn for real.** A leaf picks the best spend, then runs
  rule 21 steps 2-8 and the enemy turn on the sample (core's exported
  `endTurnSpend`, `discardHandAtEndOfTurn`, `decayStatuses`, `runEnemyTurn`),
  and stops before the next turn's draw. Block against incoming, Junk added,
  Drunk added, arrivals, Rewrites and meter advances are then all exact
  instead of forecast.
- **Spending never branches the tree.** Spend sets are grouped by a signature
  (sorted per-card symbol strings for plain cards, uids for tagged cards: a
  Spent: text, Pocket, window spend, or any active cardSpent/endOfTurnKeep);
  one representative per signature is scored. The full-enumeration test
  checks that grouping loses nothing.
- **Chance.** A play that draws or reveals unseen cards, shuffles, or brings
  an arrival is a chance node: its value is the mean over K re-sampled
  continuations (a small search each), and it is not expanded further in the
  main tree. T2 re-plans after it.

## Progress (2026-12-03, first pass)

Files (all in packages/sim): src/model.ts (public model, determinization,
in-place stepping, node keys), src/eval.ts (EVAL_WEIGHTS, evaluate,
windowValue, faceWorth), src/turn-search.ts (T2 search, leaf spend scoring,
scry/hand-choice policies), src/run-policy.ts (RUN_WEIGHTS, variants),
src/bots.ts (Bot interface, R0, G1/T2 SearchBot, fallible), src/encounter-
search.ts (C3), src/harness.ts + src/metrics.ts (measured runs, tables),
src/seeds.ts, src/overrides.ts, src/task.ts, src/pool.ts + src/worker.ts,
src/ab.ts (paired CI + SPRT), src/cli.ts, bin/sim-runs.ts, bin/sim-ab.ts.
Tests: test/search.test.ts (leaf spend scoring = full enumeration; T2 tree =
brute force), test/hidden.test.ts (twins differing only in hidden parts get
identical decisions from every bot), test/ladder.test.ts (T2 > G1 > R0,
pool = single thread, seed pools disjoint, overrides).

Mutation checks done by hand: dropping the spend tags fails 3 of 4 search
tests; leaking the true unseen order into samples fails both hidden tests.

First numbers (36 cards, provisional Act 1): T2 0.6 s/run on one thread,
~2,000 step calls per search, ~650 per decision; T2 95% (190/200 dev), G1
~30%, R0 0%. C3 (8 rollouts x 4 candidates) ~5.5 s/run.

## Fix: hidden intents leaked through samples (2026-12-03)

Under hideIntents (V34f) the sample kept each enemy's true shown intent, so
T2 and C3 planned against intents the player cannot see. determinize now
rolls them again from the pattern under the sample seed (cursor stepped back
one; lastPick forgotten, a small bias since the state no longer holds the
pick before). test/hidden.test.ts covers it with part 4's x_glasses; turning
the re-roll off fails that test.

## Measurements (2026-12-03, dev pool, Regular, 36-card provisional Act 1)

- Ladder, 1000 paired dev seeds: R0 0.0%, G1 50.8%, T2 95.1%. T2 - G1 =
  +44.3 points, 95% CI [41.1, 47.5], discordant 450 vs 7; G1 - R0 = +50.8
  [47.7, 53.9]. Final HP T2 - G1 = +30.7 [29.2, 32.2]. C3 120/120 (8
  rollouts), 115/120 (2 rollouts) on dev[0..120).
- T2 cost, one thread (40 runs, --workers 0): 0.42 s per run; 1,850 step
  calls per search, 600 per decision; 2.1 ms per decision, 6.6 ms per
  search, max 110 ms. Under the 2.5 s gate.
- On 15 threads at once: 0.94 s per run per thread (shared caches and memory
  bandwidth), 1000 runs in 83 s wall.
- With every card and relic file now in the tree (111 cards, 56 relics) put
  into a scratch game: 0.75 s per run, 2,700 step calls per search, 900 per
  decision. The real Act 1 cases (act1/) were not wired when measured.
- Where T2's time goes (cpu profile, full pool): clone.ts 15% plus GC 11%
  (cloneDeck alone 6%), triggers.ts 14% (passivesInOrder, staticsOf,
  wildSymbols recomputed per call), the end of turn and placement (spend.ts,
  place.ts, steps.ts) ~15%, the search itself (turn-search, model, eval) ~15%.
- G1 0.10 s/run, R0 0.006 s/run; C3 13.4 s/run (8 rollouts), 4.6 s (2).
- Turn classes for T2: forced 1%, clear 10-12%, close 76-79%, trap 10-11%,
  37 plans per turn. "Close" sits far above auto-balance's 20-50% band; the
  bands (metrics.ts TURN_BANDS: clear above 3 HP-equivalents) are
  uncalibrated, and many "different first action" plans differ only in which
  equal enemy is hit. Calibrate before reading it as a content finding.
  G1's turn rows are meaningless (it expands only the root: cap hit 100%).

## Requests for core (integrator)

1. Cheaper clone. cloneDeck copies every CardInstance on every clone, though
   an encounter rarely changes the deck; copy-on-write for run.deck (or an
   undo log for the encounter) would cut ~15-20% with the GC it causes.
2. Cache passives. passivesInOrder/staticsOf/wildSymbols rebuild the list on
   every call (14% of T2). A per-step cache keyed by relics + habits would do.
3. Own the hiding rule. sim's determinize (model.ts) knows which state fields
   are hidden: run.seed, run.forced, the unseen order, and hidden intents.
   A core `publicSample(game, state, key)` would keep that list next to the
   state types, so a new hidden field cannot leak silently.
4. Export "end the turn short of the next turn". model.ts endTurnInPlace
   copies turn.ts endTurn's body minus startPlayerTurn; a core export would
   stop the copy drifting from rule 21.
5. Export the play half of encounterActions (`playActionsOf(es)`); model.ts
   playActions duplicates it to skip spendSets during expansion.
6. Root package.json: added `sim:runs` and `sim:ab` (next to the wiki's
   scripts). sim/tsconfig now has `types: ["node"]` (worker_threads, hrtime).
   task.ts loads the game by module name at run time ("@yard/content-noir",
   a devDependency) so src has no static import of content.

## Not done

- P4 with rollouts per reward/lead/shop option; the run policy is the
  transparent scorer only (RUN_WEIGHTS), uncalibrated.
- Weights (EVAL_WEIGHTS, RUN_WEIGHTS, TURN_BANDS) are first guesses; no
  tuning pass was run.
- Fork 10 (greedy scry vs exact) and the seeded-vs-resampled foresight gap
  (gap-search rec 8) are not measured yet.
- The hidden-intent re-roll forgets lastPick (see above).
