// The build's picture step (sync-art.ts): the art folder's paintings put into `public/art/<style>/` no larger than they
// are ever drawn (picture-sizes.ts), and two small tables made from them for the page itself: each place as a few hundred
// bytes (tiny.gen.ts) and each figure's measures (shapes.gen.ts). The folder read is never written to. A picture already
// small enough is copied as it is, and so is every one on a machine with no browser to press them (press.ts), said in the
// step's last line. What was pressed once is kept under node_modules/.cache, by the picture's own bytes.
//
// The tables are committed, like the catalog. They are made again when the paintings they were made from change.

import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { FACE_NAME, FACE_SIDE, SMALL_NAME } from "../src/shared/assets/carried.ts";
import { rowOf } from "../src/shared/assets/tables.ts";
import { copySize, shapeOf, wholeShape } from "../src/stage/shape.ts";
import type { Press } from "./press.ts";
import { openPress } from "./press.ts";
import { sha } from "./paintings.ts";
import { smallQuality, smallWidth, LIGHTER, pressedAnyway, qualityOf, servedWidth } from "./picture-sizes.ts";

/** A WebP's or PNG's size, read from its head; null for a file that is neither. */
export function sizeOf(b: Buffer): { readonly w: number; readonly h: number } | null {
  if (b.toString("latin1", 0, 4) === "RIFF") {
    const t = b.toString("latin1", 12, 16);
    if (t === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (t === "VP8L") {
      const n = b.readUInt32LE(21);
      return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 };
    }
    if (t === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
    return null;
  }
  return b.length > 24 && b[0] === 0x89 ? { w: b.readUInt32BE(16), h: b.readUInt32BE(20) } : null;
}

/** Runs `fn` over `list`, `n` at a time. */
async function each<T>(list: readonly T[], n: number, fn: (t: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await fn(list[i++]!); }));
}

/** A painting: its name, its file's name, and where that file is on this machine. */
export type Picture = { readonly stem: string; readonly file: string; readonly at: string };

/**
 * Puts every picture into `out` by its own name, pressed to its served width, and beside each card's,
 * face's and place's its small copy, and beside whoever's face is cut from his figure (`heads`, by the figure's id: heads.ts HEADS) that
 * face alone (small-copy.ts). Returns the files' new names, what each is
 * called in a build (`made`, by its new name: the painting's hash and how it was pressed, so the same painting keeps its
 * name whichever browser pressed it), and a line for the log. `press` is opened only when something is not in the cache yet.
 */
export async function placePictures(pictures: readonly Picture[], out: string, cache: string, heads: Readonly<Record<string, readonly [number, number, number]>>, press: () => Promise<Press | null>): Promise<{ readonly files: Readonly<Record<string, string>>; readonly made: Readonly<Record<string, string>>; readonly said: string }> {
  mkdirSync(cache, { recursive: true });
  const files: Record<string, string> = {};
  const made: Record<string, string> = {};
  const plain: string[] = [];
  let pressed = 0;
  let was = 0;
  let is = 0;
  await each(pictures, 6, async ({ stem, file, at: src }) => {
    const bytes = readFileSync(src);
    const size = sizeOf(bytes);
    /** What is made of the painting, once, and kept under `as`; null with no browser on this machine. */
    const once = async (as: string, make: (p: Press) => Promise<Buffer>): Promise<string | null> => {
      const kept = join(cache, `${sha(bytes).slice(0, 24)}-${as}.webp`);
      if (!existsSync(kept)) {
        const p = await press();
        if (p === null) return null;
        const tmp = `${kept}.${process.pid}`;
        writeFileSync(tmp, await make(p));
        renameSync(tmp, kept);
      }
      return kept;
    };
    /** The painting `w` wide. */
    const copy = (w: number, quality: number): Promise<string | null> => {
      const h = Math.round((size!.h * w) / size!.w);
      return once(`${w}x${h}-${Math.round(quality * 100)}`, (p) => p.shrink(src, w, h, quality));
    };
    const put = (name: string, from: string, to: string, by: string) => {
      copyFileSync(from, join(out, to));
      files[name] = to;
      made[to] = by.slice(0, 8);
    };
    was += bytes.length;
    const w = size === null ? 0 : servedWidth(stem, size.w, size.h);
    const kept = size === null || (w === size.w && !pressedAnyway(stem)) ? null : await copy(w, qualityOf(stem));
    if (kept === null && size !== null && w !== size.w) plain.push(`${stem} (${size.w} wide, drawn at most ${w})`);
    if (kept === null || statSync(kept).size > bytes.length * LIGHTER) {
      put(stem, src, file, sha(bytes));
      is += bytes.length;
    } else {
      put(stem, kept, `${stem}.webp`, sha(basename(kept)));
      is += statSync(kept).size;
      pressed++;
    }
    const less = size === null ? null : smallWidth(stem, size.w, size.h);
    const small = less === null ? null : await copy(less, smallQuality(stem));
    if (small !== null) put(`${stem}.${SMALL_NAME}`, small, `${stem}.${SMALL_NAME}.webp`, sha(basename(small)));
    const head = /^char\.([^.]+)\.idle$/.exec(stem)?.[1];
    const [x, y, r] = (head === undefined ? undefined : heads[head]) ?? [0, 0, 0];
    const face = size === null || r === 0 ? null : await once(`face-${x}-${y}-${r}-${FACE_SIDE}`, (p) => p.cut(src, x * size.w, y * size.h, 4 * r * size.h, FACE_SIDE, qualityOf("bust.")));
    if (face !== null) put(`${stem}.${FACE_NAME}`, face, `${stem}.${FACE_NAME}.webp`, sha(basename(face)));
  });
  const mb = (n: number) => `${(n / 1e6).toFixed(1)} MB`;
  const said = `${pressed} of ${pictures.length} pictures pressed to the size they are drawn (${mb(was)} to ${mb(is)})${plain.length === 0 ? "" : `; no browser on this machine to press the other ${plain.length}, so they went in as they are: ${plain.slice(0, 6).join(", ")}${plain.length > 6 ? " and more" : ""}`}`;
  return { files, made, said };
}

