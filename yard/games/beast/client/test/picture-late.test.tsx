// What a card wears while its picture is still to come, and how the picture comes (2026-12-23, as asked: "the ground with
// its sign, 120 ms in, the card's height never moves").

import type { ReactElement } from "react";
import { createElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Still } from "../../../../packages/shell/src/cinema/use-still.ts";
import type { CardFace, GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { Card, SignUntil } from "../pictured.tsx";
import type { Shape } from "../shape.tsx";
import { TrophyPicture } from "../trophy-picture.tsx";

const { drawn, late } = vi.hoisted(() => {
  const drawn = { still: "waiting" as Still, tell: new Set<() => void>() };
  return { drawn, late: { of: () => drawn.still, ask: (_: string, told: () => void) => (drawn.tell.add(told), () => drawn.tell.delete(told)) } };
});
vi.mock("../skin/site.tsx", async (real) => ({
  ...(await real<typeof import("../skin/site.tsx")>()),
  shots: late,
  trophies: late,
}));
beforeEach(() => void (drawn.still = "waiting"));
afterEach(() => void vi.useRealTimers());

const face: CardFace = { uid: 1, id: "surprise", title: "Surprise", text: "Deal 6 damage.", kind: "attack", rarity: "common", art: null, glyph: "loud", cost: 1, upgraded: false };
const shown = (what: ReactElement) => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  return mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, what));
};
const card = async () => {
  const page = await shown(createElement(Card, { face, w: 152, h: 212 }));
  const named = (name: string) => page.of("div").find((x) => String(x["class"]).split(" ").includes(name))!;
  /** The steps the window and the words were set at, which are what the window's height is. */
  const steps = () => ["data-fit-art", "data-fit-tall", "data-fit-text"].map((x) => named("card-text")[x]);
  return { page, says: (name: string) => named("card")[`style --picture-${name}`], steps };
};

it("stands on its ground with its sign on it until the picture is there, which then comes in over them in the same window", async () => {
  const { page, says, steps } = await card(), was = steps();
  // Two pictures: the sign, and the ground under it.
  expect(says("under")?.match(/url\(/g)).toHaveLength(2);
  expect([says("waits"), says("came")]).toEqual([1, undefined]);
  await page.after(() => ((drawn.still = { url: "blob:surprise" }), drawn.tell.forEach((tell) => tell())));
  expect([says("waits") || undefined, says("came")]).toEqual([undefined, 1]);
  expect(says("under")).toBeDefined();
  expect(steps()).toEqual(was);
});

it("wears a picture that was there before it was shown at once", async () => {
  drawn.still = { url: "blob:surprise" };
  const { says } = await card();
  expect([says("under"), says("waits"), says("came")]).toEqual([undefined, undefined, undefined]);
});

// Regression (filmed, 2026-12-24): the hand that flies away as a turn ends is a copy of it, and the fade began again in the copy.
it("wears nothing of its sign any more once the picture has faded in, so no copy of the card shows it", async () => {
  vi.useFakeTimers();
  const { page, says } = await card();
  await page.after(() => ((drawn.still = { url: "blob:surprise" }), drawn.tell.forEach((tell) => tell())));
  expect(says("came")).toBe(1);
  await page.after(() => void vi.advanceTimersByTime(200));
  expect([says("under"), says("waits"), says("came")].map((x) => x || undefined)).toEqual([undefined, undefined, undefined]);
});

// Regression (seen on the page, 2026-12-24): in the shop seen through UNDO's list the trophies were black windows. "A card
// shows its ground and its sign until its picture is there, never black."
it("shows a trophy's sign in its window until its picture is there", async () => {
  const page = await shown(createElement(TrophyPicture, { relic: "beast_padlock", side: 100 }));
  expect(page.of("img").map((x) => x["data-art"])).toEqual(["relic/beast_padlock"]);
  await page.after(() => ((drawn.still = { url: "blob:padlock" }), drawn.tell.forEach((tell) => tell())));
  expect(page.of("img").map((x) => x["src"])).toEqual(["blob:padlock"]);
});

// Regression (filmed on a slow line, 2026-12-24): on a phone the first hand's pictures were bare ground for up to seven seconds.
it("shows a card's sign in the small window of a phone's hand too, until its picture is there", async () => {
  const page = await shown(createElement(SignUntil, { card: "beast_surprise", glyph: "scare", w: 60, h: 40 }));
  const signs = () => page.of("span").flatMap((x) => x["data-picture-sign"] ?? []);
  expect(signs()).toEqual(["scare"]);
  await page.after(() => ((drawn.still = { url: "blob:surprise" }), drawn.tell.forEach((tell) => tell())));
  expect(signs()).toEqual([]);
});
