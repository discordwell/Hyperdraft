# N6: `yard advance` runs every stage in its lane (working notes)

2026-12-07. Builder's notes, appended as I go. No `notes/owner-late-notes.md` at the start.

## Read

- harness-wave-3a.md: N2's first open item (advance never calls stage start, gate in lane, stage end; the merge
  stub records the session tree's HEAD) and N3's "Times" item (the red rule and the end's refusal read collection
  time, not the agents' last read).
- The merge stub: `commit: commitOf(YARD)` in advance.ts's gate, passed to state.ts's `endStage`.

## Plan

1. lanes.ts: harness lane gets `yard/loops/**`, `yard/package.json`, `yard/pnpm-lock.yaml`.
2. guard.ts: theme-phase stages (T1 to T7, which run strictly in order) may write `docs/yard/<game>/**`; the
   late-note refusal moves to the journal-based timing rule (late-notes.ts), and N2's second parser goes.
3. late-notes.ts: the timing rule (a row is owed by the first launch after it; red only when a launch after it
   returns without taking it).
4. stage.ts: `startStage` resumes a stage's own unmerged branch; `parkStage` sets aside a stage that holds a lane
   but is not running (step back, renewal), keeping its branch; `whereStage`; `gateInLane` takes a harness override
   and stops a gate check a killed advance left running.
5. cmd/stage.ts: `stage where`.
6. advance.ts: `--repo`; park and start at launch; jobs run in the lane; checkpoint and gate in the lane; the
   decision read first, then stage end (or drop) only when it merges; a refused end is `run.stage-end`, written into
   the verdict file; logs scrubbed of absolute paths; the last stage waits while a row is owed.
7. head.md and generate.ts: the lane paragraph, the timing sentence.

## Measured

- lsof's cwd listing, which every stage end runs twice (refusal and reap): about 0.5 s each on this machine.
- A gate as a child (`node harness/bin/yard.ts check`) on the scripted registry: about 0.22 s.
- N1's five scenarios today: 211 gates, 159 merges, 20 s.

## Built (12:10)

- All seven plan items in. N3's 57 tests green (runner test now on a scratch lane repository). Typecheck clean.
- Lane cost, measured on scratch repositories at load 30 to 60 (other builders): about 55 git calls a lane stage;
  one stage end 0.7 s after two cuts (below), 1.5 s before. N1's five scenarios in sequence ran past their 300 s
  hook: the dry run now walks them three at a time on worker threads (each has its own `process.env`, which the
  scripted checks read).
- Cuts that keep the rule: the process scan lists only processes younger than the stage (a process older than the
  stage is not one it left, L83), so lsof reads a short list instead of every process (0.5 s each, twice an end); the
  common dir is asked once a repository; a checkpoint asks git once for every path not on disk.
- A killed advance leaves its gate check or its end's loop running in the lane. Each now writes its process id to
  `<common>/yard/{gating,ending}/<game>/<stage>.pid` while it runs, and the next gate or end stops it first.
- lanes-run: 5 tests green in 119 s.

## Fixed on the way (12:15), each caught by N1's dry run

- A park printed a line on the advance that parked, and not on the next: "advance run twice printed something else"
  (BOUND). A park now prints nothing; STATUS.md's lanes line and the lane records say it.
- N1's replay test (state.json restored after an advance that stepped A1 back and parked it to start T3): the
  re-gate found A1 holding no lane and read it as an error. `laneStateOf` now says `parked` (its branch is there),
  and a gating stage parked or ended by a killed advance is read from the verdict file that advance left.

## Plants (12:25), each run against lanes-run, each restored

| Plant | Caught by |
|---|---|
| The end refuses a row written before the result came back (the old rule) | the late row: T1 not merged at round 1 |
| A row is red when the stages running at its time are back, listed or not (the old cycle) | the late row: LN1 red, not open and owed |
| A park renames the branch away (work set aside, not resumed) | the park test: A3's work not on its branch |
| The end does not stop a loop a killed advance left | killed mid-lane: T2 refused as a process left, round 2 |
| A refused end read as merged | the check file: T6 merged at round 1 |

## Runs

- N1's dry run: 28 green, 254 s at load 13 to 50 (three walks side by side). It was 65 to 75 s before lanes.
- lanes-run: 6 green, 32 s at load about 13 (119 s at load 40 to 60). N2's stage tests: 22 green, 34 s. N3's: 57
  green. H1's harness tests: 58 green. `node harness/brief/shapes.ts check`: 9 shapes pass. `yard ledger check`: ok.
- Leftovers: each process that imports N2's scratch.ts made a git-config folder nobody removed; the dry run, the
  walk threads, lanes-run and N3's runner test now remove theirs. I removed my own temp folders from earlier runs.
