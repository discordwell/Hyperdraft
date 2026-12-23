// Cuts the painter's figures to their own outline, finds their feet, and writes them where the client takes them from,
// with the table of what stands how large (client/stage/pictures.ts).
//
//   node games/moult/tools/figures.mjs <the painter's folder> [name ...]
//
// The folder holds hero/, foe/, cast/ and ground/ as webp or png; a beast's rest picture may lie at foe/<id>.webp. Names
// (`hero/crush`, `foe/stag/low`) cut those alone. What the script cannot see is in MEND, by hand: a pose painted larger
// or smaller than its sheet, feet that are not the lowest thing in the picture.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../client/pictures");
const TABLE = join(HERE, "../client/stage/pictures.ts");
const KEPT = join(HERE, "figures.json");

/** A figure's sheet is sent this high at most, in px: twice what she stands on a laptop's screen, times her height against hers. */
const HIGH = 860;
const QUALITY = 80;
/** How high each stands against her, hers 1 (design: FOES-FOR-PICTURES). */
export const TALL = { hero: 1, cast: 1, watchman: 0.95, trapjaw: 0.8, "corpse-carrier": 0.95, bombardier: 0.7, sexton: 0.72, "sexton-hen": 0.62, grub: 0.35, ked: 0.36, pismire: 0.45, "snail-hunter": 0.7, squire: 0.98, antlion: 1.05, slater: 0.9, annis: 1.15, stag: 1.4, wallfish: 1.75, hornet: 1.25,
  "victuallers-man": 1, "victuallers-man-2": 1, "victuallers-man-3": 1, "chucker-out-2": 1.2, "sabre-wasp": 0.95, chinch: 0.45, dubber: 0.8, spitter: 0.95, "long-legs": 1.25, blackbeetle: 0.62, "chucker-out": 1.2, earwig: 1, "earwig-young": 0.25,
  "thumb-splitter": 1.3, "queue-1": 1.3, "queue-2": 1.15, "queue-3": 1, "queue-4": 0.85, "death-watch": 1.4, "number-nine": 1.5, robber: 1.8, victualler: 1.6,
  vinegaroon: 1.1, "seam-louse": 0.6, courser: 0.9, doorhead: 1.2, "master-gunner": 1, "barber-surgeon": 1.4, taster: 0.8, headsman: 1.5, petitioner: 0.6,
  "sir-aubrey": 1.2, "bet-hannaway": 0.9, "kings-leg": 3, "kings-tongue": 1.8, "dowager-1": 1.2, "dowager-2": 1.8, "king-at-nineteen": 3, "loy-king": 3, "loy-her": 1.1, "loy-open": 0.8, loy: 0.55 };

/**
 * By picture: `by`, how much larger it is to be drawn than its px say against its sheet's; `foot`, where it stands, as
 * shares of the cut picture's width and height. By the painter's own name: `as`, the name it has here; `skip`, not taken.
 */
const MEND = existsSync(join(HERE, "mend.json")) ? JSON.parse(readFileSync(join(HERE, "mend.json"), "utf8")) : {};

const [root, ...only] = process.argv.slice(2);
if (root === undefined) throw new Error("node games/moult/tools/figures.mjs <the painter's folder> [name ...]");

/** Every picture in the folder: its name here and its file. A beast alone at foe/<id> is its rest. */
function found() {
  const out = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir).sort()) {
      const at = join(dir, f);
      if (statSync(at).isDirectory()) walk(at);
      else if (/\.(webp|png)$/.test(f)) {
        const name = relative(root, at).replace(/\.\w+$/, "");
        if (!/^(hero|foe|cast|ground)\//.test(name)) continue;
        if (MEND[name]?.skip === true) continue;
        out.push({ name: MEND[name]?.as ?? (/^foe\/[^/]+$/.test(name) ? `${name}/rest` : name), file: at });
      }
    }
  };
  walk(root);
  return out;
}

const run = (args, opts = {}) => execFileSync("convert", args, { maxBuffer: 1 << 28, ...opts });

