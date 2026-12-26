// The sheets of a game's small copies, made at the build (src/art/small.ts draws from them): what a run shows first, and
// the rest. A hundred bytes or a few a painting, and the whole within a second of the owner's slow line (2026-12-23).
//
// A game writes nothing for it: every picture of its page has one, but those that come as fast themselves. One that wants to
// choose has a `small.ts` beside its client, its default export a `List`: every painting that counts, `TALL` pixels high.
// A figure's idle stands for its other poses, so those have none. A machine with no ffmpeg makes none, and what is on its
// way there is drawn in code.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Plugin } from "vite";
import type { Manifest } from "../../core/node/manifest.ts";
import { packUrl } from "../../core/node/manifest.ts";
import { BESIDES } from "../src/app/early.ts";
import { comesNext } from "../src/art/ahead.ts";
import type { SmallSheet } from "../src/art/small.ts";
import { SMALL_LIST, keyOf } from "../src/art/small.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import type { Copies } from "./pictures.ts";
import { pool, run, sizeOf } from "./pictures.ts";

/**
 * `from`: the folder of the game's finals, from the list's own. `first`: which names are on the first sheet. `also`: files of a folder under it.
 * `copy`: a game that says it for each itself, in place of `first` and `TALL`: its sheet, how tall it is at most and how many times wider; null for one that has none; `all`: the names of every one there is.
 */
type List = { readonly from: string; readonly also?: readonly string[] } & ({ readonly first: RegExp; readonly copy?: undefined } | { readonly copy: (name: string, all: ReadonlySet<string>) => Size | null });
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

/** A sheet that was made: its file and what is on it. */
type Made = { readonly file: string; readonly of: string };

/** The sheets of these paintings, each by the name it has there with its file and its copy's size, made if they are not kept yet. */
async function sheetsOf(all: ReadonlyMap<string, { readonly file: string; readonly size: Size }>, cache: string): Promise<readonly Made[]> {
  const made = createHash("sha256").update(JSON.stringify([MADE, WIDE, COLOURS, EDGE, [...all].map(([n, { size }]) => [n, size])]));
  for (const { file } of all.values()) made.update(readFileSync(file));
  const dir = join(cache, `small-${made.digest("hex").slice(0, 20)}`);
  const kept = join(dir, "sheets.json");
  if (!existsSync(kept)) {
    mkdirSync(dir, { recursive: true });
    const slot = pool(availableParallelism());
    const of = async (which: number): Promise<Made | null> => {
      const some = [...all].filter(([, { size }]) => size[0] === which);
      const copies = (await Promise.all(some.map(([n, { file, size }]) => slot(() => copyOf(n, file, size))))).filter((c) => c !== null);
      const file = `small-${which + 1}.webp`;
      return copies.length === 0 ? null : { file, of: await sheetOf(copies, join(dir, file)) };
    };
    const last = Math.max(1, ...[...all.values()].map(({ size }) => size[0]));
    const making = `${kept}-${process.pid}`;
    writeFileSync(making, JSON.stringify((await Promise.all(Array.from({ length: 1 + last }, (_, which) => of(which)))).filter((s) => s !== null)));
    renameSync(making, kept);
  }
  return (JSON.parse(readFileSync(kept, "utf8")) as readonly Made[]).map((s) => ({ ...s, file: join(dir, s.file) }));
}

/** The sheets a game's own list asks for. */
async function smallSheets(list: string, cache: string): Promise<readonly Made[]> {
  const l = ((await import(pathToFileURL(list).href)) as { readonly default: List }).default;
  const from = resolve(dirname(list), l.from);
  const copy = l.copy ?? ((n: string): Size | null => plainly(n, l.first));
  const names = [...(existsSync(from) ? readdirSync(from) : []), ...(l.also ?? [])].filter((f) => f.endsWith(".webp") && !/^char\.(?!.*\.idle\.webp$)/.test(f)).map((f) => f.slice(0, -".webp".length)).filter((n) => existsSync(join(from, `${n}.webp`))).sort();
  const all = new Set(names);
  return sheetsOf(new Map(names.flatMap((n) => { const size = copy(n, all); return size === null ? [] : [[n, { file: join(from, `${n}.webp`), size }] as const]; })), cache);
}

