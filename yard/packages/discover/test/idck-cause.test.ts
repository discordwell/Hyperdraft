// The ID check's plant for the player's cause on a budget (harness unit ID, item 3; the check,
// yard/notes/harness-ID-check.md): the real tool (bin/cause.ts) on the scaffold's stub, stopped by a kill at three
// points as a machine's restart stops it, and started again each time. At every stop the reading on disk parses, names
// each arm with its runs, and calls no player the cause on an arm not settled; the starts spend one budget, each
// start's --estimate being the budget less what the earlier ones spent; and the harness's readers fault nothing on it.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../../../harness/checks/types.ts";
import cause from "../../../harness/checks/content/player-cause.check.ts";
import { playerCausePath, playerTrust } from "../../../harness/checks/content/lab-result.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const YARD = resolve(import.meta.dirname, "..", "..", "..");
const root = mkdtempSync(join(tmpdir(), "yard-idck-cause-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const BUDGET_H = 0.012;
// The full sample must cost more than the budget, or a start's estimate is the chunks it lacks, not the budget left:
// 60 runs an arm did while a chunk of the stub took about 4 s, and fell short once the stub's player rested and
// studied where it had gone to the Fence for nothing and a chunk took under 1.8 s (T5 r3). At 600 a chunk may take 0.2 s.
const RUNS = 600;
const out = join(root, "runs", "stub", "lab", "player-cause.json");
const cache = join(root, "cache");
const argv = ["packages/discover/bin/cause.ts", "--game", "stub", "--bot", "t2", "--hard", "--runs", String(RUNS), "--per", "5", "--first", "10", "--workers", "2", "--budget", String(BUDGET_H), "--out", out, "--cache", cache];

type Reading = { tool: string; verdict: string; reasons: string[]; sample: Record<string, { runs: number; of: number; full: boolean; settled: string }>; budget: { spent: number; before: number; ended: string; open: string[] } };
const read = (): Reading => JSON.parse(readFileSync(out, "utf8")) as Reading;
const spentS = (): number => {
  const f = join(cache, "budget.json");
  if (!existsSync(f)) return 0;
  const l = JSON.parse(readFileSync(f, "utf8")) as { measures: Record<string, { seconds: number }> };
  return Object.values(l.measures).reduce((a, m) => a + m.seconds, 0);
};
const estimateS = (): number => {
  const r = spawnSync(process.execPath, [...argv, "--estimate"], { cwd: YARD, encoding: "utf8" });
  expect(r.status, r.stderr).toBe(0);
  return (JSON.parse(r.stdout.trim().split("\n").at(-1)!) as { threadSeconds: number }).threadSeconds;
};
const mtime = (): number => (existsSync(out) ? statSync(out).mtimeMs : 0);

/** A start, killed once `stop` says so (null: let it end); its exit. */
async function start(stop: ((sinceMs: number, writtenSince: boolean) => boolean) | null): Promise<number | null> {
  const before = mtime();
  const p = spawn(process.execPath, argv, { cwd: YARD, stdio: "ignore" });
  const t0 = Date.now();
  return await new Promise((done) => {
    const poll = setInterval(() => {
      if (stop !== null && stop(Date.now() - t0, mtime() > before)) {
        clearInterval(poll);
        p.kill("SIGKILL");
      }
    }, 100);
    p.on("exit", (code) => {
      clearInterval(poll);
      done(code);
    });
  });
}

/** What every stop must leave: a whole reading that names each arm with its runs and calls no cause on runs not settled. */
function whole(stopAt: string): Reading {
  const r = read();
  expect(r.tool, stopAt).toBe("player-cause");
  for (const k of ["base", "wider"]) {
    expect(r.sample[k], `${stopAt}: ${k}`).toBeDefined();
    expect(r.sample[k]!.of).toBe(RUNS);
    expect(r.sample[k]!.runs % 5).toBe(0);
  }
  if (r.verdict === "open") expect(r.reasons.join(" ")).toMatch(/not settled on the runs read, so faulted nowhere/);
  // The stub's player is beaten on no turn and wins every run either way: nothing names it the cause, settled or not.
  expect(r.verdict).not.toBe("player");
  return r;
}

describe("the player's cause stopped at three points and started again", () => {
  it("is whole at each stop, spends one budget over its starts, and is faulted nowhere at its end", async () => {
    const limit = BUDGET_H * 3600;
    expect(estimateS()).toBeCloseTo(limit, 0);
    const seen: { at: string; base: number; wider: number; spent: number; estimate: number }[] = [];
    const note = (at: string): void => {
      const r = whole(at);
      const spent = spentS();
      const estimate = estimateS();
      // Each start after a stop is priced at the budget less what the starts before it spent.
      expect(estimate).toBeCloseTo(Math.max(0, limit - spent), 0);
      seen.push({ at, base: r.sample["base"]!.runs, wider: r.sample["wider"]!.runs, spent, estimate });
    };
    // 1: killed as soon as its first pass is written.
    await start((_ms, written) => written);
    note("after the first write");
    // 2: killed inside a pass, after some of its chunks ended (a chunk of the stub takes about 4 s on two workers).
    await start((ms) => ms > 9_000);
    note("inside a pass");
    // 3: killed at the first write that holds more runs than the stop before it left.
    const was = seen.at(-1)!;
    await start((_ms, written) => written && (() => {
      try {
        const r = read();
        return r.sample["base"]!.runs + r.sample["wider"]!.runs > was.base + was.wider;
      } catch {
        return false;
      }
    })());
    note("at a later write");
    // The last start ends of itself, at its budget.
    expect(await start(null)).toBe(0);
    const end = whole("the end");
    seen.push({ at: "the end", base: end.sample["base"]!.runs, wider: end.sample["wider"]!.runs, spent: spentS(), estimate: estimateS() });
    console.log(seen.map((s) => `${s.at}: base ${s.base}, wider ${s.wider} runs; ${s.spent.toFixed(1)} of ${limit} thread-seconds spent; --estimate ${s.estimate.toFixed(1)}`).join("\n"));
    // Runs only grow from stop to stop: each start counts the chunks the ones before it kept.
    for (let i = 1; i < seen.length; i++) {
      expect(seen[i]!.base).toBeGreaterThanOrEqual(seen[i - 1]!.base);
      expect(seen[i]!.wider).toBeGreaterThanOrEqual(seen[i - 1]!.wider);
      expect(seen[i]!.spent).toBeGreaterThanOrEqual(seen[i - 1]!.spent);
    }
    // One budget: all the starts together spent it, past it by no more than the chunks under way when it ran out.
    expect(end.budget.ended === "budget" || end.budget.ended === "full" || end.budget.ended === "settled").toBe(true);
    expect(spentS()).toBeLessThan(limit + 2 * 30);
    if (end.budget.ended === "budget") expect(end.verdict).toBe("open");

    // The harness's reader takes what the tool wrote as it stands, and faults nothing on it.
    const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 }, workers: 0, plant: "test" };
    expect(playerCausePath(ctx)).toBe(out);
    const t = await playerTrust(ctx, scaffold as unknown as Game);
    expect(t?.verdict).toBe(end.verdict);
    const v = await cause.run(scaffold as unknown as Game, ctx);
    expect(v.entries ?? []).toEqual([]);
    expect(v.faults ?? []).toEqual([]);
  }, 900_000);
});
