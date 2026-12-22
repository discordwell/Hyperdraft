// The picture behind the fight and the shade the bottom band stands on: a backdrop is a picture from the art table (its
// stand-in until there is one) or a drawing made in code for the stage's size, so a grid of blocks scales with the
// screen; the shade is clear over the figures and solid at the stage's foot.

import { describe, expect, it } from "vitest";
import { coverRect } from "../../src/stage/backdrop.ts";
import { backdropSource } from "../../src/stage/place.ts";
import { SHADE_ALPHA, shadeAt, shadeStops } from "../../src/stage/shade.ts";
import { fixtureArt, fixtureTable } from "./fixture.ts";

describe("the backdrop", () => {
  it("draws a picture from the art table, its stand-in while there is none, or a drawing made for the stage's size", () => {
    const table = fixtureTable();
    expect(backdropSource(table, fixtureArt, "picture", { w: 1440, h: 900 })).toEqual({ kind: "picture", url: fixtureArt.picture("bg/picture") });
    const missing = backdropSource({ backdrop: () => ({ picture: "bg/none" }) }, fixtureArt, "x", { w: 800, h: 600 });
    expect(missing.kind).toBe("drawn");
    // A drawing of blocks: a wider stage shows more of them, a 4:3 one more ground for its width.
    const wide = backdropSource(table, fixtureArt, "blocks", { w: 1440, h: 900 });
    const square = backdropSource(table, fixtureArt, "blocks", { w: 1024, h: 768 });
    if (wide.kind !== "drawn" || square.kind !== "drawn") throw new Error("drawn");
    expect(wide.svg).toContain('width="1440" height="900"');
    expect(square.svg).toContain('width="1024" height="768"');
    const count = (svg: string) => svg.split("<rect").length - 1;
    expect(count(wide.svg)).toBeGreaterThan(count(square.svg));
  });

  it("covers the stage with a picture at its own shape, standing on the stage's foot, and fills it with a drawing", () => {
    for (const [w, h] of [[1440, 900], [1280, 720], [1024, 768]] as const) {
      const r = coverRect({ w: 1672, h: 941 }, { w, h }, false);
      expect(r.w / r.h).toBeCloseTo(1672 / 941, 6);
      expect(r.x).toBeLessThanOrEqual(0);
      expect(r.x + r.w).toBeGreaterThanOrEqual(w - 1e-9);
      expect(r.y + r.h).toBeCloseTo(h, 6);
      expect(r.y).toBeLessThanOrEqual(1e-9);
      expect(r.x + r.w / 2).toBeCloseTo(w / 2, 6);
      expect(coverRect({ w: 2 * w, h: 2 * h }, { w, h }, true)).toEqual({ x: 0, y: 0, w, h });
      // A row held (the rail a train stands on): on the same row of the stage however the picture is cropped.
      for (const wider of [0, 225]) {
        const held = coverRect({ w: 1672, h: 941 }, { w: w + wider, h }, false, 0.39);
        expect(held.y + 0.39 * held.h).toBeCloseTo(0.39 * h, 6);
        expect(held.y).toBeLessThanOrEqual(1e-9);
        expect(held.y + held.h).toBeGreaterThanOrEqual(h - 1e-9);
      }
    }
  });
});

describe("the shade under the bottom band", () => {
  // The first game's regression (2026-12-03): with the band bare the picture's foot showed as a hard line. The shade is
  // solid at the edge, so both sides of it are the same ink.
  for (const [w, h, band] of [[1440, 900, 654], [1280, 720, 520], [1024, 768, 560]] as const)
    it(`is clear above the band, at its strength under the band's top, and solid at the stage's foot at ${w} by ${h}`, () => {
      const st = shadeStops({ bandTop: band, unit: h, edge: h });
      expect(shadeAt(band - 0.1 * h, st)).toBe(0);
      expect(shadeAt(st.full, st)).toBeCloseTo(SHADE_ALPHA, 6);
      expect(shadeAt(h - 0.01, st)).toBeGreaterThan(0.999);
      expect(shadeAt(h, st)).toBe(1);
      let last = 0;
      for (let y = 0; y <= h; y++) {
        const a = shadeAt(y, st);
        expect(a).toBeGreaterThanOrEqual(last);
        last = a;
      }
    });
});
