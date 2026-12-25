// What moves in the rooms (skin/moves.ts), over some time of each part of each room. Asked for so (2026-12-23): small and slow,
// and nothing that blinks faster than twice a second. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/moves.test.ts

import { describe, expect, it } from "vitest";
import { type Part, type Pose } from "../skin/moves.ts";
import { ROOMS } from "../skin/rooms/index.ts";

const FPS = 30, FRAMES = 24 * FPS;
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
  it("blinks no faster than twice a second, goes no faster than a creature, and is somewhere at every time", () => {
    expect(parts.length).toBeGreaterThan(100);
    const wrong = parts.flatMap(([name, part]) => {
      const { w, h, does, falls = false } = part;
      if (does === undefined) return [];
      const poses = Array.from({ length: FRAMES }, (_, k) => does(k / FPS));
      return [
        ...(poses.every((p) => Object.values(p).every(Number.isFinite)) ? [] : [`${name} is nowhere`]),
        ...(blinks(poses.map((p) => p.seen ?? 1)) <= 2 ? [] : [`${name} blinks`]),
        // All but what falls: a drop, which is small, and a ball.
        ...(falls || (w <= 24 && h <= 56) || fastest(part, poses) < 200 ? [] : [`${name} goes too fast`]),
      ];
    });
    expect(wrong).toEqual([]);
  });
});

