// The ladder and the measurement harness: T2 beats G1 and G1 beats R0 on win
// rate over the same seeds; the worker pool gives the same results as one
// thread; the seed pools are disjoint; overrides change the game they name.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { BotKind, RunRow, Stats, Task, TaskResult } from "../src/index.ts";
import { NOIR, NO_OVERRIDES, SEED_POOLS, applyOverrides, chunk, parseOverride, runPool, runTaskWith, seedsOf, summarise } from "../src/index.ts";

const task = (bot: BotKind, seeds: readonly number[]): Task => ({ game: NOIR, spec: { bot }, seeds, difficulty: "regular", overrides: NO_OVERRIDES });

/** Stats and rows with every timing field zeroed. */
function untimed(r: TaskResult): unknown {
  const s: Stats = JSON.parse(JSON.stringify(r.stats));
  s.seconds = 0;
  s.botSeconds = 0;
  s.cost.micros = 0;
  s.cost.searchMicros = 0;
  s.cost.maxSearchMicros = 0;
  const rows = r.rows.map((row: RunRow) => ({ ...row, seconds: 0, botSeconds: 0 }));
  return { s, rows };
}

describe("the ladder", () => {
  it("T2 beats greedy and greedy beats random on paired seeds", async () => {
    const seeds = seedsOf("dev", 48);
    const kinds: BotKind[] = ["random", "greedy", "t2"];
    const tasks = kinds.flatMap((k) => chunk(seeds, 6).map((s) => task(k, s)));
    const results = await runPool(tasks, 6);
    const rows = (k: BotKind): RunRow[] => results.filter((_, i) => tasks[i]!.spec.bot === k).flatMap((r) => r!.rows);
    const won = (k: BotKind) => rows(k).filter((r) => r.result === "won").length;
    expect(won("greedy")).toBeGreaterThan(won("random"));
    // T2 and greedy both win about 98% of Act 1 on Regular, so 48 seeds cannot
    // tell them apart by wins (47 each since T2 follows its plan, 48 to 47
    // before). T2's lead is in the HP it ends its fights with: +11.8 [7.1,
    // 16.4] on these seeds (notes/fixes-bots.notes.md).
    const tg = summarise(rows("greedy"), rows("t2"));
    expect(won("t2")).toBeGreaterThanOrEqual(won("greedy"));
    expect(tg.hpLo).toBeGreaterThan(0);
    // Paired: more seeds where the stronger bot alone wins than the reverse.
    const gr = summarise(rows("random"), rows("greedy"));
    expect(gr.bOnly).toBeGreaterThan(gr.aOnly);
  }, 120_000);
});

describe("the worker pool", () => {
  it("gives the same results as one thread", async () => {
    const tasks = [task("greedy", seedsOf("dev", 3, 100)), task("greedy", seedsOf("dev", 3, 103)), task("t2", seedsOf("dev", 2, 106))];
    const pooled = await runPool(tasks, 2);
    const single = tasks.map((t) => runTaskWith(noir, t));
    expect(pooled.map((r) => untimed(r!))).toEqual(single.map(untimed));
  }, 120_000);

  it("stops early when asked and leaves the rest undefined", async () => {
    const tasks = [task("random", seedsOf("dev", 2)), task("random", seedsOf("dev", 2, 2)), task("random", seedsOf("dev", 2, 4)), task("random", seedsOf("dev", 2, 6))];
    const results = await runPool(tasks, 1, () => true);
    expect(results.filter((r) => r !== undefined)).toHaveLength(1);
  }, 60_000);
});

describe("variants", () => {
  const seeds = seedsOf("dev", 12, 200);
  const rewardIds = Object.values(noir.content.cards)
    .filter((c) => c.type !== "junk" && c.rarity !== "starter")
    .map((c) => c.id as string);
  const base = runTaskWith(noir, task("greedy", seeds));
  // The card offered most often, so both variants see it.
  const id = rewardIds.sort((a, b) => (base.stats.cards[b]?.offered ?? 0) - (base.stats.cards[a]?.offered ?? 0))[0]!;

  it("Prefer takes the named card whenever it is offered, and Omit never does", () => {
    const prefer = runTaskWith(noir, { ...task("greedy", seeds), spec: { bot: "greedy", prefer: [id] } });
    const omit = runTaskWith(noir, { ...task("greedy", seeds), spec: { bot: "greedy", omit: [id] } });
    expect(prefer.stats.cards[id]!.offered).toBeGreaterThan(0);
    expect(prefer.stats.cards[id]!.picked).toBe(prefer.stats.cards[id]!.offered);
    expect(omit.stats.cards[id]?.offered ?? 0).toBeGreaterThan(0);
    expect(omit.stats.cards[id]?.picked ?? 0).toBe(0);
  }, 60_000);

  it("archetype-forced picks more of its symbol's cards", () => {
    const share = (r: TaskResult, sym: string) => {
      let home = 0;
      let all = 0;
      for (const [cid, c] of Object.entries(r.stats.cards)) {
        const def = noir.content.cards[cid as keyof typeof noir.content.cards];
        if (def === undefined || def.type === "junk" || c.picked === 0) continue;
        all += c.picked;
        if ((def.symbols as readonly string[]).includes(sym)) home += c.picked;
      }
      return all === 0 ? 0 : home / all;
    };
    const forced = runTaskWith(noir, { ...task("greedy", seeds), spec: { bot: "greedy", archetype: "book" } });
    expect(share(forced, "book")).toBeGreaterThan(share(base, "book"));
  }, 60_000);

  it("the fallible variant plays differently but legally", () => {
    const fallible = runTaskWith(noir, { ...task("t2", seeds.slice(0, 3)), spec: { bot: "t2", fallible: { epsilon: 6, salt: 3 } } });
    const sharp = runTaskWith(noir, task("t2", seeds.slice(0, 3)));
    expect(fallible.rows).toHaveLength(3);
    expect(JSON.stringify(untimed(fallible))).not.toBe(JSON.stringify(untimed(sharp)));
  }, 60_000);
});

describe("seed pools and overrides", () => {
  it("keeps dev, confirm and frozen disjoint", () => {
    const all = [...SEED_POOLS.dev, ...SEED_POOLS.confirm, ...SEED_POOLS.frozen];
    expect(new Set(all).size).toBe(all.length);
    expect(SEED_POOLS.dev.length).toBeGreaterThanOrEqual(5000);
  });

  it("applies tuning and content overrides and rejects a path that does not exist", () => {
    const forked = applyOverrides(noir, { tuning: [parseOverride("draw=6"), parseOverride("hunch.threshold=3"), parseOverride("floor=null")], content: [parseOverride("economy.startGold=10")] });
    expect(forked.content.tuning.draw).toBe(6);
    expect(forked.content.tuning.hunch.threshold).toBe(3);
    expect(forked.content.tuning.floor).toBeNull();
    expect(forked.content.economy.startGold).toBe(10);
    expect(noir.content.tuning.draw).toBe(5);
    expect(() => applyOverrides(noir, { tuning: [parseOverride("drawz=6")], content: [] })).toThrow(/does not exist/);
  });

  it("an override reaches the runs: no draws, no plays", () => {
    const base = runTaskWith(noir, task("greedy", seedsOf("dev", 1)));
    const none = runTaskWith(noir, { ...task("greedy", seedsOf("dev", 1)), overrides: { tuning: [parseOverride("draw=0")], content: [] } });
    const played = (r: TaskResult) => Object.values(r.stats.cards).reduce((n, c) => n + c.played, 0);
    expect(played(base)).toBeGreaterThan(0);
    expect(played(none)).toBe(0);
  });
});
