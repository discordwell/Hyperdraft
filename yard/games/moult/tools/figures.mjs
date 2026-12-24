// Cuts the painter's figures to their own outline, finds their feet, and writes them where the client takes them from,
// with the table of what stands how large (client/stage/pictures.ts).
//
//   node games/moult/tools/figures.mjs [--book] <the painter's folder> [name ...]
//
// With --book the folder is the bestiary's (client/book/manner.ts): its figures go to client/pictures/book and their table is
// client/stage/leaves.ts; MEND calls them `book/<name>`, and may say what of them turns on a pin (`pins`).
//
// The folder holds hero/, foe/, cast/ and ground/ as webp or png; a beast's rest picture may lie at foe/<id>.webp. Names
// (`hero/crush`, `foe/stag/low`) cut those alone. What the script cannot see is in MEND, by hand: a pose painted larger
// or smaller than its sheet, feet that are not the lowest thing in the picture.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const BOOK = process.argv.includes("--book");
const OUT = join(HERE, BOOK ? "../client/pictures/book" : "../client/pictures");
const TABLE = join(HERE, BOOK ? "../client/stage/leaves.ts" : "../client/stage/pictures.ts");
const KEPT = join(HERE, BOOK ? "leaves.json" : "figures.json");

/** A figure's sheet is sent this high at most, in px: twice what she stands on a laptop's screen, times her height against hers. */
const HIGH = 860;
const QUALITY = 80;
/** How high each stands against her, hers 1 (design: FOES-FOR-PICTURES). */
export const TALL = { hero: 1, cast: 1, watchman: 0.95, trapjaw: 0.8, "corpse-carrier": 0.95, bombardier: 0.7, sexton: 0.72, "sexton-hen": 0.62, grub: 0.35, ked: 0.36, pismire: 0.45, "snail-hunter": 0.7, squire: 0.98, antlion: 1.05, slater: 0.9, annis: 1.15, stag: 1.4, wallfish: 1.75, hornet: 1.25,
  "victuallers-man": 1, "victuallers-man-2": 1, "victuallers-man-3": 1, "chucker-out-2": 1.2, "sabre-wasp": 0.95, chinch: 0.45, dubber: 0.8, spitter: 0.95, "long-legs": 1.25, blackbeetle: 0.62, "chucker-out": 1.2, earwig: 1, "earwig-young": 0.25,
  "thumb-splitter": 1.3, "queue-1": 1.3, "queue-2": 1.15, "queue-3": 1, "queue-4": 0.85, "death-watch": 1.4, "number-nine": 1.5, robber: 1.8, victualler: 1.6,
  vinegaroon: 1.1, "seam-louse": 0.6, courser: 0.9, doorhead: 1.2, "master-gunner": 1, "barber-surgeon": 1.4, taster: 0.8, headsman: 1.5, petitioner: 0.6,
  "sir-aubrey": 1.2, "bet-hannaway": 0.9, "kings-leg": 3, "kings-tongue": 1.8, "dowager-1": 1.2, "dowager-2": 1.8, "dowager-3": 2.4, "king-at-nineteen": 3, "loy-king": 3, "loy-her": 1.1, "loy-open": 0.8, "loy-squire": 1, "loy-dressed": 1.03, loy: 0.55 };

/**
 * By picture: `by`, how much larger it is to be drawn than its px say against its sheet's; `foot`, where it stands, as
 * shares of the cut picture's width and height; `tall`, how high it stands against its sheet, whatever its px say. By the painter's own name: `as`, the name it has here; `skip`, not taken.
 */
const MENDS = existsSync(join(HERE, "mend.json")) ? JSON.parse(readFileSync(join(HERE, "mend.json"), "utf8")) : {};
const MEND = BOOK ? Object.fromEntries(Object.entries(MENDS).filter(([k]) => k.startsWith("book/")).map(([k, v]) => [k.slice(5), v])) : MENDS;

