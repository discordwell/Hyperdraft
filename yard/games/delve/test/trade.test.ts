// The trader's stall (2026-12-22; BRIEF 5.103, own.md; content/index.ts `fence`): a card of Wren's pays for one on it of the
// same rarity, which comes in the metal of the card given; a card of the first pack pays for a common with gold on top.
// The core's rule is held in packages/core/test/run/fence-trade.test.ts. Here: the pack's numbers, the words the text game
// says it in, and the players that measure the game, who must trade (a player that never does would measure another game).

import { describe, expect, it } from "vitest";
import type { GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { newRun, observe, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";

/** Wren at a stall with the first pack and `more` of the forge's `tier`, its stock `shelf` where given. */
function stall(more: readonly KindKey[], o: { readonly gold: number; readonly tier?: number; readonly shelf?: readonly KindKey[]; readonly n?: number }): GameState {
  const s = structuredClone(newRun(game, { seed: seed(o.n ?? 1), difficulty: "hard", deck: [...STARTER, ...more].map((k) => ({ card: kindId(k), upgraded: false })) }));
  for (const c of Object.values(s.run.deck)) if (more.some((k) => kindId(k) === c.card)) (c as { tier: number }).tier = o.tier ?? c.tier;
  s.run.gold = o.gold;
  s.run.fenceVisits = 1;
  const stock = rollFenceStock(game, s.run);
  if (o.shelf !== undefined) stock.cards = o.shelf.map((k) => ({ offer: { card: kindId(k), tier: 1 }, price: 0, sold: false }));
  s.screen = { screen: "fence", stock } as GameState["screen"];
  return s;
}
const trades = (s: GameState): readonly LegalAction[] => observe(game, s).legal.filter((l) => l.action.t === "tradeCard");
const tierOf = (s: GameState, k: KindKey): number | undefined => Object.values(s.run.deck).find((c) => c.card === kindId(k))?.tier;

describe("the stall", () => {

  it("gives hers in the metal of the card given", () => {
    const s = stall(["wedge"], { gold: 0, tier: 3, shelf: ["hone", "temper"] });
    const one = trades(s).filter((l) => l.action.t === "tradeCard" && l.action.card === kindId("hone"));
    expect(one).toHaveLength(1);
    const r = step(game, s, one[0]!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    expect([tierOf(r.state, "hone"), tierOf(r.state, "wedge"), r.state.run.gold]).toEqual([3, undefined, 0]);
  });
});
