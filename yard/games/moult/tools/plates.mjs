// Brings the painter's pictures that are not figures of the fight to the size the game draws them at, and writes the
// tables of them: cards, relics, jars, people, and the pictures of the pages, the events and the story
// (client/pages/pictures.ts), and the grounds of the fights (client/book/grounds.ts).
//
//   node games/moult/tools/plates.mjs <the painter's folder>
//
// They are painted for the book, clear where the field or the vellum goes. A picture in client/pages/pictures that did not
// come from there is a bare drawing that stands in for one.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cut, piece, read, thing } from "./cut.mjs";

const CLIENT = join(dirname(fileURLToPath(import.meta.url)), "../client");
const OUT = join(CLIENT, "pages/pictures"), TABLE = join(CLIENT, "pages/pictures.ts");
const PLACES = join(CLIENT, "book/pic"), GROUNDS = join(CLIENT, "book/grounds.ts");

const [root] = process.argv.slice(2);
if (root === undefined) throw new Error("node games/moult/tools/plates.mjs <the painter's folder>");
const convert = (...args) => execFileSync("convert", args, { maxBuffer: 1 << 28 });
const sizeOf = (file) => convert(`${file}[0]`, "-format", "%w %h", "info:").toString().split(" ").map(Number);

const fit = (size, quality) => (from, to) => convert(from, "-resize", size, "-quality", quality, to);
// The hurdle stands on the ground before her in the fight (stage/Hurdle.tsx), 300 px wide.
const alone = (from, to) => thing(read(from), to, /relic\/wedge/.test(from) ? 2 : 1);
const MAKE = {
  card: fit("720x", "84"), relic: alone, jar: alone,
  person: (from, to) => convert(from, "-trim", "+repage", "-resize", "x1100", "-quality", "84", to),
  // The rest and the empty shell are low mounds with their own ends, and stand on the frame by their foot.
  page: (from, to) => (/rest-|lost/.test(from) ? convert(from, "-trim", "+repage", "-resize", "1800x>", "-quality", "82", to) : fit("1800x1400>", "82")(from, to)), scene: fit("2000x>", "82"), event: fit("1100x1500>", "82"),
};
/** Slips of the painter's in a picture, in its own measure, 2000 wide: a place that is to be as another beside it is, or bare;
 *  and a hole between limbs that he left filled with his own ground, bare out to the line round it (`from`: a point in it). */
const MENDS = {
  "scene/loy-robber": [{ at: [984, 116, 1037, 136], as: 160 }, { from: [175, 530] }, { from: [441, 521] }, { from: [432, 600] }],
  "scene/loy-victualler": [{ at: [777, 420, 795, 452] }, { at: [1312, 421, 1332, 431] }],
  "scene/loy-nine": [{ at: [1698, 68, 1732, 90], paler: 120 }, { from: [262, 300] }, { from: [695, 555] }, { from: [743, 455] }],
};
const mended = (key, file) => {
  if (MENDS[key] === undefined) return file;
  const { w, h, px } = read(file), was = Buffer.from(px), k = w / 2000, to = join(tmpdir(), `${key.replace("/", "-")}.png`);
  for (const { at, as, paler, from } of MENDS[key]) {
    if (from !== undefined) {
      const go = [Math.round(from[1] * k) * w + Math.round(from[0] * k)];
      while (go.length > 0) {
        const p = go.pop();
        if (px[4 * p + 3] === 0 || px[4 * p] < 120) continue;
        px[4 * p + 3] = 0;
        go.push(p - 1, p + 1, p - w, p + w);
      }
      continue;
    }
    const [x0, y0, x1, y1] = at.map((n) => Math.round(n * k));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const p = 4 * (y * w + x);
      if (as !== undefined) was.copy(px, p, p + 4 * Math.round(as * k), p + 4 * Math.round(as * k) + 4);
      else if (paler === undefined || Math.min(px[p], px[p + 1], px[p + 2]) > paler) px[p + 3] = 0;
    }
  }
  execFileSync("convert", ["-size", `${w}x${h}`, "-depth", "8", "RGBA:-", to], { input: px });
  return to;
};
/** The painter's own sheets, to keep a face the same: no picture of the game. */
const SHEET = /-head\.\w+$/;
const pictures = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => /\.(webp|png)$/.test(f) && !SHEET.test(f)).sort() : []);
const newer = (from, to) => !existsSync(to) || statSync(to).mtimeMs < statSync(from).mtimeMs;
const id = (f) => f.replace(/\.\w+$/, "");

