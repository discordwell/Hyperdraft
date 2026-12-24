// A card in the air that rests over a thing it can't go to says why in one line, before it is let go (2026-12-24, as
// asked: "Pointed at, it says why in one line").
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/points-at.test.tsx

import { act, createElement } from "react";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { refusals } from "../../../../packages/shell/src/ui/refused.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { DROP } from "../shape.tsx";
import { openDocument } from "./small-dom.ts";

// The Hall Monitor asks 12, and the Thousand Eyes, frightened by 20, ask 3.
const fight = foeFight(["monitor", { key: "eyes", fright: 20 }], ["pay_you_to_get_in", "duck"], { before: (es) => void (es.run.gold = 8) });
const [dear, takes] = fight.things as readonly number[], card = fight.hand[0] as unknown as number;
let goes: (() => Promise<void>) | undefined;
/** The card held over a place for as long as `ms`. */
const rests = (over: number | null, ms: number): Promise<void> =>
  act(async () => {
    drags.set({ uid: card, from: "hand", x: 700, y: 300, grab: { x: 0, y: 0 }, w: 120, h: 170, over: over === null ? null : DROP.thing(over), aims: true });
    await new Promise((r) => setTimeout(r, ms));
  });

beforeAll(async () => {
  const at = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(fight.s as Shape["state"]);
  store.settleNow();
  const root = openDocument(), page = new EventTarget();
  Object.defineProperties(Object.getPrototypeOf(root), {
    closest: { value: () => null }, querySelector: { value: () => null }, querySelectorAll: { value: () => [] }, contains: { value: () => false }, matches: { value: () => false },
    getBoundingClientRect: { value: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }) },
  });
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const { createRoot } = await import("react-dom/client");
  const drawn = createRoot(root as never);
  await act(async () => drawn.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box })))));
  goes = () => act(async () => drawn.unmount());
}, 120_000);
afterAll(async () => {
  drags.set(null);
  refusals.clear();
  await goes?.();
  vi.unstubAllGlobals();
});

it("says what the thing asks once the card rests over it, and nothing over one that takes it or as it goes by", async () => {
  await rests(null, 20);
  await rests(takes!, 400);
  await rests(dear!, 20);
  await rests(null, 400);
  expect(refusals.get()).toBeNull();
  await rests(dear!, 400);
  expect(refusals.get()?.why).toBe("It asks 12 prize money, and you have 8.");
});
