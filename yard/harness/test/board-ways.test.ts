// content.board-ways (ask delve T7-pay-order; WORDS.md rule 8): the run's own board read through the engine with no
// page. It passes a lead board that goes straight on from a day with one way and offers its harder fight beside a plain
// one, and a map's fixture; it fails the scaffold's pack as written (a day of one way, a harder fight only ever alone)
// and both of its plants.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import type { CaseDef, CaseId, LeadDef, LeadId } from "../../packages/core/src/index.ts";
import check from "../checks/content/board-ways.check.ts";
import oneWay from "../plants/content/one-way-day.plant.ts";
import harder from "../plants/content/harder-never-beside.plant.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { game as stubMap } from "../../games/stub-map/content/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

/** The scaffold's pack with a pool of two plain fights, so leads stand side by side, and the rule that goes straight on. */
function sound(): Game {
  const g = scaffold as unknown as Game;
  const c = g.content;
  const first = Object.values(c.cases).find((k) => k.name === "Scaffold First")! as CaseDef;
  const lead = Object.values(c.leads)[0]! as LeadDef;
  const cases: Record<string, CaseDef> = { ...c.cases };
  const leads: Record<string, LeadDef> = { ...c.leads };
  const pool: LeadId[] = [];
  for (const k of ["one", "two", "three"]) {
    const id = `scaffold_pool_${k}` as CaseId;
    cases[id] = { ...first, id, name: `Scaffold Pool ${k}` };
    const l = `scaffold_pool_lead_${k}` as LeadId;
    leads[l] = { ...lead, id: l, kind: "pool", title: `Scaffold pool ${k}`, target: { kind: "case", case: id } };
    pool.push(l);
  }
  const acts = c.acts.map((a) => ({ ...a, pool })) as unknown as Game["content"]["acts"];
  return { ...g, content: { ...c, oneWay: "on", cases: cases as Game["content"]["cases"], leads: leads as Game["content"]["leads"], acts } };
}

describe("content.board-ways", () => {
  it("passes a lead board that goes straight on and offers its harder fight beside a plain one, and the map's fixture", async () => {
    for (const g of [sound(), stubMap as unknown as Game]) {
      const v = await check.run(g, ctx);
      expect(codes(v), v.evidence).toEqual([]);
      expect(v.state).toBe("pass");
      expect(v.examined).toBeGreaterThan(0);
    }
  });

  it("fails the scaffold's pack as written: a day of one way and nothing else, and a harder fight only ever alone", async () => {
    const v = await check.run(scaffold as unknown as Game, ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["content.harder-unoffered", "content.one-way"]);
    expect(v.faults!.find((f) => f.code === "content.one-way")!.fix).toMatch(/oneWay: "on"/);
  });

  it("fails a board that holds one lead and no day off", async () => {
    const made = await oneWay.make(sound(), ctx);
    const v = await check.run(made.game, made.ctx);
    expect(codes(v)).toContain("content.one-way");
    expect(v.faults!.find((f) => f.code === "content.one-way")!.message).toMatch(/offer one way on and nothing else/);
  });

  it("fails a harder fight no board offers beside a plain way", async () => {
    const made = await harder.make(sound(), ctx);
    const v = await check.run(made.game, made.ctx);
    expect(codes(v)).toEqual(["content.harder-unoffered"]);
  });
});
