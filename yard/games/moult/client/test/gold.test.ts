// A heavy blow knocks gold off the page, and the red-brown under it shows till the fight is over. Hasp's field is blue and the
// King's dark: there the same spots hung in the air as shards that never fell (2026-12-23).

import { beforeEach, describe, expect, it } from "vitest";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { chips, mendGold } from "../book/chips.ts";
import { Company } from "../stage/company.ts";

const figure = (id: string, art: string, x: number, faces: "left" | "right") => ({ id, art, feet: { x, y: 500 }, height: 400, faces, mood: {} });
const scene = { rect: { x: 0, y: 0, w: 1280, h: 720 }, backdrop: "ground/hasp-front", figures: [figure("player", "hero", 300, "right"), figure("e1", "enemy/robber", 900, "left")] } as unknown as StageScene;

/** The spots on the page after a blow of 40. */
function struck(gilt: boolean): number {
  const company = new Company();
  company.gilt = gilt;
  company.place(scene, 0, false);
  company.snap();
  company.beat({ beat: "own", who: "player", move: "blow:crusher", to: "e1" } as never, 100, 900);
  company.beat({ beat: "hit", who: "e1", amount: 40, blocked: false, by: null } as never, 1000, 600);
  company.at(1100);
  return chips.now().length;
}

describe("the field a blow lands before", () => {
  beforeEach(mendGold);
  it("loses gold where it has some", () => expect(struck(true)).toBeGreaterThan(0));
  it("shows nothing where it has none", () => expect(struck(false)).toBe(0));
});
