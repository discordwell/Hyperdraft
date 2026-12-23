// The game on a phone held sideways (client/phone.ts): from the lowest page to the highest nothing one presses lies on another or is smaller
// than a finger, the landing ends where the hand begins, and what two people say who stand beside each other can both be read.

import { expect, test } from "vitest";
import type { MapFacts, Rect } from "../../../packages/shell/src/game.ts";
import { engine } from "../client/engine.ts";
import { phoneHigh, plan } from "../client/house.ts";
import { PHONE_BAR, TAP, laidRungs, onPage, phoneCut, phoneFight } from "../client/phone.ts";
import { TOP } from "../fight/beam.ts";
import { BODY, layIn } from "../fight/moves.ts";
import { talks } from "../fight/talks.ts";

const PAGES = [[712, 300], [740, 360], [844, 390], [932, 300], [712, 430], [932, 430]] as const;
const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
const within = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;

test.each(PAGES)("at %i by %i the hand, END TURN, UNDO and the piles are free of each other, and each is as large as a finger", (w, h) => {
  const { row, end, undo, piles, raised, foot, bed } = phoneFight({ w, h });
  const all = [row, end, undo, ...piles];
  for (const [i, a] of all.entries()) {
    expect(within(a, w, h)).toBe(true);
    expect(Math.min(a.w, a.h)).toBeGreaterThanOrEqual(TAP);
    for (const b of all.slice(i + 1)) expect(apart(a, b)).toBe(true);
  }
  expect(foot - raised.h).toBeGreaterThanOrEqual(0);
  expect(undo.y + undo.h).toBeLessThanOrEqual(bed);
});

test.each(PAGES)("at %i by %i the landing's floor is over the hand, and one who sits on a level piano has his number under the page's edge", (w, h) => {
  const { fit: { k, q }, rect, bed } = phoneFight({ w, h }), l = layIn(rect);
  expect(l.floor * k).toBeLessThan(bed - 40);
  expect(l.floor * k).toBeGreaterThan(PHONE_BAR + (BODY + 4 * l.u) * k);
  // A number is 24 px on the desk.
  expect(24 * k * q).toBeGreaterThanOrEqual(15);
  expect(l.x[0] * k).toBeGreaterThan(0);
  expect(l.x[1] * k).toBeLessThan(w);
});

test("a small thing of the landing is as large as a finger to touch, about its own middle", () => {
  expect(onPage({ x: 100, y: 100, w: 40, h: 20 }, 0.5)).toEqual({ x: 38, y: 33, w: 44, h: 44 });
  expect(onPage({ x: 100, y: 100, w: 400, h: 200 }, 0.5)).toEqual({ x: 50, y: 50, w: 200, h: 100 });
});

test.each(PAGES)("at %i by %i all the rungs of an end are laid out on the page", (w, h) => {
  for (const right of [false, true]) for (let n = 1; n <= TOP; n++) {
    const { x, y, w: wide, each } = laidRungs({ w, h }, n, right);
    expect(within({ x, y, w: wide, h: each * n }, w, h)).toBe(true);
    expect(each).toBeGreaterThanOrEqual(n < TOP - 1 ? TAP : 36);
  }
});

test.each(PAGES)("at %i by %i the keys and the board leave the bar free on each page", (_, h) => {
  for (const kind of ["plain", "found", "end", "trades", "cards"] as const) expect(((cut) => h - cut.keys - cut.board)(phoneCut(h, kind))).toBeGreaterThanOrEqual(PHONE_BAR);
});

test.each([712, 844, 932])("on a map %i wide each stop is as large as a finger, and none lies on another", (w) => {
  for (let seed = 1; seed <= 30; seed++) {
    const { stops } = engine.observe(engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh)).chart;
    const map: MapFacts = { at: null, kinds: {}, next: [], stops: stops.map(({ id, kind, row, col }) => ({ id, kind, row, col })), paths: stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)) };
    const p = plan(map, w, phoneHigh(map), true);
    expect(Math.min(p.sign.w, p.sign.h)).toBeGreaterThanOrEqual(TAP);
    const at = map.stops.map((s) => ({ x: p.at(s.id).x - p.sign.w / 2, y: p.at(s.id).y - p.sign.h / 2, w: p.sign.w, h: p.sign.h }));
    for (const [i, a] of at.entries()) for (const b of at.slice(i + 1)) expect(apart(a, b)).toBe(true);
  }
});

test("two who stand close and are both asked for their numbers say them beside each other", () => {
  const says = (uid: string, x: number, head: number) => ({ uid, x, head, w: 130, h: 60, from: 0, to: 1400 });
  const all = [says("a", 500, 300), says("b", 560, 310), says("c", 640, 305)], out = talks(all, 60, 1.6);
  const boxes = all.map((s) => ((t) => ({ x: s.x + t.aside - t.w / 2, y: s.head - t.up - t.h, w: t.w, h: t.h }))(out.get(s.uid)!));
  for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) expect(apart(a, b)).toBe(true);
});

test("three at one end, each asked for a long number in the little room beside the ladder, say it whole: one over the two others", () => {
  // As it came in a run on a window of 1440 by 800: the tall one stands between two boys.
  const says = (uid: string, x: number, head: number) => ({ uid, x, head, w: 114, h: 78, from: 1169, to: 1434 });
  const all = [says("boy", 1272, 262), says("man", 1326, 240), says("other", 1360, 262)], out = talks(all, 40);
  const boxes = all.map((s) => ((t) => ({ x: s.x + t.aside - t.w / 2, y: s.head - t.up - t.h - 8, w: t.w, h: t.h }))(out.get(s.uid)!));
  for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) expect(apart(a, b)).toBe(true);
  for (const b of boxes) expect(b.y >= 36 && b.x >= 1169 && b.x + b.w <= 1434).toBe(true);
});
