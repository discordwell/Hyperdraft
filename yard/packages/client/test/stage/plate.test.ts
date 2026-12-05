// Where the background plate is drawn across a cut (screen look 3, defect 1): the School on Cable Street cuts from
// the mirrored Flats to its unmirrored cellar school inside one encounter, and the plate went off the screen.

import { Sprite, Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import { placePlate } from "../../src/stage/plate.ts";

const drawn = (s: Sprite) => {
  const b = s.getBounds();
  return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), mirror: s.scale.x < 0 };
};

describe("the plate's placement", () => {
  const r = { x: 0, y: -75, w: 1440, h: 810 };

  it("covers the picture in every order of mirrored and unmirrored shots", () => {
    const s = new Sprite(Texture.WHITE);
    for (const mirror of [false, true, false, true, true, false, false]) {
      placePlate(s, r, mirror);
      expect(drawn(s), `mirror ${mirror}`).toEqual({ ...r, mirror });
    }
  });

  it("covers the picture after a mirrored shot at another size (a resize between the two)", () => {
    const s = new Sprite(Texture.WHITE);
    placePlate(s, { x: 0, y: 0, w: 1024, h: 576 }, true);
    placePlate(s, r, false);
    expect(drawn(s)).toEqual({ ...r, mirror: false });
  });
});
