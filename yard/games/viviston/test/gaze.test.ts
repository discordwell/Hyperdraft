import { afterEach, describe, expect, it } from "vitest";
import type { Sees } from "../client/ship.ts";
import type { AtWork, Kind, Look, Now } from "../look/gaze.ts";
import { Gaze, atWork } from "../look/gaze.ts";

const KINDS: readonly Kind[] = ["side", "watch", "watch", "watch", "watch", "arm", "arm"], SIDE = 0, WATCH = [1, 2, 3, 4], ARM = [5, 6] as const;
const EYES = [{ x: 960, y: 700, wide: 60 }, { x: 350, y: 650, wide: 30 }, { x: 550, y: 650, wide: 30 }, { x: 750, y: 650, wide: 30 }, { x: 950, y: 650, wide: 30 }, { x: 300, y: 500, wide: 25 }, { x: 600, y: 500, wide: 25 }];
/** Lets so many seconds go by, 50 pictures in each, and gives what is seen in every one of them. */
const goes = (gaze: Gaze, from: number, secs: number, what: Partial<Now> = {}): Look[][] => Array.from({ length: secs * 50 }, (_, i) => gaze.step({ t: from + i / 50, eyes: EYES, sees: null, pointer: null, ...what }).map((q) => ({ ...q })));
/** How much is seen of each eye in the last second, a blink left out: one takes half a second. */
const awake = (seen: readonly Look[][], which: readonly number[] = [SIDE, ...WATCH]): number[] => which.map((i) => Math.max(...seen.slice(-50).map((s) => s[i]!.open)));
const fight = (ships: Sees["ships"] = []): Partial<Now> => ({ sees: { near: null, ships, all: null } });
const arm = (id: string, x: number, more: Partial<AtWork> = {}): AtWork => ({ id, root: { x, y: 480 }, palm: { x: x - 200, y: 200 }, on: null, limp: 0, tired: 0, ...more });
const rib = { x: 700, y: 900 };
afterEach(() => { atWork.arms = []; });

