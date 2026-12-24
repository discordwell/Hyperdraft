// A card that needs a foe is aimed from its place (`HandCard.aims`, ui/AimLayer.tsx). The owner, 2026-12-24: it "stays in the
// hand, raised, where it was taken up", and one drawn arrow goes from it to the pointer; let go over a foe it is the blow,
// and anywhere else the card lies as before.
//
// Regression (a player's film, 2026-12-24): the card held over a foe was stood beside it, over no number, and so leapt from
// one side of the page to the other as the pointer went from foe to foe.
//
// The arrow is a plain one (the owner, 2026-12-24, of a rope: "the leash look is a bit too annoying"): its point is where the
// pointer is, and it takes hold of nothing.

import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import type { ActionKey, CardFace, Rect } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { AimLayer, arrowOf, besideArrow } from "../src/ui/AimLayer.tsx";
import { FINGER_UP, drags, heldAt, middleOf, pointerFor } from "../src/ui/drag.ts";
import type { HandProps } from "../src/ui/hand/Hand.tsx";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import type { HandCard } from "../src/ui/hand/plays.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none" }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
  send: vi.fn(),
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const row = { x: 0, y: 600, w: 700, h: 190 };
const FOES = [{ name: "left", rect: { x: 60, y: 200, w: 160, h: 200 } }, { name: "right", rect: { x: 460, y: 200, w: 160, h: 200 } }];
const PRESSED = { x: 350, y: 700 };

beforeEach(() => void store.send.mockClear());

/** A hand of three on a page with these foes, its second card taken up by a pointer that has gone to `at` by some steps. */
async function takenUp(how: { readonly aims?: boolean; readonly foes?: readonly (typeof FOES)[number][]; readonly by?: "mouse" | "touch"; readonly at?: { readonly x: number; readonly y: number }; /** The card whose face it comes down on. */ readonly face?: string } & Pick<HandProps, "carries" | "ghost"> = {}) {
  const { aims = true, foes = FOES, by = "mouse", at: pressed = PRESSED, face: on = "2", carries, ghost } = how;
  const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), aims, ways: foes.map((f) => ({ key: `play:${uid}:${f.name}` as ActionKey, at: f.name })) }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { ...(carries === undefined ? {} : { carries }), ...(ghost === undefined ? {} : { ghost }), cards, up: null, onUp: () => {}, row, spots: layHand(3, row.w, { h: 186, w: 156, whole: 140 }), table: { rect: { x: 0, y: 0, w: 700, h: 590 }, says: "the table" }, places: foes.map((f) => ({ ...f, says: f.name })) } as never)));
  const pointer = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: by, button: 0, buttons: 1, clientX: x, clientY: y, timeStamp: 100, ...more });
  await page.press("data-hand-card", on, pointer(pressed.x, pressed.y, { timeStamp: 0 }));
  /** Everything of the card that is seen: in its place, raised, and under the pointer. */
  const seen = () => JSON.stringify([page.styles("data-hand-card")[1], page.styles("data-raised"), page.styles("data-drag-ghost")].map((s) => JSON.stringify(s, (k, v) => (k === "" || /^\d+$/.test(k) || ["left", "top", "width", "height", "translate", "transform", "opacity"].includes(k) ? v : undefined))));
  return {
    page, seen,
    to: async (x: number, y: number) => {
      await page.tells("pointermove", pointer(x, y));
      const [arrow] = page.of("svg").filter((a) => a["data-arrow"] !== undefined);
      return { seen: seen(), arrow: arrow?.["data-arrow"], holds: arrow?.["data-holds"] !== undefined, head: drags.get() === null ? null : { x: drags.get()!.x, y: drags.get()!.y }, over: drags.get()?.over ?? null };
    },
    letGo: (x: number, y: number) => page.tells("pointerup", pointer(x, y, { buttons: 0, timeStamp: 1000 })),
  };
}

/** Across the page at the height of both foes, in steps of 20 px, there and back. */
const ACROSS = [...Array.from({ length: 34 }, (_, i) => 20 + 20 * i), ...Array.from({ length: 34 }, (_, i) => 680 - 20 * i)];