/** The pictures a room is made of: each has a tiny copy. */
const ROOM = /^(?:bg|panel|shop|dayoff|duty)\.|^map\.harrow$|^office\.(?:base$|window\.)/;
/** The tiny copy's width in pixels, and its quality. */
const TINY_W = 28;
const TINY_Q = 0.4;

const head = (what: string, from: string): string => `// Generated by scripts/pictures.ts from the art folder's paintings: ${what}. Do not edit; run \`pnpm client:art\`.\n// made from ${from}\n\n`;

/** The hash the table at `path` was made from, or null. */
const madeFrom = (path: string): string | null => (existsSync(path) ? (/^\/\/ made from (\w+)$/m.exec(readFileSync(path, "utf8"))?.[1] ?? null) : null);

/**
 * Writes the two tables where the paintings they come from have changed. `into` is src/shared/assets/. Returns a line for
 * the log, empty when both stand.
 */
export async function writeTables(pictures: readonly Picture[], into: string, press: () => Promise<Press | null>): Promise<string> {
  const said: string[] = [];
  const rooms = pictures.filter((p) => ROOM.test(p.stem)).sort((a, b) => (a.stem < b.stem ? -1 : 1));
  const figures = pictures.filter((p) => /^(?:char|person)\./.test(p.stem)).sort((a, b) => (a.stem < b.stem ? -1 : 1));
  const hashOf = (l: readonly Picture[]) => sha(l.map((p) => `${p.stem} ${sha(readFileSync(p.at))}`).join("\n")).slice(0, 16);
  const table = async <T>(name: string, list: readonly Picture[], what: string, make: (p: Press, file: string) => Promise<T>, text: (rows: ReadonlyMap<string, T>) => string): Promise<void> => {
    const path = join(into, name);
    const hash = hashOf(list);
    if (list.length === 0 || madeFrom(path) === hash) return;
    const p = await press();
    if (p === null) {
      said.push(`${name} is of other paintings, and there is no browser on this machine to make it again`);
      return;
    }
    const rows = new Map<string, T>();
    await each(list, 6, async (x) => { rows.set(x.stem, await make(p, x.at)); });
    writeFileSync(path, head(what, hash) + text(new Map(list.map((x) => [x.stem, rows.get(x.stem)!]))));
    said.push(`${name} made again (${list.length})`);
  };
  await table(
    "tiny.gen.ts",
    rooms,
    "each place as a few hundred bytes of WebP",
    async (p, file) => {
      const size = sizeOf(readFileSync(file))!;
      return (await p.shrink(file, TINY_W, Math.round((TINY_W * size.h) / size.w), TINY_Q)).toString("base64");
    },
    (rows) => `export const TINY: Readonly<Record<string, string>> = {\n${[...rows].map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n")}\n};\n`,
  );
  await table(
    "shapes.gen.ts",
    figures,
    "where each figure stands in its painting (shapes.ts)",
    async (p, file) => {
      const a = await p.alpha(file, copySize);
      return rowOf(shapeOf((i) => a.alpha[i]!, a.w, a.h) ?? wholeShape(a.w, a.h));
    },
    (rows) => `import type { Row } from "./tables.ts";\n\nexport const SHAPES: Readonly<Record<string, Row>> = {\n${[...rows].map(([k, v]) => `  ${JSON.stringify(k)}: [${v.join(", ")}],`).join("\n")}\n};\n`,
  );
  return said.join("; ");
}

/** One press for the whole step, opened when it is first needed. */
export function lazyPress(): { readonly press: () => Promise<Press | null>; readonly close: () => Promise<void> } {
  let p: Promise<Press | null> | null = null;
  return { press: () => (p ??= openPress()), close: async () => { await (await p)?.close(); } };
}