/** Under this many bytes a picture comes as fast as its copy. */
const LEAST = 6000;
/** How many dots a copy has in a game that chose none, and one of a picture that fills a page, `ACROSS` wide or more. */
const DOTS = 480;
const PAGE_DOTS = 800;
const ACROSS = 1000;
/** All sheets of such a game together, bytes, and how many paintings are on the first: the story, his first hand, the first foes and backdrops. A game of 565 pictures had 100 KB. */
const MOST = 56_000;
const FIRST = 120;

/**
 * The build's own choice, for a game that made none: every picture of these files (`key`: the name its place has in the
 * list), their copies smaller where all of them would weigh too much. On the first sheet are those of `order`, and after
 * them the heaviest: a painting that fills a page is the last to come and leaves the largest place empty.
 */
async function plainSheets(files: readonly { readonly file: string; readonly key: string }[], order: readonly string[], cache: string): Promise<readonly Made[]> {
  const rank = new Map(order.map((file, i) => [file, i] as const));
  const sized = files.flatMap(({ file, key }) => {
    const weighs = statSync(file).size, full = weighs < LEAST ? null : sizeOf(file);
    return full === null ? [] : [{ file, key, full, weighs, rank: rank.get(file) ?? order.length }];
  });
  const first = new Set([...sized].sort((a, b) => a.rank - b.rank || b.weighs - a.weighs).slice(0, FIRST));
  const by = [...sized].sort((a, b) => (a.key < b.key ? -1 : 1));
  if (by.length === 0) return [];
  for (let share = 1; ; ) {
    const sheets = await sheetsOf(new Map(by.map((f) => {
      const { w, h } = f.full, dots = share * (Math.max(w, h) >= ACROSS ? PAGE_DOTS : DOTS);
      return [f.key, { file: f.file, size: [first.has(f) ? 0 : 1, Math.sqrt((dots * h) / w), w / h] }] as const;
    })), cache);
    const weighs = sheets.reduce((n, s) => n + statSync(s.file).size, 0);
    if (weighs <= MOST || share < 0.2) return sheets;
    share *= Math.min(0.9, (MOST / weighs) ** 1.3);
  }
}

/** What the build's own choice is made by: the files of a game's paintings in the order a run shows them, and of a figure's poses those but its idle, which stands for them all. */
export type Shown = { readonly order: readonly string[]; readonly poses: ReadonlySet<string> };

/** Reads that off the game's own tables. `fileOf`: the file of an address they give; null for a drawing, which is in its address. */
export function shownBy(game: GameClient<GameShape>, content: Partial<Record<"cards" | "relics" | "enemies", object>>, fileOf: (address: string) => string | null): Shown {
  const ids = (of: object | undefined, kind: string): string[] => Object.keys(of ?? {}).map((id) => `${kind}:${id}`);
  const foes = Object.keys(content.enemies ?? {}).map((id) => `enemy/${id}`);
  // A checkout without a game's paintings has undefined where its table looks one up.
  const files = (urls: readonly (string | null | undefined)[]): string[] => urls.flatMap((url) => (url === null || url === undefined ? null : fileOf(url)) ?? []);
  const drawn = ["hero", "player", ...foes].map((who) => game.stage.poses(who).map((pose) => game.art.figure(who, pose)));
  const idles = new Set(files(drawn.map(([idle]) => idle)));
  const order = comesNext(game, null, [...ids(content.cards, "c"), ...ids(content.relics, "r"), ...ids(content.enemies, "e")], []);
  return { order: files(order), poses: new Set(files(drawn.flatMap(([, ...others]) => others)).filter((f) => !idles.has(f))) };
}

/** The same for a game's own client, with the tables of its pack. `copies`: what is sent in place of a painting (pictures.ts), by which a build knows its files. */
export async function runShows(m: Manifest, copies: Copies): Promise<Shown> {
  const { loadShellClient } = await import("./load.ts");
  const client = (await loadShellClient(m)) as unknown as GameClient<GameShape>;
  const { content = {} } = ((await import(packUrl(m))) as Record<string, { readonly content?: Parameters<typeof shownBy>[1] }>)[m.pack.export]!;
  const sent = new Map(await Promise.all([...copies].map(async ([painting, copy]) => [painting, await copy] as const)));
  return shownBy(client, content, (address) => {
    if (address.startsWith("data:")) return null;
    const at = address.replace(/\?.*$/, ""), painting = at.startsWith("file:") ? fileURLToPath(at) : at.replace(/^\/@fs/, "");
    return sent.get(painting) ?? painting;
  });
}