it("stands still while it is dragged over two foes, and its arrow says over which it is", async () => {
  const card = await takenUp();
  const steps = [];
  for (const x of ACROSS) steps.push(await card.to(x, 300));
  expect(new Set(steps.map((s) => s.seen)).size).toBe(1);
  expect(card.page.styles("data-drag-ghost")).toEqual([]);
  expect(new Set(steps.map((s) => s.arrow))).toEqual(new Set(["2"]));
  steps.forEach((s, i) => expect([ACROSS[i], s.holds]).toEqual([ACROSS[i], FOES.some((f) => ACROSS[i]! >= f.rect.x && ACROSS[i]! <= f.rect.x + f.rect.w)]));
  await card.letGo(20, 300);
  // The same film of a card that goes with the pointer does see it move.
  const carried = await takenUp({ aims: false });
  const went = new Set<string>();
  for (const x of ACROSS.slice(0, 6)) went.add((await carried.to(x, 300)).seen);
  expect(went.size).toBe(6);
  await carried.letGo(350, 700);
  await vi.waitFor(() => expect(drags.getBack()).toBeNull());
});

// Regression (a game's jar, 2026-12-24): it was carried as a card, with the cost 0 and half a name under it.
it("is drawn by the game while it is carried, where it is no card to look at", async () => {
  const jar = await takenUp({ aims: false, ghost: { w: 40, h: 60 }, carries: (card, w, h) => (card.uid === 2 ? createElement("i", { "data-jar": `${w}x${h}` }) : null) });
  const drawn = () => jar.page.of("i").map((i) => i["data-jar"]);
  expect(drawn()).toEqual([]);
  await jar.to(340, 300);
  expect([drawn(), jar.page.styles("data-drag-ghost").length]).toEqual([["40x60"], 1]);
  await jar.letGo(340, 300);
  await vi.waitFor(() => expect(drags.getBack()).toBeNull());
});

// Regression (2026-12-24): two quick moves along the hand and a press, with no drawing in between. The face of the card read
// first lay over its neighbour's place still, and that card was lifted.
it("is the card whose place the mouse is on as it presses, whichever face lies there; a finger's is the face it is on", async () => {
  for (const face of ["1", "2", "3"]) {
    const card = await takenUp({ face });
    expect([face, (await card.to(340, 300)).arrow]).toEqual([face, "2"]);
    await card.letGo(340, 300);
  }
  const finger = await takenUp({ face: "1", by: "touch" });
  expect((await finger.to(340, 300)).arrow).toBe("1");
  await finger.letGo(340, 300);
});

it("is the blow where it is let go over a foe, and no play anywhere else, though one foe stands alone", async () => {
  for (const foes of [FOES, FOES.slice(0, 1)]) {
    const open = await takenUp({ foes });
    await open.to(340, 300);
    await open.letGo(340, 300);
    expect(store.send).not.toHaveBeenCalled();
    // Nothing of it flies home: it never left.
    expect([drags.get(), drags.getBack()]).toEqual([null, null]);
    expect(open.page.of("svg").filter((a) => a["data-arrow"] !== undefined)).toEqual([]);
  }
  const card = await takenUp();
  await card.to(500, 300);
  await card.letGo(500, 300);
  expect(store.send.mock.calls).toEqual([[{ kind: "act", key: "play:2:right" }]]);
});

it("is aimed by a finger that stands under what it is for, or on it", async () => {
  const card = await takenUp({ by: "touch" });
  const under = await card.to(140, 440);
  expect(under).toMatchObject({ head: { x: 140, y: 440 - FINGER_UP }, over: "left", holds: true });
  // On its upper part the point stays on the foe, under the finger's own.
  const on = await card.to(140, 230);
  expect(on).toMatchObject({ over: "left", holds: true });
  expect(on.head!.y).toBeGreaterThanOrEqual(FOES[0]!.rect.y);
  expect(on.head!.y).toBeLessThanOrEqual(230);
  expect(await card.to(340, 440)).toMatchObject({ over: null, holds: false });
  await card.letGo(340, 440);
});