const [root, ...only] = process.argv.slice(2).filter((a) => a !== "--book");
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
        if (!/^(hero|foe|cast|ground)\//.test(name) || (BOOK && name.startsWith("ground/"))) continue;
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
  // Its own outline is nowhere straight along an edge: there it was cut off as it was painted, or by the sheet.
  const cut = [["left", x0, null], ["right", x1, null], ["top", null, y0]].filter(([, at, up]) => {
    let run = 0, most = 0;
    for (let i = 0; i < (up === null ? ch : cw); i++) { run = a[up === null ? (y0 + i) * w + at : up * w + x0 + i] > 120 ? run + 1 : 0; most = Math.max(most, run); }
    return most > 0.055 * (up === null ? ch : cw);
  }).map(([side]) => side);
  if (cut.length > 0) console.log(`CUT OFF at its ${cut.join(" and ")}: ${file}`);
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
  if (k.w === size[0] && k.h === size[1] && existsSync(to) && (only.length === 0 ? k.sent === k.at : !only.includes(name))) continue;
  run([file, "-crop", `${w}x${h}+${x}+${y}`, "+repage", "-resize", `${size[0]}x${size[1]}!`, "-quality", String(QUALITY), "-define", "webp:alpha-quality=85", to]);
  Object.assign(k, { w: size[0], h: size[1], sent: k.at });
}
/** What the painter left standing where one should see through (`holes`: rings, px of the cut sheet of `wide` across). */
for (const [name, { holes, wide }] of Object.entries(MEND)) {
  const k = kept[name], to = join(OUT, `${name}.webp`);
  if (holes === undefined || k === undefined || !all.some((f) => f.name === name) || (only.length > 0 && !only.includes(name))) continue;
  const by = k.w / (wide ?? k.w);
  run([to, "(", "+clone", "-alpha", "extract", "(", "-size", `${k.w}x${k.h}`, "xc:white", "-fill", "black", ...holes.flatMap((ring) => ["-draw", `polygon ${ring.map(([x, y]) => `${(x * by).toFixed(1)},${(y * by).toFixed(1)}`).join(" ")}`]), "-blur", "0x0.7", ")", "-compose", "Multiply", "-composite", ")", "-compose", "CopyOpacity", "-composite", "-quality", String(QUALITY), "-define", "webp:alpha-quality=85", to]);
  Object.assign(k, { sent: null });
}
/**
 * What turns on a pin, cut off its figure (`pins`: by the piece's name its `ring`, its `pin` and its `tip`, px of the cut sheet of `wide`
 * across, laid over the figure in this order). A piece with `off` is taken out of the figure, so many px wider than itself, and `under` laid where it was, inside
 * its ring: the other side of her, turned over about half of `flop`. A piece without `off` stays on the figure too: it covers a joint. A piece may ride `on`
 * another, by its name; `less` are rings that are not its own, `clear` the places from which a ground of one colour within its ring is taken off (`fuzz`, in 100).
 * A piece may be `set` otherwise than it was painted: so `long`, and `turned` about its pin, degrees, down behind.
 * `gone` are rings of the sheet that do not stay on the figure besides. What a piece lay over is laid under the figure, or under another piece, where that says so itself: `fills`, rings of one `ink`, `strokes`, lines of one, and
 * `patches`, rings filled with the sheet from `by` beside them.
 */
