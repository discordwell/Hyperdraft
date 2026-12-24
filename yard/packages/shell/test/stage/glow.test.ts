// The light of the whole stage for what a game built up to (director.ts `glowAt`).

import { describe, expect, it } from "vitest";
import type { FigureId } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { fixtureTable, scene, tableEnv } from "./fixture.ts";

const E = (n: number): FigureId => `e${n}` as FigureId;
const stage = (n = 2): Director => {
  const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "own", defeat: "stays" } } })));
  d.place(scene(Array.from({ length: n }, (_, i) => ({ id: `e${i}`, x: 600 + 90 * i, weight: "small" as const }))), 0);
  return d;
};
/** When the light came up while the blows landed, each at its time: by a tenth or more over the least it had been since it last did. */
function comesUp(d: Director, blows: readonly { readonly t: number; readonly who?: number; readonly force: number }[]): readonly number[] {
  const at: number[] = [];
  let least = 0, before = 0, up = false;
  for (let t = blows[0]!.t - 50; t <= blows.at(-1)!.t + 900; t += 5) {
    for (const b of blows) if (b.t === t) d.hit(E(b.who ?? 0), 40, false, null, t, 120, b.force);
    const now = d.glowAt(t);
    if (!up && now >= least + 0.1) { at.push(t); up = true; }
    if (up && now < before) { up = false; least = now; }
    least = Math.min(least, now);
    before = now;
  }
  return at;
}
const most = (at: readonly number[]): number => Math.max(...at.map((t) => at.filter((x) => x >= t && x < t + 1000).length));

describe("the light of the whole stage", () => {
  // Regression (filmed, 2026-12-24): five foes struck 200 ms apart, and half the picture went pale and dark again with each.
  it("is no flicker in a row of blows: three times in a second at the most, however many land and however far apart", () => {
    for (const apart of [60, 120, 200, 260, 340]) {
      const down = comesUp(stage(), Array.from({ length: 12 }, (_, i) => ({ t: 1000 + apart * i, force: 1 - 0.05 * i }))), up = comesUp(stage(), Array.from({ length: 12 }, (_, i) => ({ t: 1000 + apart * i, force: 0.45 + 0.05 * i })));
      expect([down[0], up[0]], `${apart} apart`).toEqual([1000, 1000]);
      for (const seen of [down, up]) expect(most(seen), `${apart} apart: ${seen.join(" ")}`).toBeLessThanOrEqual(3);
    }
  });

  it("goes out by itself while a weaker blow lands in it, and does not break off", () => {
    const [one, two] = [stage(), stage()];
    for (const d of [one, two]) d.hit(E(0), 40, false, null, 1000, 200, 1);
    two.hit(E(0), 20, false, null, 1150, 200, 0.5);
    for (let t = 1000; t < 1600; t += 20) expect(two.glowAt(t)).toBeCloseTo(one.glowAt(t), 6);
  });

  it("comes up again for a stronger blow and for a fall, and once for blows of one moment", () => {
    const d = stage();
    d.hit(E(0), 5, false, null, 1000, 200, 0.3);
    d.hit(E(0), 40, false, null, 1100, 200, 1);
    expect(d.glowAt(1100)).toBe(1);
    d.beat({ beat: "defeat", who: E(0), how: "fall", weight: "small", force: 1 }, 1300, 400);
    expect(d.glowAt(1300)).toBe(1);
    expect(comesUp(stage(), [1000, 1700, 1850].flatMap((t) => [0, 1].map((who) => ({ t, who, force: 1 }))))).toEqual([1000, 1700]);
  });

  it("is none for a blow that Block stopped whole, nor for one nothing was built up to", () => {
    const d = stage();
    d.hit(E(0), 0, true, null, 1000, 200, 1);
    d.hit(E(1), 12, false, null, 1000, 200);
    expect(d.glowAt(1000)).toBe(0);
  });
});
