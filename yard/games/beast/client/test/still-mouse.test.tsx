// A card stays up under a mouse at rest while the cards beside it come and go: a browser says a leave of its own where the
// page has moved under the mouse, and that does not put the card down; the next move of the mouse elsewhere does.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/still-mouse.test.tsx

import { act, createElement } from "react";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";
import { openDocument } from "./small-dom.ts";

type Node = ReturnType<typeof openDocument>;
type Told = { readonly type: string; readonly pointerType: "mouse"; readonly clientX: number; readonly clientY: number; readonly movementX: number; readonly movementY: number; readonly relatedTarget: unknown };
const told = (type: string, x: number, y: number, by: number, to: unknown = {}): Told => ({ type, pointerType: "mouse", clientX: x, clientY: y, movementX: by, movementY: 0, relatedTarget: to });

let hand!: Node, hovers = true, goes: (() => Promise<void>) | undefined;
/** The card that is up, by its number, or null. */
const up = (): string | null => {
  const it = hand.having("data-up")[0];
  return it === undefined ? null : [it, ...it.having("data-card-uid")].map((x) => x.attributes.get("data-card-uid")).find((n) => n !== undefined) ?? "one with no number";
};
/** What React hears on the hand's place. */
const hears = (name: "onPointerMove" | "onPointerLeave", e: Told): Promise<void> => {
  const props = (hand as unknown as Record<string, Record<string, (e: Told) => void>>)[Object.keys(hand).find((k) => k.startsWith("__reactProps"))!]!;
  return act(async () => props[name]!(e));
};
const page = new EventTarget(), frames: (() => void)[] = [];
/** What the page hears of it, and the frame after it. */
const elsewhere = ({ type, ...e }: Told): Promise<void> => act(async () => { page.dispatchEvent(Object.assign(new Event(type), e)); for (const f of frames.splice(0)) f(); });

beforeAll(async () => {
  const at = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(client.frames.scripted(null).find((f) => f.id === "fight-hand-7")!.save) as Shape["state"]);
  store.settleNow();
  const root = openDocument();
  Object.defineProperties(Object.getPrototypeOf(root), {
    closest: { value: () => null }, querySelector: { value: () => null }, querySelectorAll: { value: () => [] }, contains: { value: () => false },
    matches: { value: (q: string) => q === ":hover" && hovers },
    getBoundingClientRect: { value: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 }) },
  });
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => frames.push(f));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => void (frames[n - 1] = () => {}));
  const { createRoot } = await import("react-dom/client");
  const drawn = createRoot(root as never);
  await act(async () => drawn.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box })))));
  hand = root.having("data-zone").find((z) => z.attributes.get("data-zone") === "hand")!;
  goes = () => act(async () => drawn.unmount());
}, 120_000);
afterAll(async () => {
  await goes?.();
  vi.unstubAllGlobals();
});

it("keeps the card up under a mouse at rest, and lets it down as the mouse goes", async () => {
  const x = 864, y = 860;
  expect([hand.having("data-card-uid").length, up()]).toEqual([7, null]);
  await hears("onPointerMove", told("pointermove", x, y, 4));
  const card = up();
  expect(card).not.toBeNull();
  // A card is drawn: its place glides from under the mouse, which is not on the hand for a moment.
  hovers = false;
  await hears("onPointerLeave", told("pointerleave", x, y, 0));
  expect(up()).toBe(card);
  await elsewhere(told("pointermove", x + 3, y - 300, 3));
  expect(up()).toBeNull();

  hovers = true;
  await hears("onPointerMove", told("pointermove", x, y, -3));
  expect(up()).toBe(card);
  await hears("onPointerLeave", told("pointerleave", x, 940, 0, null));
  expect(up(), "gone out of the window").toBeNull();
});
