// The sheets of a game's small copies, made at the build (src/art/small.ts draws from them): every painting the game's
// `small.ts` counts, `TALL` pixels high, packed into two pictures: what a run shows first, and the rest. A few hundred
// bytes a painting, and the whole within a second of the owner's slow line (2026-12-23).
//
// `small.ts` stands beside the game's client, its default export a `List`. A figure's idle stands for its other poses, so those have
// none. A machine with no ffmpeg makes none, and what is on its way there is drawn in code, as before.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Plugin } from "vite";
import type { SmallSheet } from "../src/art/small.ts";
import { pool, run, sizeOf } from "./pictures.ts";

/**
 * `from`: the folder of the game's finals, from the list's own. `first`: which names are on the first sheet. `also`: files of a folder under it.
 * `copy`: a game that says it for each itself, in place of `first` and `TALL`: its sheet, how tall it is at most and how many times wider; null for one that has none.
 */
type List = { readonly from: string; readonly also?: readonly string[] } & ({ readonly first: RegExp; readonly copy?: undefined } | { readonly copy: (name: string) => Size | null });
type Size = readonly [sheet: number, tall: number, wide: number];

/** How tall a copy is at most, by how its painting's name begins, in the first sheet and in the rest, and how many times wider than that it may be (a strip of land is long and low). */
const TALL: readonly (readonly [begins: string, first: number, rest: number, wide: number])[] = [["char.car_", 24, 20, 2], ["char.", 32, 24, 2], ["card.", 28, 20, 2], ["panel.", 36, 28, 2], ["bg.", 36, 28, 2], ["page/", 36, 28, 2], ["land/", 24, 20, 5], ["", 20, 16, 2]];
/** A sheet's width, and the WebP quality of its colours. */
const WIDE = 512;
const COLOURS = 30;
/** An edge in this many steps, from clear to whole: that part of a WebP is kept without loss, and weighed as much as all its colours. */
const EDGE = 5;
/** A change here makes every sheet again. */
const MADE = "2";

/** One painting's copy: its name, its pixels (RGBA) and how large the painting itself is. */
type Copy = { readonly name: string; readonly w: number; readonly h: number; readonly px: Buffer; readonly full: { readonly w: number; readonly h: number } };

/** Where each of these stands on a sheet `WIDE` across, in rows, the tallest first, and how tall the sheet is. */
export function packed<T extends { readonly name: string; readonly w: number; readonly h: number }>(of: readonly T[]): { readonly h: number; readonly at: readonly (T & { readonly x: number; readonly y: number })[] } {
  let [x, y, row] = [0, 0, 0];
  const at = [...of].sort((a, b) => b.h - a.h || (a.name < b.name ? -1 : 1)).map((c) => {
    if (x + c.w > WIDE) [x, y, row] = [0, y + row, 0];
    const here = { ...c, x, y };
    x += c.w;
    row = Math.max(row, c.h);
    return here;
  });
  return { h: y + row, at };
}

/** Even numbers only: a WebP holds colours for two by two pixels, and no copy lends its neighbour any. */
const even = (n: number): number => Math.max(2, 2 * Math.round(n / 2));

const plainly = (name: string, first: RegExp): Size => {
  const row = TALL.find(([begins]) => name.startsWith(begins))!;
  return first.test(name) ? [0, row[1], row[3]] : [1, row[2], row[3]];
};

async function copyOf(name: string, file: string, [, tall, wide]: Size): Promise<Copy | null> {
  const size = sizeOf(file);
  if (size === null) return null;
  const share = Math.min(tall / size.h, (wide * tall) / size.w);
  const [w, h] = [even(size.w * share), even(size.h * share)];
  const px = await run("ffmpeg", ["-v", "error", "-i", file, "-vf", `scale=${w}:${h}:flags=area,format=rgba,lutrgb=a='round(val*${EDGE}/255)*255/${EDGE}'`, "-f", "rawvideo", "-pix_fmt", "rgba", "-"]);
  return { name, w, h, px, full: size };
}

