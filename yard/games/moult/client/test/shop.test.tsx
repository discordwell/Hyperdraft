// The shop on a phone, where its goods scroll and what a thing does may lie below the edge (a player, 2026-12-23): a hold on
// a jar said "Buy Burning Powder, for 50 gold" and no more, and one press bought a relic of 140 gold unread, twice.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { rollFenceStock } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { storageKey } from "../../../../packages/shell/src/game.ts";
import { type Form, boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { ThingEntry } from "../pages/prize.tsx";
import { COUNTER } from "../pages/stall.tsx";

it("a thing's tip on a phone says what the thing does", () => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  const tile = createElement(ThingEntry, { of: { id: "sinkers", name: "Lead Weights", says: "Deal 12 damage to every foe.", k: null }, gone: false, wide: 200, lines: 3 });
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: { form: "phone", scale: 1 } as never }, tile)));
  expect(page).toContain('data-tip-line="Deal 12 damage to every foe."');
});

/** The shop as a page of this size draws it: how many of its goods can be had, how many a press on the page buys, and how many a press shows. */
function shop(form: Form, size: { readonly w: number; readonly h: number }) {
  const storage = memoryStore(), store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.newRun("regular", { seed: 3, intro: false });
  const { state } = JSON.parse(storage.getItem(storageKey(client.ns, "save"))!) as { readonly state: Parameters<typeof store.loadFixture>[0] };
  const run = { ...state.run, gold: 999 };
  store.loadFixture({ ...state, run, screen: { screen: "fence", stock: rollFenceStock(game, run) } } as typeof state);
  const at = boxFor(size, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: at.box })));
  const said = (as: string): number => (page.match(new RegExp(`${as}="buy`, "g")) ?? []).length;
  return { can: store.getSnapshot().legal.filter((l) => (l.key as string).startsWith("buy")).length, buys: said("data-action-key"), shows: said("data-see"), page, w: at.box.size.w, h: at.box.size.h };
}

it("no first press on a phone buys: it shows what one is", () => {
  const { can, buys, shows } = shop("phone", { w: 844, h: 390 });
  expect(can).toBeGreaterThan(7);
  expect({ buys, shows }).toEqual({ buys: 0, shows: can });
});
it.each([{ w: 844, h: 390 }, { w: 667, h: 375 }])("at rest on a phone of $w by $h nothing on his board is cut off by the foot, which says how much lies there (a player, 2026-12-23)", (size) => {
  const { page, h } = shop("phone", size), tops = [...page.matchAll(/class="m-lies[^>]*?top:([\d.]+)px/g)].map((m) => Number(m[1]));
  expect(tops.length).toBeGreaterThan(2);
  expect(Math.min(...tops)).toBeGreaterThanOrEqual(h - COUNTER);
  expect(page).toContain(`aria-label="${tops.length} more below"`);
});
// The fifth card hung behind the tabs at the leaf's edge, with a sliver of it to press (2026-12-24).
it.each([{ w: 844, h: 390 }, { w: 740, h: 360 }, { w: 667, h: 375 }])("on a phone of $w by $h all that he sells hangs and lies on the leaf", (size) => {
  const { page, w } = shop("phone", size), at = [...page.matchAll(/class="m-(?:on-cord|lies)[^>]*?left:([\d.]+)px;width:([\d.]+)px/g)].map((m) => Number(m[1]) + Number(m[2]));
  expect(at.length).toBeGreaterThan(7);
  expect(Math.max(...at)).toBeLessThanOrEqual(w);
});
it("on a desk every one of the goods is read where it stands, and a press buys it", () => {
  const { can, buys, shows } = shop("desk", { w: 1728, h: 934 });
  expect({ buys, shows }).toEqual({ buys: can, shows: 0 });
});
