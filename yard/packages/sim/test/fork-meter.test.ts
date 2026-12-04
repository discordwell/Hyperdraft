// The fork meter (src/fork-meter.ts) counts the same turns the harness's own
// metrics count, from the same steps, by its own reading of the events; the
// two must agree wherever they measure the same thing.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Game } from "@yard/core";
import { observe } from "@yard/core";
import { ForkMeter, applyOverrides, makeBot, newStats, playMeasuredRun, seedsOf } from "../src/index.ts";
import type { BotSpec, ForkRow, StepSeen, Stats } from "../src/index.ts";

// The runs draft by the prior table (policy/prior.json), so the cards they hold (this file needs "Paired:" cards
// in the deck) do not move each time `pnpm sim:fit` refits the run policy.
function measure(game: Game = noir, seeds = seedsOf("dev", 2), spec: BotSpec = { bot: "t2", policy: "prior" }, watch?: (s: StepSeen) => void): { rows: ForkRow[]; stats: Stats } {
  const meter = new ForkMeter(game);
  const stats = newStats();
  const bot = makeBot(game, spec);
  const onStep = (s: StepSeen) => {
    meter.onStep(s);
    watch?.(s);
  };
  const rows = seeds.map((s) => {
    meter.begin();
    return meter.finish(playMeasuredRun(game, s, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep }));
  });
  return { rows, stats };
}

/** What the screen shows of the bill, step by step: Reeling and Blurred cards at each turn's first decision, and plays of a card whose text says it will miss. */
function screenBill(game: Game): { watch: (s: StepSeen) => void; seen: { reelingTurns: number; blurred: number; misses: number } } {
  const seen = { reelingTurns: 0, blurred: 0, misses: 0 };
  let last = "";
  const watch = ({ before, action }: StepSeen) => {
    if (before.screen.screen !== "encounter") return;
    const enc = before.screen.enc;
    const obs = observe(game, before).screen;
    if (obs.view !== "encounter") return;
    const turn = `${enc.key}/${enc.turn}`;
    if (turn !== last) {
      last = turn;
      if (obs.bill.reeling) seen.reelingTurns++;
      seen.blurred += obs.hand.filter((h) => h.blurred).length;
    }
    if (action.t === "play" && obs.hand.find((h) => h.uid === action.card)?.text.includes("Miss.") === true) seen.misses++;
  };
  return { watch, seen };
}

const withBill = (drunkFree: number) =>
  applyOverrides(noir, { tuning: [{ path: ["drunkFree"], value: drunkFree }, { path: ["blurPerPoint"], value: 3000 }, { path: ["reelPerPoint"], value: 10000 }], content: [] });

const sum = (rows: readonly ForkRow[], key: string) => rows.reduce((a, r) => a + (r.c[key] ?? 0), 0);

describe("fork meter", () => {
  const { rows, stats } = measure();
  const encs = Object.values(stats.encounters);

  it("sees every encounter and turn the harness sees", () => {
    expect(rows.flatMap((r) => r.enc).length).toBe(encs.reduce((a, e) => a + e.played, 0));
    expect(sum(rows, "turns")).toBe(encs.reduce((a, e) => a + e.turns, 0));
    expect(sum(rows, "zero")).toBe(encs.reduce((a, e) => a + e.zeroProgressTurns, 0));
    expect(sum(rows, "turns")).toBeGreaterThan(0);
  });

  it("counts a turn with a Hunch or a Floor once, as the event counters do", () => {
    expect(sum(rows, "hunchTurns")).toBe(stats.counters.hunch);
    expect(sum(rows, "floorTurns")).toBe(stats.counters.floor);
  });

  it("splits turns by the current step without losing any", () => {
    expect(sum(rows, "turns.defeat") + sum(rows, "turns.either") + sum(rows, "turns.symbols")).toBe(sum(rows, "turns"));
    expect(sum(rows, "agreeN")).toBeLessThanOrEqual(sum(rows, "startTurns"));
  });

  // Every point of Drunk is a bill here, and any bill makes the turn Reeling, while some drawn cards stay clear to play;
  // a T2 that does not mind the bill drinks into it. The meter reads the bill from the `drunk` events and the marks from
  // the state, the screen from the observation.
  it("counts the turns with a bill, the Blurred cards and the misses the screen shows", () => {
    const game = withBill(0);
    const { watch, seen } = screenBill(game);
    const { rows } = measure(game, seedsOf("dev", 1), { bot: "t2", policy: "prior", eval: { drunkOver: 0 } }, watch);
    expect(seen.reelingTurns).toBeGreaterThan(0);
    expect(sum(rows, "billTurns")).toBe(seen.reelingTurns);
    expect(sum(rows, "reelingTurns")).toBe(seen.reelingTurns);
    expect(seen.blurred).toBeGreaterThan(0);
    expect(sum(rows, "blurred")).toBe(seen.blurred);
    expect(seen.misses).toBeGreaterThan(0);
    expect(sum(rows, "misses")).toBe(seen.misses);
    expect(sum(rows, "missLost")).toBeGreaterThan(0);
    expect(sum(rows, "drankPast")).toBeGreaterThan(0);
    expect(sum(rows, "drankPast")).toBeLessThanOrEqual(sum(rows, "drinkInHand"));
    expect(sum(rows, "wonDrankPast")).toBeLessThanOrEqual(sum(rows, "drankPast"));
  }, 60_000);

  it("counts no bill, Blur, Reeling or miss when Drunk never passes the free line", () => {
    const game = withBill(4);
    const { watch, seen } = screenBill(game);
    const { rows } = measure(game, seedsOf("dev", 1), { bot: "t2", policy: "prior", eval: { drunkOver: 0 } }, watch);
    expect(seen).toEqual({ reelingTurns: 0, blurred: 0, misses: 0 });
    for (const k of ["billTurns", "blurred", "reelingTurns", "misses", "missLost", "drankPast"]) expect(sum(rows, k), k).toBe(0);
    expect(sum(rows, "drinkInHand")).toBeGreaterThan(0);
  }, 60_000);

  it("finds no Paired card with pairs off", () => {
    const off = measure(applyOverrides(noir, { tuning: [{ path: ["pairs"], value: false }], content: [] }), seedsOf("dev", 1));
    const outcomes = ["played", "spent", "discarded", "ended"];
    expect(sum(off.rows, "pairedPlayed") + sum(off.rows, "pairedSpent") + sum(off.rows, "pairedHeld")).toBe(0);
    expect(outcomes.reduce((a, o) => a + sum(off.rows, `pi.${o}`), 0)).toBe(0);
    expect(sum(rows, "pairedPlayed") + sum(rows, "pairedSpent") + sum(rows, "pairedHeld")).toBeGreaterThan(0);
    expect(outcomes.reduce((a, o) => a + sum(rows, `pi.${o}`), 0)).toBeGreaterThan(0);
    // A whole run: 1.5 s alone, past 5 s when the shared machine is loaded (load 80, 2026-12-04), as its siblings allow for.
  }, 60_000);

  it("ends each Paired instance once, and its cards add up to the whole", () => {
    for (const o of ["played", "spent", "discarded", "ended"]) {
      const perCard = rows.reduce((a, r) => a + Object.entries(r.c).filter(([k]) => k.startsWith("pi.") && k.endsWith(`.${o}`) && k.split(".").length === 3).reduce((b, [, v]) => b + v, 0), 0);
      expect(perCard).toBe(sum(rows, `pi.${o}`));
    }
    // An instance ends by a play only when the card was played while Paired.
    expect(sum(rows, "pi.played")).toBe(sum(rows, "pairedPlayed"));
  });
});
