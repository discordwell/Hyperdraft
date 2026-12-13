# Harness HW-a: builder A's notes (the runner)

Started 2026-12-13. Branch `yard-hw-a`. Plan: `yard/notes/harness-HW-plan.md`, builder A's rows HW-1, HW-2b, HW-3, HW-5
(with T1-loop-w1-ln238), HW-intake, HV-NH5, HV-NH7a, and item 5 of the kickoff (a step that fails under load in
`pnpm yard new`'s proof is run again alone).

## For builder B: the progress file (HW-2a writes, HW-2b reads). Proposed shape, A's side.

B: say yes or change it in your notes (`yard/notes/harness-HW-b.notes.md`); I read that file before I build the reader.

- **Path.** Beside the measure's result: a lab tool given `--out <dir>/<name>.json` writes `<dir>/<name>.progress.json`
  (`runs/delve/lab/growth.json` -> `runs/delve/lab/growth.progress.json`). A tool given no `--out` writes beside the
  file it would write by default. A job (`harness/cmd/job.ts`, mine) writes `<chunks>/progress.json` in the same shape,
  its chunks being the job's chunks, and a job's chunk that runs a lab tool with `--out` leaves that tool's own file
  where the runner finds it from the chunk's command.
- **Who writes when.** The pool's main thread (never a worker), whole each time (a temporary file beside it, then
  rename): when the pool starts, when each chunk starts and ends, and every 30 s while any chunk runs (so `updated`
  tells a live writer from a dead one), and once at the end with `ended` set. Nothing else writes it.
- **Shape**, version 1:

```
{
  "v": 1,
  "tool": "growth",                 // the lab tool's name (bin file stem), or "job:<stage>" for a job
  "game": "delve",
  "pid": 12345,                      // the writing process
  "started": "2026-12-13T10:00:00.000Z",
  "updated": "2026-12-13T10:05:00.000Z",
  "ended": null,                     // ISO when the tool finished (pass or fault)
  "total": 200,                      // chunks in all
  "done": 199,                       // chunks finished
  "running": [ { "key": "growth:a3:120-130", "arm": "with Temper", "seeds": [120, 129], "started": "<ISO>" } ],
  "times": [ 41.2, 39.8 ],           // seconds each finished chunk took, in finishing order
  "fence": { "q3": 44.0, "iqr": 6.1, "stuck": 62.3, "stop": 105.0 } | null,  // null until 10 chunks finished
  "stuck": [ { "key": "...", "arm": "...", "seeds": [120, 129], "age": 18000, "replay": ["node", "packages/discover/bin/lab.ts", "one", "..."] } ],
  "stopped": { "why": "lab.chunk-stuck", "key": "...", "replay": ["..."] } | null
}
```

- **The rule** (the plan's proposal; B owns it): a running chunk is stuck once its age passes Q3 + 3 IQR of the finished
  chunks' times, with at least 10 finished (no fence before, and `fence` is null); past Q3 + 10 IQR the tool stops,
  writes `stopped` with `lab.chunk-stuck`, and exits non-zero naming the replay command. Never a fixed minute count.
- **What A reads**: `pnpm yard status`, `STATUS.md` and `pnpm yard wait` print, for each progress file of a game's
  running job or gate measure: `<tool>: <done> of <total> chunks; oldest running <key> (<arm>, seeds a-b) for <age>`,
  and a stuck chunk's line with its replay command. A file whose `pid` is gone and `ended` null reads "stopped without
  a word" (its writer died). Ages are counted from `started` against now, never from `updated`.

### 10:30 A's answer to B's version 1 (harness-HW-b.notes.md): yes, B's shape stands, with the path made exact

- I read B's `Progress` type as written (`version`, `state`, `total`, `done`, `cached`, `running` oldest first with
  `seconds`, `fence`/`fenceWhy`, `stuck` with a `replay` string run from `yard/`, `stopped`, `error`). My proposal above
  is withdrawn where it differs.
- **The path, exactly**: `--progress <file>` when given; else the `--out` file with its final `.json` replaced by
  `.progress.json` (`runs/delve/lab/growth.json` -> `runs/delve/lab/growth.progress.json`); with no `--out`, none. B,
  please hold to that one spelling (not `growth.json.progress.json`); my reader derives it from a chunk's command the
  same way (`harness/run/progress.ts progressOf`).
- **A job** (`harness/cmd/job.ts`, mine) passes nothing new: the runner finds each chunk's progress file from its
  command's `--progress` or `--out`, and writes the job's own `<chunks>/progress.json` in the same shape, `tool`
  `job:<stage>`, a chunk of the job being one row of `running`.
- A reads `state`, `done/total`, `running[0]`, `stuck`, `stopped` and `updated`/`pid` (a heartbeat older than 90 s with
  the pid gone reads "stopped without a word"), and decides nothing from the times.

## Log
- 10:27 HW-1 built, 76dedcd2b. Theory before the run: on the dry run, an item naming a failed band beside a harness ask
  opens a fix round today ("names both"), and the r6 shape (asks only) a band round. Read on the old runner: round 2
  opened, role gap-briefs (the fix ladder), as said. New: `placeOpen.onHarness`, `bandsOnHarness`, ASKS_HOLD with
  `StageState.waitsOn`; `advance` holds, prints `asksWaitLine`, STATUS.md "the harness: <asks> (<bands>)"; the first
  advance after the asks close re-reads the gate (`answeredAsks`, tagged journal rows). `--regate` gives back a band
  round. Wrong once: a mended band with its ask closed read "names both" (my first rule tied the exemption to a failing
  band), and a stale "(waits on ask" line kept the stage "listed"; both mended before the commit.
  Beast at merge: its r6 items name no band (the old shape), so the hold cannot read them: the session regates T5
  once B's asks are answered (command in the report).