/** The numbers of a path, as points. */
const pointsOf = (d: string): readonly { readonly x: number; readonly y: number }[] => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
const FROM = { x: 400, y: 600 };

it("has its point where the pointer is, over a foe and over the ground alike", async () => {
  const card = await takenUp();
  for (const [x, y] of [[140, 300], [340, 300], [500, 380], [612, 90]] as const) {
    await card.to(x, y);
    const [edge] = card.page.of("path").filter((p) => p["data-edge"] !== undefined);
    const near = Math.min(...pointsOf(String(edge!["d"])).map((p) => Math.hypot(p.x - x, p.y - y)));
    expect([x, y, near < 0.02]).toEqual([x, y, true]);
  }
  await card.letGo(340, 300);
});

it("has its point where a place sends the card on to, and at the pointer over any other", async () => {
  const page = await mounted(createElement(AimLayer, { uid: 2, from: FROM, on: () => ({ x: 0, y: 0 }), sent: (over, at) => (over === "table" ? { x: at.x, y: 250 } : null), small: false }));
  for (const [over, y] of [["table", 250], ["left", 400], [null, 400]] as const) {
    await page.after(() => drags.set({ uid: 2, from: "hand", x: 300, y: 400, grab: { x: 0, y: 0 }, w: 120, h: 170, over, aims: true }));
    const [edge] = page.of("path").filter((p) => p["data-edge"] !== undefined);
    expect([over, Math.min(...pointsOf(String(edge!["d"])).map((p) => Math.hypot(p.x - 300, p.y - y))) < 0.02]).toEqual([over, true]);
  }
  await page.after(() => drags.set(null));
});

it("is seen over a place that takes the card, though that stands lower than the card's upper edge", async () => {
  const page = await mounted(createElement(AimLayer, { uid: 2, from: FROM, on: (over) => (over === "plate" ? { x: 100, y: 610 } : null), small: false }));
  for (const [over, y, seen] of [["plate", 625, "1"], ["plate", 590, "1"], [null, 625, "0"], [null, 582, "0.5"], [null, 400, "1"]] as const) {
    await page.after(() => drags.set({ uid: 2, from: "hand", x: 90, y, grab: { x: 0, y: 0 }, w: 120, h: 170, over, aims: true }));
    expect([over, y, page.styles("data-arrow")[0]!["opacity"]]).toEqual([over, y, seen]);
  }
  await page.after(() => drags.set(null));
});

// Regression (2026-12-24): drawn whole in an element of the page's, it ended in no head over a foe's sign, or over a small card
// the page showed at the place. The line lies under what the page says; its head, where the pointer is, never does.
it("has its head over everything, where the page has its line under its numbers", async () => {
  const Page = () => {
    const [under, setUnder] = useState<HTMLElement | null>(null);
    return createElement("div", {}, createElement("div", { ref: setUnder, "data-below": "" }), createElement("div", { "data-above": "" }, under !== null && createElement(AimLayer, { uid: 2, from: FROM, on: () => ({ x: 0, y: 0 }), small: false, under })));
  };
  const page = await mounted(createElement(Page));
  await page.after(() => drags.set({ uid: 2, from: "hand", x: 300, y: 400, grab: { x: 0, y: 0 }, w: 120, h: 170, over: "left", aims: true }));
  const svgs = page.of("svg"), [cut, ...drawn] = page.of("path").slice(-3).map((p) => String(p["d"]));
  expect(svgs.map((a) => [a["data-arrow"] !== undefined, a["data-arrow-head"] !== undefined])).toEqual([[true, false], [false, true]]);
  expect(page.styles("data-arrow-head")[0]).toMatchObject({ opacity: "1", color: "var(--focus)" });
  expect(drawn).toEqual([arrowOf(FROM, { x: 300, y: 400 }).edge, arrowOf(FROM, { x: 300, y: 400 }).shape]);
  // All of its head and none of the line but its end.
  const box = pointsOf(cut!), far = Math.max(...box.map((p) => Math.hypot(p.x - 300, p.y - 400)));
  expect([far > 28, far < 45]).toEqual([true, true]);
  await page.after(() => drags.set(null));
});