for (const [name, { pins }] of Object.entries(MEND)) {
  const k = kept[name];
  if (pins === undefined || k === undefined || !all.some((f) => f.name === name) || (only.length > 0 && !only.includes(name))) continue;
  const whole = join(OUT, `${name}.webp`), by = k.w / pins.wide, line = (ring) => ring.map(([x, y]) => `${(x * by).toFixed(1)},${(y * by).toFixed(1)}`).join(" ");
  const { file } = all.find((f) => f.name === name), [x, y, w, h] = k.cut, cut = [file, "-crop", `${w}x${h}+${x}+${y}`, "+repage", "-resize", `${k.w}x${k.h}!`];
  const ring = (points, out, wider = 0) => ["(", "-size", `${k.w}x${k.h}`, "xc:black", "-fill", "white", "-draw", `polygon ${line(points)}`, ...(wider === 0 ? [] : ["-morphology", "Dilate", `Disk:${(wider * by).toFixed(1)}`]), ...(out ? ["-negate"] : []), "-blur", "0x0.7", ")"];
  const offs = pins.pieces.filter((p) => p.off !== undefined), under = pins.under;
  const blank = ["-size", `${k.w}x${k.h}`, "xc:none"], masked = (points, out, wider) => ["(", "+clone", "-alpha", "extract", ...ring(points, out, wider), "-compose", "Multiply", "-composite", ")", "-compose", "CopyOpacity", "-composite"];
  const cleared = ({ clear }) => (clear === undefined ? [] : ["(", ...cut, "-alpha", "off", "-fuzz", `${clear.fuzz}%`, "-fill", "#ff00ff", ...clear.at.flatMap(([u, v]) => ["-draw", `color ${Math.round(u * by)},${Math.round(v * by)} floodfill`]), "-fuzz", "0%", "-fill", "white", "+opaque", "#ff00ff", "-fill", "black", "-opaque", "#ff00ff", "-morphology", "Close", "Disk:1.5", "-morphology", "Dilate", "Disk:1.5", "-blur", "0x0.7", ")", "-compose", "Multiply", "-composite"]);
  const below = ({ fills = [], strokes = [], patches = [] }) => [
    ...fills.flatMap(({ ring, ink }) => ["-fill", ink, "-stroke", "none", "-draw", `polygon ${line(ring)}`]),
    ...strokes.flatMap(({ line: along, ink, wide }) => ["-fill", "none", "-stroke", ink, "-strokewidth", (wide * by).toFixed(1), "-draw", `polyline ${line(along)}`]), "-stroke", "none",
    ...patches.flatMap(({ ring: r, by: [u, v] }) => ["(", ...blank, "(", ...cut, ")", "-geometry", `${u > 0 ? "-" : "+"}${Math.abs(Math.round(u * by))}${v > 0 ? "-" : "+"}${Math.abs(Math.round(v * by))}`, "-compose", "Over", "-composite", "-geometry", "+0+0", ...masked(r, false), ")", "-compose", "Over", "-composite"]),
  ];
  for (const piece of pins.pieces) {
    const set = piece.set === undefined ? [] : ["-virtual-pixel", "none", "-distort", "SRT", `${piece.pin.map((v) => (v * by).toFixed(1)).join(",")} ${piece.set.long},1 ${piece.set.turned}`];
    run([...blank, ...below(piece), "(", ...cut, "(", "+clone", "-alpha", "extract", ...ring(piece.ring, false), "-compose", "Multiply", "-composite", ...(piece.less ?? []).flatMap((r) => [...ring(r, true), "-compose", "Multiply", "-composite"]), ...cleared(piece), ")", "-compose", "CopyOpacity", "-composite", ")", "-compose", "Over", "-composite", ...set, "-quality", String(QUALITY), "-define", "webp:alpha-quality=85", join(OUT, `${name}.${piece.name}.webp`)]);
  }
  const beneath = under === undefined ? [] : ["(", ...blank, "(", ...cut, "-flop", ")", "-geometry", `${Math.round(under.flop * by - k.w) < 0 ? "" : "+"}${Math.round(under.flop * by - k.w)}+0`, "-compose", "Over", "-composite", "-geometry", "+0+0", ...masked(under.ring, false), ")", "-compose", "Over", "-composite"];
  run([...blank, ...beneath, ...below(pins), "(", ...cut, ...offs.flatMap((p) => masked(p.ring, true, p.off)), ...(pins.gone ?? []).flatMap((r) => masked(r, true)), ")", "-compose", "Over", "-composite", "-quality", String(QUALITY), "-define", "webp:alpha-quality=85", whole]);
  Object.assign(k, { sent: null });
}
/**
 * Her without the arm she has lost (`short`: the `ring` it is within, px of the cut sheet of `wide` across, along the edge of the plate over it),
 * as `<name>-short`. What it lay over is drawn in with `strokes`, one after another: `ink`, and how `wide` its line is, or filled.
 */
