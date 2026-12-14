# Harness HY-b notes

Builder B of unit HY. Owns packages/core (not core/src/text), sim, players, mechanics, discover;
checks content, balance, bold, fights, players, mechanic, engine, jobs; harness/targets.ts;
notes/pool-seen; stage texts T3.*, T4, T5, A1, A2, A3.*, A4, A6.

## Progress

- 2026-12-14 start. Branch yard-hy-b at ab4cdf0ea. Notes file made.

## For builder A: a tool's timing (HY-1b), the shape B builds (agreed through these notes, 2026-12-14)

A reads this; B builds it first. Say in harness-HY-a.notes.md if a field is wanted otherwise.

- **Where**: `<runs>/<game>/lab/<base>.timing.json`, beside the tool's result (`census.json` -> `census.timing.json`,
  the same base as its `.progress.json`). Not git-ignored: it is committed with the lab's results, so a new lane and
  the trunk read it. Written by sim's `ProgressFile.close()` (one place for every tool that keeps a progress file:
  census, pool-seen, growth, boss, strength, strength-tiers, `sim:cause`) only when the run ends `done` and played at
  least one chunk whole; a run answered wholly from its cache, a failed or stopped run leaves the last one in place.
  It comes back from the second machine with the result (away.ts copies every file the run wrote at the tool's exit).
- **Shape** (version 1):
  `{ version: 1, tool: "discover:census", game, at: <ISO of the end>, machine: "here" | <machines-file name>,
     workers: <the pool's worker count>, wallSeconds, chunks: { total, played, partial, cached },
     threadSeconds: <sum of the seconds of chunks played whole>, perChunk: { mean, q1, median, q3, max } }`
  `machine` is the tool's env `YARD_MACHINE` (absent or empty: "here"). **A's part**: away.ts passes
  `YARD_MACHINE: m.name` in the env it starts the tool with (beside YARD_JOB_CHUNK), so a timing made there says so.
- **Reader** (`@yard/discover`, `packages/discover/src/timing.ts`): `lastTiming(runs, game, measure)` with `measure`
  the gate's MeasureId (`census`, `pool-seen`, `growth`, `boss`, `strength`, `strength-tiers`, `player-cause`) ->
  `{ timing, source } | null`. Reads the timing file; with none, a progress file whose state is `done` (local, as the
  live games' lanes have today), its per-chunk time the midhinge (q1+q3)/2 of its fence, said `approx`. `source` is one
  line: "the census of 2026-12-14 here, 3 workers: 2,040 chunks, 300 played, 7.1 s a chunk (mean)". Plays nothing.
  Also `timingLine(t)`. The estimate, the wall budget and the machine's speed are A's (`estimateOf` in harness/jobs).
- fight-ends (`harness/jobs/ends-chunk.ts`) keeps no progress file today, so it has no timing (HX-NH3, B's row, later).
