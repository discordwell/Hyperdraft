// What moves in the rooms (skin/moves.ts), over a minute of each part of each room. Asked for so (2026-12-23): small and slow,
// and nothing that blinks faster than twice a second. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/moves.test.ts

import { describe, expect, it } from "vitest";
import type { Part } from "../skin/moves.ts";
import { ROOMS } from "../skin/rooms/index.ts";

const FPS = 60, FRAMES = 60 * FPS;
const parts: readonly (readonly [string, Part])[] = Object.entries(ROOMS).flatMap(([name, room]) => ("moves" in room ? room.moves.map((p, k) => [`${name} ${k}`, p] as const) : []));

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
  it.each(parts)("%s blinks no faster than twice a second, and is somewhere at every time", (_, { does }) => {
    if (does === undefined) return;
    const poses = Array.from({ length: FRAMES }, (_, k) => does(k / FPS));
    for (const p of poses) for (const v of Object.values(p)) expect(Number.isFinite(v)).toBe(true);
    expect(blinks(poses.map((p) => p.seen ?? 1))).toBeLessThanOrEqual(2);
  });
});
