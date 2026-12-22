// The dud census reads a card meant for a route in that route's deck (harness unit HY-b, gap 4; asks last-train and
// only-skating T5-census-partners, LN79). Before, it added each card to the bare starter only, unless a routes measure
// of this content stood beside it, which no T5 makes: only-skating's Ask Them and Borrowed Air read -4.12 and -3.78 in a
// starter where no 720 is possible, and five of six players played them among their strongest spin cards; last-train's
// Coal Shovel, Runaway Boiler, Bellows, Whistle Stop and Spark Shower read the same. Here, on the scaffold, a pair that
// pays only together: Tinder (exhausted, does nothing) and Pyre (16 damage a card exhausted this fight).

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { Pool, judgeCensus, knownGame, liftTable, measureCensus, rewardPool, scalersOf, statedRoutesOf } from "../src/index.ts";
import type { CensusMeasured, CensusRoute } from "../src/index.ts";
import { PYRE, TINDER, censusRoutes, pair } from "./fixtures/pair.ts";

const OFFERED = [TINDER, PYRE, "scaffold_heavy"];
const players = [{ name: "strongest", what: "the search", spec: { bot: "t2" as const } }];

async function census(game: Game, name: string, routes?: readonly CensusRoute[]): Promise<CensusMeasured> {
  const ref = { module: `test:${name}`, export: "game" };
  knownGame(ref, game);
  const runs = 24;
  const arms = await measureCensus({ pool: new Pool(0), ref, game, difficulty: "hard", players, cards: OFFERED, runs, seedPool: "dev", from: 0, per: 12, engine: [], payLine: 0, ...(routes === undefined ? {} : { routes }), log: () => {} });
  const scalers = scalersOf(game, OFFERED).scalers.filter((s) => s.kind === "card").map((s) => s.id);
  return { tool: "discover:census", game: name, contentHash: "t", engineHash: "t", playerHash: "t", difficulty: "hard", players, seeds: { pool: "dev", from: 0, runs }, starter: [], deck: [], cards: OFFERED.map((c) => ({ card: c, name: c })), engine: [], ...(routes === undefined ? {} : { routes }), scalers, arms, spent: { runs: 0, threadHours: 0 } };
}

const verdicts = (m: CensusMeasured): Record<string, string> => Object.fromEntries(judgeCensus(m, { pay: 0, flips: true }).cards.map((c) => [c.card, c.verdict]));

describe("a card meant for a route", () => {
  it("with no route deck, the pair pays nothing in the bare starter: the scaler is not read where it is meant, the partner a dud", async () => {
    const m = await census(pair, "pair-bare");
    expect(m.scalers).toEqual([PYRE]);
    const j = judgeCensus(m, { pay: 0, flips: true });
    const tinder = j.cards.find((c) => c.card === TINDER)!;
    expect(tinder.pay.mean).toBeLessThanOrEqual(0);
    expect(verdicts(m)).toMatchObject({ [TINDER]: "dud", [PYRE]: "unread", scaffold_heavy: "pays" });
    expect(j.duds.map((c) => c.card)).toEqual([TINDER]);
  }, 300_000);

  it("in its route's deck each pays beside the other: no dud, and the lift table reads both in the route", async () => {
    const m = await census(pair, "pair-route", censusRoutes);
    // The route's deck is played once, and each card in it against a dead card in its place.
    expect(m.arms.map((a) => a.arm.id).filter((id) => id.includes(":route:")).sort()).toEqual([`strongest:route:fire:${PYRE}:dead`, `strongest:route:fire:${TINDER}:dead`, "strongest:route:fire:with"]);
    const j = judgeCensus(m, { pay: 0, flips: true });
    expect(verdicts(m)).toMatchObject({ [TINDER]: "partners", [PYRE]: "partners", scaffold_heavy: "pays" });
    expect(j.duds).toEqual([]);
    const tinder = j.cards.find((c) => c.card === TINDER)!;
    expect(tinder.routes[0]!.route).toBe("fire");
    expect(tinder.routes[0]!.pay.lo).toBeGreaterThan(0);
    const t = liftTable({ ...m, deck: ["scaffold_strike"] }, 70);
    expect(t.contexts.map((c) => c.route ?? "plain")).toEqual(["plain", "fire"]);
    expect(t.contexts[1]!.deck).toEqual(["scaffold_strike", PYRE, TINDER]);
    expect(t.contexts[1]!.cards[TINDER]!.lo).toBeGreaterThan(0);
    expect(t.contexts[0]!.cards[TINDER]!.lo).toBeLessThanOrEqual(0);
  }, 300_000);

  it("a game's stated route decks are read at the boundary", () => {
    const defs = pair.content.cards as Readonly<Record<string, unknown>>;
    expect(statedRoutesOf(undefined, defs)).toEqual([]);
    expect(statedRoutesOf(censusRoutes, defs)).toEqual([{ id: "fire", cards: [PYRE, TINDER] }]);
    expect(() => statedRoutesOf([{ id: "fire", cards: ["no_such_card"] }], defs)).toThrow(/the game's own card ids/);
    expect(() => statedRoutesOf([{ id: "a:b", cards: [PYRE] }], defs)).toThrow(/no colon/);
    expect(() => statedRoutesOf({ id: "fire" }, defs)).toThrow(/a list/);
    expect(rewardPool(pair)).toEqual(expect.arrayContaining([TINDER, PYRE]));
  });
});
