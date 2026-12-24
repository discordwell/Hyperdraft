// The sim's players at a stop of a module's act (core StopDoes mech; last-train A1): the route planner scores such a
// stop by what its module offers there, each offer priced by the module's `leave.worth` and weighed as a relic's worth
// is (a single forced offer whatever it is worth, else the best above nothing; nothing where the module prices none),
// and the run policy takes a forced stop offer and weighs one it may leave against travelling on. On the stub map with
// the yard's stops (packages/core/test/run/stops.ts).

import { describe, expect, it } from "vitest";
import type { Game, HubOffer, MapView } from "@yard/core";
import { legalActions, observe, step } from "@yard/core";
import type { RunPolicy } from "../src/index.ts";
import { RUN_POLICY, boardInput, dot, routeFeatures, runChoice } from "../src/index.ts";
import { boardBefore, stopsGame, travelTo } from "../../core/test/run/stops.ts";

/** A fork of a plain fight or a stop of the yard's `kind`, then the act's last fight. */
const mapWith = (kind: string, offers: readonly HubOffer[]): MapView => ({
  stops: [
    { id: "1a", kind: "fight", row: 0, col: 0, says: "" },
    { id: "2a", kind: "fight", row: 1, col: 0, says: "" },
    { id: "2b", kind, row: 1, col: 1, says: "", ...(offers.length === 0 ? {} : { offers }) },
    { id: "3a", kind: "last", row: 2, col: 0, says: "" },
  ],
  paths: [["1a", "2a"], ["1a", "2b"], ["2a", "3a"], ["2b", "3a"]],
  kinds: { fight: "Fight", [kind]: kind, last: "Boss" },
  at: "1a",
  next: ["2a", "2b"],
  rows: 2,
  hidden: 0,
});

/** The first game's policy weighs no module's worth (`misc` 0); a game's fitted one does, as this one. */
const policy: RunPolicy = { ...RUN_POLICY, weights: { ...RUN_POLICY.weights, misc: 1 } };

const pickUp: HubOffer = { payload: "pick-up", name: "Pick up a rider", price: "free", forced: true };
const leaveCard = (uid: number): HubOffer => ({ payload: `offer:${uid}`, name: `Leave card ${uid}`, price: "pays 5 gold" });

/** The route through the yard's stop as the planner scores it, under the module's prices. */
function routeThrough(worth: ((payload: string) => number) | undefined, kind: string, offers: readonly HubOffer[]): number {
  const g = stopsGame(worth === undefined ? {} : { worth });
  const s = boardBefore(g, 1, "fight")!;
  const map = mapWith(kind, offers);
  const b = { ...boardInput(observe(g, s)), map, act: 1, hp: 45 };
  return dot(policy.weights, routeFeatures(g, b, map, "2b", policy));
}

describe("the route planner at a stop of a module's act", () => {
  it("scores it by what its module prices its offers at, and as nothing where the module prices none", () => {
    const none = routeThrough(undefined, "pickup", [pickUp]);
    expect(routeThrough(() => 0, "pickup", [pickUp])).toBe(none);
    expect(routeThrough(() => 4, "pickup", [pickUp])).toBeGreaterThan(none);
    expect(routeThrough(() => 8, "pickup", [pickUp])).toBeGreaterThan(routeThrough(() => 4, "pickup", [pickUp]));
  });

  it("counts a forced offer whatever it is worth, and only the best of offers a player may leave, never below nothing", () => {
    const none = routeThrough(undefined, "pickup", [pickUp]);
    expect(routeThrough(() => -4, "pickup", [pickUp])).toBeLessThan(none);
    const left = routeThrough(undefined, "deal", [leaveCard(1), leaveCard(2)]);
    expect(routeThrough(() => -4, "deal", [leaveCard(1), leaveCard(2)])).toBe(left);
    const best = routeThrough((p) => (p === "offer:2" ? 5 : -3), "deal", [leaveCard(1), leaveCard(2)]);
    expect(best).toBe(routeThrough(() => 5, "deal", [leaveCard(2)]));
    expect(best).toBeGreaterThan(left);
  });
});

/** The board on the stop of The Offer, its offers beside the ways on, under the module's prices. */
function atOffer(g: Game) {
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const before = boardBefore(g, n, "deal");
    if (before === null) continue;
    const key = travelTo(g, before, "deal");
    const r = step(g, before, legalActions(g, before).find((l) => l.key === key)!.action, { events: false });
    if (r.ok && r.state.screen.screen === "board") return r.state;
  }
  throw new Error("no seed reaches The Offer");
}

describe("the run policy at a stop of a module's act", () => {
  it("takes an offer it may leave where the module prices it above nothing, and travels on where it does not", () => {
    const priced = stopsGame({ worth: (p) => (p === "offer:2" ? 3 : 0) });
    expect(runChoice(priced, observe(priced, atOffer(priced)))[0]!.legal.key).toBe("mech:case:offer:2");
    const unpriced = stopsGame({ worth: () => -1 });
    expect(runChoice(unpriced, observe(unpriced, atOffer(unpriced)))[0]!.legal.action.t).toBe("travel");
  });

  it("takes a forced stop offer, whatever it is worth", () => {
    const given = stopsGame({ worth: () => -1, forcedOffer: true });
    const s = atOffer(given);
    expect(legalActions(given, s).every((l) => l.action.t === "mech")).toBe(true);
    expect(runChoice(given, observe(given, s))[0]!.legal.action.t).toBe("mech");
  });
});
