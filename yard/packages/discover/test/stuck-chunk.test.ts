// A lab measure says where it is and names a chunk that will not end (harness unit HW-b, gap 2). Regression: on
// 2026-12-13 the second game's growth measure had 199 of 200 chunks done and its last sat more than five hours in one
// decision of the measuring player, a rollout whose fight could not end; the process used its processor the whole
// time and printed nothing, and the gate stood nine hours. The plant: the stuck fixture's boss is a Wall no deck fells
// and that never hits, and one chunk's measuring player has the rollout's fight cut and action cap raised (sim
// LookaheadParams `fightTurns` and `actions`, the test hooks), as the second game's had no fight cut. Its fellows end in a second or two; the fence over their
// times names it stuck, then the pool ends its thread and the measure fails with the chunk, never a pass or a wait.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import type { KeptChunk, Progress } from "@yard/sim";
import { ChunkStuck, chunksDir, fenceOf as fenceAt, parseFlags } from "@yard/sim";
import type { CensusJob } from "../src/index.ts";
import { Pool } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-stuck-chunk-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const ref = { module: fileURLToPath(new URL("./fixtures/stuck.ts", import.meta.url)), export: "stuck" };
const spec = parseFlags(["--bot", "p4", "--policy", "prior", "--la-kinds", "card,board", "--la-samples", "1", "--la-horizon", "0"]).spec;
const arm = (id: string) => ({ id, player: "strongest", added: [], draft: "none" as const });
const job = (seed: number, planted = false): CensusJob => ({
  game: ref,
  // Both of the rollout's bounds are lifted: with the action cap left, the plant ended by itself on a loaded machine
  // before its slowed fellows' fence stopped it, and the measure passed (the sixth game's T3 stage end, 2026-12-13).
  bot: planted ? { ...spec, lookahead: { ...spec.lookahead, fightTurns: 1_000_000_000, actions: Number.MAX_SAFE_INTEGER } } : spec,
  difficulty: "hard",
  arm: arm(planted ? "planted" : "plain"),
  seeds: [seed],
  engine: [],
});
const read = (file: string): Progress => JSON.parse(readFileSync(file, "utf8")) as Progress;
// The fence's own rule, with no least age: these chunks take a second or two, and the least ages (a minute to name, ten
// to stop; fence-cache.test.ts) would hide the rule this file reads.
const NO_LEAST = { stuck: 0, stop: 0 };
const fenceOf = (times: readonly number[]) => fenceAt(times, NO_LEAST);

describe("the fence over finished chunks' times", () => {
  it("draws none under three chunks, a wide one that stops nothing under ten, and at ten its own", () => {
    expect(fenceOf([1, 2]).fence).toBeNull();
    const few = fenceOf([1, 1, 1.2, 1.4]).fence!;
    expect(few.stop).toBeNull();
    const ten = fenceOf([1, 1.1, 1.2, 1.2, 1.3, 1.3, 1.4, 1.5, 1.6, 2]).fence!;
    // Q3 1.475, IQR 0.275: Tukey's far-out fence (2.3) is under three times Q3, which stands.
    expect(ten.stuck).toBeCloseTo(4.425, 3);
    expect(ten.stop).toBeCloseTo(29.5, 3);
    // The slowest chunk that finished bounds the stop from below: three times it.
    expect(fenceOf([1, 1.1, 1.2, 1.2, 1.3, 1.3, 1.4, 1.5, 1.6, 12]).fence!.stop).toBe(36);
    // An honest chunk ten times its fellows ends, never cut (the HW check, 2026-12-13): twelve chunks as the census
    // played them on a shared machine, Q3 0.71 s; one chunk of ten times their median ran 7.40 s, past the old floor of
    // ten times Q3 (7.12 s).
    const census = [0.62, 0.64, 0.66, 0.68, 0.7, 0.71, 0.72, 0.73, 0.74, 0.76, 0.78, 0.8];
    const honest = fenceOf(census).fence!;
    const median = (census[5]! + census[6]!) / 2;
    expect(10 * median * 1.04).toBeLessThan(honest.stop!);
    // A measure whose chunks spread wide: the fence moves with them.
    // Q3 75, IQR 68.75: the far-out fence (281.25) stands over three times Q3 (225).
    expect(fenceOf([1, 2, 5, 10, 20, 40, 60, 80, 100, 200]).fence!.stuck).toBeCloseTo(281.25, 3);
  });
});

describe("a chunk that will not end", () => {
  // Bug 2026-12-13: a measure sat five hours in one chunk: it is stopped, and says which.
  it("is named stuck and stopped, the measure fails with it and keeps the job that plays it alone", async () => {
    const file = join(dir, "growth.progress.json");
    const pool = new Pool(2, null, "stuck-test", { file, tool: "discover:growth", game: "stuck", least: NO_LEAST });
    const seen: { stuck: number | null; stopped: number | null } = { stuck: null, stopped: null };
    let plantedAt: number | null = null;
    const poll = setInterval(() => {
      if (!existsSync(file)) return;
      const p = read(file);
      if (plantedAt === null && p.running.some((r) => r.arm === "planted")) plantedAt = Date.now();
      if (seen.stuck === null && p.stuck.some((s) => s.arm === "planted")) seen.stuck = Date.now();
      if (seen.stopped === null && p.stopped !== null) seen.stopped = Date.now();
    }, 200);
    const jobs = [...Array.from({ length: 12 }, (_, i) => job(1_000_001 + i)), job(1_000_101, true)];
    let thrown: unknown = null;
    try {
      await pool.all("census", jobs);
    } catch (e) {
      thrown = e;
      seen.stopped ??= Date.now();
    }
    clearInterval(poll);
    await pool.close(thrown);
    expect(thrown).toBeInstanceOf(ChunkStuck);
    const p = read(file);
    expect(p.state).toBe("stopped");
    expect(p.stopped).toMatchObject({ fault: "lab.chunk-stuck", arm: "planted", seeds: [1_000_101, 1_000_101] });
    expect(p.done).toBe(12);
    expect(p.fence!.basis).toBe(12);
    // Its job is kept, and the replay names it from yard/.
    const kept = p.stopped!.replay.split(" ").at(-1)!;
    const chunk = JSON.parse(readFileSync(join(fileURLToPath(new URL("../../..", import.meta.url)), kept), "utf8")) as KeptChunk;
    expect(chunk.pool).toBe("discover");
    expect((chunk.job.input as CensusJob).arm.id).toBe("planted");
    expect(p.stopped!.replay).toMatch(/^node packages\/discover\/bin\/chunks\.ts one /);
    // Named stuck before it was stopped, each within seconds of its fellows' times.
    expect(seen.stuck).not.toBeNull();
    expect(seen.stopped).not.toBeNull();
    expect(seen.stuck!).toBeLessThanOrEqual(seen.stopped!);
    expect((seen.stopped! - plantedAt!) / 1000).toBeLessThan(Math.max(60, p.fence!.stop! * 3));
  }, 600_000);

  it("a measure whose chunks all end is done, and keeps no job", async () => {
    const file = join(dir, "growth.progress.json");
    const pool = new Pool(2, null, "stuck-test-clean", { file, tool: "discover:growth", game: "stuck" });
    await pool.all("census", [job(1_000_001), job(1_000_002), job(1_000_003)]);
    await pool.close();
    const p = read(file);
    expect(p).toMatchObject({ state: "done", total: 3, done: 3, running: [], stuck: [], stopped: null });
    expect(existsSync(chunksDir(file))).toBe(false);
  }, 600_000);
});
