// The shop on a phone, where its goods scroll and what a thing does may lie below the edge (a player, 2026-12-23): a hold on
// a jar said "Buy Quicklime, for 50 gold" and no more, and a press on the strip of a relic still in sight bought it unread.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import { ThingTile } from "../pages/offers.tsx";
import { showFirst } from "../pages/shop.tsx";

it("a thing's tip on a phone says what the thing does", () => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  const tile = createElement(ThingTile, { art: "jar/quicklime", name: "Quicklime", says: "Deal 12 damage to every foe.", k: null });
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: { form: "phone", scale: 1 } as never }, tile)));
  expect(page).toContain('data-tip-line="Deal 12 damage to every foe."');
});

it.each([["whole", 60, 200, false], ["cut by the lower edge", 250, 390, true], ["cut by the upper edge", -60, 80, true]] as const)("a press on a thing %s", (_, top, bottom, kept) => {
  const stopPropagation = vi.fn(), scrollIntoView = vi.fn();
  const one = { getBoundingClientRect: () => ({ top, bottom, height: bottom - top }), scrollIntoView };
  showFirst({ target: { closest: () => one }, currentTarget: { scrollHeight: 500, clientHeight: 290, getBoundingClientRect: () => ({ top: 0, bottom: 290 }) }, stopPropagation } as never);
  expect(stopPropagation).toHaveBeenCalledTimes(kept ? 1 : 0);
  expect(scrollIntoView).toHaveBeenCalledTimes(kept ? 1 : 0);
});
