// The trace gate (src/trace.ts; loops-game, 2026-12-05): every named skill's fixed runs, sampled encounters and bench
// build play exactly as they did when the gate was recorded, action for action, event for event. A speed-up never
// re-records it; a change to the game or the bots does, with `node packages/sim/bin/trace.ts --write`.
// The slow tier: 40 whole runs and 60 encounters, on YARD_TRACE_WORKERS threads (default 3).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NOIR, TRACE_FILE, runJobs, traceItems, traceLines } from "../src/index.ts";

describe("the trace gate", () => {
  it("plays every item as recorded", async () => {
    const workers = Number(process.env["YARD_TRACE_WORKERS"] ?? 3);
    const got = (await runJobs("trace", traceItems().map((it) => ({ game: NOIR, items: [it] })), workers)).flatMap((r) => r ?? []);
    expect(got).toEqual(traceLines(readFileSync(TRACE_FILE, "utf8")));
  }, 600_000);
});
