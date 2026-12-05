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
