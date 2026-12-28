// The first thing bought on a visit to the shop, at a price of its own (`Economy` "fenceFirst"): what the page shows is what is paid.

import { describe, expect, it } from "vitest";
import type { FenceDef, Game, GameState, RelicDef } from "../src/index.ts";
import { createLog, newRun, observe, relicId, seed, step } from "../src/index.ts";
import { openFence } from "../src/run/fence.ts";
import { noir } from "../../content-noir/src/index.ts";

const plain = noir as unknown as Game, HALF = relicId("half");
// Of an act of its own, so no shelf of the first has it: with it held and without, the shop sells the same.
const first = { id: HALF, name: "Half", rarity: "common", acts: [2], passives: { triggers: [], statics: [{ mod: "economy", field: "fenceFirst", delta: 50 }] } } as unknown as RelicDef;
const fence: FenceDef = { ...plain.content.economy.fence, halfPrice: 0, stays: "open" } as FenceDef;
const game: Game = { ...plain, content: { ...plain.content, relics: { ...plain.content.relics, [HALF]: first as never }, economy: { ...plain.content.economy, fence } } };
const shop = (relics: readonly string[]): GameState => {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", gold: 999, relics } as never);
  state.run.gold = 999;
  openFence({ game, state, log: createLog(false) });
  return state;
};
const asked = (s: GameState): readonly number[] => { const v = observe(game, s).screen; if (v.view !== "fence") throw new Error(v.view); return [...v.cards.map((c) => c.price!), ...v.relics.map((r) => (r as { price: number }).price), v.removalPrice]; };

describe("the first thing bought in a shop", () => {
  it("costs what the page asks, and the rest its own price from then on", () => {
    const dear = asked(shop([])), s = shop([HALF]);
    asked(s).forEach((p, i) => expect(p).toBeLessThan(dear[i]!));
    const buy = observe(game, s).legal.find((l) => l.action.t === "buyCard")!, r = step(game, s, buy.action);
    if (!r.ok) throw new Error("refused");
    expect(s.run.gold - r.state.run.gold).toBe(asked(s)[0]);
    expect(asked(r.state).slice(1)).toEqual(dear.slice(1));
  });
});
