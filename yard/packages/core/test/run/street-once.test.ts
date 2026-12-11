// Rule 122 for a street case that tells one event (`once`): once it has closed, the day's street lead (rule 149) and
// the walked beat (rule 111) take another street case of the act while one that has not been played is left, and come
// back to it only when none is. The Her Mark 4c look (finding 3): A Truck Off Pier Nine came on day 5 and again on day
// 11, the same driver saying the same words, and the Dead Cart's widow came on days 9, 10 and 11. A street case with no
// `once` returns as it always has. Unit: run layer (U5). The real rng runs here, over many seeds.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Game, LeadId } from "../../src/index.ts";
import { leadId, seed } from "../../src/ids.ts";
import { boardAction } from "../../src/run/days.ts";
import { newLeadArrives } from "../../src/run/leads.ts";
import { resetFakes, started } from "./fakes.ts";
import { C, mkAct, mkCase, mkLead, sim, world } from "./world.ts";

vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const STREET = ["s1", "s2", "s3"].map(leadId);
const SEEDS = Array.from({ length: 200 }, (_, n) => n + 1);

/** Three street cases and no pool, so every day's new lead is a street lead; `once` marks the ones that tell one event. */
function streetWorld(once: readonly boolean[]): Game {
  return world({
    cases: STREET.map((id, i) => ({ ...mkCase(id, { street: true }), ...(once[i] === true ? { once: true as const } : {}) })),
    leads: STREET.map((id) => mkLead(id, { kind: "street", lifespan: 2 })),
    acts: [mkAct({ pool: [], street: STREET })],
  });
}

/** The street lead day 10 brings with `closed` already played and `offered` offered before, nothing on the board. */
function drawn(game: Game, n: number, closed: readonly string[], offered: readonly string[] = []): LeadId | undefined {
  const s = sim(game, { seed: seed(n) });
  s.state.run.day = 10;
  s.state.run.leads = [];
  s.state.run.closed = closed.map(C);
  s.state.run.offered = offered.map(leadId);
  newLeadArrives(s);
  return s.state.run.leads[0]?.lead;
}

/** The street case walked on day 5 with `closed` already played, no lead open and no off-duty action left. */
function walked(game: Game, n: number, closed: readonly string[]): string | undefined {
  const s = sim(game, { seed: seed(n) });
  s.state.run.day = 5;
  s.state.run.leads = [];
  s.state.run.offDutyLeft = 0;
  s.state.run.closed = closed.map(C);
  started.length = 0;
  boardAction(s, { t: "walkBeat" });
  return started[0]?.caseId;
}

describe("rule 122: a street case that tells one event comes back only when no unplayed street case is left", () => {
  it("rule 149: a once case that has closed is never the day's street lead while another is fresh", () => {
    const game = streetWorld([true, true, true]);
    const leads = SEEDS.map((n) => drawn(game, n, ["s1"]));
    expect(leads).not.toContain(leadId("s1"));
    expect(new Set(leads)).toEqual(new Set([leadId("s2"), leadId("s3")]));
  });

  // The 4d look: "“The Dead Cart” goes cold and is gone. New lead: The Dead Cart", the same widow the same morning.
  it("rule 149: a once case whose lead went cold unplayed is not the day's street lead while another is fresh", () => {
    const game = streetWorld([true, true, true]);
    const leads = SEEDS.map((n) => drawn(game, n, [], ["s1"]));
    expect(leads).not.toContain(leadId("s1"));
    expect(new Set(leads)).toEqual(new Set([leadId("s2"), leadId("s3")]));
    // A street case with no once comes back as it always has.
    expect(SEEDS.map((n) => drawn(streetWorld([false, true, true]), n, [], ["s1"]))).toContain(leadId("s1"));
  });

  it("rule 149: with every street case played, the day still brings a street lead", () => {
    const game = streetWorld([true, true, true]);
    expect(new Set(SEEDS.map((n) => drawn(game, n, ["s1", "s2", "s3"])))).toEqual(new Set(STREET));
  });

  it("rule 149: a street case with no once comes back after it has closed", () => {
    const game = streetWorld([false, true, true]);
    expect(SEEDS.map((n) => drawn(game, n, ["s1"]))).toContain(leadId("s1"));
  });

  it("rule 111: the beat walks to a fresh street case, and to any once every one is played", () => {
    const game = streetWorld([true, true, true]);
    expect(new Set(SEEDS.map((n) => walked(game, n, ["s1", "s2"])))).toEqual(new Set([C("s3")]));
    expect(new Set(SEEDS.map((n) => walked(game, n, ["s1", "s2", "s3"])))).toEqual(new Set(STREET.map((l) => C(l))));
  });

  it("rule 111: with no once case anywhere, a closed street case is walked as before", () => {
    const game = streetWorld([false, false, false]);
    expect(SEEDS.map((n) => walked(game, n, ["s1", "s2"]))).toContain(C("s1"));
  });
});
