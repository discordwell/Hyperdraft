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
