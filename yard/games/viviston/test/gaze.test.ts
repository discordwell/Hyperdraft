import { describe, expect, it } from "vitest";
import type { Sees } from "../client/ship.ts";
import type { Look, Now } from "../look/gaze.ts";
import { Gaze, atWork } from "../look/gaze.ts";

const EYES = [{ x: 1000, y: 600, wide: 50 }, { x: 1080, y: 600, wide: 50 }, { x: 1160, y: 600, wide: 50 }, { x: 300, y: 500, wide: 25 }];
/** Lets so many seconds go by, 50 pictures in each, and gives what is seen in every one of them. */
const goes = (gaze: Gaze, from: number, secs: number, what: Partial<Now> = {}): Look[][] => Array.from({ length: secs * 50 }, (_, i) => gaze.step({ t: from + i / 50, eyes: EYES, sees: null, pointer: null, onHer: false, ...what }).map((q) => ({ ...q })));
/** How far each great eye is open at the end, a blink left out: one takes half a second. */
const awake = (seen: readonly Look[][]): number[] => [0, 1, 2].map((i) => Math.max(...seen.slice(-50).map((s) => s[i]!.up)));
const fight = (blows: Sees["blows"] = []): Partial<Now> => ({ sees: { near: null, blows, all: null } });
const rib = { x: 700, y: 700 };

describe("her eyes", () => {
  it("each take a ship of their own, and never cross", () => {
    const seen = goes(new Gaze(3, 1, false), 1, 6, fight([{ by: "a", from: { x: 1500, y: 150 }, to: rib }, { by: "b", from: { x: 300, y: 150 }, to: rib }, { by: "c", from: { x: 900, y: 150 }, to: rib }]));
    const right = [0, 1, 2].map((i) => Math.max(...seen.map((s) => s[i]!.x)));
    expect(right[0]).toBeLessThan(0.05); expect(right[2]).toBeGreaterThan(0.3); expect(right[1]).toBeLessThan(right[2]!);
    // Each looks at the rib too, that lies below.
    for (const i of [0, 1, 2]) expect(Math.max(...seen.map((s) => s[i]!.y))).toBeGreaterThan(0.12);
  });
  it("are narrow when it hurts, and after a heavy blow the nearest is shut", () => {
    const gaze = new Gaze(3, 1, false); goes(gaze, 1, 2, fight()); gaze.struck(3, { x: 700, y: 700 }, 14, EYES);
    const hurt = goes(gaze, 3, 0.6, fight()).at(-1)!; expect(hurt[0]!.up).toBeLessThan(0.05); expect(hurt[1]!.up).toBeGreaterThan(0.2); expect(hurt[1]!.up).toBeLessThan(0.45);
    expect(Math.min(...awake(goes(gaze, 3.6, 4, fight())))).toBeGreaterThan(0.55);
  });
  it("shut one after the other when all is quiet, not in a fight, and wake when the pointer goes", () => {
    const quiet = new Gaze(3, 0, false, () => 0.37), open = goes(quiet, 1, 60).filter((_, i) => i % 50 === 0).map((s) => s.slice(0, 3).filter((q) => q.up > 0.2).length);
    expect(open[10]).toBe(3); expect(open.at(-1)).toBe(0); expect(new Set(open)).toEqual(new Set([3, 2, 1, 0]));
    expect(Math.min(...awake(goes(quiet, 61, 4, { pointer: { x: 500, y: 500 } })))).toBeGreaterThan(0.5);
    expect(Math.min(...awake(goes(new Gaze(3, 0, false), 1, 60, fight())))).toBeGreaterThan(0.5);
  });
  it("shut when she has died, the last one long after the others", () => {
    const gaze = new Gaze(3, 1, false); goes(gaze, 1, 1); gaze.dies(2, false); const seen = goes(gaze, 2, 14), shut = [0, 1, 2].map((i) => seen.findIndex((s) => s[i]!.up < 0.1) / 50).sort((a, b) => a - b);
    expect(shut.every((t) => t > 0)).toBe(true); expect(shut[2]! - shut[1]!).toBeGreaterThan(2);
  });
  it("blink one at a time", () => {
    const seen = goes(new Gaze(3, 0, false), 1, 120, { ...fight(), pointer: null }); expect(Math.max(...seen.map((s) => s.slice(0, 3).filter((q) => q.up < 0.2).length))).toBe(1);
  });
  it("at the foot of an arm follow its hand, and are shut without one", () => {
    const gaze = new Gaze(3, 1, false); atWork.arms = [{ root: { x: 310, y: 480 }, palm: { x: 100, y: 200 } }]; const own = goes(gaze, 1, 3).at(-1)![3]!; expect(own.x).toBeLessThan(-0.3); expect(own.up).toBeGreaterThan(0.5);
    atWork.arms = []; expect(goes(gaze, 4, 4).at(-1)![3]!.up).toBeLessThan(0.02);
  });
});
