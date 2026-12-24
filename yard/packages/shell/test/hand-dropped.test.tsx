// A card of the hand dropped quickly, in every game's hand: what the page told whoever let it go is what comes of it, and a
// card meant for a thing on the table is not spent on the open table round it.
//
// Regression (Last Train's tutorial, a player, 2026-12-24): a Brace taken by its head and let go after a third of a second,
// the mouse on an empty carriage, was played. Held so, a card's middle hangs under the mouse by half the card, which was the
// ground under the carriage, and that plays a Brace.

import { createElement, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionKey, CardFace, Point } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { drags } from "../src/ui/drag.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { handNow } from "../src/ui/hand/now.ts";
import type { HandCard, Place } from "../src/ui/hand/plays.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
  send: vi.fn(),
};
const face = { uid: 1, title: "Brace", text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false } as unknown as CardFace;
const row = { x: 0, y: 700, w: 900, h: 190 };
/** Three carriages side by side over the open ground: one that has a card, and two that take one. */
const CARS: readonly Place[] = [1, 2, 3].map((n) => ({ name: `car${n}`, rect: { x: 100 + 160 * n, y: 180, w: 160, h: 190 }, says: `carriage ${n}`, exact: true, near: 10, ...(n === 1 ? { shut: "FULL" } : {}) }));
const CARD: HandCard = { uid: 1, face, ways: [{ key: "play" as ActionKey, at: TABLE }, ...[2, 3].map((n) => ({ key: `lay:${n}` as ActionKey, at: `car${n}` }))] };
const SIZE = { w: 236, h: 224 };
/** Where on the card it is taken, in shares of it. */
const TAKEN = { "its head": [0.5, 0.05], "its middle": [0.5, 0.5], "its foot": [0.5, 0.95], "its left edge": [0.04, 0.4], "its right edge": [0.96, 0.4], "a corner": [0.95, 0.05] } as const;

beforeEach(() => void store.send.mockClear());

const pointer = ({ x, y }: Point, at: number) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, timeStamp: at, detail: 1 });

/** A page with that card in the hand, and a quick drag there: taken so, let go after 350 ms and `moves` moves with the mouse at `to`; what stood lit then, and what was sent. */
async function table() {
  let taken: readonly [number, number] = TAKEN["its middle"];
  const Page = () => {
    const [up, setUp] = useState<number | null>(null);
    return createElement(Hand, { cards: [CARD], up, onUp: setUp, row, spots: layHand(1, row.w, { h: 186, w: 156, whole: 140 }), table: { rect: { x: 0, y: 40, w: 900, h: 660 }, says: "the open ground" }, places: CARS, ghost: (_card, press) => ({ x: press.x - SIZE.w * taken[0], y: press.y - SIZE.h * taken[1], ...SIZE }) });
  };
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page)));
  return async (by: readonly [number, number], to: Point, moves: number): Promise<{ readonly lit: string | null; readonly sent: readonly string[] }> => {
    taken = by;
    store.send.mockClear();
    const from = { x: 450, y: 790 };
    await page.press("data-hand-card", "1", pointer(from, 1000));
    for (let i = 1; i <= moves; i++) await page.tells("pointermove", pointer({ x: from.x + ((to.x - from.x) * i) / moves, y: from.y + ((to.y - from.y) * i) / moves }, 1000 + (350 * i) / moves));
    const lit = handNow.get()?.over ?? null;
    await page.tells("pointerup", pointer(to, 1350));
    expect(drags.get()).toBeNull();
    return { lit, sent: store.send.mock.calls.map(([what]) => what.key as string) };
  };
}

describe("a card let go quickly", () => {
  it("with the mouse on a thing that takes it is never spent on the open table, wherever on it it was taken", async () => {
    const dropped = await table();
    for (const [by, taken] of Object.entries(TAKEN))
      for (const n of [2, 3])
        for (const [dx, dy] of [[0.5, 0.95], [0.5, 0.5], [0.5, 0.1], [0.1, 0.8], [0.9, 0.8]] as const)
          for (const moves of [1, 6]) {
            const { rect } = CARS[n - 1]!, to = { x: rect.x + rect.w * dx, y: rect.y + rect.h * dy };
            const { lit, sent } = await dropped(taken, to, moves);
            const at = `by ${by}, to ${dx}, ${dy} of carriage ${n} in ${moves} moves`;
            expect(["car2", "car3"], at).toContain(lit);
            // What was lit took it.
            expect(sent, at).toEqual([`lay:${lit!.slice(3)}`]);
          }
  });

  it("by its head goes to the carriage the mouse is on, and by an edge to the one its own middle is on", async () => {
    const dropped = await table();
    const [bed, next] = [2, 3].map((n) => ({ x: 180 + 160 * n, y: 350 })) as [Point, Point];
    expect(await dropped(TAKEN["its head"], bed, 8)).toEqual({ lit: "car2", sent: ["lay:2"] });
    expect(await dropped(TAKEN["its left edge"], bed, 8)).toEqual({ lit: "car3", sent: ["lay:3"] });
    // Past the last one its middle is on nothing.
    expect(await dropped(TAKEN["its left edge"], next, 8)).toEqual({ lit: "car3", sent: ["lay:3"] });
  });

  it("just off a thing that takes it goes there too, and clear of it to the table, from every grip", async () => {
    const dropped = await table();
    const under = (by: number): Point => ({ x: 500, y: 370 + by });
    for (const taken of [TAKEN["its head"], TAKEN["its middle"]]) {
      expect(await dropped(taken, under(8), 8)).toEqual({ lit: "car2", sent: ["lay:2"] });
      expect(await dropped(taken, under(60), 8)).toEqual({ lit: TABLE, sent: ["play"] });
    }
    for (const [by, taken] of Object.entries(TAKEN)) expect(await dropped(taken, { x: 500, y: 560 }, 8), by).toEqual({ lit: TABLE, sent: ["play"] });
  });

  // Regression (the same page, the same day): the mouse on an empty carriage and the card's middle over the full one beside it, it went home.
  it("with the mouse on one that takes it goes there, though its own middle hangs over a full one", async () => {
    const dropped = await table();
    expect(await dropped(TAKEN["its right edge"], { x: 500, y: 250 }, 8)).toEqual({ lit: "car2", sent: ["lay:2"] });
    expect(await dropped(TAKEN["its right edge"], { x: 500, y: 250 }, 1)).toEqual({ lit: "car2", sent: ["lay:2"] });
    expect(await dropped(TAKEN["its middle"], { x: 340, y: 250 }, 8), "both on the full one").toEqual({ lit: "car1", sent: [] });
  });

  it("with the mouse on one that is full goes home, and is not spent on the table beside it", async () => {
    const dropped = await table();
    expect(await dropped(TAKEN["its head"], { x: 340, y: 350 }, 8)).toEqual({ lit: "car1", sent: [] });
  });
});
