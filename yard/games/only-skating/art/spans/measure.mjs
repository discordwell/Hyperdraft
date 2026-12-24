// Each figure's reach either side of its feet, as the 2D stage measures its idle drawing (packages/shell/src/stage/actors.ts
// `raster` and `measure`: the alpha box from a copy at most 256 px on its long side, the feet the middle of its bottom 6%),
// as shares of its height, written to client/spans.ts, which the fight's layout reads so no foe stands past its room
// (T7 r1 fixer, 2026-12-15: two Greedyguts ran off the window at 1440 by 900). With it, a final's canvas (its WebP
// header) and its lifts: how far over its idle's feet each other pose's feet stand, as a share of its idle height, since
// the look renders every pose of a figure in one window on one feet line and the stage stands each pose on its own
// alpha's foot (T7 r5's look unit, 2026-12-20: the vigil finals). Run again after a final is rendered again or a
// stand-in redrawn; client/test/seen.test.tsx fails a figure with no span, client/test/look.test.tsx a final whose
// canvas changed since. One browser
// (`slots.browsers`), closed at the end. It fails, writing nothing, on a drawing cut by its own box. The drawings' dump goes to a folder of the caller's (a seat's scratch). From yard/:
//
//   node games/only-skating/art/spans/measure.mjs --work <folder> [--only oathless,player]      (the other rows stay as they are)

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const here = import.meta.dirname;
const yard = join(here, "../../../..");
const client = join(here, "../../client");
const finals = join(yard, "../art-runs/yard-only-skating/final/vigil");
const { chromium } = createRequire(join(yard, "packages/shell/package.json"))("@playwright/test");

const at = process.argv.indexOf("--work");
if (at < 0 || process.argv[at + 1] === undefined) throw new Error("--work <folder>: where the drawings' dump is written");
const work = resolve(process.argv[at + 1]);
mkdirSync(work, { recursive: true });
const dump = join(work, "drawings.json");
const r = spawnSync(join(yard, "node_modules/.bin/vitest"), ["run", "--config", join(here, "vitest.config.ts"), "drawings"], { cwd: yard, env: { ...process.env, SPANS_OUT: dump }, stdio: "inherit" });
if (r.status !== 0) throw new Error("the drawings' dump failed");
const onlyAt = process.argv.indexOf("--only"), only = onlyAt < 0 ? null : process.argv[onlyAt + 1].split(",");
const drawn = Object.fromEntries(Object.entries(JSON.parse(readFileSync(dump, "utf8"))).filter(([id]) => only === null || only.includes(id)));

// A final's address as vite serves it, read from its file instead; its file's own path, for its header.
const fileOf = (url) => url.replace(/^\/@fs/, "").replace(/\?.*$/, "");
const inline = (url) => (url.startsWith("data:") ? url : `data:image/webp;base64,${readFileSync(fileOf(url)).toString("base64")}`);
const src = {};
for (const [id, poses] of Object.entries(drawn)) for (const [pose, url] of Object.entries(poses)) src[`${id}|${pose}`] = inline(url);

/** A WebP file's width and height from its header (VP8, VP8L or VP8X). */
function webpSize(file) {
  const b = readFileSync(file);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  throw new Error(`${file}: not a WebP header`);
}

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
      out[id] = { left: Math.ceil(((feet - left) / tall) * 1000) / 1000, right: Math.ceil(((right + 1 - feet) / tall) * 1000) / 1000, cut, bottom: (bottom + 1) / s, tall: tall / s };
    }
    return out;
  }, src);
} finally {
  await browser.close();
}

// The idle drawing stands each figure; every other pose is read for its feet alone.
const idle = Object.fromEntries(Object.entries(spans).filter(([k]) => k.endsWith("|idle")).map(([k, v]) => [k.slice(0, -"|idle".length), v]));
// One who has no final stands as he is cut out for the map, and that picture is trimmed to him: he reaches its edges and is whole.
const trimmed = (id) => drawn[id].idle.includes("/wiki/");
const cut = Object.keys(idle).filter((id) => idle[id].cut !== "" && !trimmed(id)).map((id) => `${id} (${idle[id].cut})`);
if (cut.length > 0) {
  console.log(`FAIL: cut by their boxes, so the stage draws them clipped: ${cut.join(", ")}`);
  process.exit(1);
}

/** A pose's lift, kept where its feet stand at least this share of the idle's height over the idle's. */
const LEAST_LIFT = 0.02;
const liftsOf = (id) => {
  const base = idle[id];
  const out = {};
  for (const [k, v] of Object.entries(spans)) {
    const [who, pose] = k.split("|");
    if (who !== id || pose === "idle") continue;
    const lift = Math.round(((base.bottom - v.bottom) / base.tall) * 1000) / 1000;
    if (lift >= LEAST_LIFT) out[pose] = lift;
  }
  return out;
};
const canvasOf = (id) => {
  const url = drawn[id].idle;
  return url.startsWith("data:") || trimmed(id) ? undefined : webpSize(fileOf(url));
};
const kept = only === null ? [] : readFileSync(join(client, "spans.ts"), "utf8").split("\n").filter((row) => /^  \w+: \{ left/.test(row) && !only.includes(/\w+/.exec(row)[0]));
const rows = Object.keys(idle)
  .map((id) => {
    const canvas = canvasOf(id);
    const lifts = Object.entries(liftsOf(id)).sort(([a], [b]) => (a < b ? -1 : 1));
    return `  ${id}: { left: ${idle[id].left}, right: ${idle[id].right}${canvas === undefined ? "" : `, canvas: [${canvas.join(", ")}]`}${lifts.length === 0 ? "" : `, lifts: { ${lifts.map(([p, v]) => `${p}: ${v}`).join(", ")} }`} },`;
  })
  .concat(kept)
  .sort((a, b) => (a.split(":")[0] < b.split(":")[0] ? -1 : 1));
writeFileSync(
  join(client, "spans.ts"),
  `// Written by games/only-skating/art/spans/measure.mjs: do not edit. Each figure's reach left and right of its feet, as
// shares of its height, measured off its idle drawing as the 2D stage measures it; a final's canvas as its file's header
// gives it; and each pose whose feet stand over its idle's, by how far, as a share of its idle height.

export type Span = { readonly left: number; readonly right: number; readonly canvas?: readonly [number, number]; readonly lifts?: Readonly<Record<string, number>> };

export const SPANS: Readonly<Record<string, Span>> = {
${rows.join("\n")}
};
`,
);
console.log(`client/spans.ts: ${rows.length} figures`);