const without = (name) => `${name}-short`;
for (const [name, { short, pins, wide }] of Object.entries(MEND)) {
  const k = kept[name];
  if (short === undefined || k === undefined || !all.some((f) => f.name === name) || (only.length > 0 && !only.includes(name))) continue;
  const by = k.w / (pins?.wide ?? wide ?? k.w), line = (points) => points.map(([x, y]) => `${(x * by).toFixed(1)},${(y * by).toFixed(1)}`).join(" ");
  const strokes = (short.strokes ?? []).flatMap(({ points, ink, wide: w }) => (w === undefined ? ["-fill", ink, "-stroke", "none", "-draw", `polygon ${line(points)}`] : ["-fill", "none", "-stroke", ink, "-strokewidth", String(w * by), "-draw", `stroke-linecap round polyline ${line(points)}`]));
  run([join(OUT, `${name}.webp`), "(", "+clone", "-alpha", "extract", "(", "-size", `${k.w}x${k.h}`, "xc:white", "-fill", "black", "-draw", `polygon ${line(short.ring)}`, "-blur", "0x0.7", ")", "-compose", "Multiply", "-composite", ")", "-compose", "CopyOpacity", "-composite", ...strokes, "-quality", "86", "-define", "webp:alpha-quality=85", join(OUT, `${without(name)}.webp`)]);
}
/**
 * A shell with nobody in it (`empty`), beside its rest or `as` another: what is `off` (rings) is not there, and whoever is painted in it
 * goes under `patches` (a `ring`, and `from` how far off what belongs there is found in the same picture), `fills` (a `ring` of one
 * `ink`) and `strokes` (`points`, an `ink`, how `wide`), px of the cut sheet of `wide` across. A figure whose pieces are cut off it is
 * empty without them, unless they are `kept`; and one whose feet are gone comes `down` so far, to stand on what is left.
 */
const emptied = (name) => MEND[name].empty.as ?? name.replace(/[^/]+$/, "empty");
for (const [name, { empty, wide }] of Object.entries(MEND)) {
  const k = kept[name];
  if (empty === undefined || k === undefined || !all.some((f) => f.name === name) || (only.length > 0 && !only.includes(name))) continue;
  const by = k.w / (wide ?? k.w), line = (points) => points.map(([x, y]) => `${(x * by).toFixed(1)},${(y * by).toFixed(1)}`).join(" "), sign = (v) => `${v < 0 ? "-" : "+"}${Math.abs(Math.round(v * by))}`;
  const within = (ring) => ["-alpha", "set", "(", "-size", `${k.w}x${k.h}`, "xc:black", "-fill", "white", "-draw", `polygon ${line(ring)}`, "-blur", "0x0.8", "-alpha", "off", ")", "-compose", "CopyOpacity", "-composite"];
  const { file } = all.find((f) => f.name === name), [x, y, w, h] = k.cut;
  const sheet = join(OUT, `${name}.webp`), from = empty.kept ? [file, "-crop", `${w}x${h}+${x}+${y}`, "+repage", "-resize", `${k.w}x${k.h}!`] : [sheet], off = (empty.off ?? []).flatMap((ring) => ["(", "+clone", "-alpha", "extract", "-fill", "black", "-draw", `polygon ${line(ring)}`, "-alpha", "off", ")", "-compose", "CopyOpacity", "-composite"]), laid = [...(empty.patches ?? []).map(({ ring, from: [dx, dy] }) => ["(", sheet, "-roll", `${sign(-dx)}${sign(-dy)}`, ...within(ring), ")"]), ...(empty.fills ?? []).map(({ ring, ink }) => ["(", "-size", `${k.w}x${k.h}`, `xc:${ink}`, ...within(ring), ")"])];
  const strokes = (empty.strokes ?? []).flatMap(({ points, ink, wide: w }) => ["-fill", "none", "-stroke", ink, "-strokewidth", String(w * by), "-draw", `stroke-linecap round stroke-linejoin round polyline ${line(points)}`]);
  mkdirSync(dirname(join(OUT, emptied(name))), { recursive: true });
  run([...from, ...off, ...laid.flatMap((l) => [...l, "-compose", "Over", "-composite"]), ...strokes, ...(empty.down === undefined ? [] : ["-roll", `+0+${Math.round(empty.down * by)}`]), "-quality", String(QUALITY), "-define", "webp:alpha-quality=85", join(OUT, `${emptied(name)}.webp`)]);
}
/**
 * More than one in one picture (`parts`, by a name: the `ring` of what is that one's, and the `gap` left where it looked out, px of the
 * cut sheet of `wide` across): `<dir>/part-<name>` is that much of the figure, `<dir>/gap-<name>` the hole, each a sheet as large as the whole.
 */
