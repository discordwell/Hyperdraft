// A hand whose cards keep their places until the turn is over (src/ui/hand/places.ts, `HandProps.keeps`). Regression (a
// stranger's run, 2026-12-24): the hand closed up after a card was played, and another card was taken for the one that had
// stood there.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { setInputKind } from "../src/app/input.ts";
import type { HandProps } from "../src/ui/hand/Hand.tsx";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { handKey } from "../src/ui/hand/now.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import type { Seated } from "../src/ui/hand/places.ts";
import { joinRow, seated } from "../src/ui/hand/places.ts";
import { mounted } from "./mounted.ts";

/** Who stands in each place through these hands of one turn, "-" in an empty one. */
const through = (...hands: readonly (readonly number[])[]): string[] => {
  let now: Seated | null = null;
  return hands.map((hand) => {
    now = seated(now, "a turn", hand);
    return now.whose.map((uid) => (hand.includes(uid) ? String(uid) : "-")).join(" ");
  });
};

describe("whose each place is", () => {
  it("stands as it stood when a step is taken back, whoever came in the meantime", () => {
    expect(through([1, 2, 3, 4], [1, 2, 4], [1, 4], [1, 4, 8, 9], [1, 2, 4]).at(-1)).toBe("1 2 - 4");
    expect(through([1, 2, 3, 4], [1, 3, 4], [1, 3], [1, 3, 8, 9], [1, 3, 4]).at(-1)).toBe("1 - 3 4");
  });
});

describe("room for one more place", () => {
  /** A row of `n` cards 156 wide from `from` on; `came`: the place whose card came with the new one. */
  const seats = (n: number, from: number, came = -1) => Array.from({ length: n }, (_, i) => ({ need: 60, wide: 156, x: from + i * 166, seen: i === came ? null : 156 }));
  const own = { need: 60, wide: 156, x: null, seen: null }, spacing = { room: 900, gap: 0, apart: 10 };

  // Regression (a stranger's look, 2026-12-24): a card that drew two was played first, the second had a place at the end, and
  // the whole hand went aside for it: with the pointer where one had stood, the next came up.
  it.each([0, 1, 2, 3, 4])("is in the place of the one it came with, at %i, and nobody else moves", (came) => {
    const { at, strips } = joinRow(seats(5, 40, came), own, came + 1, spacing)!;
    expect(at).toBe(came + 1);
    expect(strips.toSpliced(came, 2)).toEqual(seats(5, 40).toSpliced(came, 1).map(({ x }) => ({ x, w: 156 })));
    const [first, second] = [strips[came]!, strips[came + 1]!];
    expect([first.x, second.x]).toEqual([40 + came * 166, first.x + first.w]);
    expect(Math.min(first.w, second.w)).toBeGreaterThan(80);
  });
});

const row = { x: 0, y: 600, w: 900, h: 190 };
const LAY = { h: 186, w: 156, whole: 140 };
const snap = { shell: { settings: { labels: false }, replayKind: "none" }, legal: [], offered: [] };
const store = { fx: { subscribe: () => () => {}, flying: () => false }, skin: { card: { band: () => "tall" }, fonts: { faces: {} } }, game: { words: { keywords: {} }, glyphs: {}, art: {} }, subscribe: () => () => {}, getSnapshot: () => snap };
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const drawn = (uids: readonly number[], more: Partial<HandProps>): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { up: null, onUp: () => {}, row, spots: layHand(uids.length, row.w, LAY), table: { rect: { x: 0, y: 0, w: 900, h: 560 }, says: "the table" }, cards: uids.map((uid) => ({ uid, face: face(uid), ways: [] })), ...more })));
const px = (style: string, name: string): number => Number(new RegExp(`(?:^|;)${name}:(-?[\\d.]+)px`).exec(style)![1]);
/** From where to where each card is seen, or answers a press (`data-place-of`), and the key each has. */
const read = (html: string, by: "data-hand-card" | "data-place-of") => [...html.matchAll(new RegExp(` ${by}="(\\d+)"[^>]*style="([^"]*)"`, "g"))].map((m) => [Number(m[1]), px(m[2]!, "left"), px(m[2]!, "width")]);
const keysIn = (html: string): readonly string[] => [...html.matchAll(/data-hand-key="(\d)"/g)].map((m) => m[1]!);

afterEach(() => setInputKind("mouse", undefined));

describe("the hand of such a game", () => {
  for (const n of [5, 9]) {
    it(`leaves the others of ${n} where they stood, each with its own key, and an empty place to nobody`, () => {
      setInputKind("keys", undefined);
      const spots = layHand(n, row.w, LAY), uids = spots.map((_, i) => i + 1);
      const all = drawn(uids, { spots, keeps: { nth: 1, order: uids.map((_, i) => i), at: uids.map((_, i) => i) } });
      const left = uids.filter((uid) => uid !== 3), at = left.map((uid) => uid - 1);
      const html = drawn(left, { spots, keeps: { nth: 1, order: uids.map((_, i) => i), at } });
      expect(read(html, "data-hand-card")).toEqual(read(all, "data-hand-card").filter(([uid]) => uid !== 3));
      expect(keysIn(html)).toEqual(keysIn(all).filter((k) => k !== "3"));
      // What of the empty place the card before it does not lie over is nobody's.
      const middle = (Math.max(spots[2]!.x, spots[1]!.x + spots[1]!.w) + spots[3]!.x) / 2;
      const on = (x: number) => read(html, "data-place-of").filter(([, from, w]) => x >= from! && x < from! + w!).map(([uid]) => uid);
      if (n === 5) expect(on(middle)).toEqual([]);
      for (const i of at) expect(on(spots[i]!.x + 20)).toEqual([i + 1]);
    });
  }

  it("hears a number key for the card in that place, and for nobody in an empty one", async () => {
    const picked: (number | null)[] = [];
    const uids = [1, 2, 4, 5], ways = [{ key: "play" as ActionKey, at: TABLE }];
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { up: null, onUp: (uid) => void picked.push(uid), row, spots: layHand(5, row.w, LAY), table: { rect: { x: 0, y: 0, w: 900, h: 560 }, says: "the table" }, cards: uids.map((uid) => ({ uid, face: face(uid), ways })), keeps: { nth: 1, order: [0, 1, 2, 3, 4], at: uids.map((uid) => uid - 1) } })));
    const press = (key: string): boolean => handKey({ key, target: null } as never);
    await page.after(() => expect([press("4"), press("3"), press("5"), press("6")]).toEqual([true, false, true, false]));
    expect(picked).toEqual([4, 5]);
  });
});
