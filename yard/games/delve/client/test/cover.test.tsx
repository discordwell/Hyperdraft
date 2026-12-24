// The game's cover (skin/cover.ts). `COVER=<file>.png` writes it, five pixels to a cell: saved as WebP without loss, that is
// games/delve/cover.webp.

import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { blank, encodePng } from "../../../../tools/art/built/png.ts";
import { INK, ramp } from "../skin.tsx";
import { cover } from "../skin/cover.ts";

it("is a whole picture with her lamp lit in its left third, and the windows of her house in the middle one", () => {
  const r = cover(), lamps = new Set(ramp(INK.lamp).slice(8)), third = [0, 0, 0];
  r.pixels.forEach((ink, i) => lamps.has(ink) && third[Math.floor(((i % r.w) * 3) / r.w)]!++);
  expect([r.w, r.h]).toEqual([240, 150]);
  expect(r.pixels.every(Boolean)).toBe(true);
  expect(third[0]).toBeGreaterThan(20);
  expect(third[1]).toBeGreaterThan(50);
  const file = process.env["COVER"];
  if (file === undefined) return;
  const u = 5, image = blank(r.w * u, r.h * u);
  for (let y = 0; y < image.h; y++) for (let x = 0; x < image.w; x++) {
    const ink = r.pixels[Math.floor(y / u) * r.w + Math.floor(x / u)]!;
    image.px.set([...[1, 3, 5].map((k) => parseInt(ink.slice(k, k + 2), 16)), 255], (y * image.w + x) * 4);
  }
  writeFileSync(file, encodePng(image));
});