const partsOf = (name) => Object.keys(MEND[name]?.parts ?? {}).flatMap((p) => ["part", "gap"].map((what) => name.replace(/[^/]+$/, `${what}-${p}`)));
for (const [name, { parts, wide }] of Object.entries(MEND)) {
  const k = kept[name];
  if (parts === undefined || k === undefined || !all.some((f) => f.name === name) || (only.length > 0 && !only.includes(name))) continue;
  const { file } = all.find((f) => f.name === name), [x, y, w, h] = k.cut, by = k.w / (wide ?? k.w), line = (ring) => ring.map(([a, b]) => `${(a * by).toFixed(1)},${(b * by).toFixed(1)}`).join(" ");
  for (const [p, { ring, gap }] of Object.entries(parts)) {
    const to = (what) => ["-quality", String(QUALITY), "-define", "webp:alpha-quality=85", join(OUT, `${name.replace(/[^/]+$/, `${what}-${p}`)}.webp`)];
    run([file, "-crop", `${w}x${h}+${x}+${y}`, "+repage", "-resize", `${k.w}x${k.h}!`, "(", "+clone", "-alpha", "extract", "(", "-size", `${k.w}x${k.h}`, "xc:black", "-fill", "white", "-draw", `polygon ${line(ring)}`, "-blur", "0x0.7", ")", "-compose", "Multiply", "-composite", ")", "-compose", "CopyOpacity", "-composite", ...to("part")]);
    run(["-size", `${k.w}x${k.h}`, "xc:none", "-fill", "#241a19", "-draw", `polygon ${line(gap)}`, ...to("gap")]);
  }
}
function inside(ring, a, b) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (yi > b !== yj > b && a < ((xj - xi) * (b - yi)) / (yj - yi) + xi) c = !c; }
  return c;
}
/**
 * In what order she is painted, plate by plate from below (paint.ts `TEMPERA`): what the contour shuts in is a piece, those of
 * no size go with their neighbour, and those inside a ring of MEND `one` are one. By their area one after another they make up
 * all of her, so as much of her is painted as she has of the Shell hers holds. Beside each hard pose of hers a picture half as
 * large: red, when a point is painted; green, when its piece is done and the contour round it drawn; blue, how long that piece takes, times 4.
 */