const painted = new Set(/PAINTED[^[]*\[([^\]]*)\]/.exec(readFileSync(TABLE, "utf8"))?.[1].match(/[\w/-]+(?=")/g) ?? []);
// Relics and jars come six to a sheet, three across and two down (which lies where: sheets.json).
for (const [sheet, keys] of Object.entries(JSON.parse(readFileSync(new URL("./sheets.json", import.meta.url), "utf8")))) {
  const from = join(root, "sheet", `${sheet}.webp`), wanted = keys.filter((key) => existsSync(from) && !existsSync(join(root, `${key}.webp`)) && (!painted.has(key) || newer(from, join(OUT, `${key}.webp`))));
  if (wanted.length === 0) continue;
  const things = cut(read(from), 3, 2);
  for (const key of wanted) {
    const it = things[keys.indexOf(key)];
    if (it === null) throw new Error(`${sheet}: nothing lies where ${key} should`);
    mkdirSync(dirname(join(OUT, key)), { recursive: true });
    thing(it, join(OUT, `${key}.webp`));
    painted.add(key);
    console.log(key);
  }
}
// The dealers' picture is not shown: the stall is made of what is in it (client/pages/stall.tsx), Pask behind his board, bare
// where a jar and a boot of the board stood before him, and a length of the board that meets itself at both ends.
const DEALERS = "page/shop-1", dealers = join(root, `${DEALERS}.webp`), STALL = {
  pask: ["-crop", "632x473+204+795", "+repage", "-region", "16x105+0+368", "-alpha", "transparent", "-region", "84x151+548+322", "-alpha", "transparent", "+region"],
  board: ["-crop", "527x39+225+1270", "+repage", "-alpha", "off", "(", "+clone", "-flop", ")", "+append"],
};
for (const [name, cuts] of Object.entries(STALL)) {
  const to = join(OUT, `stall/${name}.webp`);
  if (!existsSync(dealers) || !newer(dealers, to)) continue;
  mkdirSync(dirname(to), { recursive: true });
  convert(dealers, ...cuts, "-quality", "86", to);
  console.log(`stall/${name}`);
}
// What a picture of an event is taken apart into: its leaf lays each piece somewhere else (client/pages/leaves.ts).
const PIECES = new URL("./pieces.json", import.meta.url);
for (const [key, { from, ...how }] of Object.entries(JSON.parse(readFileSync(PIECES, "utf8")))) {
  const sheet = join(root, `${from}.webp`), to = join(OUT, `${key}.webp`);
  if (!existsSync(sheet) || (painted.has(key) && !newer(sheet, to) && !newer(PIECES, to))) continue;
  const [x, y] = piece(read(sheet), how, to);
  painted.add(key);
  console.log(`${key}, from ${x} ${y} of its picture`);
}
const all = [];
for (const kind of Object.keys(MAKE)) {
  const own = join(OUT, kind);
  for (const f of pictures(join(root, kind))) {
    const key = `${kind}/${id(f)}`, from = join(root, kind, f), to = join(OUT, `${key}.webp`);
    if (key === DEALERS) continue;
    // A stand-in is never newer than the picture it stands in for, whatever its file says.
    if (painted.has(key) && !newer(from, to)) continue;
    mkdirSync(own, { recursive: true });
    MAKE[kind](mended(key, from), to);
    painted.add(key);
    console.log(key);
  }
  all.push(...pictures(own).map((f) => `${kind}/${id(f)}`));
}
// She as the pages have her, whole: the stage has her great arm apart, on its pin.
const HER = join(root, "hero/idle.webp"), her = join(OUT, "page/her.webp");
if (existsSync(HER) && newer(HER, her)) { MAKE.person(HER, her); console.log("page/her"); }
// And as the pen has her, to stand beside somebody who is not painted yet: the stage's own drawing (tools/figures.mjs), in brown.
const PEN = join(CLIENT, "pictures/book/hero/idle.pen.webp"), pen = join(OUT, "page/her-pen.webp");
if (existsSync(PEN) && newer(PEN, pen)) {
  convert(PEN, "-colorspace", "gray", "-resize", "x1100", "-negate", "-level", "0%,70%", "-write", "mpr:ink", "+delete", "mpr:ink", "-fill", "#6f5846", "-colorize", "100", "mpr:ink", "-alpha", "off", "-compose", "CopyOpacity", "-composite", "-quality", "84", pen);
  if (!all.includes("page/her-pen")) all.push("page/her-pen");
  console.log("page/her-pen");
}
const drawn = all.filter((k) => !painted.has(k));
const line = (k) => `  "${k}": new URL("./pictures/${k}.webp", import.meta.url).href,`;
const shape = (k) => { const [w, h] = sizeOf(join(OUT, `${k}.webp`)); return `  "${k}": ${(w / h).toFixed(3)},`; };
writeFileSync(TABLE, `// Written by tools/plates.mjs. Do not edit.

/** The pictures the pages draw, by the art table's key: \`card/<id>\`, \`relic/<id>\`, \`jar/<id>\`, \`page/<name>\`, \`scene/<id>\`, \`event/<id>\`, \`person/<id>\`. */
export const PLATES: Readonly<Record<string, string>> = {
${all.map(line).join("\n")}
};

/** Which of them the book's painter has made; the others are the bare drawings of older ones, until he has. */
export const PAINTED: ReadonlySet<string> = new Set([${all.filter((k) => painted.has(k)).map((k) => `"${k}"`).join(", ")}]);

/** How wide each is for its height: one shown whole has a frame of its own shape. */
export const SHAPES: Readonly<Record<string, number>> = {
${all.map(shape).join("\n")}
};
`);

// A ground is a frieze, three times as wide as it is high, clear where its field goes; one of another shape is not for here.
// It lies further back than whoever stands before it: a wash is laid over it, so much in 100, and a third of that over the
// strip of floor at its foot (from 87 in 100 of the height down, or where a third number says); the field behind it stays as it is. The wash is the vellum's colour, and where a place is pale
// itself a deeper one: she is bare vellum when she is Soft, and is not seen on chalk.
// The wood of the title has half a wash; with as much on all of them, one place was hardly to be told from the next (2026-12-29).
const VELLUM = "#f4e8cc", DEEPER = "#d2bd92", OLD = [VELLUM, 50], NEW = [VELLUM, 24], DARK = [VELLUM, 13];
const BACK = { "hanger-wood": OLD, cart: [VELLUM, 34], inwall: [DEEPER, 32], tanks: [DEEPER, 44], roots: DARK, table: DARK, mouth: DARK, oldshells: DARK, petitions: DARK, ring: DARK, dowager: DARK, mushrooms: [DEEPER, 34], anthill: [VELLUM, 32, 0.93], "chalk-hole": [DEEPER, 58], "sand-pit": [DEEPER, 62], "hasp-front": [DEEPER, 24], "hasp-kitchen": [DEEPER, 24], "hasp-stair": [DEEPER, 24], "hasp-street": [DEEPER, 24], "king-back": [VELLUM, 26], "king-door": [DEEPER, 34], "king-stairs": [VELLUM, 26] }, FLOOR = 0.87;
/** The grounds as they were laid last: another wash is another picture. */
const LAID = join(dirname(fileURLToPath(import.meta.url)), "laid.json"), laid = existsSync(LAID) ? JSON.parse(readFileSync(LAID, "utf8")) : {};
for (const f of pictures(join(root, "ground"))) {
  const from = join(root, "ground", f), to = join(PLACES, `${id(f)}.webp`), [w, h] = sizeOf(from);
  const [wash, back, floor = FLOOR] = BACK[id(f)] ?? NEW, high = Math.round((2172 * h) / w), foot = Math.round(high * floor);
  if (w / h < 2.5 || (!newer(from, to) && laid[id(f)] === `${wash} ${back}`)) continue;
  const grey = (n) => `gray(${n.toFixed(1)}%)`;
  convert(from, "-resize", `2172x${high}!`, "(", "-size", `2172x${high}`, `xc:${wash}`, "(", "-size", `2172x${high}`, `xc:${grey(back)}`, "-fill", grey(back / 3), "-draw", `rectangle 0,${foot} 2172,${high}`, ")", "-alpha", "off", "-compose", "CopyOpacity", "-composite", ")", "-compose", "Atop", "-composite", "-quality", "84", to);
  laid[id(f)] = `${wash} ${back}`;
  console.log(`ground/${id(f)}`);
}
writeFileSync(LAID, `${JSON.stringify(laid)}\n`);
writeFileSync(GROUNDS, `// Written by tools/plates.mjs. Do not edit.

/** The grounds that are painted, by the name the stage has for each. */
export const PLACES: Readonly<Record<string, string>> = {
${pictures(PLACES).map((f) => `  "ground/${id(f)}": new URL("./pic/${f}", import.meta.url).href,`).join("\n")}
};
`);
console.log(`${all.length} pictures, ${drawn.length} of them still drawn: ${drawn.map((d) => typeof d === "string" ? d : JSON.stringify(d)).join(" ")}`);
