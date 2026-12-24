// A card stays up under a mouse at rest while the cards beside it come and go: a browser says a leave of its own where the
// page has moved under the mouse, and that does not put the card down; the next move of the mouse elsewhere does.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/still-mouse.test.tsx

import { act, createElement } from "react";
import { expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

type Told = { readonly pointerType: "mouse"; readonly type: string; readonly clientX: number; readonly clientY: number; readonly movementX: number; readonly movementY: number; readonly relatedTarget: unknown; readonly target: unknown; readonly currentTarget: unknown };
type Knot = { readonly attrs: ReadonlyMap<string, string>; readonly style: Readonly<Record<string, unknown>>; readonly all: () => readonly Knot[] };

it("keeps the card up under a mouse at rest, and lets it down as the mouse goes", async () => {
  const at = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(client.frames.scripted(null).find((f) => f.id === "fight")!.save) as Shape["state"]);
  store.settleNow();
  // The small page of `mounted` has no canvas to paint on.
  await mounted(createElement("p"));
  Object.assign(Object.getPrototypeOf(document.body) as object, { getContext: () => null });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: at.box }, createElement(Page, { box: at.box }))));

  const hand = (document.body as unknown as Knot).all().find((k) => k.attrs.get("data-zone") === "hand")!;
  const cards = (): readonly Knot[] => hand.all().filter((k) => k.attrs.has("data-hand-card"));
  /** The card that is up, by its number, or null. */
  const up = (): string | null => cards().find((k) => k.attrs.has("data-raised"))?.attrs.get("data-hand-card") ?? null;
  // Nothing has a size here: what is across the page is across the row.
  const told = (type: string, x: number, y: number, by: number, to: unknown = {}): Told => ({ type, pointerType: "mouse", clientX: x, clientY: y, movementX: by, movementY: 0, relatedTarget: to, target: document.body, currentTarget: { contains: () => true } });
  const hears = (name: "onPointerMove" | "onPointerLeave", e: Told): Promise<void> => {
    const props = (hand as unknown as Record<string, Record<string, (e: Told) => void>>)[Object.keys(hand).find((k) => k.startsWith("__reactProps"))!]!;
    return act(async () => props[name]!(e));
  };

  const third = cards()[2]!, x = Number.parseFloat(String(third.style["left"])) + 40, own = third.attrs.get("data-hand-card");
  expect([cards().length, up()]).toEqual([6, null]);
  await hears("onPointerMove", told("pointermove", x, 60, 4));
  expect(up()).toBe(own);
  // A card is drawn: its place glides from under the mouse, which is not on the hand for a moment.
  await hears("onPointerLeave", told("pointerleave", x, 60, 0));
  expect(up()).toBe(own);
  await page.tells("pointermove", told("pointermove", x + 3, 0, 3));
  expect(up()).toBeNull();

  await hears("onPointerMove", told("pointermove", x, 60, -3));
  expect(up()).toBe(own);
  await hears("onPointerLeave", told("pointerleave", x, 940, 0, null));
  expect(up(), "gone out of the window").toBeNull();
}, 120_000);
