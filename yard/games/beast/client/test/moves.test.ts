// What moves in the rooms (skin/moves.ts), over a minute of each part of each room. Asked for so (2026-12-23): small and slow,
// and nothing that blinks faster than twice a second. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/moves.test.ts

import { describe, expect, it } from "vitest";
import { bounces, knocks, seldom, slides, type Kind, type Once, type Part, type Pose } from "../skin/moves.ts";
import { isQuiet, quietBut } from "../skin/quiet.ts";
import { ROOMS } from "../skin/rooms/index.ts";

const FPS = 60, FRAMES = 60 * FPS;
const parts: readonly (readonly [string, Part])[] = Object.entries(ROOMS).flatMap(([name, { moves }]) => moves.map((p, k) => [`${name} ${k}`, p] as const));

/** How fast the middle of any of its four sides goes at its fastest while it is seen, in the wall's px a second. */
function fastest({ w, h, hold = [w / 2, h / 2] }: Part, poses: readonly Pose[]): number {
  const sides = [[0, h / 2], [w, h / 2], [w / 2, 0], [w / 2, h]].map(([x, y]) => [x! - hold[0], y! - hold[1]] as const);
  const at = ({ turn = 0, open = 0, right = 0, down = 0, wide = 1, tall = 1 }: Pose): readonly (readonly [number, number])[] => sides.map(([x, y]) => { const u = x * wide * Math.cos(open), v = y * tall; return [right + u * Math.cos(turn) - v * Math.sin(turn), down + u * Math.sin(turn) + v * Math.cos(turn)] as const; });
  let most = 0;
  poses.forEach((p, k) => {
    const last = poses[k - 1];
    if (last === undefined || Math.min(p.seen ?? 1, last.seen ?? 1) < 0.03) return;
    const was = at(last);
    at(p).forEach(([x, y], n) => { most = Math.max(most, Math.hypot(x - was[n]![0], y - was[n]![1]) * FPS); });
  });
  return most;
}

/** How often in a second a part goes dark and comes back by more than a tenth of its light, at its busiest. */
function blinks(seen: readonly number[]): number {
  const most = Math.max(...seen), turns: number[] = [];
  let up = true, last = seen[0]!;
  seen.forEach((s, k) => {
    if (up ? s > last : s < last) last = s;
    else if (Math.abs(s - last) > most / 10) {
      if (!up) turns.push(k);
      up = !up;
      last = s;
    }
  });
  return Math.max(0, ...turns.map((k) => turns.filter((n) => n >= k && n < k + FPS).length));
}

describe("what moves in a room", () => {
  it.each(parts)("%s blinks no faster than twice a second, goes no faster than a creature, and is somewhere at every time", (_, part) => {
    const { w, h, does, falls = false } = part;
    if (does === undefined) return;
    const poses = Array.from({ length: FRAMES }, (_, k) => does(k / FPS));
    for (const p of poses) for (const v of Object.values(p)) expect(Number.isFinite(v)).toBe(true);
    expect(blinks(poses.map((p) => p.seen ?? 1))).toBeLessThanOrEqual(2);
    // All but what falls: a drop, which is small, and a ball.
    if (!falls && (w > 24 || h > 56)) expect(fastest(part, poses)).toBeLessThan(200);
  });
});

// Asked for so (2026-12-24): what moves with nobody at it moves seldom and stops, once in 15 to 25 s, never while a foe acts.
describe("what moves with nobody at it", () => {
  const things: readonly (readonly [string, Once])[] = [["a ball", bounces({ high: 170, times: 6 })], ["a box", slides({ far: 168, takes: 2.6, stays: 4 })], ["a door that is knocked on", knocks({ times: 3, wide: 0.02, seen: 0.4, flares: 0.3 })]];
  const still = (a: Pose, b: Pose): boolean => JSON.stringify(a) === JSON.stringify(b);
  /** The seconds, of `long`, in which it moved, `playing` said for each. */
  const moved = (does: Kind, long: number, turn: (at: number) => void = () => undefined): readonly number[] => {
    const at: number[] = [];
    let last = does(0);
    for (let k = 1; k < long * FPS; k++) { turn(k / FPS); const now = does(k / FPS); if (!still(last, now)) at.push(k / FPS); last = now; }
    return at;
  };
  /** Where, among the seconds in which it moved, it set off: after having stood for longer than a stay. */
  const starts = (at: readonly number[]): readonly number[] => at.filter((s, k) => k === 0 || s - at[k - 1]! > 5);

  it.each(things)("%s sets off once in twenty seconds, and stands in between", (_, once) => {
    const off = starts(moved(seldom(20, once, () => true), 120));
    expect(off).toHaveLength(6);
    off.slice(1).forEach((s, k) => expect(s - off[k]!).toBeCloseTo(20, 0));
  });
  it.each(things)("%s does not set off while a turn is played, stands within a second and a half of one, and goes on after it", (_, once) => {
    let playing = true;
    expect(moved(seldom(20, once, () => !playing), 60)).toEqual([]);
    // It sets off at 10 s; a turn is played from 10.5 s to 30 s.
    const at = moved(seldom(20, once, () => !playing), 40, (s) => { playing = s >= 10.5 && s < 30; });
    expect(at.some((s) => s < 10.5)).toBe(true);
    expect(at.filter((s) => s > 12 && s < 30)).toEqual([]);
    expect(at.some((s) => s >= 30)).toBe(true);
  });
  it("a page that is gone says nothing about the next one's turn", () => {
    const first = quietBut(() => true), second = quietBut(() => false);
    first();
    expect(isQuiet()).toBe(true);
    const third = quietBut(() => true);
    second();
    expect(isQuiet()).toBe(false);
    third();
    expect(isQuiet()).toBe(true);
  });
});
