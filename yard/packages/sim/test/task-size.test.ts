// The sim tools' default task size (loops-verify, 2026-12-05): at a fixed 100 seeds a task, `pnpm sim:runs --runs 300`
// made 3 tasks and kept 3 of the default 8 workers busy. Every worker gets work now, and a task never passes 100.

import { describe, expect, it } from "vitest";
import { parseFlags } from "../src/index.ts";

describe("the default task size", () => {
  it("gives every worker a task whenever there are as many runs as workers", () => {
    for (const workers of [1, 2, 3, 6, 8, 12])
      for (const runs of [workers, 40, 100, 300, 1000, 5000]) {
        if (runs < workers) continue;
        const { taskSize } = parseFlags(["--runs", String(runs), "--workers", String(workers)]);
        expect(Math.ceil(runs / taskSize), `${runs} runs on ${workers} workers`).toBeGreaterThanOrEqual(workers);
        expect(taskSize).toBeLessThanOrEqual(100);
      }
  });

  it("keeps a task size given with --task-size", () => {
    expect(parseFlags(["--runs", "300", "--task-size", "100"]).taskSize).toBe(100);
  });
});
