// Prints each act's ground for its paper map (../../paper-map.tsx; the owner's sheet, 2026-12-24, section 11): the act's plate
// in grey, its darks and lights pulled apart, as light as a print is that figures stand on. The page lays paper over it.
//
//   node games/only-skating/client/skin/render/prints.ts [act,act...]      from yard/
//
// It writes art-runs/yard-only-skating/final/vigil/thing.map_print<act>.webp. Each plate has its own depth: `dark` and
// `light` are the shares of white that come out black and white, `mid` how much what lies between them is lifted, before all
// of it is thinned to `INK`.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch } from "../../../../../packages/client/gfx/browser.ts";
import { ROOT } from "./studio.ts";

const FINAL = join(ROOT, "art-runs/yard-only-skating/final/vigil"), SIZE = { w: 1280, h: 720, most: 44_000 };
/** How much of the print's black there is on the paper. */
const INK = 0.42;
const LEVELS: Readonly<Record<number, { readonly plate: string; readonly dark: number; readonly light: number; readonly mid?: number }>> = {
  1: { plate: "bg.city.stair", dark: 0.1296, light: 0.361 },
  2: { plate: "bg.front.trench", dark: 0.12, light: 0.42 },
  3: { plate: "bg.dome.pool", dark: 0.12, light: 0.36 },
  4: { plate: "bg.park.last", dark: 0.02, light: 0.42, mid: 1.5 },
};

const asked = process.argv[2]?.split(",").map(Number) ?? Object.keys(LEVELS).map(Number);
const browser = await launch();
try {
  const page = await browser.newPage();
  for (const act of asked) {
    const { plate: name, dark, light, mid = 1 } = LEVELS[act]!, plate = readFileSync(join(FINAL, `${name}.webp`));
    const url = await page.evaluate(
      async ([src, { w, h, most }, ink, dark, light, mid]) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const canvas = document.createElement("canvas"), c = canvas.getContext("2d", { willReadFrequently: true })!;
        [canvas.width, canvas.height] = [w, h];
        c.drawImage(img, 0, 0, w, h);
        const all = c.getImageData(0, 0, w, h), px = all.data;
        for (let i = 0; i < px.length; i += 4) {
          const grey = (0.2126 * px[i]! + 0.7152 * px[i + 1]! + 0.0722 * px[i + 2]!) / 255, out = Math.max(0, Math.min(1, (grey - dark) / (light - dark))) ** (1 / mid);
          px[i] = px[i + 1] = px[i + 2] = Math.round(255 * (1 - ink + ink * out));
        }
        c.putImageData(all, 0, 0);
        for (let q = 0.8; ; q -= 0.05) {
          const url = canvas.toDataURL("image/webp", q);
          if ((url.length * 3) / 4 <= most || q < 0.15) return url;
        }
      },
      [`data:image/webp;base64,${plate.toString("base64")}`, SIZE, INK, dark, light, mid] as const,
    );
    const file = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    writeFileSync(join(FINAL, `thing.map_print${act}.webp`), file);
    console.log(`act ${act}: ${(file.length / 1000).toFixed(1)} KB`);
  }
} finally {
  await browser.close();
}
