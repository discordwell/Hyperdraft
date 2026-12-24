// Whoever stands at rest on the title and where a run ends (stage/at-rest.ts).
//
// Somebody drawn the other way round is a mirror's picture of himself, his front still to us. Regression (found
// 2026-12-24): the title turned whoever felled him last to face him by a width under nothing, and a body drawn so is
// turned round: Captain Royce stood in the doorway with his back to us.

import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { Stance } from "../../src/stage/actors.ts";
import { shapeAt } from "../../src/shared/assets/shapes.ts";
import { SHOWN, atRest } from "../../src/stage/at-rest.ts";
import { Standing } from "../../src/stage/standing.ts";

const stance = {
  id: "somebody", file: "char.somebody.idle", ax: 100, ay: 400, x: 0, y: 0, ground: 0, sx: 1, sy: 1, lean: 0, turn: 0, from: null, body: { rise: 0, nod: 0, waist: 0, hem: 0 },
  art: { width: 200, height: 400, left: 0, right: 200, top: 0, bottom: 400, feetX: 100, texture: null, mask: null, status: "real" },
} as unknown as Stance;

/** Where his right hand and his chest are, from his feet: across to the right, and toward us. */
function drawn(mirrored: boolean): { readonly hand: number; readonly chest: number } {
  const standing = new Standing();
  standing.show(stance, { ...SHOWN, dark: true, mirrored }, 0, 1, 0, 0);
  const figure = standing.root.children.find((c) => c.renderOrder === 10)!;
  const feet = new Vector3().applyMatrix4(figure.matrix);
  return { hand: new Vector3(50, 0, 0).applyMatrix4(figure.matrix).x - feet.x, chest: new Vector3(0, 0, 50).applyMatrix4(figure.matrix).z - feet.z };
}

describe("somebody drawn the other way round", () => {
  it("has his hands changed over and his front to us", () => {
    expect(drawn(false)).toEqual({ hand: 50, chest: 50 });
    expect(drawn(true)).toEqual({ hand: -50, chest: 50 });
  });
});

// Regression (found 2026-12-24): the Pale Crawler lies along the floor, and was drawn as high as a man stands, seven
// times as long.
describe("somebody at rest", () => {
  it("is as tall as he is said to be, and one on all fours no longer than about that", () => {
    const across = (file: string) => {
      const { stance } = atRest({ file, x: 0, y: 0, tall: 500 }, 0)!;
      const shape = shapeAt(`${file}.webp`)!;
      return { wide: (shape.right - shape.left) * stance.sx, tall: (shape.bottom - shape.top) * stance.sy };
    };
    expect(across("char.augie.idle").tall).toBeCloseTo(500);
    const crawler = across("char.pale_crawler.idle");
    expect(crawler.wide).toBeCloseTo(600);
    expect(crawler.tall).toBeLessThan(200);
  });
});
