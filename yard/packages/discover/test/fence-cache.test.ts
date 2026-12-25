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
