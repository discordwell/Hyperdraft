// A kind of stop that the map says and does as another, kept a stop of its own in the plan of a run for what the game gives
// there alone (src/plan/core.ts `OwnPlan.stops` `apart`). Asked for by Only Skating's builder (2026-12-23, addendum 193):
// its gods came to offer after an act's first fight, which the plan could not tell from any other, and a blessing's
// chance by the end of Act 3 stood 15 points too low.

import { describe, expect, it } from "vitest";
import type { StopKind } from "@yard/core";
import { game } from "../../../games/delve/content/index.ts";
import { own as delve } from "../../../games/delve/wiki/plan.ts";
import type { OwnPlan, PlanSource } from "../src/plan/core.ts";
import { coreDeal, corePlan } from "../src/plan/core.ts";
import { held } from "../src/plan/held.ts";
import { planFaults } from "../src/plan/plan.ts";

const source: PlanSource = { game, wiki: { title: "Delve!" }, art: { card: (id) => id, relic: (id) => id } };
const kinds = game.content.map!.kinds;
/** The first fight of an act, and the kind it is one stop with. */
const [FIRST, FIGHT] = ["open", "hollow"] as const satisfies readonly StopKind[];

const GIFTS = ["g:lamp", "g:rope", "g:bell", "g:salt"];
/** After the first fight of Acts 2 and 3 one of four gifts, any of them, each time anew. */
const own: OwnPlan = {
  ...delve,
  kinds: [{ id: "gift", one: "gift", many: "gifts" }],
  things: GIFTS.map((id) => ({ id, kind: "gift", name: id.slice(2), forms: [{ text: "It is a gift." }] })),
  pools: { ...delve.pools, gifts: { holds: GIFTS.map((id) => ({ id })) } },
  stops: { ...delve.stops, [FIRST]: { apart: true, name: "First fight", offers: [{ how: "given", draws: [{ pool: "gifts" }], acts: [2, 3] }] } },
  deal: {
    ...delve.deal,
    lays: ({ run }) => {
      const here = run.map?.stops.find((s) => s.id === run.map!.at);
      const n = Math.floor(run.seed / GIFTS.length ** (run.act - 2)) % GIFTS.length;
      return here?.kind === FIRST && run.act > 1 && run.closed.includes(here.case!) ? { free: [GIFTS[n]!], sale: [] } : null;
    },
  },
};

describe("a kind of stop the game keeps apart", () => {
  const [plan, before] = [corePlan(source, own), corePlan(source, delve)];

  it("stands where the map has it and nowhere else, by the name the game gives it, with those who stand there alone", () => {
    expect(planFaults(plan)).toEqual([]);
    expect([kinds[FIRST]!.word, plan.stops.find((s) => s.id === FIRST)!.name]).toEqual([kinds[FIGHT]!.word, "First fight"]);
    expect(before.stops.map((s) => s.id)).toEqual(plan.stops.map((s) => s.id).filter((id) => id !== FIRST));
    plan.acts.forEach((act, i) => {
      const was = before.acts[i]!;
      act.rows!.forEach((row, r) => expect((row[FIRST] ?? 0) + (row[FIGHT] ?? 0), `${act.name}, stop ${r + 1}`).toBeCloseTo(was.rows![r]![FIGHT] ?? 0));
      expect(act.rows!.map((row) => row[FIRST] ?? 0)).toEqual(act.rows!.map((_, r) => (r === 0 ? 1 : 0)));
      if (act.who === undefined || was.who === undefined) return;
      const names = (id: string) => (act.who![id] ?? []).map((w) => w.name);
      const firsts = new Set(Object.values(game.content.cases).filter((c) => (kinds[FIRST]!.does as { readonly cases?: readonly string[] }).cases!.includes(c.id)).map((c) => c.name));
      expect(names(FIRST).length).toBeGreaterThan(0);
      expect(names(FIRST).filter((n) => !firsts.has(n))).toEqual([]);
      expect(names(FIGHT).filter((n) => firsts.has(n))).toEqual([]);
      expect([...names(FIRST), ...names(FIGHT)].sort()).toEqual(was.who[FIGHT]!.map((w) => w.name).sort());
    });
  });

  it("gives what it gives there alone, and the runs of the game agree", () => {
    expect(held(plan, coreDeal(source, own), { runs: 1500 }).apart).toEqual([]);
  }, 120_000);

  it("is one the map shows, or the plan says which is not", () => {
    for (const kind of ["opne", "boss"]) expect(() => corePlan(source, { ...delve, stops: { [kind]: { apart: true } } }), kind).toThrow(`keeps ${kind} apart`);
  });
});
