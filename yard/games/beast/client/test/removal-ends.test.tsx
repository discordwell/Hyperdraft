// Ask beast T5-shop-remove-ends: taking a card out at the shop ended the visit with no word, where it left nothing to
// pay for (core run/fence.ts `leaveIfOneWay`). The shop's removal says "Ends your visit" exactly where it would.
// The template's test, with Nan's hatch reached by play: the template took the frames' `fence`, and beast's frames name
// their own (T7 round 10, the pages unit, 2026-12-15).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../../packages/sim/src/index.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { removalEnds } from "../views.tsx";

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

const fence = aShop();
const withGold = (gold: number): GameState => ({ ...fence, run: { ...fence.run, gold } });

describe("a removal that ends the shop's visit", () => {
  it("says so where nothing would be left to pay for, and only there", () => {
    const o = observe(gameForRun(game, fence.run), fence);
    if (o.screen.view !== "fence") throw new Error("the state is no shop");
    const cheapest = Math.min(...o.screen.cards.map((c) => c.price), ...o.screen.relics.map((r) => r.price));
    const price = o.screen.removalPrice;
    // Gold for the removal alone: it ends the visit.
    expect(removalEnds(o.screen, price)).toBe(true);
    expect(renderState(client, withGold(price), [1440, 900])).toContain('data-removal-ends="true"');
    // Gold for the removal and the cheapest thing after it: the visit stays open.
    expect(removalEnds(o.screen, price + cheapest)).toBe(false);
    expect(renderState(client, withGold(price + cheapest), [1440, 900])).not.toContain("data-removal-ends");
  });
});
