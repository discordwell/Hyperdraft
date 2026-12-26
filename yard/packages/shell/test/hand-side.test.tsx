// The place beside the hand (src/ui/hand/side.ts). A ruling of the owner, 2026-12-25: "there were a place to the side of your
// hand you could drag the fable card to". The card in it is a card of the hand still, for the rules and for whoever plays it.

import { createElement, useState } from "react";
import { expect, it, vi } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { ActionKey, CardFace } from "../src/game.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { handKey } from "../src/ui/hand/now.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const row = { x: 0, y: 700, w: 700, h: 190 }, place = { x: 740, y: 700, w: 150, h: 190 }, table = { rect: { x: 0, y: 40, w: 900, h: 650 }, says: "the table" };
const LAY = { h: 186, w: 156, whole: 140 };
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;

/** A page with a hand of four, the third of which can't be played, and such a place. */
async function page() {
  const send = vi.fn(), snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [] };
  const store = { fx: { subscribe: () => () => {}, flying: () => false }, skin: { card: { band: () => "tall" }, fonts: { faces: {} } }, game: { words: { keywords: {} }, glyphs: {}, art: {} }, subscribe: () => () => {}, getSnapshot: () => snap, send };
  const Page = () => {
    const [up, setUp] = useState<number | null>(null), [holds, put] = useState<number | null>(null);
    const cards = [1, 2, 3, 4].map((uid) => ({ uid, face: face(uid), ways: uid === 3 ? [] : [{ key: `play:${uid}` as ActionKey, at: TABLE }], ...(uid === 3 ? { why: "It costs too much." } : {}) }));
    return createElement(Hand, {
      cards, up, onUp: setUp, row, spots: layHand(4, row.w, LAY), table, ghost: (_, press) => ({ x: press.x - LAY.w / 2, y: press.y - LAY.h / 2, w: LAY.w, h: LAY.h }),
      side: { name: "aside", says: "the place", rect: place, lay: (n) => layHand(n, row.w, LAY), holds, put, back: () => put(null), empty: "EMPTY", sign: "NEXT TURN" },
    });
  };
  const on = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page)));
  const lefts = (): readonly { readonly uid: string; readonly x: number }[] => on.of("div").flatMap((k) => (k["data-hand-card"] === undefined ? [] : [{ uid: k["data-hand-card"], x: Number(String(on.styleOf("data-hand-card", k["data-hand-card"])["left"]).replace("px", "")) }])).sort((a, b) => a.x - b.x);
  const pointer = (x: number, y: number, t: number) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, timeStamp: t, detail: 1 });
  return {
    send, says: on.says,
    /** The row from left to right, and who lies beside it. */
    lies: (): string => ((all) => `${all.filter((c) => c.x < row.w).map((c) => c.uid).join(" ")} | ${all.filter((c) => c.x >= row.w).map((c) => c.uid).join(" ")}`)(lefts()),
    key: (key: string, shiftKey = false) => on.after(() => void handKey({ key, shiftKey, target: null } as never)),
    /** This card is dragged to that point of the page. */
    drag: async (uid: number, x: number, y: number) => {
      const from = { x: lefts().find((c) => c.uid === String(uid))!.x + LAY.w / 2, y: 790 };
      await on.press("data-hand-card", String(uid), pointer(from.x, from.y, 1000));
      for (let i = 1; i <= 8; i++) await on.tells("pointermove", pointer(from.x + ((x - from.x) * i) / 8, from.y + ((y - from.y) * i) / 8, 1000 + 50 * i));
      await on.tells("pointerup", pointer(x, y, 1500));
    },
  };
}
const ASIDE = [815, 795] as const;

it("takes a card of the row, also one that can't be played, for the one that lies there, and gives it back", async () => {
  const p = await page();
  expect([p.lies(), p.says()]).toEqual(["1 2 3 4 | ", expect.stringContaining("EMPTY")]);
  await p.drag(3, ...ASIDE);
  expect([p.lies(), p.says()]).toEqual(["1 2 4 | 3", expect.not.stringContaining("EMPTY")]);
  await p.drag(1, ...ASIDE);
  expect(p.lies(), "they change places").toBe("3 2 4 | 1");
  await p.drag(1, 300, 790);
  expect(p.lies()).toBe("3 1 2 4 | ");
  // By the keys: past the row's end, and back.
  await p.key("4");
  await p.key("ArrowRight", true);
  expect(p.lies()).toBe("3 1 2 | 4");
  await p.key("4");
  await p.key("ArrowLeft", true);
  expect(p.lies()).toBe("3 1 2 4 | ");
  expect(p.send).not.toHaveBeenCalled();
});

it("holds a card that is played from there as from the row", async () => {
  const p = await page();
  await p.drag(2, ...ASIDE);
  await p.drag(2, 400, 300);
  expect(p.send.mock.calls).toEqual([[{ kind: "act", key: "play:2" }]]);
});
