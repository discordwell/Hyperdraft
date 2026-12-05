# loops-game: the gameplay loop (BRIEF 5.6)

Task: trace gate, `pnpm game`, `pnpm game:soak`, sims made cheaper, `pnpm game:frames`, text game confirmed.
Worktree yard-core2, branch yard-core2. Merged yard-screen (64b1f219) as a fast-forward at the start.

## Log

- 12:40 start. Machine load 119 (other projects' work), 16 cores (12 P + 4 E). Node 25.8.1, pnpm 10.28.2.
- 12:42 baseline unit suite (gameplay packages only, 140 files, 2,933 tests, 6 workers, load 65->23): 99.9 s wall,
  661 s user; file-seconds 397. Slowest: leaf 99.1 (one test 98.7), ladder 74.4, lints 58.2 (21.3 fast-fills, 14.1
  Augie's spots), hidden 47.3, search 27.8, fight-log 16.8, hidden-twins 12.4, presets 7.5, rule129-probe 7.3.
  Table: scratchpad base/files-before-1.tsv (copied into the final report).
- 12:43 trace gate built (packages/sim/src/trace.ts, bin/trace.ts, test/trace/digest.txt): 5 skills x (6 Regular +
  2 Hard runs of dev[9000..), 12 sampled encounters) + 1 bench build = 101 items; 14.5 s on 6 workers. Recorded at
  the trunk (64b1f219 + the gate only); repeat run identical. Commit eabddff2.
- 12:45 wiki:check 20.2 s: profile says contentHash (JSON.stringify of all content + 2 FNV passes) on every
  encounterState = 66%. Memoized per content object (WeakMap): 4.6 s. Gate identical.
- 12:47 expert run profile (20 runs, 1.27 s median): leafValue 85% incl; endTurnThroughEnemyTurn 56%; endTurnSpend 36%;
  placePool 26%; planPlacementDetail 14%; evaluate 17%; progressSteps 10.6% SELF (flatMap); clone 7%.
- 12:49-12:53 machine load from another project (basilica) went 8 -> 226: timings meaningless until it drops.
  Built an A/B harness: trunk's packages exported to scratchpad ab/base, ab/ab.sh interleaves speed.ts runs.
- 12:55-13:05 expert-run speed-ups, each with the gate identical, A/B interleaved against the trunk's packages
  (scratchpad ab/): progressSteps flatMap -> loop; placement plan memo (756k plans, 3.4k distinct in 5 runs; numeric
  keys, string keys cost as much as they saved); deck damage cached for the last deck; inSymbolOrder rank table;
  wildSymbols/effectiveAction fast paths. Result at load 7-8: base 1.124 s mean (CPU 1.22) -> 0.78 s (CPU 0.875),
  dev[0..10), twice.
- 13:10 suite after the speed-ups: 279 file-seconds (was 397). lints.test 58 -> 25 -> 7.7 s: largestRow's default
  argument fastPace(content) enumerated every order of every starting hand on each of 840 calls (14.5 s); memoized per
  content. wiki:check 4.6 s.
- 13:15 tiers: vitest projects game / soak / client in vitest.config.ts. Moved to *.soak.test.ts: leaf (draw value
  over 100 turns), ladder (all but pools -> pools.test.ts), hidden, hidden-twins, rule129-probe, search (tree vs
  brute; spend scoring -> spend.test.ts, shared random-turns.ts), presets (newcomer's dial), fight-log (a run's time
  and Habits), trace. Every soak test has its own 600 s timeout (timeout: 0 replaced).
- 13:16 pnpm game first run: 24.8 s at load 7-11 (6 workers).
- 13:17 fit profile (1 seed, 18 labels, 368 rollouts, with bench): 23.9 s/label; rollouts 78%, bench 17%.
  Labels per decision job + bench opt-in. Identity: dev[5000]'s 18 labels from trunk labelRuns (bench off, 471 s on
  1 thread) and from the new jobs (118.7 s on 3 threads) are byte-identical (cmp).
- defaultWorkers = fast cores (sysctl hw.perflevel0.physicalcpu = 12) - 4 = 8; every sim bin's caps of 6 removed.
- frames: greedy runs are cheap (200 in 3.9 s on 4 threads) and reach the rare variants (shell game, two drunks,
  clean pair of hands); hand 10, drunk 10 and exhaustFromHand need sampled encounters (random decks) or many runs.
- 13:31-13:35 game:frames: rounds of real play until every needed item has a state (round 1: 16 seeds of each skill,
  200 of greedy's, 50 greedy sampled encounters; hand:10 needs a sampled encounter, dying/drunk 10 the second round),
  greedy set cover: 155 frames, 334 of 343 items; 9 items real play never showed (later turns of beats that always
  fill on their first turn; the Roofs' and the Cage's waves come by a call, no tell). 66 s on 6 workers at load 10.
- 13:36 the text game: pnpm play --json and pnpm play:session both play the expert's whole Act 1 run on dev[40] to
  its end (text-game.soak.test.ts, 17.7 s). Nothing stopped it; protocol and players are unchanged from the trunk.
- 13:37 pnpm test and pnpm lint deleted (pnpm game + game:soak + client:test replace them); yard/README.md rows.
- 13:39 game:soak first full run: 118.4 s on 6 workers (tests 2, trace 3, census 1), load 7.
- 13:40 fast tier analysed: 138 files, 45 file-seconds of tests but 125 CPU-s: vitest's per-file isolation re-imports
  the module graph (import 41%); threads pool no different; isolate:false is not open (core's tests vi.mock rng).
  Limiter of pnpm game: total CPU over the workers (~22 s on 5), not one file (lints 7.7 s is the longest).
- 13:41 timings, first attempt void: the trunk copy lacked docs/yard (the wiki reads the bible). Restarted 13:44 with
  docs/yard copied: before (trunk copy: vitest over the gameplay packages, 6 workers; wiki:check) and after
  (pnpm game, pnpm game:soak, 6 workers), three rounds interleaved, load beside each (scratchpad timings.txt).
- To do after timings: hidden.soak's Goon-grab test is cheap (0.0 s): split it back to the fast tier.

## What each slow sim file spends its time on (the reason for its tier)

- leaf (draw value): 100 random turns, each searched twice, the second with 24 chance samples (8 times the default
  3); the question is the 3-sample estimator's bias, which needs the 24. Soak.
- ladder: T2, G1 and R0 on 48 paired dev seeds for the win-rate order; the pool test plays 8 runs on 1 and 2
  threads; variants play 12 greedy seeds per variant and T2 fallible runs. Whole runs. Soak (pools/overrides split
  out to pools.test.ts, fast).
- hidden: every bot (R0, G1, T2, C3 encounter search, P4 lookahead) decides on twin states over 40 random encounters,
  a whole run with the seed swapped at every decision, hidden-intent twins on the vocabulary content. Soak (the
  Goon-grab sample check, 0.0 s, back to fast as hidden-intents.test.ts).
- search: 240 random turns, each T2 with no beam or cap against brute force (up to 20,000 engine calls a turn). Soak
  (spend scoring, 0.5 s, fast as spend.test.ts).
- hidden-twins: greedy runs on 6 dev seeds and 23 sampled encounters, twin checks at every decision. Soak.
- rule129-probe: greedy runs on 6 dev seeds forked at four points each, every roll logged and matched. Soak.
- presets (the newcomer's dial): 60 random positions searched by T2. Soak; the other presets tests fast.
- fight-log (a run's time and Habits): 4 T2 runs with two Habits added. Soak; the rest (3 T2 runs) fast.
- lints.test (content-noir, fast): its 58 s were lint 20's largestRow re-running fastPace (every order of every
  starting hand, 30k orders) on each of 840 calls, and contentHash per started case: 7.7 s now. The 3.6 s left is
  lint 8 with fast fills over 120 seeds of every case version through step and observe, the question itself.

## Timings (6 workers; the other builder's browser and other projects on the machine; load beside each)

- Before, the trunk copy (scratchpad trunk/, docs/yard included): vitest over the gameplay packages, one tier:
  107.6 s (load 9.0..16.6), 96.8 s (9.4..13.1), 97.0 s (9.9..9.7): median 97.0 s. wiki:check 19.4, 19.3, 19.4 s.
- After: pnpm game 23.2 s (13.0..14.1), 25.6 s (11.2..13.0), 25.1 s (8.8..17.3): median 25.1 s.
  pnpm game:soak 115.2 s (14.1..9.4), 123.7 s (13.0..9.9), 122.8 s (17.3..17.6): median 122.8 s.
- Per file (scratchpad tiers.tsv): trunk 397 file-s in one tier; after, game 49 file-s, soak 237 file-s.
- game:frames, three runs with --force: 60.0, 69.0, 70.2 s; then later rounds greedy-only: 31.7, 33.6, 35.3 s
  (median 33.6 s, load 15.7..19.4); cached 0.22 s.
- 13:59 a refit round started on 6 workers (scratchpad fit-round.sh: --runs 40 --rounds 1, table to scratch).

## Every gameplay test file: its time at the trunk (one suite, 12:42, load 65..23) and after (13:57, 5 workers for game, 3 for soak; load 13..17)

A split file's trunk time is the whole old file's. Times are vitest's per-file (tests and their hooks), not wall.

```
file	trunk s	after tier	after s
packages/sim/test/leaf.soak.test.ts	99.1	soak	72.5
packages/sim/test/leaf.test.ts	99.1	game	0.4
packages/sim/test/ladder.soak.test.ts	74.4	soak	52.3
packages/content-noir/test/lints.test.ts	58.2	game	8.2
packages/sim/test/hidden.soak.test.ts	47.3	soak	33.0
packages/sim/test/search.soak.test.ts	27.8	soak	15.5
packages/sim/test/fight-log.soak.test.ts	16.8	soak	7.9
packages/sim/test/fight-log.test.ts	16.8	game	3.1
packages/sim/test/hidden-twins.soak.test.ts	12.4	soak	9.2
packages/sim/test/presets.soak.test.ts	7.5	soak	5.4
packages/sim/test/presets.test.ts	7.5	game	0.1
packages/sim/test/rule129-probe.soak.test.ts	7.3	soak	5.7
packages/content-noir/test/act1-leads.test.ts	5.9	game	1.8
packages/content-noir/test/verify-4a/enemies.test.ts	5.5	game	5.7
packages/content-noir/test/act1-enemies-spine.test.ts	4.1	game	1.5
packages/players/test/cli.test.ts	2.0	game	2.1
packages/protocol/test/truth/plan.test.ts	1.9	game	1.8
packages/sim/test/fork-meter.test.ts	1.7	game	1.3
packages/sim/test/vocab-tier0.test.ts	1.6	game	1.3
packages/sim/test/spread.test.ts	1.6	game	1.5
packages/sim/test/run-policy.test.ts	1.5	game	1.3
packages/sim/test/plan-cache.test.ts	1.4	game	1.1
packages/sim/test/harness-books.test.ts	1.3	game	1.1
packages/sim/test/bench.test.ts	1.3	game	1.2
packages/content-noir/test/upgrades.test.ts	1.3	game	1.5
packages/protocol/test/truth/properties.test.ts	1.3	game	1.1
packages/sim/test/census-reach.test.ts	1.3	game	1.2
packages/protocol/test/truth/drunk.test.ts	1.2	game	1.1
packages/sim/test/tier0.test.ts	1.1	game	0.4
packages/sim/test/c3-horizon.test.ts	1.1	game	0.9
packages/protocol/test/truth/landing.test.ts	0.8	game	0.7
packages/protocol/test/truth/clear.test.ts	0.7	game	0.7
packages/protocol/test/truth/events.test.ts	0.6	game	0.5
packages/protocol/test/truth/stage.test.ts	0.5	game	0.5
packages/protocol/test/truth/turn-energy.test.ts	0.5	game	0.5
packages/content-noir/test/cold-open.test.ts	0.4	game	0.0
packages/sim/test/new-content.test.ts	0.4	game	0.3
packages/sim/test/stalemate.test.ts	0.4	game	0.3
packages/content-noir/test/verify/case.test.ts	0.3	game	0.3
packages/sim/test/sprt.test.ts	0.3	game	0.3
packages/sim/test/players.test.ts	0.3	game	0.3
packages/sim/test/case-bench.test.ts	0.3	game	0.2
packages/content-noir/test/drunk.test.ts	0.3	game	0.2
packages/content-noir/test/content.test.ts	0.2	game	0.2
packages/players/test/session.test.ts	0.2	game	0.2
packages/sim/test/drunk.test.ts	0.2	game	0.2
packages/content-noir/test/verify/samples.test.ts	0.1	game	0.1
packages/wiki/test/build.test.ts	0.1	game	0.0
packages/sim/test/turn-class.test.ts	0.1	game	0.1
packages/content-noir/test/verify-4a/cards.test.ts	0.1	game	0.0
packages/content-noir/test/verify-4a/relics.test.ts	0.1	game	0.0
packages/sim/test/skills.test.ts	0.1	game	0.1
packages/content-noir/test/verify/vocab.test.ts	0.1	game	0.0
packages/protocol/test/truth/names.test.ts	0.1	game	0.1
packages/mechanics/test/place.test.ts	0.1	game	0.1
packages/sim/test/waves.test.ts	0.1	game	0.1
packages/protocol/test/truth/sample.test.ts	0.1	game	0.1
packages/content-noir/test/cards-neutral.test.ts	0.1	game	0.0
packages/content-noir/test/verify-4a/run.test.ts	0.1	game	0.0
packages/content-noir/test/act1-b3-cases.test.ts	0.1	game	0.1
packages/content-noir/test/act1-b2-cases.test.ts	0.1	game	0.1
packages/content-noir/test/relics-a.test.ts	0.1	game	0.0
packages/content-noir/test/cards-scholar-bridges.test.ts	0.1	game	0.0
packages/core/test/run/pool-draws-129.test.ts	0.1	game	0.1
packages/content-noir/test/cards-legwork-fixer.test.ts	0.1	game	0.0
packages/content-noir/test/cards-bruiser-grifter.test.ts	0.1	game	0.0
packages/content-noir/test/relics-b.test.ts	0.1	game	0.0
packages/content-noir/test/verify-4a/rares.test.ts	0.1	game	0.0
packages/sim/test/loops.test.ts	0.1	game	0.0
packages/content-noir/test/board-data.test.ts	0.1	game	0.0
packages/content-noir/test/act1-proof-cases.test.ts	0.1	game	0.0
packages/content-noir/test/verify-4a/order.test.ts	0.1	game	0.0
packages/content-noir/test/verify/order.test.ts	0.0	game	0.0
packages/protocol/test/tier2-pilot-1.test.ts	0.0	game	0.0
packages/wiki/test/cases.test.ts	0.0	game	0.0
packages/content-noir/test/verify/drink-scry-pairs.test.ts	0.0	game	0.0
packages/content-noir/test/examples.test.ts	0.0	game	0.0
packages/wiki/test/behaviour.test.ts	0.0	game	0.0
packages/protocol/test/truth/hand-text.test.ts	0.0	game	0.0
packages/content-noir/test/forecast.test.ts	0.0	game	0.0
packages/protocol/test/truth/onfill.test.ts	0.0	game	0.0
packages/protocol/test/truth/beats.test.ts	0.0	game	0.0
packages/content-noir/test/verify/break.test.ts	0.0	game	0.0
packages/content-noir/test/verify/tuning.test.ts	0.0	game	0.0
packages/wiki/test/run-examples.test.ts	0.0	game	0.0
packages/protocol/test/truth/waves-said.test.ts	0.0	game	0.0
packages/core/test/engine/reshuffle-129.test.ts	0.0	game	0.0
packages/content-noir/test/verify-4a/pairings.test.ts	0.0	game	0.0
packages/content-noir/test/plays.test.ts	0.0	game	0.0
packages/content-noir/test/verify/cellar.test.ts	0.0	game	0.0
packages/content-noir/test/verify/waves.test.ts	0.0	game	0.0
packages/protocol/test/truth/forecast.test.ts	0.0	game	0.0
packages/core/test/determinism.test.ts	0.0	game	0.0
packages/content-noir/test/board-truth.test.ts	0.0	game	0.0
packages/protocol/test/truth/forecast-readings.test.ts	0.0	game	0.0
packages/protocol/test/truth/tell-fixed.test.ts	0.0	game	0.0
packages/protocol/test/screen-economy.test.ts	0.0	game	0.0
packages/content-noir/test/verify/symbols.test.ts	0.0	game	0.0
packages/content-noir/test/screen-parts.test.ts	0.0	game	0.0
packages/core/test/run/calendar.test.ts	0.0	game	0.0
packages/mechanics/test/case-track.test.ts	0.0	game	0.0
packages/protocol/test/protocol.test.ts	0.0	game	0.0
packages/content-noir/test/room-spots.test.ts	0.0	game	0.0
packages/content-noir/test/odds.test.ts	0.0	game	0.0
packages/content-noir/test/vocab-text.test.ts	0.0	game	0.0
packages/protocol/test/truth/hidden.test.ts	0.0	game	0.0
packages/content-noir/test/content-plan.test.ts	0.0	game	0.0
packages/content-noir/test/tier2/lead-last-day.test.ts	0.0	game	0.0
packages/core/test/run/off-duty.test.ts	0.0	game	0.0
packages/core/test/run/rewards.test.ts	0.0	game	0.0
packages/sim/test/coverage.test.ts	0.0	game	0.0
packages/core/test/engine/origins-129.test.ts	0.0	game	0.0
packages/protocol/test/truth/held-floor.test.ts	0.0	game	0.0
packages/core/test/engine/enemy-turn.test.ts	0.0	game	0.0
packages/protocol/test/truth/delay.test.ts	0.0	game	0.0
packages/core/test/engine/step.test.ts	0.0	game	0.0
packages/core/test/engine/encounter.test.ts	0.0	game	0.0
packages/wiki/test/rules.test.ts	0.0	game	0.0
packages/core/test/ops/ops.test.ts	0.0	game	0.0
packages/core/test/zones.test.ts	0.0	game	0.0
packages/protocol/test/truth/lead-flags.test.ts	0.0	game	0.0
packages/core/test/engine/damage-statuses.test.ts	0.0	game	0.0
packages/core/test/text/render.test.ts	0.0	game	0.0
packages/core/test/pairs.test.ts	0.0	game	0.0
packages/wiki/test/manual.test.ts	0.0	game	0.0
packages/protocol/test/hand-run.test.ts	0.0	game	0.0
packages/core/test/run/difficulty.test.ts	0.0	game	0.0
packages/content-noir/test/text.test.ts	0.0	game	0.0
packages/core/test/engine/cast-129.test.ts	0.0	game	0.0
packages/core/test/scry.test.ts	0.0	game	0.0
packages/protocol/test/view.test.ts	0.0	game	0.0
packages/core/test/engine/turn.test.ts	0.0	game	0.0
packages/core/test/ops/interpreter.test.ts	0.0	game	0.0
packages/mechanics/test/drink.test.ts	0.0	game	0.0
packages/core/test/rng.test.ts	0.0	game	0.0
packages/protocol/test/example-runner.test.ts	0.0	game	0.0
packages/players/test/triage.test.ts	0.0	game	0.0
packages/content-noir/test/lead-hooks.test.ts	0.0	game	0.0
packages/core/test/damage.test.ts	0.0	game	0.0
packages/core/test/hint.test.ts	0.0	game	0.0
packages/content-noir/test/query.test.ts	0.0	game	0.0
packages/players/test/report.test.ts	0.0	game	0.0
packages/sim/test/lead-board.test.ts	0.0	game	0.0
packages/players/test/text-game.soak.test.ts	new	soak	16.2
packages/sim/test/frames.test.ts	new	game	0.5
packages/sim/test/hidden-intents.test.ts	new	game	0.1
packages/sim/test/pools.test.ts	new	game	0.2
packages/sim/test/spend.test.ts	new	game	0.5
packages/sim/test/trace.soak.test.ts	new	soak	19.3

totals: trunk 397 file-s; game 49; soak 237
```

## After the graphics builder finished (14:58; its notes: "the graphics loop finished")

- A refit round on 6 workers (14:04:55 to 14:57:45): census 14 s, 40 runs' decisions 20 s, 769 label jobs (729
  labels, 40 choices with no consequence), 3,169 s in all = 52.8 min. Load 15 at the start, 8 to 31 until 14:35,
  then 30 to 320 (another project's typechecks). At load <= 31: 527 labels in 29.3 min, 18 a minute, 20 worker-s a
  label (the trunk's round: 7,000 s for 729 on 4 workers, 38.4 worker-s a label). Held out: the fit loses 3.04 HP a
  decision against the start table's 3.80 (random pick 8.00).
- mechanics fast paths (checkVictory in place, defeatDoneKeys with nothing defeated, isolated with an empty stack):
  trace gate identical; expert A/B against the trunk, three rounds at load 26 -> 12: base 1.121, 1.122, 1.110 s mean
  (CPU 1.21); new 0.753, 0.743, 0.746 s (CPU 0.84): 0.89 -> 1.34 runs a second a thread.
- game:frames at the default 8 workers: 26.5 s (load 8); rows of 7 to 9 enemies added as wanted items (the graphics
  side's ask), all three covered by real play.
- At the default 8 workers (load 10 to 13): pnpm game 18.7, 17.9, 18.0 s (median 18.0); pnpm game:soak 70.7, 69.4,
  69.3 s (median 69.4).
- 15:03 a refit round on the default 8 workers started (scratchpad fit-round-8).
- A refit round on the default 8 workers (15:05:16 to 15:49:45): census 10 s, 769 label jobs, 2,668 s = 44.5 min, load
  9.8 at the start, 11 to 14 most of it, 50 to 75 from 15:25 to 15:35 (labels 400 to 500 took 10 min there; every
  other hundred 4.3 to 5.4 min). At its quiet rate a round is about 36 min. Its 769 label files are byte-identical to
  the 6-worker round's, and the fitted table the same (weights and rates). Not met: 35 min (by about 1 min at the
  quiet rate, by 9.5 with the spike). What limits it: the rollouts themselves, about 20 a label (5.1 options x 4
  samples), each T2 playing the act out (about 1 s a rollout on one thread), on 8 workers of a shared machine.
- Label jobs now start earliest decision first (longest rollouts), the fit reading them in seed and decision order:
  a 2-run round's 38 label files byte-identical to the 8-worker round's (same census).
- pnpm game, final: 18.5 s on 8 workers, green.
