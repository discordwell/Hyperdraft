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

- 10:30 Final suites on the box at 169313846: typecheck 45 clean, ledger ok, machine 67, brief 89, stage 87, lanes-run
  59, dryrun 43, intake 141 of 142 and harness/test 607 of 614 (the picture and Python files only; on the Mac alone
  story.test.ts 8 of 8, research.test.ts 19 of 19). origin/yard-trunk merged: no change (still ab4cdf0ea).

- 09:45 Box at a2efa09bc: typecheck 45 clean; machine 67 of 67 (away.test.ts's first test red once under load at
  c22baa40e: the box's tool found its cache and read 12 cached, not played; green alone on the Mac and again on the box
  in the whole suite); launch-trunk and gate-measures 12 of 12; records 6 of 6. launch-trunk was red on the box at
  c22baa40e for my check: the dry run's briefs name YARD_WORKER_MD=/opt/yard-build/worker as written, and the commit
  refused its record; mended by letting a record name worker.md's folder (`a2efa09bc`, a test). The bench on the box:
  30.3 and 30.6 us an action under its rules (load 4.6), against 11.7 to 12.6 here: 0.40 of this machine's speed a
  worker. Theory (2 to 2.5 times slower): right. The census's four times also carried the box's other load and its 3
  workers on 4 cores: an estimate from the bench's speed is about 1.6 times short there, inside the budget's margin of 2.
- 09:15 A lane whose gate.ts throws holds the gate the same way, naming what it printed: red (the check read pass with
  no measure), green: `a8a3409d4`.

- 08:40 Theory before the speed measure: the sim's step bench will read the box about 2 to 2.5 times slower a worker
  than this machine (11.7 to 12.6 us an action here under a load of 14 to 26), not the 4 times the census chunks
  showed, since the census rate on the box also carried the other program's suites and 3 workers on 4 cores.
- 08:35 Suites on the box at c22baa40e: typecheck red on my own walkStep comparison (mended `02fdaf056`), ledger ok,
  machine 66 of 67 (away.test.ts "runs at the lane's commit": passes 8 of 8 alone on the Mac; run again), brief 89.

- 08:30 T7.md (HY-3 A's part): the art handoff line, under the 500-word page, the HG guards kept, a guard for the
  handoff line added: `a778dfca8`. HX-NH1's T7 line left: C has not built the stage-contract check yet.
- 08:25 walkStep credits a module's event's damage by share (B's MechAbout.shares, read untyped): red (12 to "something
  the log does not name"), green: `8a42fe21f`. GATE_MEASURES: B's two offer checks read the census.
- 08:20 HY-2 proof on scratch copies of delve and beast from the trunk's 03b502a93 (`git archive`, read only), in
  yard-hx-scratch/hy-a/rec-proof: 1,849 files; 224 named the account before, 0 after; first run changed 163 + 61
  files, second 0; 739 lines changed, 739 removed (each line kept); 752 word pairs: 524 to the repository's root, 112
  `lane:`, 79 `scratch:`, 31 a session's scratchpad, 6 job plans to their own relative form; left: one `/tmp/x` in a
  seat's note (names no account). Readers: `yard status` on both copies exit 0; `yard stop 1 --game delve` wrote its
  page; `advance` (the function) on each copy in a scratch repository with lanes of its own: exit 0, standing
  "launches printed", and its commit of each record went through (0 files naming the account committed). The first
  advance found my own brief line quoting `/Users/...`: the brief's words changed (`042534b0c`). Theory before: the
  address patterns would read a clock time or a label as an address; right twice (16.11.00.50, "dead:1:"), and a
  shebang's `/usr/bin/env` as a folder: all three mended in the patterns, with tests.
- 08:05 HY-2 built: record-path.ts (forms, recordText, readRecordPath, treePath, machineNames), run-folder.ts writes
  the form and refuses machine names at the commit, advance writes a workflow's result in the form, parseResult's
  shrinks read every form, the brief tells seats, `pnpm yard records --relative`: `1a37cc8f9`. records.test.ts 5 of 5;
  red 3 of 5 with the commit's two lines taken out.
- 07:58 HY-1b/c built: harness/jobs/estimate.ts, run/machines.ts (here, speed, jobs, list of machines), run/jobs-at.ts,
  cmd/machines.ts (--measure: the sim's step bench on the stub), cmd/job.ts (bill, where, budget, chunk's machine),
  ladder and pilot chunks `measure`, lab tool chunks `lab`, away.ts YARD_MACHINE: `6fbcadb0b`. estimate.test.ts 8 of 8;
  machine suite 67 of 67 on the box at 6fbcadb0b; harness typecheck clean there.

- 07:45 T5-away-runs-live: lint red on away-runs.test.ts (5 lines), names moved to stub/stub-map, green: `4b50999f3`.
- 07:50 HY-1a: plant of a job failing twice: red (the checks ran, cells pass); now MEASURES_FAILED_HOLD + halt naming
  the log and regate line, starts counted since the last regate, the check env NO_INLINE_MEASURE: `54154e8c1`.
  gate-measures.test.ts 8 of 8 on the Mac (one worker).
- 2026-12-14 start. Branch yard-hy-a at 9bee951f6 (the plan). Read HX.md, HX-check.md, the plan, gate.ts, machines.ts,
  job.ts, advance.ts measuresFirst. Proposal above written for B.
