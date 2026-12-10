// Renders every picture from the model files, from nothing:
//   node build.ts                 # all subjects, the sheet, timings
//   node build.ts miner beast     # only these subjects (no sheet)
//   node build.ts --review <dir>  # also write side-by-side review pictures (full size and 96 px) to <dir>
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadModel, type Model } from "./src/model.ts";
import { bounds, render, type Scene, type SceneObject, type Frame } from "./src/render.ts";
import { encodePng, encodeApng, decodePng, blank, type Image } from "./src/png.ts";
import { paste, scaleToHeight } from "./src/image.ts";
import { FIGURE_CAMERA, LIGHT, KEYLINE } from "./src/look.ts";
import { groundPicture, cardPicture } from "./src/scenes.ts";

const ROOT = dirname(fileURLToPath(import.meta.url));
const MODELS = join(ROOT, "models");
const OUT = join(ROOT, "pictures");
const args = process.argv.slice(2);
const reviewAt = args.indexOf("--review");
const REVIEW = reviewAt >= 0 ? args[reviewAt + 1] : null;
const only = args.filter((a, i) => !a.startsWith("--") && (reviewAt < 0 || i !== reviewAt + 1));

const MINER_HEIGHT = 250; // final px, the miner standing idle
const timings: { picture: string; ms: number }[] = [];

function timed<T>(name: string, f: () => T): T {
  const t = performance.now();
  const r = f();
  timings.push({ picture: name, ms: Math.round(performance.now() - t) });
  return r;
}

function figureScene(model: Model, pose: string, px: number): Scene {
  const obj: SceneObject = { model, pose, at: [0, 0, 0], scale: 1, keyline: true, creases: true, ground: true };
  return { objects: [obj], camera: { ...FIGURE_CAMERA, px }, light: LIGHT, keyline: KEYLINE };
}

/** One frame for all of a figure's poses, so they share a baseline and an origin. */
function figureFrame(model: Model, poses: string[], px: number): Frame {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of poses) {
    const b = bounds(figureScene(model, p, px));
    x0 = Math.min(x0, b.x0);
    y0 = Math.min(y0, b.y0);
    x1 = Math.max(x1, b.x1);
    y1 = Math.max(y1, b.y1);
  }
  const m = Math.ceil(KEYLINE.outer) + 2;
  return { w: Math.ceil(x1 - x0) + 2 * m, h: Math.ceil(y1 - y0) + 2 * m, ox: Math.ceil(-x0) + m, oy: Math.ceil(-y0) + m };
}

function save(name: string, img: Image): void {
  writeFileSync(join(OUT, `${name}.png`), encodePng(img));
}

interface Figure {
  id: string;
  poses: string[];
  walk?: string[];
}
const FIGURES: Figure[] = [
  { id: "miner", poses: ["idle", "swing", "hit"], walk: ["walk1", "walk2", "walk3", "walk4"] },
  { id: "beast", poses: ["idle", "lunge"] },
  { id: "boss", poses: ["idle", "slam"] },
];

mkdirSync(OUT, { recursive: true });
if (REVIEW) mkdirSync(REVIEW, { recursive: true });

// The scale: miner idle is MINER_HEIGHT tall. Everything shares it.
const miner = loadModel(join(MODELS, "miner.vox"));
const unit = bounds(figureScene(miner, "idle", 1));
const PX = (MINER_HEIGHT - 2 * KEYLINE.outer) / (unit.y1 - unit.y0);

