// The hand in the player's own order (src/ui/hand/order.ts). A ruling of the owner, 2026-12-25: "It would be good if you could
// reorder the cards in your hand". A card dragged along the row goes where it is let go, and the hand stays as he laid it
// whatever comes, goes or is taken back, over a page loaded anew too.

import { createElement, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { ActionKey, CardFace } from "../src/game.ts";
import type { HandProps } from "../src/ui/hand/Hand.tsx";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { handKey } from "../src/ui/hand/now.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const row = { x: 0, y: 700, w: 900, h: 190 }, table = { rect: { x: 0, y: 40, w: 900, h: 650 }, says: "the table" };
const LAY = { h: 186, w: 156, whole: 140 };
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;

/** A page with this hand, by the rules' order, on a device that has kept `kept`. */
async function page(first: readonly number[], kept: { is: string | null } = { is: null }, more: (hand: readonly number[]) => Partial<HandProps> = () => ({})) {
  let back = false, hand = first, draw = (): void => {};
  const send = vi.fn();
  const snap = () => ({ shell: { settings: { labels: false }, replayKind: "none", drawer: null, back }, legal: [], offered: [] });
  let now = snap();
  const store = {
    fx: { subscribe: () => () => {}, flying: () => false }, skin: { card: { band: () => "tall" }, fonts: { faces: {} } }, game: { words: { keywords: {} }, glyphs: {}, art: {} },
    subscribe: () => () => {}, getSnapshot: () => now, send, keepsHand: () => ({ fight: "the fight", read: () => kept.is, write: (is: string) => void (kept.is = is) }),
  };
  const Page = () => {
    const [up, setUp] = useState<number | null>(null), [, again] = useState(0);
    draw = () => again((n) => n + 1);
    // The third of them can't be played.
    const cards = hand.map((uid) => ({ uid, face: face(uid), ways: uid === 3 ? [] : [{ key: `play:${uid}` as ActionKey, at: TABLE }] }));
    return createElement(Hand, { cards, up, onUp: setUp, row, spots: layHand(hand.length, row.w, LAY), table, ghost: (_, press) => ({ x: press.x - LAY.w / 2, y: press.y - LAY.h / 2, w: LAY.w, h: LAY.h }), ...more(hand) });
  };
  const on = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page)));
  /** Whose cards stand in the row, where and how wide, from left to right. */
  const lie = () => on.of("div").flatMap((k) => {
    const uid = k["data-hand-card"];
    if (uid === undefined) return [];
    const style = on.styleOf("data-hand-card", uid), px = (of: string): number => Number.parseFloat(String(style[of]));
    return [{ uid, x: px("left"), w: px("width") }];
  }).sort((a, b) => a.x - b.x);
  /** Who stands in the row, from left to right. */
  const seen = (): string => lie().map((k) => k.uid).join(" ");
  const at = (n: number): number => ((s) => s.x + s.w / 2)(layHand(hand.length, row.w, LAY)[n]!);
  const pointer = (x: number, y: number, t: number) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, timeStamp: t, detail: 1 });
  return {
    lie, seen, send,
    away: on.away,
    key: (key: string, shiftKey = false) => on.after(() => void handKey({ key, shiftKey, target: null } as never)),
    /** The hand is another now; `undone`: by going back. */
    becomes: (next: readonly number[], undone = false) => on.after(() => {
      [hand, back] = [next, undone];
      now = snap();
      draw();
    }),
    /** The card in this place is dragged to that one, or `up` out of the row. */
    drag: async (from: number, to: number, up = false) => {
      const uid = seen().split(" ")[from]!, [a, b] = [at(from), at(to)];
      await on.press("data-hand-card", uid, pointer(a, 790, 1000));
      for (let i = 1; i <= 8; i++) await on.tells("pointermove", pointer(a + ((b - a) * i) / 8, 790 - (up ? 50 * i : 0), 1000 + 50 * i));
      await on.tells("pointerup", pointer(b, up ? 390 : 790, 1500));
    },
  };
}

describe("the hand in the player's order", () => {
  it("stays as he laid it through a play, a draw, an undo and a page loaded anew", async () => {
    const kept = { is: null }, p = await page([1, 2, 3, 4], kept);
    await p.drag(3, 0);
    expect(p.seen()).toBe("4 1 2 3");
    expect(p.send).not.toHaveBeenCalled();
    // One is played from between them, two are drawn, and all of that is taken back.
    await p.becomes([2, 3, 4]);
    expect(p.seen()).toBe("4 2 3");
    await p.becomes([2, 3, 4, 5, 6]);
    expect(p.seen()).toBe("4 2 3 5 6");
    await p.becomes([2, 3, 4], true);
    await p.becomes([1, 2, 3, 4], true);
    expect(p.seen()).toBe("4 1 2 3");
    // One that has gone through the piles is drawn as any other.
    await p.becomes([2, 3, 4]);
    await p.becomes([2, 3, 4, 1]);
    expect(p.seen()).toBe("4 2 3 1");
    await p.away();
    expect((await page([2, 3, 4, 1], kept)).seen()).toBe("4 2 3 1");
  });

  it("is laid in the row and played out of it, also by the keys, and a card that can't be played goes along it too", async () => {
    const p = await page([1, 2, 3, 4]);
    await p.drag(2, 0);
    expect(p.seen()).toBe("3 1 2 4");
    await p.drag(3, 1, true);
    expect(p.send.mock.calls).toEqual([[{ kind: "act", key: "play:4" }]]);
    expect(p.seen()).toBe("3 1 2 4");
    await p.key("2");
    await p.key("ArrowRight", true);
    expect(p.seen()).toBe("3 2 1 4");
  });

  it("is laid so where the cards keep their places for the turn, an empty one among them, and stays over a page loaded anew", async () => {
    const places = (nth: number, order: readonly number[], at: readonly number[]) => () => ({ spots: layHand(order.length, row.w, LAY), keeps: { nth, order, at } });
    // The second of four has been played, and its place stays.
    const kept = { is: null }, p = await page([1, 3, 4], kept, places(1, [0, 1, 2, 3], [0, 2, 3]));
    await p.key("1");
    await p.key("ArrowRight", true);
    await p.key("ArrowRight", true);
    expect(p.seen()).toBe("3 1 4");
    await p.away();
    // Regression (Put It Down, 2026-12-26): such a page counts its places anew, and put other cards into the places he had laid.
    expect((await page([1, 3, 4], kept, places(1, [0, 1, 2], [0, 1, 2]))).seen()).toBe("3 1 4");
  });

  // Regression (2026-12-26): a tab on Last Train's phone is as wide as its card's name, and a long name laid where a short
  // one stood was cut.
  it("leaves a card the width its name needs", async () => {
    const tabs = [{ x: 0, w: 60 }, { x: 64, w: 90 }, { x: 158, w: 75 }, { x: 237, w: 140 }].map((s) => ({ ...s, y: 0, h: 44, narrow: true, inSight: s.w, fits: true as const }));
    const p = await page([1, 2, 3, 4], undefined, () => ({ spots: tabs }));
    await p.key("4");
    await p.key("ArrowLeft", true);
    await p.key("ArrowLeft", true);
    expect(p.lie()).toEqual([{ uid: "1", x: 0, w: 60 }, { uid: "4", x: 64, w: 140 }, { uid: "2", x: 208, w: 90 }, { uid: "3", x: 302, w: 75 }]);
  });

  it("is the rules' where they read it", async () => {
    const p = await page([1, 2, 3, 4], undefined, () => ({ ordered: false }));
    await p.drag(0, 2);
    expect(p.seen()).toBe("1 2 3 4");
  });
});
