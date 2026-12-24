// The rival's meter keeps its word: over every case that has one, on both difficulties and over many turns, the dashed
// boxes it shows are the boxes the end of the turn fills, whatever is staged with it.
//
// Regression (a reader, 2026-12-24, Women at the Gate): three men just in sit the first turn out, and the ore car promised
// three boxes and got none. The boxes were added up from the moves shown; they are read off the turn itself.

import { describe, expect, it } from "vitest";
import type { EncounterView, EndTurnPlan, GameState } from "@yard/core";
import { endTurnPlan, legalActions, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { bandOf } from "../../src/encounter/band.ts";
import { encounterOf, rand, randomAction, randomSetup } from "../../../protocol/test/truth/helpers.ts";

const RUNS = Number(process.env["YARD_METER_RUNS"] ?? 1);
const withMeter = Object.values(noir.content.cases).filter((c) => c.rival !== null);

const encOf = (s: GameState): EncounterView | null => {
  const v = observe(noir, s).screen;
  return v.view === "encounter" ? v : null;
};
const drawn = (enc: EncounterView, plan: EndTurnPlan) => bandOf(enc, { shown: [], meter: null, landing: () => 0, preview: plan.landing, meterNext: plan.meter, meanings: {} }).meter!;

describe("the rival's meter", () => {
  it("shows as dashed the boxes the end of the turn then fills, over every case that has one and many turns", () => {
    let shown = 0;
    let justIn = 0;
    let checked = 0;
    const bad: string[] = [];
    withMeter.forEach((kase, k) => {
      for (const difficulty of ["regular", "hard"] as const)
        for (let i = 0; i < RUNS; i++) {
          const seed = 77_000_000 + k * 1000 + i * 2 + (difficulty === "hard" ? 1 : 0);
          const r = rand(seed);
          let s = encounterOf(noir, { ...randomSetup(noir, r), caseId: kase.id, difficulty, hp: 900 }, seed);
          for (let n = 0; n < 80 && s.screen.screen === "encounter"; n++) {
            const legal = legalActions(noir, s);
            const enc = encOf(s)!;
            for (const l of legal.filter((x) => x.action.t === "endTurn").slice(0, 3)) {
              if (l.action.t !== "endTurn") continue;
              const plan = endTurnPlan(noir, s, l.action.payload)!;
              const real = step(noir, s, l.action);
              if (!real.ok) throw new Error("rejected");
              const after = encOf(real.state);
              // A man who is down for good takes his meter with him.
              if (after === null || after.meter === null || enc.meter === null || plan.unknown.length > 0) continue;
              const before = drawn(enc, plan);
              const got = Math.max(0, after.meter.filled - before.filled);
              checked++;
              if (before.next > 0) shown++;
              if (before.next === 0 && enc.enemies.some((e) => e.justIn && e.intent?.parts.some((p) => p.part === "advance"))) justIn++;
              if (enc.meter.page !== true && before.next !== got) bad.push(`${kase.id} (${difficulty}), seed ${seed}, turn ${enc.turn}, ${l.key}: ${before.next} dashed, ${got} filled`);
            }
            const res = step(noir, s, randomAction(r, legal).action, { events: false });
            if (!res.ok) throw new Error("rejected");
            s = res.state;
          }
        }
    });
    expect(bad.slice(0, 12)).toEqual([]);
    expect([checked > 1000, shown > 100, justIn > 10]).toEqual([true, true, true]);
  });
});
