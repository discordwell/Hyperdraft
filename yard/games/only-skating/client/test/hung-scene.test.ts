// The four pieces as they are drawn over the pool (skin/spots/hung.ts), without a picture: where each is, moment by moment.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/hung-scene.test.ts

import { Group } from "three";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { HAULS } from "../../mechanics/line/spots-bosses.ts";
import { PIECES } from "../hung-at.ts";
import { kit } from "../skin/spot.ts";
import hung from "../skin/spots/hung.ts";
import { spotOf } from "../spots.ts";
import { blankCanvas } from "./canvas.ts";

beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas() }));
afterAll(() => void vi.unstubAllGlobals());

/** His collection, and where the bowl and the stairs are now. */
function stood() {
  const { hero, floor, perches } = spotOf("hung") as unknown as Parameters<typeof kit>[2];
  const k = kit(new Group(), "hung", { hero, floor, perches } as Parameters<typeof kit>[2], 836).k, pins = new Map<object, { readonly of: number; readonly z: number; at: { x: number; y: number } }>();
  const { pin, move } = k;
  k.pin = (x, y, z) => { const g = pin(x, y, z); pins.set(g, { of: x, z, at: { x, y } }); return g; };
  k.move = (g, at) => { pins.get(g)!.at = { x: at.x, y: at.y }; move(g, at); };
  const play = hung.build(k).play!, body = (x: number) => [...pins.values()].find((p) => p.of === x && p.z === 3.3)!;
  return { play: (name: string, t: number) => play[name]!(t), bowl: () => body(PIECES.spin.hangs.x).at, stairs: () => body(PIECES.hands.hangs.x).at };
}

/** Regression (2026-12-24): as he got up, the stairs over her stood at their old place in one picture and never came down on her. */
it("a piece he lets go of comes down on her while the others still swing on their chains", () => {
  const [alone, along] = [stood(), stood()];
  for (const s of [alone, along]) { s.play("fall-spin", 1); s.play("loose-hands", 1); }
  const down = along.bowl();
  for (let t = 0; t <= 1; t += 0.05) along.play(HAULS, t * 0.55);
  expect(along.bowl().y).toBeLessThan(down.y - 0.2);
  for (let t = 0.02; t <= 1; t += 0.02) {
    for (const s of [alone, along]) s.play("fall-hands", t);
    along.play(HAULS, Math.min(1, 0.55 + t * 0.9));
    expect(along.stairs(), `at ${t.toFixed(2)}`).toEqual(alone.stairs());
  }
  expect(along.bowl().y).toBeCloseTo(PIECES.spin.hangs.y, 2);
});

/** The record says at once that they hang again: the chains go on swinging. */
it("what is hauled up is where the chain has it, whatever the page says of the pool meanwhile", () => {
  const [held, let_] = [stood(), stood()];
  for (const s of [held, let_]) { s.play("fall-spin", 1); s.play(HAULS, 0.01); s.play(HAULS, 0.4); }
  let_.play("fall-spin", 0);
  expect(let_.bowl()).toEqual(held.bowl());
});