describe("her eyes", () => {
  it("watch each ship from the one nearest to it, the next to strike first, and one that has no ship stays as it is", () => {
    const seen = goes(new Gaze(KINDS, false), 1, 6, fight([{ id: "a", at: { x: 1100, y: 150 }, onto: rib }, { id: "b", at: { x: 1000, y: 150 } }, { id: "c", at: { x: 100, y: 150 } }])).at(-1)!;
    expect(seen[4]!.x).toBeGreaterThan(0.1); expect(seen[3]!.x).toBeGreaterThan(0.2); expect(seen[1]!.x).toBeLessThan(-0.2); expect(seen[2]).toMatchObject({ x: 0, y: 0 });
    expect(seen[4]!.light).toBeGreaterThan(seen[3]!.light);
  });
  it("see the rib a ship will hit once, and then stay on the ship", () => {
    const seen = goes(new Gaze(KINDS, false), 1, 30, fight([{ id: "a", at: { x: 750, y: 150 }, onto: rib }])).map((s) => s[3]!.y); expect(Math.max(...seen.slice(0, 150))).toBeGreaterThan(0.1); expect(Math.max(...seen.slice(200))).toBeLessThan(0);
  });
  it("turn to the pointer only where they are near to it", () => {
    const seen = goes(new Gaze(KINDS, false), 1, 5, { pointer: { x: 300, y: 300 } }).at(-1)!; for (const i of [SIDE, 1, 2, 3]) expect(seen[i]!.y).toBeLessThan(-0.1); expect(seen[4]).toMatchObject({ x: 0, y: 0 });
  });
  it("that have nothing new stay where they are", () => {
    const gaze = new Gaze(KINDS, false), then = goes(gaze, 1, 4, { pointer: { x: 200, y: 200 } }).at(-1)!, now = goes(gaze, 5, 6, { pointer: { x: 200, y: 200 } }).at(-1)!; for (const i of [SIDE, 1, 2, 3]) { expect(now[i]!.x).toBeLessThan(-0.1); expect(now[i]!.x).toBeCloseTo(then[i]!.x, 1); }
  });
  it("at the side of her head follows the hand that works, and stays on it when that rests", () => {
    const gaze = new Gaze(KINDS, false), pointer = { x: 1600, y: 700 }; atWork.arms = [arm("a", 310)]; expect(goes(gaze, 1, 3, { pointer }).at(-1)![SIDE]!.x).toBeGreaterThan(0.3);
    let last: Look | undefined; for (let i = 0; i < 100; i++) { atWork.arms = [arm("a", 310, { palm: { x: 110 + 4 * i, y: 200 } })]; last = gaze.step({ t: 4 + i / 50, eyes: EYES, sees: null, pointer })[SIDE]; } expect(last!.x).toBeLessThan(-0.2);
    expect(goes(gaze, 6, 3, { pointer }).at(-1)![SIDE]!.x).toBeLessThan(-0.2); expect(goes(gaze, 9, 4, { pointer: { x: 1600, y: 300 } }).at(-1)![SIDE]!.x).toBeGreaterThan(0.3);
  });
  it("are dim when it hurts, and after a heavy blow the nearest is dark", () => {
    const gaze = new Gaze(KINDS, false); goes(gaze, 1, 2, fight()); gaze.struck(3, { x: 560, y: 700 }, 14, EYES);
    const hurt = goes(gaze, 3, 0.6, fight()).at(-1)!; expect(hurt[2]!.open).toBeLessThan(0.05); expect(hurt[SIDE]!.open).toBeGreaterThan(0.2); expect(hurt[SIDE]!.open).toBeLessThan(0.45);
    expect(Math.min(...awake(goes(gaze, 3.6, 4, fight())))).toBeGreaterThan(0.55);
  });
  it("go dark one after the other when all is quiet, not in a fight, and come back when the pointer goes", () => {
    const quiet = new Gaze(KINDS, false, () => 0.37), open = goes(quiet, 1, 60).filter((_, i) => i % 50 === 0).map((s) => s.slice(0, 5).filter((q) => q.open > 0.2).length);
    expect(open[10]).toBe(5); expect(open.at(-1)).toBe(0); expect(new Set(open)).toEqual(new Set([5, 4, 3, 2, 1, 0]));
    expect(Math.min(...awake(goes(quiet, 61, 4, { pointer: { x: 500, y: 500 } })))).toBeGreaterThan(0.5);
    expect(Math.min(...awake(goes(new Gaze(KINDS, false), 1, 60, fight())))).toBeGreaterThan(0.5);
  });
  it("go dark when she has died, the great one last", () => {
    const gaze = new Gaze(KINDS, false); goes(gaze, 1, 1); gaze.dies(2, false); const seen = goes(gaze, 2, 14), dark = [SIDE, ...WATCH].map((i) => seen.findIndex((s) => s[i]!.open < 0.1)); expect(Math.min(...dark)).toBeGreaterThan(0); expect(dark[SIDE]).toBe(Math.max(...dark));
  });
  it("blink one at a time", () => {
    const seen = goes(new Gaze(KINDS, false), 1, 120, fight()); expect(Math.max(...seen.map((s) => s.slice(0, 5).filter((q) => q.open < 0.2).length))).toBe(1);
  });
  it("of an arm look at what it holds, and are dark when it is gone or spent", () => {
    const gaze = new Gaze(KINDS, false), box = { x: 900, y: 700, r: 20 }; atWork.arms = [arm("a", 310), arm("b", 590, { on: box })]; const both = goes(gaze, 1, 3); expect(both.at(-1)![ARM[0]]!.x).toBeLessThan(-0.3); expect(both.at(-1)![ARM[1]]!.x).toBeGreaterThan(0.3); expect(Math.min(...awake(both, ARM))).toBeGreaterThan(0.5);
    // The eye of one that is gone does not take up the arm beside it.
    atWork.arms = [arm("b", 590, { on: box })]; const gone = goes(gaze, 4, 4); expect(gone.at(-1)![ARM[0]]!.open).toBeLessThan(0.02); expect(awake(gone, [ARM[1]])[0]).toBeGreaterThan(0.5);
    // Nor does one that stands at an empty root, however few arms there are.
    const other = new Gaze(KINDS, false); expect(goes(other, 1, 3).at(-1)![ARM[0]]!.open).toBeLessThan(0.02);
    atWork.arms = [arm("b", 590, { limp: 1 })]; expect(goes(gaze, 8, 4).at(-1)![ARM[1]]!.open).toBeLessThan(0.02);
  });
});
