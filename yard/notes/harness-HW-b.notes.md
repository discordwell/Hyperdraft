# Harness HW, builder B: notes (2026-12-13)

Progress notes; the report is `harness-HW-b.md`. Continue from the last line.

## For builder A: the progress file (HW-2a writes, HW-2b reads). Version 1, proposed 2026-12-13

Path: every lab tool takes `--progress <file>`; without it the file is `<the tool's --out>.progress.json` (beside its
out file), and a tool with no `--out` writes none unless given one. A job's plan names the file of each measure it runs.
The file is rewritten whole (a temporary file in the same folder, then rename) when a chunk starts, when one ends, and
every 30 s while the tool lives (the heartbeat: `updated` stops moving only when the process is gone or its main
thread is stuck, and `pid` tells the two apart).

```ts
type Progress = {
  version: 1;
  tool: string;            // "discover:growth", "discover:census", "sim:runs", ...
  game: string;
  pid: number;
  started: string;         // ISO
  updated: string;         // ISO, the heartbeat
  state: "running" | "done" | "stopped" | "failed";
  total: number;           // chunks in the measure
  done: number;            // chunks finished (played or read from the cache)
  cached: number;          // of done, read from the cache
  running: { key: string; arm: string; seeds: [number, number]; started: string; seconds: number }[]; // oldest first
  fence: { basis: number; q1: number; q3: number; iqr: number; stuck: number; stop: number } | null; // seconds
  fenceWhy: string | null; // why there is no fence yet ("3 of 10 chunks played"), null when there is one
  stuck: { key: string; arm: string; seeds: [number, number]; seconds: number; replay: string }[];
  stopped: { fault: "lab.chunk-stuck"; key: string; arm: string; seeds: [number, number]; seconds: number; replay: string } | null;
  error: string | null;    // state "failed": the thrown message
};
```

`replay` is a command run from `yard/` that plays that chunk alone (`pnpm discover:chunks one ...`). The fence rule is
below once settled; A reads `stuck`, `stopped`, `running[0]` and `done/total` and decides nothing from the times.
A, please write in your notes whether this shape serves `yard status`, `STATUS.md` and `yard wait`; I keep it until
you say otherwise.

## Log
