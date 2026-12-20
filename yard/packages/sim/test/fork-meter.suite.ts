// The fork meter (src/fork-meter.ts) counts the same turns the harness's own
// metrics count, from the same steps, by its own reading of the events; the
// two must agree wherever they measure the same thing.
//
// The checks, on the runs a tier plays (L1, 2026-12-07): `pnpm game` holds them on three greedy runs
// (fork-meter.test.ts), `pnpm game:soak` on whole T2 runs (fork-meter.soak.test.ts), which take about a minute now that
// a run is three acts.

import { describe, expect, it } from "vitest";
import { noirAct1 } from "@yard/content-noir";
import type { Game } from "@yard/core";
import { ForkMeter, applyOverrides, makeBot, newStats, playMeasuredRun, seedsOf } from "../src/index.ts";
import type { BotSpec, ForkRow, StepSeen, Stats } from "../src/index.ts";

// The runs draft by the prior table (policy/prior.json), so the cards they hold do not move each time `pnpm sim:fit`
// refits the run policy. Act 1 alone (the join, 2026-12-07): on the joined game these runs reach Act 3, where the
// expert's search can kill a returning wave for ever (trunk.notes.md), and what the meter counts is the same in any act.
// This file needs "Paired:" cards in the deck, so each run starts with one (RunOptions.cards): drafted, they came and
// went with the pool's offers (the doubled pool's three greedy runs drafted none: the g4 verifier, 2026-12-20).
const PAIRED = ["inside_man"];

function measure(game: Game, seeds: readonly number[], spec: BotSpec, watch?: (s: StepSeen) => void): { rows: ForkRow[]; stats: Stats } {
  const meter = new ForkMeter(game);
  const stats = newStats();
  const bot = makeBot(game, spec);
  const onStep = (s: StepSeen) => {
    meter.onStep(s);
    watch?.(s);
  };
  const rows = seeds.map((s) => {
    meter.begin();
    return meter.finish(playMeasuredRun(game, s, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep, cards: PAIRED }));
  });
  return { rows, stats };
}

const sum = (rows: readonly ForkRow[], key: string) => rows.reduce((a, r) => a + (r.c[key] ?? 0), 0);

/** The fork meter's checks on `runs` dev seeds played by `spec`; the run with pairs off is the first seed's. */
export function forkMeterSuite(title: string, spec: BotSpec, runs: number): void {
  describe(title, () => {
    const { rows, stats } = measure(noirAct1, seedsOf("dev", runs), spec);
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

    it("finds no Paired card with pairs off", () => {
      const off = measure(applyOverrides(noirAct1, { tuning: [{ path: ["pairs"], value: false }], content: [] }), seedsOf("dev", 1), spec);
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
}
