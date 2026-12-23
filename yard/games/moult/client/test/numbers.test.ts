// The hornet bites three times in a second: its fives came small, over one another, and were gone before they were read
// (people who had never seen the game, 2026-12-23). Each number is large enough, stands long enough, and lies on no other.

import { describe, expect, it } from "vitest";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import type { Struck } from "../stage/company.ts";
import { Company } from "../stage/company.ts";
import { numbered } from "../stage/told.ts";

const bitten = (w: number, n: number, bites: number, blocked: boolean): readonly (readonly Struck[])[] => {
  const tall = w < 1000 ? 180 : 400, one = { faces: "left", height: tall, weight: "medium", kind: "fighter", dark: false } as const;
  const c = new Company();
  c.place({ rect: { x: 0, y: 0, w, h: tall * 1.5 }, backdrop: "wood", acting: null, bandTop: 0, figures: [
    { ...one, id: "player", art: "hero", faces: "right", feet: { x: w * 0.24, y: tall * 1.4 }, mood: { fight: numbered("3:1:a1_hornet"), full: 0.8 } },
    { ...one, id: "enemy:1", art: "enemy/hornet", feet: { x: w * 0.65, y: tall * 1.4 }, mood: {} },
  ] } as unknown as StageScene, 0, true);
  const seen: (readonly Struck[])[] = [];
  for (let t = 0; t < 3400; t += 20) {
    if (t >= 100 && (t - 100) % 280 === 0 && (t - 100) / 280 < bites) c.beat({ beat: "hit", who: "player", amount: n, blocked, by: "medium" } as never, t, 200);
    seen.push(c.at(t).numbers);
  }
  return seen;
};
// A figure of these letters is some six tenths of its size wide, and its ink nine tenths high.
const lie = (a: Struck, b: Struck): boolean => Math.abs(a.x - b.x) < 0.3 * (a.px * `${a.n}`.length + b.px * `${b.n}`.length) && Math.abs(a.y - b.y) < 0.45 * (a.px + b.px);

describe.each([["at a desk", 1728, 44], ["on a phone", 844, 26]] as const)("what several bites came to, %s", (_, w, least) => {
  it.each([[5, 3, true], [5, 3, false], [12, 5, false], [2, 9, false]] as const)("%d, %d times (held by her Shell: %s)", (n, bites, blocked) => {
    const seen = bitten(w, n, bites, blocked), all = new Map(seen.flat().map((s) => [s.id, s]));
    expect(all.size).toBe(bites);
    for (const s of all.values()) {
      expect(s.px).toBeGreaterThanOrEqual(least);
      expect(seen.filter((now) => now.some((x) => x.id === s.id)).length * 20).toBeGreaterThanOrEqual(680);
    }
    for (const now of seen) for (const [i, a] of now.entries()) for (const b of now.slice(i + 1)) expect(lie(a, b)).toBe(false);
  });
});
