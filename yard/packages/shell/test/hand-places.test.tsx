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
import { byPlace, placeIds, placesOf, seated, spotsAt } from "../src/ui/hand/places.ts";
import { KeptRow } from "../src/ui/hand/use-row.ts";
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
  it("leaves a card's place empty as it goes, and gives the first empty one to a card that comes, then one at the end", () => {
    expect(through([1, 2, 3, 4, 5], [1, 3, 4, 5], [1, 3, 5], [1, 3, 5, 6], [1, 3, 5, 6, 7], [1, 3, 5, 6, 7, 8])).toEqual(["1 2 3 4 5", "1 - 3 4 5", "1 - 3 - 5", "1 6 3 - 5", "1 6 3 7 5", "1 6 3 7 5 8"]);
  });

  it("gives a card that comes back its own place while that is empty, else the first that is", () => {
    expect(through([1, 2, 3, 4], [1, 3, 4], [1, 3], [1, 3, 4])).toEqual(["1 2 3 4", "1 - 3 4", "1 - 3 -", "1 - 3 4"]);
    expect(through([1, 2, 3], [1, 3], [1, 3, 9], [1, 9], [1, 9, 2])).toEqual(["1 2 3", "1 - 3", "1 9 3", "1 9 -", "1 9 2"]);
  });

  it("stands as it stood when a step is taken back, whoever came in the meantime", () => {
    expect(through([1, 2, 3, 4], [1, 2, 4], [1, 4], [1, 4, 8, 9], [1, 2, 4]).at(-1)).toBe("1 2 - 4");
    expect(through([1, 2, 3, 4], [1, 3, 4], [1, 3], [1, 3, 8, 9], [1, 3, 4]).at(-1)).toBe("1 - 3 4");
  });

  it("is laid anew with each turn, in the hand's own order", () => {
    const first = seated(seated(null, "1", [1, 2, 3]), "1", [1, 3]);
    const next = seated(first, "2", [3, 1]);
    expect([next.whose, next.nth]).toEqual([[3, 1], first.nth + 1]);
    expect(seated(next, "2", [3, 1])).toBe(next);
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
      const all = drawn(uids, { spots, keeps: { nth: 1, at: uids.map((_, i) => i) } });
      const left = uids.filter((uid) => uid !== 3), at = left.map((uid) => uid - 1);
      const html = drawn(left, { spots, keeps: { nth: 1, at } });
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
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { up: null, onUp: (uid) => void picked.push(uid), row, spots: layHand(5, row.w, LAY), table: { rect: { x: 0, y: 0, w: 900, h: 560 }, says: "the table" }, cards: uids.map((uid) => ({ uid, face: face(uid), ways })), keeps: { nth: 1, at: uids.map((uid) => uid - 1) } })));
    const press = (key: string): boolean => handKey({ key, target: null } as never);
    await page.after(() => expect([press("4"), press("3"), press("5"), press("6")]).toEqual([true, false, true, false]));
    expect(picked).toEqual([4, 5]);
  });

  it("is drawn as any other while all its places are taken", () => {
    const uids = [1, 2, 3, 4, 5];
    expect(drawn(uids, { keeps: { nth: 1, at: [0, 1, 2, 3, 4] } })).toBe(drawn(uids, {}));
  });

  it("shows more of a card that lay under the one that is gone", () => {
    const spots = layHand(9, row.w, LAY);
    const seen = spotsAt(spots, [0, 1, 3, 4, 5, 6, 7]);
    expect(seen[0]).toBe(spots[0]);
    expect(seen[1]!.inSight).toBe(Math.min(spots[1]!.w, spots[3]!.x - spots[1]!.x));
    expect(seen.at(-1)!.inSight).toBe(spots[7]!.w);
  });
});

describe("such a row under a resting pointer", () => {
  it("stays as it is while the card there is played and another is drawn, and reads whoever stands there", () => {
    const spots = layHand(5, row.w, LAY), ids = placeIds(1, 5), keeps = { room: { left: 0, right: row.w }, wide: 224 };
    const kept = new KeptRow<(typeof spots)[number]>(() => {});
    const told = (hand: Seated) => {
      const at = placesOf(hand), laid = kept.lay(ids, spots, keeps);
      return byPlace({ row: laid, on: kept.on, x: kept.x, line: kept.line, under: (x) => kept.under(x), whose: (uid, x) => kept.whose(uid, x), reads: (uid, x, off) => kept.reads(uid, x, off), left: (now) => kept.left(now) }, ids, at.map((c) => c.uid), at.map((c) => c.at));
    };
    const full = seated(null, "1", [1, 2, 3, 4, 5]), x = spots[2]!.x + 30;
    told(full).reads(3, x);
    expect(told(full).on).toBe(3);
    const played = seated(full, "1", [1, 2, 4, 5]);
    expect([told(played).on, told(played).row.spots]).toEqual([null, spots]);
    expect(told(played).whose(4, x)).toBe(4);
    const drew = seated(played, "1", [1, 2, 4, 5, 6]);
    expect([told(drew).on, told(drew).row.spots]).toEqual([6, spots]);
    kept.stop();
  });
});
