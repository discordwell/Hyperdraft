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
import { byPlace, joinRow, makeRoom, placeIds, placesOf, seated, spotsAt } from "../src/ui/hand/places.ts";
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

  it("leaves them all where they are when the cards drawn meanwhile are played too, and the hand is as it was", () => {
    expect(through([1, 2, 3], [1, 3], [1, 3, 8, 9], [1, 3, 8], [1, 3]).at(-1)).toBe("1 - 3 -");
  });

  it("knows which cards came together, one by one or at once, and not of those a turn begins with", () => {
    const beside = (...hands: readonly (readonly number[])[]) => hands.reduce<Seated | null>((was, hand) => seated(was, "a turn", hand), null)!.beside;
    expect(beside([], [1], [1, 2], [1, 2, 3])).toEqual([]);
    for (const hands of [[[1, 3, 8, 9, 10]], [[1, 3], [1, 3, 8], [1, 3, 8, 9], [1, 3, 8, 9, 10]]]) expect(beside([1, 2, 3], ...hands)).toEqual([1, 3]);
    expect(beside([1, 2, 3], [1, 3], [1, 3, 8], [1, 3], [1, 3, 9], [1, 3, 9, 10])).toEqual([1]);
    expect(beside([1, 2, 3], [1, 3], [1, 2, 3], [1, 2, 3, 9])).toEqual([null]);
    // Taken back and played again.
    expect(beside([1, 2, 3], [1, 3], [1, 3, 8], [1, 3, 8, 9], [1, 2, 3], [1, 3], [1, 3, 8], [1, 3, 8, 9, 10])).toEqual([1, 3]);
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

describe("room for one more place", () => {
  const spacing = { room: 900, gap: 0, apart: 10 };
  /** A row of `n` cards 156 wide from `from` on; `came`: the place whose card came with the new one. */
  const seats = (n: number, from: number, came = -1) => Array.from({ length: n }, (_, i) => ({ need: 60, wide: 156, x: from + i * 166, seen: i === came ? null : 156 }));
  const own = { need: 60, wide: 156, x: null, seen: null };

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

  it("is at the row's end, whole, where there is so much there", () => {
    expect(joinRow(seats(3, 204, 0), own, 1, spacing)).toMatchObject({ at: 3, strips: [204, 370, 536, 702].map((x) => ({ x, w: 156 })) });
  });

  it("is taken from both sides where nobody can stay, and each card still lies where one reaches for it", () => {
    const was = [0, 100, 200, 300, 400].map((x) => ({ need: 66, wide: 100, x, seen: 100 as number | null }));
    const tight = { room: 500, gap: 0, apart: 0 };
    for (const [came] of was.entries()) {
      const { at, strips } = joinRow(was.with(came, { ...was[came]!, seen: null }), { need: 66, wide: 100, x: null, seen: null }, came + 1, tight)!;
      const old = strips.toSpliced(at, 1);
      for (const [i, { x, w }] of old.entries()) {
        expect(w).toBeGreaterThanOrEqual(66);
        if (i === came) continue;
        expect(x).toBeLessThan(was[i]!.x + 50);
        expect(x + w).toBeGreaterThan(was[i]!.x + 50);
      }
      expect(strips.at(-1)!.x + strips.at(-1)!.w).toBeLessThanOrEqual(500);
    }
  });

  it("is nowhere where the others would go from under the hand that reaches for them", () => {
    const full = [0, 100, 200, 300, 400].map((x) => ({ need: 96, wide: 100, x, seen: 100 }));
    expect(joinRow(full, { need: 96, wide: 100, x: null, seen: null }, 5, { room: 500, gap: 0, apart: 0 })).toBeNull();
    expect(makeRoom(full, { room: 500, gap: 0, apart: 0 })).toEqual(full.map(({ x }) => ({ x, w: 100 })));
  });
});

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

  it("has a place that came in the turn its own key, wherever it stands", async () => {
    const picked: (number | null)[] = [];
    const uids = [1, 2, 3, 6, 4, 5], ways = [{ key: "play" as ActionKey, at: TABLE }];
    const laid = layHand(5, row.w, LAY), order = [0, 1, 2, 5, 3, 4], spots = laid.toSpliced(3, 0, { ...laid[2]!, x: laid[2]!.x + 78 });
    const props = { spots, cards: uids.map((uid) => ({ uid, face: face(uid), ways })), keeps: { nth: 1, order, at: [0, 1, 2, 3, 4, 5] } };
    setInputKind("keys", undefined);
    expect(keysIn(drawn(uids, props))).toEqual(["1", "2", "3", "6", "4", "5"]);
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { up: null, onUp: (uid) => void picked.push(uid), row, table: { rect: { x: 0, y: 0, w: 900, h: 560 }, says: "the table" }, ...props })));
    await page.after(() => ["4", "6", "3"].forEach((key) => handKey({ key, target: null } as never)));
    expect(picked).toEqual([4, 6, 3]);
  });

  it("is drawn as any other while all its places are taken", () => {
    const uids = [1, 2, 3, 4, 5];
    expect(drawn(uids, { keeps: { nth: 1, order: [0, 1, 2, 3, 4], at: [0, 1, 2, 3, 4] } })).toBe(drawn(uids, {}));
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
    const spots = layHand(5, row.w, LAY), ids = placeIds(1, [0, 1, 2, 3, 4]), keeps = { room: { left: 0, right: row.w }, wide: 224 };
    const kept = new KeptRow<(typeof spots)[number]>(() => {});
    const told = (hand: Seated) => {
      const at = placesOf(hand, [0, 1, 2, 3, 4]), laid = kept.lay(ids, spots, keeps, true);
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

  it("stands as it is laid when two share the place there, and reads the one under the pointer", () => {
    const spots = layHand(5, row.w, LAY), keeps = { room: { left: 0, right: row.w }, wide: 224 }, x = spots[2]!.x + spots[2]!.w - 20;
    const kept = new KeptRow<(typeof spots)[number]>(() => {});
    kept.lay(placeIds(1, [0, 1, 2, 3, 4]), spots, keeps, true);
    kept.reads(1002, x);
    const drew = spots.toSpliced(3, 0, { ...spots[2]!, x: spots[2]!.x + 78 });
    expect(kept.lay(placeIds(1, [0, 1, 2, 5, 3, 4]), drew, keeps, true).spots).toEqual(drew);
    expect([kept.on, kept.under(spots[3]!.x + 20)]).toEqual([1005, 1003]);
    kept.stop();
  });
});