/** The outline's box, and where it meets the ground: the middle of all that stands in its lowest tenth. */
function measure(file) {
  const [w, h] = execFileSync("identify", ["-format", "%w %h ", file]).toString().trim().split(" ").map(Number);
  const a = run([file, "-alpha", "extract", "-depth", "8", "gray:-"]);
  let [x0, x1, y0, y1] = [w, 0, h, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x] > 24) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const [cw, ch] = [x1 - x0 + 1, y1 - y0 + 1];
  let [f0, f1] = [w, 0];
  for (let y = Math.round(y1 - ch * 0.1); y <= y1; y++) for (let x = x0; x <= x1; x++) if (a[y * w + x] > 24) {
    if (x < f0) f0 = x;
    if (x > f1) f1 = x;
  }
  return { x: x0, y: y0, w: cw, h: ch, foot: [(f0 + f1) / 2 - x0, ch - 1].map((v, i) => v / (i === 0 ? cw : ch)) };
}

const who = (name) => (name.startsWith("foe/") ? name.split("/")[1] : name.split("/")[0]);
const sheetOf = (name) => (name.startsWith("foe/") ? `foe/${name.split("/")[1]}/rest` : "hero/idle");

const kept = existsSync(KEPT) ? JSON.parse(readFileSync(KEPT, "utf8")) : {};
const all = found();
for (const { name, file } of all) {
  if (only.length > 0 ? !only.includes(name) : kept[name]?.at === statSync(file).mtimeMs) continue;
  const to = join(OUT, `${name}.webp`);
  mkdirSync(dirname(to), { recursive: true });
  if (name.startsWith("ground/")) {
    run([file, "-resize", "1728x>", "-quality", "82", to]);
    const [w, h] = execFileSync("identify", ["-format", "%w %h ", to]).toString().trim().split(" ").map(Number);
    kept[name] = { at: statSync(file).mtimeMs, w, h };
  } else {
    const m = measure(file);
    kept[name] = { at: statSync(file).mtimeMs, cut: [m.x, m.y, m.w, m.h], foot: m.foot.map((v) => Math.round(v * 1000) / 1000) };
  }
  console.log(name, JSON.stringify(kept[name]));
}
// Every pose of a figure is sent at its sheet's scale, so none is finer than another.
for (const { name, file } of all) {
  const k = kept[name];
  if (k?.cut === undefined) continue;
  const sheet = kept[sheetOf(name)];
  if (sheet === undefined) continue;
  const by = Math.min(1, (HIGH * (TALL[who(name)] ?? 1)) / sheet.cut[3]);
  const [x, y, w, h] = k.cut;
  const size = [Math.max(1, Math.round(w * by)), Math.max(1, Math.round(h * by))];
  const to = join(OUT, `${name}.webp`);
  if (k.w === size[0] && k.h === size[1] && existsSync(to) && only.length === 0 && k.sent === k.at) continue;
  run([file, "-crop", `${w}x${h}+${x}+${y}`, "+repage", "-resize", `${size[0]}x${size[1]}!`, "-quality", String(QUALITY), "-define", "webp:alpha-quality=85", to]);
  Object.assign(k, { w: size[0], h: size[1], sent: k.at });
}
writeFileSync(KEPT, `${JSON.stringify(Object.fromEntries(Object.entries(kept).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`);

const rows = Object.entries(kept).sort(([a], [b]) => (a < b ? -1 : 1)).flatMap(([name, k]) => {
  if (!existsSync(join(OUT, `${name}.webp`))) return [];
  const url = `new URL("../pictures/${name}.webp", import.meta.url).href`;
  if (name.startsWith("ground/")) return [`  "${name}": { url: ${url}, w: ${k.w}, h: ${k.h}, foot: [0.5, 1], tall: 1 },`];
  const sheet = kept[sheetOf(name)];
  if (sheet === undefined) return [];
  const mend = MEND[name] ?? {};
  const tall = Math.round((k.cut[3] / sheet.cut[3]) * (mend.by ?? 1) * 1000) / 1000;
  const foot = mend.foot ?? k.foot;
  return [`  "${name}": { url: ${url}, w: ${k.w}, h: ${k.h}, foot: [${foot.join(", ")}], tall: ${tall} },`];
});
writeFileSync(TABLE, `// Made by tools/figures.mjs from the painter's pictures; mended by hand in tools/mend.json. Do not edit.

/** A picture cut to its outline: its size in px, where it stands (shares of its width and height), and its height against its figure's at rest. */
export type Pic = { readonly url: string; readonly w: number; readonly h: number; readonly foot: readonly [number, number]; readonly tall: number };

export const PICTURES: Readonly<Record<string, Pic>> = {
${rows.join("\n")}
};

/** How high each stands against her, hers 1. */
export const TALL: Readonly<Record<string, number>> = ${JSON.stringify(TALL)};
`);
console.log(`${rows.length} pictures in ${relative(process.cwd(), TABLE)}`);
