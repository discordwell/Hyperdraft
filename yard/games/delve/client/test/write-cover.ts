// Writes the game's cover (skin/cover.ts), five pixels to a cell. Saved as WebP without loss it is games/delve/cover.webp.
// Run from yard with
// node games/delve/client/test/write-cover.ts <file>.png

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientPart } from "../../../../packages/shell/node/load.ts";
import { blank, encodePng } from "../../../../tools/art/built/png.ts";

const { part } = await loadClientPart<typeof import("../skin/cover.ts")>(readManifest("delve"), join(import.meta.dirname, "../skin/cover.ts"));
const r = part.cover(), u = 5, image = blank(r.w * u, r.h * u);
for (let y = 0; y < image.h; y++) for (let x = 0; x < image.w; x++) {
  const ink = r.pixels[Math.floor(y / u) * r.w + Math.floor(x / u)]!;
  image.px.set([...[1, 3, 5].map((k) => parseInt(ink.slice(k, k + 2), 16)), 255], (y * image.w + x) * 4);
}
writeFileSync(process.argv[2]!, encodePng(image));