it("goes up out of its card and then over, across no other card of the hand, and turns smoothly as the pointer goes", () => {
  // Across the page over the card's edge, high and low: a step of 5 px turns the head by a few degrees, never over.
  for (const y of [60, 300, 500, 556]) {
    const all = Array.from({ length: 161 }, (_, i) => arrowOf(FROM, { x: 5 * i, y }));
    all.slice(1).forEach(({ turn: t }, i) => expect(Math.abs(Math.atan2(Math.sin(t - all[i]!.turn), Math.cos(t - all[i]!.turn)))).toBeLessThan(0.25));
    for (const { shape } of all) expect(Math.max(...pointsOf(shape).map((p) => p.y))).toBeLessThan(FROM.y + 3);
    // One bend: along its line it never turns back. (One 44 px high is too short to tell.)
    if (y < 550) for (const [i, { shape }] of all.entries()) {
      const round = pointsOf(shape), line = round.slice(0, 40).map((p, k) => ({ x: (p.x + round.at(-1 - k)!.x) / 2, y: (p.y + round.at(-1 - k)!.y) / 2 })), ways = line.slice(1).map((p, k) => Math.atan2(p.y - line[k]!.y, p.x - line[k]!.x));
      const bends = ways.slice(1).map((w, k) => Math.sin(w - ways[k]!)).filter((b) => Math.abs(b) > 0.01);
      expect([5 * i, y, new Set(bends.map(Math.sign)).size <= 1]).toEqual([5 * i, y, true]);
    }
  }
});

it("keeps what is said of the blow beside its point, clear of its line and head and on the page", () => {
  const wide = 1600, bad: string[] = [];
  for (const small of [false, true])
    for (const size of [{ w: 65, h: 36 }, { w: 124, h: 36 }])
      for (const from of [{ x: 200, y: 700 }, { x: 800, y: 700 }, { x: 1400, y: 700 }])
        for (let x = 10; x < wide; x += 30)
          for (let y = 52; y < 640; y += 30) {
            const at = besideArrow({ x, y }, size, wide), r = { x0: at.x - size.w / 2, x1: at.x + size.w / 2, y0: at.y - size.h / 2, y1: at.y + size.h / 2 };
            if (r.x0 < 0 || r.x1 > wide || r.y0 < 0) bad.push(`off the page at ${x},${y}`);
            if (pointsOf(arrowOf(from, { x, y }, small).edge).some((p) => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1)) bad.push(`${size.w} wide, from ${from.x} to ${x},${y}${small ? ", small" : ""}`);
          }
  expect({ bad: bad.length, some: bad.slice(0, 12) }).toEqual({ bad: 0, some: [] });
});

// Regression (a player's look by finger, 2026-12-24): under a finger the point stands near the upper edge of a foe, and the
// number over it stood on the signs over his head, which say what he will do.
it("keeps what is said of the blow inside the foe's mark and off the signs over it, beside the point, and lets it leap nowhere", () => {
  const wide = 844, bad: string[] = [];
  for (const size of [{ w: 52, h: 29 }, { w: 99, h: 29 }])
    for (const mark of [{ x: 9, y: 83, w: 146, h: 109 }, { x: 351, y: 201, w: 163, h: 107 }, { x: 514, y: 201, w: 162, h: 107 }, { x: 660, y: 201, w: 180, h: 107 }])
      for (const from of [80, 230, 520])
        for (let x = mark.x + 4; x < mark.x + mark.w; x += 12)
          for (let y = mark.y + mark.h, was: { readonly x: number; readonly y: number } | null = null; y >= mark.y; y--) {
            const at = besideArrow({ x, y }, size, wide, { mark, from }), say = `${size.w} wide, from ${from} to ${x},${y} of ${mark.x}`;
            if (at.y - size.h / 2 < mark.y) bad.push(`over the mark: ${say}`);
            if (at.x - size.w / 2 < 0 || at.x + size.w / 2 > wide) bad.push(`off the page: ${say}`);
            if (Math.abs(at.x - x) < size.w / 2 && Math.abs(at.y - y) < size.h / 2) bad.push(`on the point: ${say}`);
            if (was !== null && Math.hypot(at.x - was.x, at.y - was.y) > 6) bad.push(`a leap: ${say}`);
            was = at;
          }
  expect({ bad: bad.length, some: bad.slice(0, 12) }).toEqual({ bad: 0, some: [] });
});