const made = new Map<string, Image>();
for (const f of FIGURES) {
  if (only.length && !only.includes(f.id)) continue;
  const model = f.id === "miner" ? miner : loadModel(join(MODELS, `${f.id}.vox`));
  const all = [...f.poses, ...(f.walk ?? [])];
  const frame = figureFrame(model, all, PX);
  for (const pose of f.poses) {
    const img = timed(`${f.id}-${pose}`, () => render(figureScene(model, pose, PX), frame));
    save(`${f.id}-${pose}`, img);
    made.set(`${f.id}-${pose}`, img);
    if (REVIEW) {
      // The same pose rendered straight at 96 px tall, beside the full picture shrunk to 96.
      const px96 = (PX * 96) / frame.h;
      const direct = render(figureScene(model, pose, px96), figureFrame(model, all, px96));
      const shrunk = scaleToHeight(img, 96);
      const pair = blank(shrunk.w + direct.w + 36, Math.max(shrunk.h, direct.h) + 24, [128, 128, 128, 255]);
      paste(pair, shrunk, 12, 12);
      paste(pair, direct, shrunk.w + 24, 12);
      writeFileSync(join(REVIEW, `${f.id}-${pose}-96.png`), encodePng(pair));
    }
  }
  if (f.walk) {
    const frames = f.walk.map((pose) => timed(`${f.id}-${pose}`, () => render(figureScene(model, pose, PX), frame)));
    frames.forEach((img, i) => {
      made.set(`${f.id}-walk${i + 1}`, img);
      save(`${f.id}-walk${i + 1}`, img);
    });
    writeFileSync(join(OUT, `${f.id}-walk.png`), encodeApng(frames, 140));
    const strip = blank(frame.w * frames.length, frame.h);
    frames.forEach((img, i) => paste(strip, img, i * frame.w, 0));
    save(`${f.id}-walk-strip`, strip);
  }
}
if (!only.length || only.includes("ground")) {
  const img = timed("ground", () => groundPicture(loadModel, MODELS));
  save("ground", img);
  made.set("ground", img);
}
if (!only.length || only.includes("card")) {
  const img = timed("card", () => cardPicture(loadModel, MODELS));
  save("card", img);
  made.set("card", img);
}

// The sheet: every subject and pose on a plain mid-grey ground, no words.
if (!only.length) {
  const get = (n: string) => made.get(n) ?? decodePng(readFileSync(join(OUT, `${n}.png`)));
  const gap = 24;
  const rows: Image[][] = [
    ["miner-idle", "miner-swing", "miner-hit", "miner-walk1", "miner-walk2", "miner-walk3", "miner-walk4"].map(get),
    ["beast-idle", "beast-lunge", "boss-idle", "boss-slam"].map(get),
    [get("ground")],
    [get("card")],
  ];
  const width = Math.max(...rows.map((r) => r.reduce((s, i) => s + i.w + gap, gap)));
  const height = rows.reduce((s, r) => s + Math.max(...r.map((i) => i.h)) + gap, gap);
  const sheet = blank(width, height, [128, 128, 128, 255]);
  let y = gap;
  for (const r of rows) {
    const rh = Math.max(...r.map((i) => i.h));
    let x = gap;
    for (const img of r) {
      paste(sheet, img, x, y + rh - img.h); // figures share the row's baseline
      x += img.w + gap;
    }
    y += rh + gap;
  }
  writeFileSync(join(ROOT, "sheet.png"), encodePng(sheet));
  writeFileSync(join(ROOT, "timings.json"), JSON.stringify({ pxPerVoxel: +PX.toFixed(3), timings }, null, 2) + "\n");
}

// Review: each picture at full size beside itself shrunk to 96 px tall, on grey.
if (REVIEW) {
  for (const [name, img] of made) {
    const small = scaleToHeight(img, 96);
    const big = img.h > 420 ? scaleToHeight(img, 420) : img;
    const w = big.w + small.w + 48;
    const h = Math.max(big.h, small.h) + 32;
    const out = blank(w, h, [128, 128, 128, 255]);
    paste(out, big, 16, 16);
    paste(out, small, big.w + 32, 16 + big.h - small.h);
    writeFileSync(join(REVIEW, `${name}.png`), encodePng(out));
  }
  // All figures at 96 px in a row, the way a hand of icons would show them.
  const smalls = [...made].filter(([n]) => !n.includes("walk") && n !== "ground" && n !== "card").map(([, i]) => scaleToHeight(i, 96));
  if (smalls.length) {
    const row = blank(smalls.reduce((s, i) => s + i.w + 12, 12), 120, [128, 128, 128, 255]);
    let x = 12;
    for (const s of smalls) {
      paste(row, s, x, 12);
      x += s.w + 12;
    }
    writeFileSync(join(REVIEW, "all-96.png"), encodePng(row));
  }
}
for (const t of timings) console.log(`${t.picture.padEnd(14)} ${t.ms} ms`);
