// What a card wears while its picture is still to come, and how the picture comes (2026-12-23, as asked: "the ground with
// its sign, 120 ms in, the card's height never moves").

import { createElement } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Still } from "../../../../packages/shell/src/cinema/use-still.ts";
import type { CardFace, GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import { Card } from "../pictured.tsx";
import type { Shape } from "../shape.tsx";

const drawn = vi.hoisted(() => ({ still: "waiting" as Still, tell: new Set<() => void>() }));
vi.mock("../skin/site.tsx", async (real) => ({
  ...(await real<typeof import("../skin/site.tsx")>()),
  shots: { of: () => drawn.still, ask: (_: string, told: () => void) => (drawn.tell.add(told), () => drawn.tell.delete(told)) },
}));
beforeEach(() => void (drawn.still = "waiting"));

const face: CardFace = { uid: 1, id: "surprise", title: "Surprise", text: "Deal 6 damage.", kind: "attack", rarity: "common", art: null, glyph: "loud", cost: 1, upgraded: false };
const card = async () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Card, { face, w: 152, h: 212 })));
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
