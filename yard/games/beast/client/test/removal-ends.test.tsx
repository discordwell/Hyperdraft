// Nothing ends a visit to Nan's shop but LEAVE (core `FenceDef.stays`), on the desk and on a phone. Regression (a
// first-time player, 2026-12-22): he bought a second tray, had 5 prize money left, and stood on the map without having
// left, what he had bought unseen. A take-out with the last of the money ended the visit too, with "Ends your visit" on it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

/** Nan's hatch, the first a run comes to: the sim's expert plays, and takes the first Shop room the plan offers. */
function aShop(): GameState {
  const spec = parseFlags(["--skill", "expert", "--game", "beast"]).spec;
  for (let n = 1; n <= 8; n++) {
    const bot = makeBot(game, spec);
    bot.reset();
    let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    for (let i = 0; i < 400 && s.screen.screen !== "over"; i++) {
      if (s.screen.screen === "fence") return s;
      const g = gameForRun(game, s.run);
      const o = observe(g, s);
      const shop = o.legal.find((l) => l.action.t === "travel" && o.run.map?.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "shop");
      const a = legalAction(g, s, shop?.key ?? bot.decide(o, publicModel(g, s)).key);
      if (a === null) break;
      const r = step(g, s, a.action);
      if (!r.ok) break;
      s = r.state;
    }
  }
  throw new Error("no run of seeds 1 to 8 came to a shop");
}

const shop = aShop();
const g = gameForRun(game, shop.run);
const withGold = (s: GameState, gold: number): GameState => ({ ...s, run: { ...s.run, gold } });
const waysOf = (s: GameState) => observe(g, s).legal;

/** The state after the first way that is one of these, or null with none to take. */
function take(s: GameState, ...kinds: readonly string[]): GameState | null {
  const way = waysOf(s).find((l) => kinds.includes(l.action.t));
  if (way === undefined) return null;
  const r = step(g, s, way.action);
  if (!r.ok) throw new Error(`${way.key} was refused`);
  return r.state;
}

function drawn(s: GameState, form: "desk" | "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  const b = form === "desk" ? boxFor({ w: 1728, h: 934 }) : boxFor({ w: 712, h: 300 }, "phone");
  if (!b.ok) throw new Error(`no box for a ${form}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The shop with one way on, LEAVE, and that a button of the page, on the desk and on a phone. */
function onlyLeave(s: GameState): void {
  expect(s.screen.screen).toBe("fence");
  expect(waysOf(s).map((l) => l.action.t)).toEqual(["leaveFence"]);
  for (const form of ["desk", "phone"] as const) expect(drawn(s, form), form).toMatch(new RegExp(`<button[^>]*data-action-key="${waysOf(s)[0]!.key}"`));
}

describe("a visit to Nan's shop", () => {
  it("stays open until LEAVE once he has bought until nothing here can be paid for", () => {
    let s = withGold(shop, 80);
    let bought = 0;
    for (let next = take(s, "buyRelic", "buyCard", "removeCard"); next !== null; next = take(s, "buyRelic", "buyCard", "removeCard")) {
      s = next;
      bought += 1;
    }
    expect(bought).toBeGreaterThan(1);
    onlyLeave(s);
  });

  it("stays open until LEAVE once a card is taken out with the last of his money", () => {
    const o = observe(g, shop);
    if (o.screen.view !== "fence") throw new Error("the state is no shop");
    const s = take(withGold(shop, o.screen.removalPrice), "removeCard")!;
    expect(s.run.gold).toBe(0);
    onlyLeave(s);
    expect(take(s, "leaveFence")!.screen.screen).not.toBe("fence");
  });
});
