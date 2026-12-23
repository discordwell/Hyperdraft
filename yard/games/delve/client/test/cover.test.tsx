// The game's cover (skin/cover.ts). `COVER=<file>.png` writes it, five pixels to a cell: saved as WebP without loss, that is
// games/delve/cover.webp.

import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { blank, encodePng } from "../../../../tools/art/built/png.ts";
import { INK, ramp } from "../skin.tsx";
import { cover } from "../skin/cover.ts";

it("is a whole picture with Wren's face in it", () => {
  const r = cover(), lips = new Set(ramp(INK.lips)), mouth = r.pixels.flatMap((ink, i) => (lips.has(ink) ? [i % r.w] : []));
  expect([r.w, r.h]).toEqual([240, 150]);
  expect(r.pixels.every(Boolean)).toBe(true);
  expect(mouth.length).toBeGreaterThan(0);
  expect(Math.max(...mouth)).toBeLessThan(r.w / 2);
  const file = process.env["COVER"];
  if (file === undefined) return;
  const u = 5, image = blank(r.w * u, r.h * u);
  for (let y = 0; y < image.h; y++) for (let x = 0; x < image.w; x++) {
    const ink = r.pixels[Math.floor(y / u) * r.w + Math.floor(x / u)]!;
    image.px.set([...[1, 3, 5].map((k) => parseInt(ink.slice(k, k + 2), 16)), 255], (y * image.w + x) * 4);
  }
  writeFileSync(file, encodePng(image));
});