async function sheetOf(copies: readonly Copy[], file: string): Promise<string> {
  const { h, at } = packed(copies);
  const all = Buffer.alloc(WIDE * h * 4);
  for (const c of at) for (let y = 0; y < c.h; y++) c.px.copy(all, ((c.y + y) * WIDE + c.x) * 4, y * c.w * 4, (y + 1) * c.w * 4);
  writeFileSync(file, await run("ffmpeg", ["-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${WIDE}x${h}`, "-i", "-", "-frames:v", "1", "-c:v", "libwebp", "-quality", String(COLOURS), "-compression_level", "6", "-f", "image2pipe", "-"], all));
  return at.map((c) => `${c.name} ${c.x} ${c.y} ${c.w} ${c.h} ${c.full.w} ${c.full.h}`).join(";");
}

/** The two sheets a list asks for, each its file and what is on it, made if they are not kept yet. */
export async function smallSheets(list: string, cache: string): Promise<readonly { readonly file: string; readonly of: string }[]> {
  const l = ((await import(pathToFileURL(list).href)) as { readonly default: List }).default;
  const from = resolve(dirname(list), l.from);
  const copy = l.copy ?? ((n: string): Size | null => plainly(n, l.first));
  const names = [...(existsSync(from) ? readdirSync(from) : []), ...(l.also ?? [])].filter((f) => f.endsWith(".webp") && !/^char\.(?!.*\.idle\.webp$)/.test(f)).map((f) => f.slice(0, -".webp".length)).filter((n) => existsSync(join(from, `${n}.webp`))).sort();
  const sizes = new Map(names.flatMap((n) => { const size = copy(n); return size === null ? [] : [[n, size] as const]; }));
  const made = createHash("sha256").update(JSON.stringify([MADE, WIDE, COLOURS, EDGE, [...sizes]]));
  for (const n of sizes.keys()) made.update(readFileSync(join(from, `${n}.webp`)));
  const dir = join(cache, `small-${made.digest("hex").slice(0, 20)}`);
  const kept = join(dir, "sheets.json");
  if (!existsSync(kept)) {
    mkdirSync(dir, { recursive: true });
    const slot = pool(availableParallelism());
    const of = async (which: number): Promise<{ readonly file: string; readonly of: string } | null> => {
      const some = [...sizes].filter(([, [sheet]]) => sheet === which);
      const copies = (await Promise.all(some.map(([n, size]) => slot(() => copyOf(n, join(from, `${n}.webp`), size))))).filter((c) => c !== null);
      const file = `small-${which + 1}.webp`;
      return copies.length === 0 ? null : { file, of: await sheetOf(copies, join(dir, file)) };
    };
    const making = `${kept}-${process.pid}`;
    writeFileSync(making, JSON.stringify((await Promise.all(Array.from({ length: 1 + Math.max(1, ...[...sizes.values()].map(([sheet]) => sheet)) }, (_, which) => of(which)))).filter((s) => s !== null)));
    renameSync(making, kept);
  }
  return (JSON.parse(readFileSync(kept, "utf8")) as readonly { readonly file: string; readonly of: string }[]).map((s) => ({ ...s, file: join(dir, s.file) }));
}

const LIST = /\/small\.ts\?sheets$/;
const MODULE = "\0yard-small:";

/** The build's part: a client's import of `small.ts?sheets` is its sheets (`SmallSheet[]`). Without it that is the list itself. */
export function yardSmall(cache: string): Plugin {
  let able = true;
  return {
    name: "yard-small",
    enforce: "pre",
    apply: "build",
    async buildStart() {
      able = await run("ffmpeg", ["-hide_banner", "-encoders"]).then((out) => out.toString("utf8").includes("libwebp"), () => false);
    },
    resolveId: (id, importer) => (importer !== undefined && LIST.test(id) ? `${MODULE}${resolve(dirname(importer), id.slice(0, -"?sheets".length))}.js` : null),
    async load(id) {
      if (!id.startsWith(MODULE)) return null;
      const sheets = able ? await smallSheets(id.slice(MODULE.length, -".js".length), cache) : [];
      const all = sheets.map((s, i): string => `{ url: s${i}, of: ${JSON.stringify(s.of satisfies SmallSheet["of"])} }`);
      return `${sheets.map((s, i) => `import s${i} from ${JSON.stringify(`${s.file}?url`)};\n`).join("")}export default [${all.join(", ")}];`;
    },
  };
}
