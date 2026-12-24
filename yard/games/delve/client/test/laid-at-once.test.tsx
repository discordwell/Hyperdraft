// A card just laid can be taken back or dragged on at once, and a double click that lays one does not take it back.
// Regression (`yard playable`, 2026-12-24): a card pressed within half a second of being laid stayed where it lay, all nine
// times in 113 presses of a mouse: its button counted as one that had just come up under a press meant for another.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/laid-at-once.test.tsx

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { Settling, wouldTake } from "../../../../packages/shell/src/ui/settle.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

type Knot = { readonly attrs: ReadonlyMap<string, string>; readonly all: () => readonly Knot[] };

/** The first fight on a page that stays, and the first card of its hand that a block takes. */
async function fight(form: "desk" | "phone") {
  const at = form === "desk" ? boxFor({ w: 1440, h: 900 }, "desk", client.fillsWindow) : boxFor({ w: 844, h: 390 }, "phone", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(client.frames.scripted(null).find((f) => f.id === "fight")!.save) as Shape["state"]);
  store.settleNow();
  // The small page of `mounted` has no canvas to paint on.
  await mounted(createElement("p"));
  Object.assign(Object.getPrototypeOf(document.body) as object, { getContext: () => null });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box }))));
  const lay = store.obs()!.legal.find((l) => l.action.t === "lay")!.action;
  if (lay.t !== "lay") throw new Error("no lay");
  return { page, store, card: lay.card, at: lay.at, row: () => store.obs()!.row.map((x) => [x.uid, x.at]), control: (key: string) => (document.body as unknown as Knot).all().find((k) => k.attrs.get("data-action-key") === key) };
}

it.each(["desk", "phone"] as const)("a card just laid takes a press at once, on a %s", async (form) => {
  const { page, store, card, at, control } = await fight(form);
  await page.after(() => (store.press(KEY.lay(card, at)), store.settleNow()));
  const settles = client.settleMs, laid = control(KEY.lift(card)) as unknown as Element, settling = new Settling((typeof settles === "object" ? settles[form] : settles)!);
  settling.came(laid, 1000);
  expect(wouldTake(settling, laid, 1200)).toBe(true);
}, 120_000);

it.each(["desk", "phone"] as const)("the second click of the double click that lays it does not take it back, on a %s", async (form) => {
  const { page, store, card, at, row, control } = await fight(form);
  await page.after(() => void store.send({ kind: "local", msg: { t: "aim", card } }));
  /** A click where the block is: first who listens on the window, then the page, unless one of them stopped it. */
  const click = async (key: string, timeStamp: number): Promise<void> => {
    let stopped = false;
    const e = { detail: 1, clientX: 300, clientY: 500, timeStamp, preventDefault: () => {}, stopImmediatePropagation: () => void (stopped = true) };
    await page.tells("click", e);
    if (stopped) return;
    await page.point("data-action-key", key);
    await page.click(e);
    await page.after(() => store.settleNow());
  };
  const now = performance.now();
  await click(KEY.lay(card, at), now);
  expect(row()).toEqual([[card, at]]);
  expect(control(KEY.lift(card))).toBeDefined();
  await click(KEY.lift(card), now + 150);
  expect(row(), "the second of the two").toEqual([[card, at]]);
  await click(KEY.lift(card), now + 900);
  // On a desk it goes with the mouse from there (hand-carried.test.tsx).
  if (form === "desk") expect([row(), drags.get()], "a press of its own").toMatchObject([[[card, at]], { uid: card, carried: true }]);
  else expect(row(), "a press of its own").toEqual([]);
  drags.set(null);
}, 120_000);
