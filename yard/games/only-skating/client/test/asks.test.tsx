// The price of a debt over the line (asks.tsx): what is lit in it, and what the pointer is told.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import type { DebtRun, Kind } from "../../mechanics/types.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { asksThen } from "../asks.tsx";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape } from "../shape.tsx";
import { edit, inHand, lineIn } from "../../test/helpers/fight.ts";
import { played } from "../would.ts";
import { blessingOfGod, lay, owing, plantHand } from "./pack.tsx";

/** What the pointer is told at the price of the oldest debt she owes, on a desk and on a phone, with a flip, a spin and a hand trick in the line, where `seen` has paid before. */
function told(seen: DebtRun["seen"], gods: readonly Kind[] = ["spin"]): readonly string[] {
  const state = lay(fightOf(game, fight("a1-first-boots"), STARTER, { act: 1, debt: (r) => ({ ...owing(r, gods.map(blessingOfGod)), seen: [...seen] }) }), ["ollie_flip", "ollie_180", "brace"], ["ollie_flip", "ollie_180", "brace"]);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return ([[1728, 934, Fight], [844, 390, PhoneFight]] as const).map(([w, h, page]) => {
    const b = boxFor({ w, h }, w < 1000 ? "phone" : "desk");
    if (!b.ok) throw new Error(`${w}x${h} has no box`);
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(page, { model: store.getSnapshot().model, send: () => undefined, box: b.box } as never)));
    const tag = /<span[^>]*data-asks=""[^>]*>/.exec(html)?.[0] ?? "";
    return /data-tip-line="([^"]*)"/.exec(tag)?.[1] ?? "";
  });
}

// Regression (2026-12-23, a stranger's first runs): three kinds had paid one debt, stood struck over the line for the rest
// of the fight and was gone in the next, and nothing on the page said why.
describe("the price of a debt, pointed at", () => {
  it("says why the short way no longer pays, and says nothing of it while it does", () => {
    for (const line of told([])) expect(line).toMatch(/Then the debt is gone/);
    for (const line of told(["hatTrick"])) expect(line).toMatch(/Three kinds in one line already paid a debt, and in Act 1 each way pays only once\.$/);
  });

  // Regression (2026-12-24, somebody's whole evening): two debts asked for four of every kind, Cannonball landed them, one
  // Bailiff left, and nothing had said that a trick pays for one debt only, nor which.
  it("with two owed says that a trick counts for one of them, and a card that lands by itself marks the one it pays", () => {
    for (const line of told([], ["spin", "flip"])) expect(line).toMatch(/ Each trick in your line counts for one debt\.$/);
    const two = plantHand(fightOf(game, fight("a3-first-play"), [...STARTER, "cannonball"], { act: 3, debt: (r) => owing(r, [blessingOfGod("spin"), blessingOfGod("flip")]) }), ["cannonball"]);
    const ready = edit(game, two, () => undefined);
    lineIn(game, ready).bar = { spin: 5, grind: 5, hands: 1, flip: 5 };
    const then = played(ready, `play:${inHand(game, ready, "cannonball")[0]!}`)!.debts;
    expect([asksThen(then, 1), Array.isArray(asksThen(then, 2)), asksThen(undefined, 1)]).toEqual(["paid", true, null]);
  });
});
