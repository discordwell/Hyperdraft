// Her arms move her cargo (`look/lift.ts`): what is seen of it at any moment.
import { expect, it } from "vitest";
import { lasts, lift, type Way } from "../look/lift.ts";

const end = (x: number, y: number): Way["from"] => ({ x, y, out: { x, y: y - 24 } });
const ways: readonly (readonly [string, Way])[] = [
  ["from above into a bay", { from: end(430, 60), to: end(400, 700), high: 48, before: { x: 380, y: 300 }, after: { x: 380, y: 300 } }],
  ["from one bay into another", { from: end(300, 700), to: end(900, 640), high: 48, over: 420, before: { x: 380, y: 300 }, after: { x: 380, y: 300 } }],
];
it.each(ways)("a container that goes %s begins where it stood, never leaps, is in her hand all the way and stands where it is to be", (_, way) => {
  const { stands, all } = lasts(way), steps = Array.from({ length: 401 }, (_, i) => lift(way, (all * i) / 400)), far = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);
  expect(far(steps[0]!.box, way.from)).toBe(0);
  expect(far(steps.at(-1)!.box, way.to)).toBe(0);
  expect(far(steps[0]!.hand, way.before)).toBeLessThan(1);
  expect(far(steps.at(-1)!.hand, way.after)).toBeLessThan(1);
  steps.forEach((now, i) => {
    const old = steps[i - 1]; if (old === undefined) return;
    expect(far(now.box, old.box)).toBeLessThan(0.6 * way.high);
    expect(far(now.hand, old.hand)).toBeLessThan(0.6 * way.high);
    if (now.up > 0) expect(far(now.hand, now.box)).toBeLessThan(0.65 * way.high);
    if (way.over !== undefined && Math.abs(now.box.x - way.from.x) > way.high && Math.abs(now.box.x - way.to.x) > way.high) expect(now.box.y).toBeLessThan(way.over + 0.5 * way.high);
  });
  expect(steps.filter((q) => q.stands).length).toBeGreaterThan(0);
  expect(lift(way, stands - 0.2).stands).toBe(false);
  expect([lift(way, stands).stands, lift(way, all - 0.01).done, lift(way, all).done]).toEqual([true, false, true]);
});