// Regression (a player's look, 2026-12-24): "Click where it goes." stood on the health of the foe behind the card.
it("says what to do next with a card that is up beside the places of the table, and over them only for a game that lets it", () => {
  const hint = (foes: readonly { readonly name: string; readonly rect: Rect }[], hintClear = true) => {
    const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), aims: true, ways: foes.map((f) => ({ key: `play:${uid}:${f.name}` as ActionKey, at: f.name })) }));
    const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { cards, up: 2, onUp: () => {}, row, spots: layHand(3, row.w, { h: 186, w: 156, whole: 140 }), table: { rect: { x: 0, y: 0, w: 700, h: 590 }, says: "the table" }, places: foes.map((f) => ({ ...f, says: f.name })), hintClear } as never)));
    const style = /data-where-it-goes="" data-words="prompt" style="([^"]*)"/.exec(page)?.[1];
    const of = (k: string): number => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(style!)![1]);
    return style === undefined ? null : { x: of("left"), y: of("top"), w: of("width"), h: of("height") };
  };
  const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const free = hint(FOES)!;
  // A foe's plate where the words would stand, under one half of them, then under all of them.
  const plate = (x: number, w: number): Rect => ({ x, y: free.y - 100, w, h: 110 });
  const beside = { name: "beside", rect: plate(free.x - 60, 120) };
  const moved = hint([beside])!;
  expect(moved.x).toBeGreaterThan(free.x);
  expect(meets(moved, beside.rect)).toBe(false);
  const behind = [{ name: "behind", rect: plate(0, 700) }];
  expect(hint(behind)).toBeNull();
  expect(meets(hint(behind, false)!, behind[0]!.rect)).toBe(true);
});

// The owner, 2026-12-24, of whatever is picked up: "The thing's own middle decides the place, never the spot at which it was
// taken." Until then the pointer did, so a card taken by its foot had to be pushed past the place it covered.
it("goes, where it is carried, to what its own middle is over, wherever on it it was taken", async () => {
  const foe = FOES[0]!.rect;
  const on = { x: foe.x + foe.w / 2, y: foe.y + 10 };
  for (const by of [-60, 0, 60]) {
    const card = await takenUp({ aims: false, at: { x: PRESSED.x, y: PRESSED.y + by } });
    await card.to(PRESSED.x, 450);
    const held = drags.get()!;
    /** The card's middle brought there. */
    const brought = async (x: number, y: number) => { const p = pointerFor(held, { x, y }); return (await card.to(p.x, p.y)).over; };
    expect(await brought(on.x, on.y), `taken ${by} px along, its middle on the foe`).toBe("left");
    expect(await brought(on.x, on.y - 110), `taken ${by} px along, its middle well over the foe's head`).toBe(TABLE);
    await card.letGo(PRESSED.x, PRESSED.y);
  }
});

// A row of names on a phone: the card a finger takes from it hung beside the finger when the name was pressed near its end.
it("stands straight over the finger that took it by its name, and goes to what it covers", async () => {
  const foe = FOES[0]!.rect;
  for (const by of [-60, 0, 60]) {
    const card = await takenUp({ aims: false, by: "touch", ghost: (_, press) => ({ x: press.x - 44, y: press.y - 146, w: 88, h: 128 }), at: { x: PRESSED.x + by, y: PRESSED.y } });
    await card.to(foe.x + 80, 420);
    const held = drags.get()!, box = heldAt(held);
    expect(middleOf(box).x, `pressed ${by} px from the name's middle`).toBe(held.at!.x);
    expect(box.y + box.h, "its foot").toBeLessThan(held.at!.y);
    expect(held.over, "the finger under the foe, the card on it").toBe("left");
    await card.letGo(foe.x + 80, 420);
  }
});