const LIST = /\/small\.ts\?sheets$/;
const MODULE = "\0yard-small:";
const PICTURE = /\.(?:webp|png|jpe?g|avif)$/;

/**
 * The build's part. A client's import of `small.ts?sheets` is its own sheets (`SmallSheet[]`); without the build that is the
 * list itself. For a game that imports none the page gets the build's own: the sheets, and a list of what is on them, both
 * files beside its script, and in its head the list's name (src/art/small.ts `SMALL_LIST`). `shown`: what a run of the
 * game shows; one whose tables cannot be read in Node has every pose on its sheets, in no order.
 *
 * The first sheet, and that list, are asked for with the script's own files (src/app/early.ts `BESIDES`): asked for by the
 * script they came two answers after it, and until then a page's pictures had empty places (one game's lead, 2026-12-25).
 */
export function yardSmall(cache: string, shown?: () => Promise<Shown>): Plugin {
  let able = true;
  let own = false;
  let list: string | null = null;
  /** The first sheet: its file here where the client imports its own, then its name in the build. */
  let first: string | null = null;
  let root = "";
  return {
    name: "yard-small",
    enforce: "pre",
    apply: "build",
    configResolved: (config) => void (root = config.root),
    async buildStart() {
      [own, list, first] = [false, null, null];
      able = await run("ffmpeg", ["-hide_banner", "-encoders"]).then((out) => out.toString("utf8").includes("libwebp"), () => false);
    },
    resolveId: (id, importer) => (importer !== undefined && LIST.test(id) ? `${MODULE}${resolve(dirname(importer), id.slice(0, -"?sheets".length))}.js` : null),
    async load(id) {
      if (!id.startsWith(MODULE)) return null;
      own = true;
      const sheets = able ? await smallSheets(id.slice(MODULE.length, -".js".length), cache) : [];
      first ??= sheets[0]?.file ?? null;
      const all = sheets.map((s, i): string => `{ url: s${i}, of: ${JSON.stringify(s.of satisfies SmallSheet["of"])} }`);
      return `${sheets.map((s, i) => `import s${i} from ${JSON.stringify(`${s.file}?url`)};\n`).join("")}export default [${all.join(", ")}];`;
    },
    async generateBundle(_, bundle) {
      if (own) first = Object.values(bundle).find((f) => f.type === "asset" && f.originalFileNames.some((from) => resolve(root, from) === first))?.fileName ?? null;
      if (own || !able || shown === undefined) return;
      const files = Object.values(bundle).flatMap((f) => {
        const from = f.type === "asset" && PICTURE.test(f.fileName) ? f.originalFileNames[0] : undefined, key = keyOf(f.fileName);
        return from === undefined || key === null ? [] : [{ file: resolve(root, from), key }];
      });
      if (files.length === 0) return;
      const { order, poses } = await shown().catch((e: unknown): Shown => {
        this.warn(`the small copies of its pictures are in no order, for its tables were not read in Node: ${e instanceof Error ? e.message : String(e)}`);
        return { order: [], poses: new Set() };
      });
      const sheets = await plainSheets(files.filter(({ file }) => !poses.has(file)), order, cache);
      if (sheets.length === 0) return;
      const fileOf = (name: string, source: string | Uint8Array): string => this.getFileName(this.emitFile({ type: "asset", name, source }));
      const names = sheets.map((s) => fileOf("small.webp", readFileSync(s.file)));
      first = names[0]!;
      list = fileOf("small.json", JSON.stringify(sheets.map((s, i): SmallSheet => ({ url: basename(names[i]!), of: s.of }))));
      this.info(`${sheets.reduce((n, s) => n + s.of.split(";").length, 0)} pictures have a small copy: ${sheets.map((s) => Math.round(statSync(s.file).size / 1000)).join(" and ")} KB`);
    },
    transformIndexHtml: {
      order: "post",
      handler: () => {
        const asked = (as: "image" | "fetch", file: string | null) => (file === null ? [] : [{ tag: "link", attrs: { rel: "preload", as, crossorigin: true, [BESIDES]: true, href: `./${file}` }, injectTo: "head" as const }]);
        return [...(list === null ? [] : [{ tag: "meta", attrs: { name: SMALL_LIST, content: basename(list) }, injectTo: "head" as const }]), ...asked("fetch", list), ...asked("image", first)];
      },
    },
  };
}