function ordered(name, k) {
  const { file } = all.find((f) => f.name === name), [x, y, w0, h0] = k.cut, [w, h] = [k.w, k.h], n = w * h;
  const px = run([file, "-crop", `${w0}x${h0}+${x}+${y}`, "+repage", "-resize", `${w}x${h}!`, "-alpha", "on", "-depth", "8", "rgba:-"]);
  const open = new Uint8Array(n), solid = new Uint8Array(n), piece = new Int32Array(n).fill(-1), pieces = [];
  for (let i = 0; i < n; i++) {
    const [r, g, b, a] = [px[i * 4], px[i * 4 + 1], px[i * 4 + 2], px[i * 4 + 3]];
    solid[i] = a > 100 ? 1 : 0;
    open[i] = a > 200 && 0.65 * Math.max(r, g, b) + 0.35 * (0.3 * r + 0.59 * g + 0.11 * b) > 76 ? 1 : 0;
  }
  const wide = MEND[name]?.pins?.wide ?? MEND[name]?.wide ?? w, rings = (MEND[name]?.one ?? []).map((ring) => ring.map(([a, b]) => [(a * w) / wide, (b * w) / wide]));
  const about = (i) => [i % w > 0 ? i - 1 : i, i % w < w - 1 ? i + 1 : i, i >= w ? i - w : i, i < n - w ? i + w : i];
  for (let i = 0; i < n; i++) {
    if (open[i] === 0 || piece[i] >= 0) continue;
    const at = pieces.length, all = [i];
    piece[i] = at;
    for (let q = 0; q < all.length; q++) for (const j of about(all[q])) if (open[j] === 1 && piece[j] < 0) { piece[j] = at; all.push(j); }
    pieces.push(all);
  }
  const least = n * 0.0016, groups = [];
  const ring = new Map();
  for (const all of pieces) {
    if (all.length < least) { for (const i of all) piece[i] = -1; continue; }
    const mx = all.reduce((v, i) => v + (i % w), 0) / all.length, my = all.reduce((v, i) => v + Math.floor(i / w), 0) / all.length, r = rings.findIndex((x) => inside(x, mx, my));
    if (r >= 0 && ring.has(r)) ring.get(r).push(...all);
    else { const own = [...all]; groups.push(own); if (r >= 0) ring.set(r, own); }
  }
  // From below: by where the middle of each is.
  // A limb held up (MEND `lies`) has the place it has as it hangs, a share of her height from above, so the same plates are painted whatever she does.
  const lies = (MEND[name]?.lies ?? []).map(({ y, ring }) => ({ y: y * h, ring: ring.map(([a, b]) => [(a * w) / wide, (b * w) / wide]) }));
  const middle = (all) => { const mx = all.reduce((v, i) => v + (i % w), 0) / all.length, my = all.reduce((v, i) => v + Math.floor(i / w), 0) / all.length; return lies.find((l) => inside(l.ring, mx, my))?.y ?? my; };
  const order = groups.map((all) => ({ all, y: middle(all) })).sort((a, b) => b.y - a.y).map(({ all }) => all);
  piece.fill(-1);
  order.forEach((all, j) => { for (const i of all) piece[i] = j; });
  // A contour goes with the piece it was drawn round first; the rest with whatever is nearest.
  for (let j = 0; j < order.length; j++) {
    let edge = order[j];
    for (let r = 0; r < Math.max(3, Math.round(h / 95)); r++) { const next = []; for (const i of edge) for (const q of about(i)) if (solid[q] === 1 && piece[q] < 0) { piece[q] = j; next.push(q); } edge = next; }
  }
  let edge = [];
  for (let i = 0; i < n; i++) if (piece[i] >= 0) edge.push(i);
  while (edge.length > 0) { const next = []; for (const i of edge) for (const q of about(i)) if (piece[q] < 0) { piece[q] = piece[i]; next.push(q); } edge = next; }
  const total = order.reduce((v, all) => v + all.length, 0), when = [];
  let sum = 0;
  for (const all of order) {
    let [top, low] = [h, 0];
    for (const i of all) { const v = Math.floor(i / w); if (v < top) top = v; if (v > low) low = v; }
    when.push({ from: sum / total, to: (sum + all.length) / total, top, low });
    sum += all.length;
  }
  const out = Buffer.alloc(n * 3);
  for (let i = 0; i < n; i++) {
    const p = when[piece[i]], up = Math.min(1, Math.max(0, (p.low - Math.floor(i / w)) / Math.max(1, p.low - p.top)));
    out[i * 3] = Math.round(255 * (p.from + (p.to - p.from) * up));
    out[i * 3 + 1] = Math.round(255 * p.to);
    out[i * 3 + 2] = Math.min(255, Math.round(255 * 4 * (p.to - p.from)));
  }
  run(["-size", `${w}x${h}`, "-depth", "8", "rgb:-", "-sample", "50%", "-define", "webp:lossless=true", join(OUT, `${name}.order.webp`)], { input: out });
  console.log(`${name}: ${order.length} pieces, ${when.map((p) => Math.round(p.to * 100)).join(" ")}`);
}
/** Where she and the shell she was in are one picture (MEND `she`: the ring that is her): white what is her, a drawing on vellum, black the shell, painted. */
function parted(name, k) {
  const { she, wide } = MEND[name], by = k.w / wide;
  run(["-size", `${k.w}x${k.h}`, "xc:black", "-fill", "white", "-draw", `polygon ${she.map(([x, y]) => `${(x * by).toFixed(1)},${(y * by).toFixed(1)}`).join(" ")}`, "-resize", "50%", "-define", "webp:lossless=true", join(OUT, `${name}.order.webp`)]);
}
/**
 * Her drawing: the lines of the picture as a pen draws them, all of one thinness, dark on white. Of a hard pose the middles of
 * its contours; of a bare one, which is a drawing already, its own lines.
 */
