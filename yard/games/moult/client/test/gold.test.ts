// What a heavy blow knocks off the gold falls to the ground and is gone. Rust-coloured spots that stayed in the sky were taken
// for leaves, or a fault of the drawing (2026-12-23), and in Hasp's blue and the King's dark they hung there as shards.

import { describe, expect, it } from "vitest";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { landed } from "../book/tells.ts";
import { type Burst, lay } from "../stage/bits.ts";
import { Company } from "../stage/company.ts";

const FLOOR = 500;
const figure = (id: string, art: string, x: number, faces: "left" | "right") => ({ id, art, feet: { x, y: FLOOR }, height: 400, faces, mood: {} });
const scene = { rect: { x: 0, y: 0, w: 1280, h: 720 }, backdrop: "ground/hasp-front", figures: [figure("player", "hero", 300, "right"), figure("e1", "enemy/robber", 900, "left")] } as unknown as StageScene;

/** How often the gold is told of a blow of 40. */
function struck(gilt: boolean): number {
  let told = 0;
  const off = landed.subscribe(() => { told += 1; }), company = new Company();
  company.gilt = gilt;
  company.place(scene, 0, false);
  company.snap();
  company.beat({ beat: "own", who: "player", move: "blow:crusher", to: "e1" } as never, 100, 900);
  company.beat({ beat: "hit", who: "e1", amount: 40, blocked: false, by: null } as never, 1000, 600);
  company.at(1100);
  off();
  return told;
}

/** The highest corner of what is still seen of the flakes, and whether any are left. */
function flakes(t: number): { readonly top: number; readonly left: boolean } {
  let top = Number.POSITIVE_INFINITY;
  const seen = { poly: (p: readonly number[], ink: readonly number[]) => { if (ink[3]! > 0) for (let i = 1; i < p.length; i += 2) top = Math.min(top, p[i]!); } };
  const left = lay({ kind: "flakes", t: 0, x: 600, y: 300, dir: 1, force: 1, size: 400, seed: 3, floor: FLOOR } as Burst, t, seen as never);
  return { top, left };
}

describe("the field a blow lands before", () => {
  it("takes the light where it is gold", () => expect(struck(true)).toBeGreaterThan(0));
  it("does not where it has none", () => expect(struck(false)).toBe(0));
  it("keeps nothing of the gold in the air", () => {
    const [up, down, late] = [250, 900, 2000].map(flakes);
    expect(up!.top).toBeLessThan(300);
    expect(down!.top).toBeGreaterThan(up!.top + 100);
    expect(late).toEqual({ top: Number.POSITIVE_INFINITY, left: false });
  });
});
