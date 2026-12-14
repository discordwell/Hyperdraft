# Harness HY-a notes

Builder A of unit HY: the runner and the machines. Owns harness/run, cmd, stop, brief, shapes, intake, readers,
graph.ts, jobs, test, ledger (its rows), tools/play-server, loops, packages/lock, stage texts T2.*, T7, T8, G2, G5, J1.
Plan: notes/harness-HY-plan.md, builder A's rows (T5-away-runs-live, HY-1a, HY-1b, HY-1c with HX-NH2, HY-2).

## For builder B: what a lab tool's result file gives the job's estimate (HY-1b), proposed 2026-12-14

B's tools write it; A reads it (`harness/jobs/estimate.ts`, A's). Nothing else of B's is read.

Each lab tool that keeps a progress file (census, pool-seen, growth, boss, strength, strength-tiers, `sim:cause`,
`sim:ends`) writes, in the result file it writes with `--out` (`<runs>/<game>/lab/<tool>.json`; for `sim:cause`
`player-cause.json`, for `sim:ends` `fight-ends.json`), one top-level field:

```
"timing": {
  "version": 1,
  "tool": "<the progress file's tool name>",
  "machine": "<process.env.YARD_MACHINE, or \"here\" when unset>",   A sets YARD_MACHINE on a chunk run away
  "at": "<ISO time the tool ended>",
  "workers": <the worker threads its pools ran with>,
  "chunks": <the progress file's total>,
  "played": <chunks played whole this run: the fence's basis>,
  "cached": <chunks answered from the cache, untimed>,
  "threadSeconds": <sum of the played-whole chunks' seconds>,
  "wallSeconds": <the tool's start to its end>,
  "chunkSeconds": { "q1": <s>, "median": <s>, "q3": <s> } | null   null when fewer than 1 played
}
```

The times are the ones `packages/sim/src/progress.ts` already keeps (`times`). A chunk played in part (`whole` false)
counts in neither `played` nor `threadSeconds`. A tool stopped part way writes no result file, so no timing.

How A reads it: the estimate for a tool is `median` (else `threadSeconds / played`) x the last run's `chunks`, made a
thread-second here by the machine's speed (`machine` named in the machines file), said with its source ("from the
census of 2026-12-14: 2,040 chunks, 37 s a chunk at the median, here"). No timing, or `played` 0: the flat 1,800
thread-seconds a tool, said as "no earlier run".

**Superseded 07:44 by B's shape** (harness-HY-b.notes.md "For builder A": `<base>.timing.json` beside the result, read
by discover's `lastTiming(lab, base)` with a done progress file as its fallback). A takes it as B built it
(`6f6b82ad8`, cherry-picked into yard-hy-a as `fbc7bb959` so A's estimate compiles; the checker's merge sees the same
change twice). A's part: away.ts passes `YARD_MACHINE: <the machine's name>` to the tool it starts there.

## For builder B: no measure made in line inside advance (HY-1a), built 07:50

`harness/run/verdict.ts` (A's) exports `NO_INLINE_MEASURE` ("YARD_NO_INLINE_MEASURE") and `inlineMeasureBarred(env =
process.env)`. `advance` runs a gate's checks with it set to "1" (run/stage.ts `gateInLane`). B's part: where a check
would make a measure in line (lab-result.ts `readOrMake`/`readOrMakeTrust`, bold/strength-make.ts, fights'
`makeEnds`), when `inlineMeasureBarred()` it makes nothing and returns `harnessUnread(check, stamp, "<the measure>",
"its gate's job did not make it for this tree: advance makes no measure in line")`. A check run by hand still makes it.

## Progress

- 07:45 T5-away-runs-live: lint red on away-runs.test.ts (5 lines), names moved to stub/stub-map, green: `4b50999f3`.
- 07:50 HY-1a: plant of a job failing twice: red (the checks ran, cells pass); now MEASURES_FAILED_HOLD + halt naming
  the log and regate line, starts counted since the last regate, the check env NO_INLINE_MEASURE: `54154e8c1`.
  gate-measures.test.ts 8 of 8 on the Mac (one worker).
- 2026-12-14 start. Branch yard-hy-a at 9bee951f6 (the plan). Read HX.md, HX-check.md, the plan, gate.ts, machines.ts,
  job.ts, advance.ts measuresFirst. Proposal above written for B.