function penned(name, k) {
  const { file } = all.find((f) => f.name === name), [x, y, w0, h0] = k.cut, [w, h] = [k.w, k.h], n = w * h, { she, wide: across } = MEND[name] ?? {}, bare = name.startsWith("hero/soft") || she !== undefined;
  const px = run([file, "-crop", `${w0}x${h0}+${x}+${y}`, "+repage", "-resize", `${w}x${h}!`, "-alpha", "on", "-depth", "8", "rgba:-"]);
  const lum = new Float32Array(n), a = new Float32Array(n), out = Buffer.alloc(n);
  for (let i = 0; i < n; i++) { a[i] = px[i * 4 + 3] / 255; lum[i] = (0.65 * Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) + 0.35 * (0.3 * px[i * 4] + 0.59 * px[i * 4 + 1] + 0.11 * px[i * 4 + 2])) / 255; }
  if (bare) {
    const hers = she?.map(([p, q]) => [(p * w) / across, (q * w) / across]), lit = [...lum].filter((_, i) => a[i] > 0.9 && i % 7 === 0 && (hers === undefined || inside(hers, i % w, Math.floor(i / w)))).sort((p, q) => p - q), paper = lit[Math.floor(lit.length * 0.75)], dark = lit[Math.floor(lit.length * 0.03)];
    for (let i = 0; i < n; i++) out[i] = Math.round(255 * (1 - a[i] * Math.min(1, Math.max(0, (paper * 0.93 - lum[i]) / Math.max(0.05, paper * 0.93 - dark)))));
  } else {
    // Thinned to one point wide (Zhang and Suen), and drawn again with a nib that gives a little.
    const on = new Uint8Array(n);
    for (let i = 0; i < n; i++) on[i] = a[i] > 0.5 && lum[i] < 0.265 ? 1 : 0;
    // Specks in the colour are no line.
    const been = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (on[i] === 1 && been[i] === 0) {
      const all = [i];
      been[i] = 1;
      for (let q = 0; q < all.length; q++) for (const d of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) { const j = all[q] + d; if (on[j] === 1 && been[j] === 0) { been[j] = 1; all.push(j); } }
      if (all.length < 22) for (const j of all) on[j] = 0;
    }
    for (let changed = true; changed;) {
      changed = false;
      for (const step of [0, 1]) {
        const off = [];
        for (let v = 1; v < h - 1; v++) for (let u = 1; u < w - 1; u++) {
          const i = v * w + u;
          if (on[i] === 0) continue;
          const p = [on[i - w], on[i - w + 1], on[i + 1], on[i + w + 1], on[i + w], on[i + w - 1], on[i - 1], on[i - w - 1]], many = p.reduce((x, y) => x + y, 0);
          if (many < 2 || many > 6) continue;
          let turns = 0;
          for (let j = 0; j < 8; j++) if (p[j] === 0 && p[(j + 1) % 8] === 1) turns += 1;
          if (turns !== 1) continue;
          if (step === 0 ? p[0] * p[2] * p[4] === 0 && p[2] * p[4] * p[6] === 0 : p[0] * p[2] * p[6] === 0 && p[0] * p[4] * p[6] === 0) off.push(i);
        }
        for (const i of off) on[i] = 0;
        if (off.length > 0) changed = true;
      }
    }
    const thick = new Float32Array(n);
    for (let v = 2; v < h - 2; v++) for (let u = 2; u < w - 2; u++) if (on[v * w + u] === 1) {
      const r = 1.15 + 0.4 * Math.sin(u * 0.031 + v * 0.023);
      for (let dv = -2; dv <= 2; dv++) for (let du = -2; du <= 2; du++) { const i = (v + dv) * w + u + du, d = Math.max(0, Math.min(1, r + 0.5 - Math.hypot(du, dv))); if (d > thick[i]) thick[i] = d; }
    }
    for (let i = 0; i < n; i++) out[i] = Math.round(255 * (1 - thick[i]));
    // Her face and hair (MEND `own`) in their own lines: thinned, there is no look in the eyes.
    const { own, pins, wide } = MEND[name] ?? {}, by = w / (pins?.wide ?? wide ?? w);
    if (own !== undefined) for (let i = 0; i < n; i++) if (inside(own.map(([p, q]) => [p * by, q * by]), i % w, Math.floor(i / w))) out[i] = Math.round(255 * (1 - a[i] * Math.min(1, Math.max(0, (0.5 - lum[i]) / 0.24))));
  }
  run(["-size", `${w}x${h}`, "-depth", "8", "gray:-", "-quality", "82", join(OUT, `${name}.pen.webp`)], { input: out });
}
if (BOOK) for (const [name, k] of Object.entries(kept)) if ((name.startsWith("hero/") || name === "cast/front") && k.w !== undefined && all.some((f) => f.name === name) && (only.length === 0 || only.includes(name))) { penned(name, k); if (MEND[name]?.she !== undefined) parted(name, k); else if (!name.startsWith("hero/soft")) ordered(name, k); }
writeFileSync(KEPT, `${JSON.stringify(Object.fromEntries(Object.entries(kept).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`);

