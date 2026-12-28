// Whoever stands at rest on the title and where a run ends (stage/at-rest.ts).
//
// Somebody drawn the other way round is a mirror's picture of himself, his front still to us. Regression (found
// 2026-12-24): the title turned whoever felled him last to face him by a width under nothing, and a body drawn so is
// turned round: Captain Royce stood in the doorway with his back to us.

import { describe, expect, it } from "vitest";
import { shapeAt } from "../../src/shared/assets/shapes.ts";
import { atRest } from "../../src/stage/at-rest.ts";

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