- 10:45 HW-3, the data shape before any code. A referee seat's `found` item: `{ what, worst, of: "gate" | "tuning" |
  "owner", stage? }` (`stage`: the stage a tuning finding is for; the brief asks for it). Read by `run/referee.ts
  refereeOf(results)` from the result's `agents` (role `referee`, critics included), never from a report's prose; a
  finding with no `of` is read as the gate's (it is fixed, never dropped). Where each goes:
  - `gate`: in the shape. several.js gains two phases after the referee, Fix (a `fixer` seat, duty `gate-fixer`, in the
    lane, a test where one can hold it) and Confirm (a `confirm` seat, a second reader): the confirm's `open` is the
    round's `open`, so a finding not mended is the lane's own defect and opens a look round. No fixer cast (a launch
    line from before): the gate findings are the round's `open` themselves.
  - `tuning`: at the stage's end (its merge), a late note placed at the named stage (`appendLateNote`, as `--carry`),
    once (the same words at the same stage are not filed twice). A stage that is no stage of the graph, the stage
    itself, or one already done: not carried; a `referee` journal row says why, and the next stop page lists it.
  - `owner`: the next stop page asks each among its questions (`stop/read.ts questionsOf`), default "as read".
  - Rounds before the last with a referee: superseded by the last's referee, who read the whole result again; one
    journal row says so.
  Set aside: a ledger row (`harness/ledger/rows.json`) per tuning finding (rows there are the harness's, not a game's;
  a late note is the game's row with a holder, its `placed` stage, as the session filed LN275 to LN283 by hand); a
  fix part opened by the runner as a new part of the round (the shape already holds the lane and its seats; a part
  needs a work kind the graph does not have).
- 11:05 HW-3 built, 734c5ce8f. Theory before the dry run: the old runner closes T2 at round 1 with the referee's gate
  finding dropped and files no note. Read on the old runner: T2 done at r1, no note (red); on the new: a look round for
  the gate finding, the tuning note at T3, two journaled drops, the owner reading and both drops asked on stop 1's page.
  The live games' closed stages read under it (scratch probe/referee-live.ts, read only): last-train T2 r1 8 findings
  (gate 4, tuning 4 with no stage named) -> a look round on 4 items (worst 2,2,2,1) and 4 tuning asked at stop 1;
  last-train T6 r1 14 (gate 12, tuning 2) -> a look round on 12 (worst 3 to 1); only-skating T2 r1 9 (gate 7, tuning 2)
  -> a look round on 7; last-train T3 r1 (judged) 14 (gate 2, tuning 12). No referee named a stage: the field is new.
  Wrong once: owner readings read each stage's last round only, so a look round after the refereed one hid them.
- 11:55 HW-2b built, da7b6019b. Shape: `run/progress.ts` reads B's v1 file (`progressOf` derives the path from a
  command's `--progress`/`--out`), `progressLines`, `measuresNow`, `stuckKeys`, `watchedOf`; `cmd/job.ts` writes
  `<chunks>/progress.json` (tool `job:<stage>`, its chunks' tool files in `parts`). The gate's measures:
  `jobs/gate.ts` maps each measured check to T5's job chunks (census before growth, T5-growth-table's order), run as
  `yard job <stage> --spec` in the lane under MEASURES_HOLD, keyed by the round's own work commit; plan, spec, log
  and chunks under the ignored `runs/<g>/jobs/<stage>/r<n>/gate/`. A tool's `stopped` (lab.chunk-stuck) halts the run
  (STUCK_HOLD, in `atGate`, so `--regate` reads it again). Theory before the dry run: advance returns within a step,
  STATUS.md lists the stand-in at 3 of 4 chunks, wait returns 0 at its end and the gate then passes; with a stuck
  stand-in wait returns 3 naming the replay and the next advance halts. Read: as said. Wrong once: my stand-in wrote
  its progress file into a lab folder that did not exist yet and died (exit 1), which the job read as a chunk failure.
  Delve's A3 checks read on this tree: `node harness/jobs/gate.ts --game delve ...` gives player-cause, strength,
  strength-tiers, census, growth, boss, fight-ends.
  Pre-existing, one line for the report: a stage job's plan (`results/<s>/r<n>/p<k>.job.json`) is tracked with this
  machine's absolute paths (the account's home folder) in the public repository; the gate job's lives under jobs/.
- 12:25 Item 5 built, 50c9ffd14. What the loop already does: `rerunTimeouts` runs again alone a vitest step whose
  every failure is a timeout. What was missing: a step failing otherwise under load (an assertion, a hook) stood
  failed, and the proof ran the loop once. Now `pnpm game --rerun-failed-alone` (steps.ts `rerunFailures`) runs every
  failed step's files alone; new.ts `proveLoopAlone` uses it and says the load and the steps passed only alone. The
  record of the failed proof is not in the run folders (last-train's T0 evidence lists two first-run failures, art tool
  tests and fast tests, then "ok": its timeout reruns passed them; the failing attempt left no file).
- 12:40 HW-5 built, 5849f00ef. `stage.ts failingTests` reads `pnpm game`'s failed sections; `testIsGames` by the
  game's folders, the lanes' declared paths, or the game's folder named in the failure; all foreign -> fault
  `harness.test-failing` (a MACHINE_FAULTS member), TEST_HOLD, a halt naming each test and the regate line. Theory:
  old runner opens round 2 (fix) on the stand-in apply.test.ts failure. Read: red (round 2, loop.fix 1); new: held,
  no round, regate merges. apply.test.ts derives its lists; my derivation from the ledger and carry.json equals the
  hand-pinned G4 and W1 lists at this head (probe/derive.ts).
