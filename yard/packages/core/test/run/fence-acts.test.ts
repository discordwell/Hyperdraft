// A module's acts and settings at the Fence, the shop with its removal (HubAt fence, HubActs.atFence; ask
// T3-button-screens; LN2066 (3)): an act that answers the deck, as pelagic's button does, stands after a buy and a
// removal. Only a module that asks for the Fence is asked there, so delve's forge and every other module stay off it.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState, HubAt } from "../../src/index.ts";
import { legalActions, observe, step } from "../../src/index.ts";
import { ADD, ID, atFence, basics, button, game, held, set, stubMap, walk, withSettings } from "./between.ts";

const shop = withSettings(stubMap, basics, { ...button, atFence: true });
const boardOnly = withSettings(stubMap, basics, button);
const PRESS = `mech:${ID}:balance`;
const board = walk(1, (s) => s.screen.screen === "board")!;
const keys = (g: Game, s: GameState) => legalActions(g, s).map((l) => l.key as string);

/** The cheapest thing the Fence sells, as the action that buys it, and its price. */
function cheapest(s: GameState): { readonly action: Action; readonly price: number } {
  if (s.screen.screen !== "fence") throw new Error(s.screen.screen);
  const items = [
    ...s.screen.stock.cards.map((c) => ({ action: { t: "buyCard", card: c.offer.card } as Action, price: c.price })),
    ...s.screen.stock.relics.map((r) => ({ action: { t: "buyRelic", relic: r.relic } as Action, price: r.price })),
  ];
  return items.reduce((a, b) => (b.price < a.price ? b : a));
}

describe("a module's acts at the Fence", () => {
  it("are listed after the Fence's own where the module asks for the Fence, and the screen shows them", () => {
    const s = atFence(shop, board, 999);
    expect(keys(shop, s)).toEqual([...keys(boardOnly, s), PRESS]);
    const v = observe(shop, s).screen;
    if (v.view !== "fence") throw new Error(v.view);
    expect(v.hub).toEqual([{ key: PRESS, by: ID, name: "Balance the basics", price: "free" }]);
    expect(v.settings).toEqual([{ key: ADD, by: ID, name: "Add a Scaffold Basic", now: "0 held" }]);
  });

  it("are never asked of a module that does not ask for the Fence, which keeps its acts on the board", () => {
    const asked: HubAt["screen"][] = [];
    const spy = withSettings(stubMap, basics, { ...button, menu: (g, run, r, at) => (asked.push(at?.screen ?? "board"), button.menu(g, run, r, at)) });
    const s = atFence(spy, board, 999);
    expect(keys(spy, s).some((k) => k.startsWith("mech:"))).toBe(false);
    expect("hub" in observe(spy, s).screen).toBe(false);
    expect(asked).toEqual([]);
    expect(keys(spy, board)).toContain(PRESS);
    expect(asked).toContain("board");
  });

  it("keep the Fence open after a buy that leaves nothing to pay for, and it leaves once the last is taken", () => {
    const start = atFence(shop, board, 0);
    const buy = cheapest(start);
    const rich = { ...start, run: { ...start.run, gold: buy.price } };
    const without = step(boardOnly, rich, buy.action);
    if (!without.ok) throw new Error("refused");
    expect(without.state.screen.screen).not.toBe("fence");
    const bought = step(shop, rich, buy.action);
    if (!bought.ok) throw new Error("refused");
    expect(bought.state.screen.screen).toBe("fence");
    expect(keys(shop, bought.state)).toEqual(["leaveFence", PRESS]);
    const pressed = set(bought.state, PRESS, shop);
    expect(held(pressed)).toBe(2);
    expect(pressed.screen.screen).not.toBe("fence");
  });

  it("are taken without leaving the Fence while it has more to sell, as a setting is", () => {
    const s = atFence(shop, board, 999);
    const added = set(s, ADD, shop);
    expect(held(added)).toBe(1);
    expect(added.screen).toEqual(s.screen);
    const pressed = set(added, PRESS, shop);
    expect(held(pressed)).toBe(2);
    expect(pressed.screen).toEqual(s.screen);
    expect(keys(shop, pressed)).toEqual(keys(boardOnly, pressed));
  });

  it("a game whose modules list nothing at the Fence shows the Fence as before", () => {
    const s = atFence(game, board, 999);
    const v = observe(game, s).screen;
    expect("hub" in v).toBe(false);
    expect(keys(game, s).some((k) => k.startsWith("mech:"))).toBe(false);
  });
});
