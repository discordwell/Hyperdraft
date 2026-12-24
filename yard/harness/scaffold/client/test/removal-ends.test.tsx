// Ask beast T5-shop-remove-ends: taking a card out at the shop ended the visit with no word, where it left nothing to
// pay for (core run/fence.ts `leaveIfOneWay`). The shop's removal says "Ends your visit" exactly where it would.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { removalEnds } from "../views.tsx";

const fence = client.frames.scripted(null).find((f) => f.id === "fence")!.save as GameState;
const withGold = (gold: number): GameState => ({ ...fence, run: { ...fence.run, gold } });

describe("a removal that ends the shop's visit", () => {
  it("says so where nothing would be left to pay for, and only there", () => {
    const o = observe(game, fence);
    if (o.screen.view !== "fence") throw new Error("the fence frame is no shop");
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
