// No thing's question may lock a fight (2026-12-22): every room of the three acts comes to its end for a player who never
// answers one. He plays what he can in the order it was dealt, each aimed card at the front thing, and holds the door
// whenever he may; he has health to spare, so only a fight that cannot end fails.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { PIECES, pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { STARTER_DECK } from "../helpers/cage-fixture.ts";

/** More steps than any of these fights takes, by far. */
const MOST = 4000;

function toItsEnd(key: string, difficulty: "regular" | "hard"): number {
  const deck = STARTER_DECK.map((e) => (typeof e === "string" ? { card: kindId(e), upgraded: false, tier: 0 } : { card: kindId(e[0]), upgraded: e[1] > 0, tier: e[1] }));
  let s: GameState = encounterState(game, { caseId: pieceCaseId({ key }), difficulty, soured: false, deck, relics: [], flags: [], hp: 100_000 }, 1);
  for (let n = 0; n < MOST; n++) {
    if (s.screen.screen !== "encounter" || s.screen.enc.outcome !== null) return n;
    const legal = legalActions(game, s);
    const next = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.payload === "hold") ?? legal.find((l) => l.action.t === "endTurn") ?? legal[0]!;
    const r = step(game, s, next.action, { events: false });
    if (!r.ok) throw new Error(`${next.key} was refused`);
    s = r.state;
  }
  return MOST;
}

describe("no fight locks", () => {
  const rooms = PIECES.map((p) => p.key);
  it.each(rooms)("%s ends for a player who never answers what its things ask", (key) => {
    for (const difficulty of ["regular", "hard"] as const) expect(toItsEnd(key, difficulty)).toBeLessThan(MOST);
  });
});
