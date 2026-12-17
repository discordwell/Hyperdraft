// Each figure's reach either side of its feet, as the 2D stage measures its idle drawing (packages/shell/src/stage/actors.ts
// `raster` and `measure`: the alpha box from a copy at most 256 px on its long side, the feet the middle of its bottom 6%),
// as shares of its height, written to client/spans.ts, which the fight's layout reads so no foe stands past its room
// (T7 r1 fixer, 2026-12-15: two Greedyguts ran off the window at 1440 by 900). Run again after a final is painted or a
// stand-in redrawn; client/test/fight.test.tsx fails a figure with no span and a final repainted since. One browser
// (`slots.browsers`), closed at the end. It fails, writing nothing, on a drawing cut by its own box. The drawings' dump goes to a folder of the caller's (a seat's scratch). From yard/:
//
//   node games/only-skating/art/spans/measure.mjs --work <folder>

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const here = import.meta.dirname;
const yard = join(here, "../../../..");
const client = join(here, "../../client");
const finals = join(yard, "../art-runs/yard-only-skating/final/hot-rose");
const { chromium } = createRequire(join(yard, "packages/shell/package.json"))("@playwright/test");

const at = process.argv.indexOf("--work");
if (at < 0 || process.argv[at + 1] === undefined) throw new Error("--work <folder>: where the drawings' dump is written");
const work = resolve(process.argv[at + 1]);
mkdirSync(work, { recursive: true });
const dump = join(work, "drawings.json");
const r = spawnSync(join(yard, "node_modules/.bin/vitest"), ["run", "--config", join(here, "vitest.config.ts")], { cwd: yard, env: { ...process.env, SPANS_OUT: dump }, stdio: "inherit" });
if (r.status !== 0) throw new Error("the drawings' dump failed");
const drawn = JSON.parse(readFileSync(dump, "utf8"));

// A final's address as vite serves it, read from its file instead.
const src = Object.fromEntries(Object.entries(drawn).map(([id, url]) => [id, url.startsWith("data:") ? url : `data:image/webp;base64,${readFileSync(url.replace(/^\/@fs/, "").replace(/\?.*$/, "")).toString("base64")}`]));

const browser = await chromium.launch();
let spans;
try {
  const page = await browser.newPage();
  spans = await page.evaluate(async (src) => {
    const raster = (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const k = url.startsWith("data:image/svg") ? 2 : 1;
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round((img.naturalWidth || 100) * k));
          c.height = Math.max(1, Math.round((img.naturalHeight || 200) * k));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c);
        };
        img.onerror = reject;
        img.src = url;
      });
    const out = {};
    for (const [id, url] of Object.entries(src)) {
      const c = await raster(url);
      const s = Math.min(1, 256 / Math.max(c.width, c.height));
      const cw = Math.max(1, Math.round(c.width * s));
      const ch = Math.max(1, Math.round(c.height * s));
      const small = document.createElement("canvas");
      small.width = cw;
      small.height = ch;
      const g = small.getContext("2d", { willReadFrequently: true });
      g.drawImage(c, 0, 0, cw, ch);
      const a = g.getImageData(0, 0, cw, ch).data;
      const solid = (x, y) => a[(y * cw + x) * 4 + 3] > 16;
      let top = ch;
      let bottom = -1;
      let left = cw;
      let right = -1;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++)
          if (solid(x, y)) {
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
            left = Math.min(left, x);
            right = Math.max(right, x);
          }
      const band = Math.max(1, Math.round((bottom - top) * 0.06));
      let sum = 0;
      let n = 0;
      for (let y = bottom - band + 1; y <= bottom; y++)
        for (let x = left; x <= right; x++)
          if (solid(x, y)) {
            sum += x;
            n++;
          }
      const feet = n > 0 ? sum / n + 0.5 : (left + right + 1) / 2;
      const tall = bottom + 1 - top;
      // A drawing whose alpha reaches its box's top or sides is cut by it (the Unbending Captain's helm was, T7 r1 fixer).
      const cut = [top === 0 ? "top" : "", left === 0 ? "left" : "", right === cw - 1 ? "right" : ""].filter((x) => x !== "").join("+");
      out[id] = { left: Math.ceil(((feet - left) / tall) * 1000) / 1000, right: Math.ceil(((right + 1 - feet) / tall) * 1000) / 1000, cut };
    }
    return out;
  }, src);
} finally {
  await browser.close();
}

const cut = Object.keys(spans).filter((id) => spans[id].cut !== "").map((id) => `${id} (${spans[id].cut})`);
if (cut.length > 0) {
  console.log(`FAIL: cut by their boxes, so the stage draws them clipped: ${cut.join(", ")}`);
  process.exit(1);
}

const canvas = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(finals, "manifest.json"), "utf8")).characters).map(([id, c]) => [id, c.canvas]));
const rows = Object.keys(spans)
  .sort()
  .map((id) => `  ${id}: { left: ${spans[id].left}, right: ${spans[id].right}${canvas[id] === undefined ? "" : `, canvas: [${canvas[id].join(", ")}]`} },`);
writeFileSync(
  join(client, "spans.ts"),
  `// Written by games/only-skating/art/spans/measure.mjs: do not edit. Each figure's reach left and right of its feet, as
// shares of its height, measured off its idle drawing as the 2D stage measures it; a final's canvas as it was read.

export type Span = { readonly left: number; readonly right: number; readonly canvas?: readonly [number, number] };

export const SPANS: Readonly<Record<string, Span>> = {
${rows.join("\n")}
};
`,
);
console.log(`client/spans.ts: ${rows.length} figures`);