const rows = Object.entries(kept).sort(([a], [b]) => (a < b ? -1 : 1)).flatMap(([name, k]) => {
  if (!existsSync(join(OUT, `${name}.webp`))) return [];
  const at = (n) => `new URL("../pictures/${BOOK ? "book/" : ""}${n}.webp", import.meta.url).href`, url = at(name);
  if (name.startsWith("ground/")) return [`  "${name}": { url: ${url}, w: ${k.w}, h: ${k.h}, foot: [0.5, 1], tall: 1 },`];
  const sheet = kept[sheetOf(name)];
  if (sheet === undefined) return [];
  const mend = MEND[name] ?? {};
  const tall = mend.tall ?? Math.round((k.cut[3] / sheet.cut[3]) * (mend.by ?? 1) * 1000) / 1000;
  const foot = mend.foot ?? k.foot;
  const round = (v) => Math.round(v * 1000) / 1000, pieces = (mend.pins?.pieces ?? []).map((p) => `{ url: ${at(`${name}.${p.name}`)}, pin: [${round(p.pin[0] / mend.pins.wide)}, ${round((p.pin[1] * k.w) / mend.pins.wide / k.h)}]${p.tip === undefined ? "" : `, tip: [${round(p.tip[0] / mend.pins.wide)}, ${round((p.tip[1] * k.w) / mend.pins.wide / k.h)}]`}, share: ${p.share ?? 1}${p.on === undefined ? "" : `, on: ${mend.pins.pieces.findIndex((q) => q.name === p.on)}`} }`);
  return [[name, url], ...(mend.short === undefined ? [] : [[without(name), at(without(name))]]), ...(mend.empty === undefined ? [] : [[emptied(name), at(emptied(name)), []]]), ...partsOf(name).map((n) => [n, at(n), []])].map(([name_, url_, own = pieces]) => `  "${name_}": { url: ${url_}, w: ${k.w}, h: ${k.h}, foot: [${foot.join(", ")}], tall: ${tall}${existsSync(join(OUT, `${name}.order.webp`)) ? `, order: ${at(`${name}.order`)}` : ""}${existsSync(join(OUT, `${name}.pen.webp`)) ? `, pen: ${at(`${name}.pen`)}` : ""}${own.length === 0 ? "" : `, arm: [${own.join(", ")}]`} },`);
});
if (BOOK) writeFileSync(TABLE, `// Made by tools/figures.mjs --book from the painter's pictures; mended by hand in tools/mend.json. Do not edit.

import type { Pic } from "./pictures.ts";

/** The bestiary's figures, by the names the painted ones have (pictures.ts). */
export const LEAVES: Readonly<Record<string, Pic>> = {
${rows.join("\n")}
};
`);
else writeFileSync(TABLE, `// Made by tools/figures.mjs from the painter's pictures; mended by hand in tools/mend.json. Do not edit.

/** A picture cut to its outline: its size in px, where it stands (shares of its width and height), and its height against its figure's at rest. */
export type Pic = {
  readonly url: string; readonly w: number; readonly h: number; readonly foot: readonly [number, number]; readonly tall: number;
  /** In what order she is painted, plate by plate, and her drawing in pen (tools/figures.mjs, ordered and penned). */
  readonly order?: string; readonly pen?: string;
  /** What of it turns on a pin, over the rest in this order: a picture as large as the whole, where the pin goes through it, where it strikes, how much of the turn it makes, and which of them it rides on. */
  readonly arm?: readonly { readonly url: string; readonly pin: readonly [number, number]; readonly tip?: readonly [number, number]; readonly share: number; readonly on?: number }[];
};

export const PICTURES: Readonly<Record<string, Pic>> = {
${rows.join("\n")}
};

/** How high each stands against her, hers 1. */
export const TALL: Readonly<Record<string, number>> = ${JSON.stringify(TALL)};
`);
console.log(`${rows.length} pictures in ${relative(process.cwd(), TABLE)}`);
if (BOOK) await import("./solid.mjs");
