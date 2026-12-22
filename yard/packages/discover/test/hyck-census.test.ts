// The HY check's own plant of gap 4 (the dud census reads a route's card in the route's deck). Harness unit HY's builder
// proved a pair that pays only together. Here each shape a card can take, on one fixture: a card that pays alone; a
// partner and a scaler that pay only in their stated route; a card in that route that pays in neither deck (still a dud:
// a route does not excuse it); and the same scaler with no route stated (unread, never a dud).

import { describe, expect, it } from "vitest";
import type { ActionCardDef, Game } from "@yard/core";
import { cardId, indexById } from "@yard/core";
import { Pool, judgeCensus, knownGame, measureCensus, scalersOf } from "../src/index.ts";
import type { CensusMeasured, CensusRoute } from "../src/index.ts";
import { PYRE, TINDER, pair } from "./fixtures/pair.ts";

const DEADWOOD = "scaffold_deadwood";
const deadwood: ActionCardDef = { id: cardId(DEADWOOD), name: "Deadwood", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: { cost: 1, keywords: [], effect: [] }, upgraded: { cost: 1, keywords: [], effect: [] } };
const game: Game = { ...pair, content: { ...pair.content, cards: { ...pair.content.cards, ...indexById([deadwood] as never) } } } as Game;
const OFFERED = [TINDER, PYRE, DEADWOOD, "scaffold_heavy"];
const ROUTES: readonly CensusRoute[] = [{ id: "fire", cards: [PYRE, TINDER, DEADWOOD] }];
const players = [{ name: "strongest", what: "the search", spec: { bot: "t2" as const } }];

async function census(name: string, routes?: readonly CensusRoute[]): Promise<CensusMeasured> {
  const ref = { module: `test:${name}`, export: "game" };
  knownGame(ref, game);
  const runs = 24;
  const arms = await measureCensus({ pool: new Pool(0), ref, game, difficulty: "hard", players, cards: OFFERED, runs, seedPool: "dev", from: 0, per: 12, engine: [], payLine: 0, ...(routes === undefined ? {} : { routes }), log: () => {} });
  const scalers = scalersOf(game, OFFERED).scalers.filter((s) => s.kind === "card").map((s) => s.id);
  return { tool: "discover:census", game: name, contentHash: "t", engineHash: "t", playerHash: "t", difficulty: "hard", players, seeds: { pool: "dev", from: 0, runs }, starter: [], deck: [], cards: OFFERED.map((c) => ({ card: c, name: c })), engine: [], ...(routes === undefined ? {} : { routes }), scalers, arms, spent: { runs: 0, threadHours: 0 } };
}

const verdicts = (m: CensusMeasured): Record<string, string> => Object.fromEntries(judgeCensus(m, { pay: 0, flips: true }).cards.map((c) => [c.card, c.verdict]));

describe("every shape of card in the census, with and without its route", () => {
  it("with the route stated: the pair partners, the dead card in the route is still a dud, the plain card pays", async () => {
    const m = await census("hyck-route", ROUTES);
    expect(verdicts(m)).toEqual({ [TINDER]: "partners", [PYRE]: "partners", [DEADWOOD]: "dud", scaffold_heavy: "pays" });
    expect(judgeCensus(m, { pay: 0, flips: true }).duds.map((c) => c.card)).toEqual([DEADWOOD]);
  }, 600_000);

  it("with no route stated: the scaler is unread, the partner and the dead card duds", async () => {
    const m = await census("hyck-bare");
    expect(verdicts(m)).toEqual({ [TINDER]: "dud", [PYRE]: "unread", [DEADWOOD]: "dud", scaffold_heavy: "pays" });
  }, 600_000);
});
