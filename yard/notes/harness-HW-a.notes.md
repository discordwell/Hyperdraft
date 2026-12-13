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

## Log
