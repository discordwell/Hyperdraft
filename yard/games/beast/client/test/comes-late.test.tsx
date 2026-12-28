// What is on its way as a page wants it: a card's picture, and the room a fight is drawn in (KEPT.md B28).

import { createElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Still } from "../../../../packages/shell/src/cinema/use-still.ts";
import type { CardFace, GameShape } from "../../../../packages/shell/src/game.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { Card } from "../pictured.tsx";
import { storeAt } from "./page.tsx";

const { drawn, late, room } = vi.hoisted(() => {
  const drawn = { still: "waiting" as Still, tell: new Set<() => void>() }, room = { comes: () => {}, here: null as Promise<void> | null };
  room.here = new Promise((comes) => (room.comes = comes));
  return { drawn, room, late: { of: () => drawn.still, ask: (_: string, told: () => void) => (drawn.tell.add(told), () => drawn.tell.delete(told)) } };
});
vi.mock("../skin/site.tsx", async (real) => ({ ...(await real<typeof import("../skin/site.tsx")>()), shots: late, trophies: late }));
vi.mock("../skin/theatre.tsx", async () => (await room.here, {}));
beforeEach(() => void (drawn.still = "waiting"));
afterEach(() => void vi.useRealTimers());

const face: CardFace = { uid: 1, id: "surprise", title: "Surprise", text: "Deal 6 damage.", kind: "attack", rarity: "common", art: null, glyph: "loud", cost: 1, upgraded: false };
const comes = () => ((drawn.still = { url: "blob:surprise" }), drawn.tell.forEach((tell) => tell()));
async function card() {
  const page = await mounted(createElement(StoreContext.Provider, { value: storeAt(null) as unknown as Store<GameShape> }, createElement(Card, { face, w: 152, h: 212 })));
  const named = (name: string) => page.of("div").find((x) => String(x["class"]).split(" ").includes(name))!;
  /** The steps the window and the words were set at, which are what the window's height is. */
  const steps = () => ["data-fit-art", "data-fit-tall", "data-fit-text"].map((x) => named("card-text")[x]);
  return { page, says: (name: string) => named("card")[`style --picture-${name}`] || undefined, steps, pictures: () => page.of("img").map((i) => i["src"]) };
}

// As asked, 2026-12-23: "the ground with its sign, 120 ms in, the card's height never moves". Regression (Delve!, 2026-12-23):
// a card that already stood on the page kept its bare ground for as long as nothing else of it changed.
it("stands on its ground with its sign on it until the picture is there, which then comes in over them in the same window", async () => {
  const { page, says, steps, pictures } = await card(), was = steps();
  // Two pictures: the sign, and the ground under it.
  expect(says("under")).toMatch(/url\(.*url\(/);
  expect([says("waits"), says("came")]).toEqual([1, undefined]);
  await page.after(comes);
  expect(pictures()).toEqual(["blob:surprise"]);
  expect([says("waits"), says("came")]).toEqual([undefined, 1]);
  expect(says("under")).toBeDefined();
  expect(steps()).toEqual(was);
});

// Regression (filmed, 2026-12-24): the hand that flies away as a turn ends is a copy of it, and the fade began again in the copy.
it("wears nothing of its sign any more once the picture has faded in, so no copy of the card shows it", async () => {
  vi.useFakeTimers();
  const { page, says } = await card();
  await page.after(comes);
  expect(says("came")).toBe(1);
  await page.after(() => void vi.advanceTimersByTime(200));
  expect(["under", "waits", "came"].map(says)).toEqual([undefined, undefined, undefined]);
});

// As asked, 2026-12-25: on a slow line the page before a fight stands until its room is there, and no other page waits for it.
it("a fight comes with the room it is drawn in, and no other page waits for that", async () => {
  const needs = (page: string) => client.needs!(page, null, { model: null as never, box: null });
  // Where there is no 3D to be had the shell draws the fight itself.
  expect(needs("fight")).toBeNull();
  vi.stubGlobal("location", { search: "" });
  vi.stubGlobal("WebGL2RenderingContext", class {});
  for (const page of ["intro 0", "run", "reward:card", "over:scene"]) expect(needs(page), page).toBeNull();
  const waits = needs("fight");
  expect(waits).toBeInstanceOf(Promise);
  room.comes();
  await waits;
  expect(needs("fight")).toBeNull();
});
