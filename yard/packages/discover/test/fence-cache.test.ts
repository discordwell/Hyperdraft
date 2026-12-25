// The stuck fence is drawn over chunks this process played whole (harness unit HX-b; ask T5-fence-from-cache).
// Regression: on 2026-12-13 the third game's T5 job drew the fence over 1,652 finished chunks of a hundredth to a tenth
// of a second (Q3 0.08 s), named a healthy chunk one second old stuck, and set the stop at 5 s; the wait on it woke the
// session on it every time. A chunk answered from the cache, or one that played only what the cache lacked, does less
// work than a chunk played whole, so it is no fellow of one; and a fence over chunks that short measures the machine's
// scheduling, so no chunk is named stuck before a minute nor stopped before ten.

import { readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import type { Progress } from "@yard/sim";
import { ProgressFile, STOP_LEAST_S, STUCK_LEAST_S, UNFENCED_S, parseFlags } from "@yard/sim";
import type { CensusJob, Gauntlet, Pilot } from "../src/index.ts";
import { DiskCache, Lab, Pool, startOf } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-fence-cache-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A progress file on a clock the test moves. */
function clocked(): { readonly p: ProgressFile; readonly at: (s: number) => void } {
  let t = 1_000_000;
  const p = new ProgressFile({ file: null, tool: "discover:strength", game: "fixture", heartbeatMs: 0, now: () => t });
  return { p, at: (s: number) => void (t = 1_000_000 + s * 1000) };
}
const chunk = (key: string) => ({ key, arm: "strongest", seeds: [1, 1] as const, replay: "node packages/discover/bin/chunks.ts one x.json" });

describe("the fence leaves out what the cache answered", () => {
  // Bug 2026-12-13: a healthy chunk was named stuck, by the times of chunks read from the cache.
  it("a warm cache's chunks draw no fence: a cold chunk a hundred times longer is neither named stuck nor stopped", () => {
    const { p, at } = clocked();
    p.plan(1653);
    for (let i = 0; i < 1652; i++) p.fromCache();
    const id = p.start(chunk("lab 1652"));
    // A hundred times the 0.01 s the old cache rows recorded, and far past it.
    for (const s of [1, 5.6, 100, UNFENCED_S - 1]) {
      at(s);
      const r = p.beat();
      expect(r.fence).toBeNull();
      expect(r.stuck).toEqual([]);
      expect(r.stopped).toBeNull();
      expect(r.state).toBe("running");
    }
    expect(p.read().fenceWhy).toMatch(/^0 of the 3 chunks played whole a fence needs: a chunk is named stuck only past 60 min, and stopped past 180 min \(1652 done from the cache, untimed\)$/);
    // With no fence, an hour names it stuck, and still nothing stops it.
    at(UNFENCED_S + 1);
    const late = p.beat();
    expect(late.stuck.map((s) => s.key)).toEqual(["lab 1652"]);
    expect(late.stopped).toBeNull();
    p.end(id, UNFENCED_S + 2);
    expect(p.read()).toMatchObject({ done: 1653, cached: 1652, stuck: [] });
  });

  it("a chunk that played only what the cache lacked is done and untimed", () => {
    const { p, at } = clocked();
    for (let i = 0; i < 12; i++) {
      at(i);
      p.end(p.start(chunk(`lab ${i}`)), 0.01, false);
    }
    const r = p.read();
    expect(r.done).toBe(12);
    expect(r.fence).toBeNull();
    expect(r.fenceWhy).toMatch(/\(12 done from the cache, 12 of them in part, untimed\)$/);
  });

  it("chunks of a tenth of a second name nothing stuck before a minute and stop nothing before ten", () => {
    const { p, at } = clocked();
    // The third game's strength chunks as its T5 job played them: 0.04 s to 0.16 s, Q3 0.08 s.
    for (let i = 0; i < 1652; i++) p.end(p.start(chunk(`lab ${i}`)), 0.04 + (0.12 * ((i * 7919) % 1652)) / 1652);
    at(0);
    const id = p.start(chunk("lab 1652"));
    const f = p.read().fence!;
    expect(f.basis).toBe(1652);
    expect(f.q3).toBeLessThan(0.14);
    expect(f.stuck).toBe(STUCK_LEAST_S);
    expect(f.stop).toBe(STOP_LEAST_S);
    for (const s of [1, 5.6, STUCK_LEAST_S - 1]) {
      at(s);
      expect(p.beat().stuck).toEqual([]);
    }
    at(STUCK_LEAST_S + 1);
    expect(p.beat().stuck.map((c) => c.key)).toEqual(["lab 1652"]);
    let stopped: string | null = null;
    p.onStop = (_, c) => void (stopped = c.key);
    at(STOP_LEAST_S - 1);
    expect(p.beat().stopped).toBeNull();
    at(STOP_LEAST_S + 1);
    expect(p.beat().stopped?.key).toBe("lab 1652");
    expect(stopped).toBe("lab 1652");
    p.drop(id);
  });
});

// The same through a tool's pool: the stuck fixture, whose planted chunk never ends.
const stuckRef = { module: fileURLToPath(new URL("./fixtures/stuck.ts", import.meta.url)), export: "stuck" };
const spec = parseFlags(["--bot", "p4", "--policy", "prior", "--la-kinds", "card,board", "--la-samples", "1", "--la-horizon", "0"]).spec;
const job = (seed: number, planted = false): CensusJob => ({
  game: stuckRef,
  bot: planted ? { ...spec, lookahead: { ...spec.lookahead, fightTurns: 1_000_000_000, actions: Number.MAX_SAFE_INTEGER } } : spec,
  difficulty: "hard",
  arm: { id: planted ? "planted" : "plain", player: "strongest", added: [], draft: "none" as const },
  seeds: [seed],
  engine: [],
});
const read = (file: string): Progress => JSON.parse(readFileSync(file, "utf8")) as Progress;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("a tool's pool on a warm cache", () => {
  const cacheDir = join(dir, "growth-cache");

  it("fences only the chunks it played, and leaves a cold chunk running when too few were played", async () => {
    // Warm the cache, then record every row as the beast's were seen: a hundredth of a second.
    const warm = new Pool(2, new DiskCache(cacheDir), "fence-cache");
    await warm.all("census", Array.from({ length: 12 }, (_, i) => job(1_000_001 + i)));
    await warm.close();
    const rows = readFileSync(join(cacheDir, "cache.jsonl"), "utf8").split("\n").filter((l) => l !== "");
    expect(rows).toHaveLength(12);
    writeFileSync(join(cacheDir, "cache.jsonl"), `${rows.map((l) => JSON.stringify({ ...JSON.parse(l), ms: 10 })).join("\n")}\n`);

    const file = join(dir, "growth.progress.json");
    const pool = new Pool(2, new DiskCache(cacheDir), "fence-cache", { file, tool: "discover:growth", game: "stuck" });
    const work = pool.all("census", [...Array.from({ length: 12 }, (_, i) => job(1_000_001 + i)), job(1_000_101, true)]);
    work.catch(() => {});
    let p: Progress | null = null;
    const t0 = Date.now();
    // The old fence (Q3 0.01 s over twelve cached chunks) stopped the plant within a second of its start. The plant starts
    // once the machine has a worker slot free: with all four held elsewhere, 60 s ended before it did (2026-12-21).
    while (Date.now() - t0 < 540_000) {
      await sleep(250);
      if (!existsSync(file)) continue;
      p = read(file);
      const running = p.running.find((r) => r.arm === "planted");
      if (p.state !== "running" || (running !== undefined && running.seconds > 3)) break;
    }
    await pool.close();
    expect(p).not.toBeNull();
    expect(p!.running.find((r) => r.arm === "planted")!.seconds).toBeGreaterThan(3);
    expect(p!).toMatchObject({ state: "running", done: 12, cached: 12, fence: null, stuck: [], stopped: null });
    expect(p!.fenceWhy).toMatch(/0 of the 3 chunks played whole .*\(12 done from the cache, untimed\)/);
  }, 600_000);

  it("draws its fence over the chunks it played, never the cached ones", async () => {
    const pool = new Pool(2, new DiskCache(cacheDir), "fence-cache", { file: null, tool: "discover:growth", game: "stuck" });
    await pool.all("census", Array.from({ length: 16 }, (_, i) => job(1_000_001 + i)));
    const p = pool.progress!.read();
    await pool.close();
    expect(p).toMatchObject({ done: 16, cached: 12 });
    expect(p.fence!.basis).toBe(4);
  }, 600_000);

  it("a lab chunk that plays only the shuffles the cache lacked is no fellow", async () => {
    const { game } = plantGame(1);
    const ref = { module: "@yard/content-plant", export: "plant1" };
    const pilot: Pilot = { bot: { bot: "greedy" }, rules: [] };
    const g: Gauntlet = { fights: PLANT_FIGHTS.slice(0, 3).map((c) => ({ case: c, difficulty: "regular", hp: 40 })), shuffles: 2, seedBase: 1000, death: 20 };
    const labDir = join(dir, "lab-cache");
    const start = startOf(game, "regular").build;
    await new Lab(new Pool(0, new DiskCache(labDir), "fence-lab"), ref, g, pilot).outs(start);
    const pool = new Pool(0, new DiskCache(labDir), "fence-lab", { file: null, tool: "discover:strength", game: "plant1" });
    await new Lab(pool, ref, { ...g, shuffles: 3 }, pilot).outs(start);
    const p = pool.progress!.read();
    expect(p.done).toBe(3);
    expect(p.fence).toBeNull();
    expect(p.fenceWhy).toMatch(/\(3 done from the cache, 3 of them in part, untimed\)$/);
  });
});
