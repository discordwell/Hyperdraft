// What the pages of the stops say, without drawing them.

import { expect, test, vi } from "vitest";
import { fading } from "../client/move/travels.ts";
import { piles } from "../client/face.ts";
import type { CardInDeck } from "../rules/types.ts";

// Her list of parts needs the kinds and not the drawing, which wants a browser.
vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));


test("equal parts lie as one, and apart where going home would leave something else", () => {
  const card = (uid: string, id: string, from: string): CardInDeck => ({ uid, id, level: 0, way: null, from });
  const deck = [card("a", "palm", "start"), card("b", "palm", "start"), card("c", "palm", "port"), card("d", "sling", "start")];
  expect(piles(deck).map((p) => [p.card.uid, p.n])).toEqual([["a", 3], ["d", 1]]);
  expect(piles(deck, (c) => c.from).map((p) => [p.card.uid, p.n])).toEqual([["a", 2], ["c", 1], ["d", 1]]);
});

// 2026-12-24: the sky of the page she left drifts for ever, and a browser throws when that is asked to finish: her way stopped in the middle, with the page still shifted.
test("what she leaves behind is ended only where it has an end", () => {
  const lasts = (endTime: number): Animation => ({ effect: { getComputedTiming: () => ({ endTime }) } }) as unknown as Animation, drifts = lasts(Infinity), fades = lasts(300);
  expect(fading({ getAnimations: () => [drifts, fades] })).toEqual([fades]);
});
