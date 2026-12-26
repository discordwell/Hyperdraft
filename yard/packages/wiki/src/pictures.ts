// The wiki's pictures from the game's art run (L101: the wiki leads with pictures; W1 r1, looker-rules F1 and
// looker-screen 1: no page of the third game showed one). A page names each picture by its art key
// (`<img data-art="card/the_prize">`, html.ts `picture`). A game whose manifest names an art run has its finals
// (`<run>/final/<style>/card.the_prize.webp`): the build fills each key that has a final with its file, copied beside the
// site under `art/`, so the built site shows them wherever it is served. A key with no final is left for the game's
// client to fill, and its frame shows its drawn ground till then.
//
// A game whose client draws its pictures in code (its art table's `standIn`) has them drawn by the build where no final
// fills a key: each drawing an SVG file of its own under `art/`, at its own shape where its viewBox keeps one, else at a
// place's frame (the fourth game's W1: it shows no final, and every frame was empty).
//
// A final counts only when its bytes are a picture (W1 r2, looker-first-timer 1: in a checkout whose art was never
// pulled every final is a Git LFS pointer, a few lines of text, and the build carried 25 of them as pictures). A pointer
// fills nothing; the build's report names how many there are and how to fetch them (`pointersIn`).

import { closeSync, existsSync, openSync, readSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { encodeCells } from "../../shell/node/icons.ts";
import { sentCopy } from "../../shell/node/pictures.ts";
import { rel } from "./site/html.ts";

/** The art run's finals: each final's name (`card.the_prize`, `char.beast_moth.idle`) to its file. */
export type Finals = ReadonlyMap<string, string>;

/** Where the built site keeps the finals it shows. */
export const ART_DIR = "art";

/** How the site names the small copy of a final, which the build makes (`carried`). */
const SMALL_COPY = ".small.webp";
/** How wide one is: a thumb's frame is 70 to 160 pixels across, the plan's 68. */
const SMALL_ACROSS = 240;

/** A page that lists all of a kind, and how the site names the copy of a final it shows there: by how wide it is (`card.fix.320.webp`). */
const LISTS = /\/index\.html$/;
const LISTED_COPY = /\.(\d+)\.webp$/;

/**
 * The file the site carries at a path `fillPictures` gave a final: the final itself, or its small copy, kept in `cache`
 * from one build to the next. Four Dollars' front page showed 24 paintings of 60 to 195 KB each, 70 pixels wide: 23
 * seconds of a slow line (2026-12-23). A machine with no ffmpeg carries them as they were painted.
 */
export async function carried(path: string, from: string, cache: string): Promise<string> {
  const across = path.endsWith(SMALL_COPY) ? SMALL_ACROSS : Number(LISTED_COPY.exec(path)?.[1] ?? 0);
  if (basename(path) === basename(from) || across === 0) return from;
  return sentCopy(from, { "": { across } }, cache).catch(() => from);
}

/** An art key as the art run names its final: `card/the_prize` is `card.the_prize`. */
export const finalName = (key: string): string => key.split("/").join(".");

const PICTURE = /\.(webp|png|jpe?g)$/;

/** What a file's first bytes say it is: a picture (PNG, WebP or JPEG), a Git LFS pointer, or something else. */
export function fileKind(path: string): "picture" | "pointer" | "other" {
  const fd = openSync(path, "r");
  const head = Buffer.alloc(48);
  try {
    readSync(fd, head, 0, head.length, 0);
  } finally {
    closeSync(fd);
  }
  if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "picture";
  if (head.toString("latin1", 0, 4) === "RIFF" && head.toString("latin1", 8, 12) === "WEBP") return "picture";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "picture";
  return head.toString("latin1").startsWith("version https://git-lfs") ? "pointer" : "other";
}

/** The picture files of an art run's style folder, each with its kind; none where the folder is missing. */
function finalFiles(dir: string): (readonly [string, string, ReturnType<typeof fileKind>])[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => PICTURE.test(f))
    .map((f) => [f.replace(PICTURE, ""), join(dir, f), fileKind(join(dir, f))] as const);
}

/** The folder of a style's finals that holds the pictures drawn for the wiki alone, which the game's client does not carry. */
export const WIKI_DIR = "wiki";

/** The finals in an art run's style folder that are pictures, by name, and those of its `wiki/` folder over them; none where the folder is missing. */
export function finalsIn(dir: string): Finals {
  return new Map([dir, join(dir, WIKI_DIR)].flatMap(finalFiles).flatMap(([name, file, kind]) => (kind === "picture" ? [[name, file] as const] : [])));
}

/** The names of the finals in an art run's style folder that are Git LFS pointers, not pictures: art never pulled. */
export function pointersIn(dir: string): string[] {
  return [dir, join(dir, WIKI_DIR)].flatMap(finalFiles).flatMap(([name, , kind]) => (kind === "pointer" ? [name] : []));
}

/** The build report's line on finals that are pointers: how many, and how to fetch them; none when there are none. */
export function pointersNote(pointers: readonly string[]): string | null {
  if (pointers.length === 0) return null;
  const n = pointers.length;
  if (n === 1) return "1 of the art run's finals is a Git LFS pointer, not a picture, so its frame shows no picture in this build. Fetch it with `git lfs pull` and build again.";
  return `${n} of the art run's finals are Git LFS pointers, not pictures, so their frames show no picture in this build. Fetch them with \`git lfs pull\` and build again.`;
}

/** A picture a game draws in code, by its art key, at a size: an SVG document (the shell's `ArtTable.standIn`); null for a key it draws nothing for. */
export type Draw = (key: string, size: { readonly w: number; readonly h: number }) => string | null;

/** The small picture a list shows of a key, where the game draws one apart from its large one; null where a list shows the large one too. */
export type DrawSmall = (key: string) => string | null;

/** The SVG document an address holds (shell art/seed.ts `svgUrl`), or null where it leads to a file. */
export function svgOf(url: string): string | null {
  const body = /^data:image\/svg\+xml[^,]*,([\s\S]*)$/.exec(url)?.[1];
  return body === undefined ? null : decodeURIComponent(body);
}

/** What a card's face draws in its picture window (the shell's `CardFace`: `art`, else `glyph` on its ground). */
export type FaceArt = { readonly art: string | null; readonly glyph: string | null };

/** The card an art key names, or null for a key of anything else. */
export const cardIn = (key: string): string | null => /^card\/(.+)$/.exec(key)?.[1] ?? null;

/**
 * The glyph a card's art key is drawn as: the glyph its face shows where the game draws the card no picture (the
 * shell's `GameClient.wiki.cardFace`), else null (W1 r1 p1, looker-rules F4: 44 cards of the fourth game showed one
 * stock picture of ore that its faces never draw).
 */
export function faceGlyph(key: string, cardFace: ((id: string) => FaceArt | null) | undefined): string | null {
  const id = cardIn(key);
  if (id === null || cardFace === undefined) return null;
  const face = cardFace(id);
  return face === null || face.art !== null ? null : face.glyph;
}

/** A card's picture in cells, as a client that draws it in code gives it (the shell's `GameClient.wiki.cardPicture`). */
export type Cells = { readonly w: number; readonly h: number; readonly pixels: readonly string[]; /** True where its cells are not to be seen: they run into each other. */ readonly smooth?: boolean };

/**
 * The cells a card's picture is asked for in. On its face: the shape of its frame there (site/assets.ts `.cf-art`), and half
 * as many as that is wide in the list of all cards, so each is two pixels and they look alike. In a strip or on the plan: fewer.
 */
export const CARD_CELLS = { face: { w: 105, h: 63 }, small: { w: 64, h: 48 } } as const;

/** The cells of a picture as the SVG image that shows them (`cellsImage`), or one that was taken in the game. */
export type Imaged = { readonly w: number; readonly h: number; readonly image: string };
/** A client's picture of a card as what an SVG shows it by. */
export const imagedOf = (picture: Cells | Imaged): Imaged => ("image" in picture ? picture : { w: picture.w, h: picture.h, image: cellsImage(picture) });
/** It as an SVG document of a size. */
export const framed = ({ w, h, image }: Imaged, size: { readonly w: number; readonly h: number }): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}" viewBox="0 0 ${w} ${h}">${image}</svg>`;
/** Cells with sharp edges at any size, or `smooth`. */
export const cellsImage = ({ w, h, pixels, smooth }: Cells): string =>
  `<image width="${w}" height="${h}"${smooth === true ? "" : ' style="image-rendering:pixelated"'} href="data:image/png;base64,${Buffer.from(encodeCells(w, h, pixels)).toString("base64")}"/>`;

/**
 * A drawing that fills its whole grid with runs of cells ("M4 0h5v1H4Z", a path for each ink), as a client draws a place
 * in pixels, with those cells as one picture: it looks the same and is a fifth on the line, where two places on Delve!'s
 * front page were 37 KB each (2026-12-23). Any other drawing as it is.
 */
export function inCells(svg: string): string {
  const [, head, wide, high, paths] = /^(<svg [^>]*viewBox="0 0 (\d+) (\d+)"[^>]*>)((?:<path fill="#[\da-f]{6}" d="(?:M\d+ \d+h\d+v1H\d+Z)+"\/>)+)<\/svg>$/i.exec(svg) ?? [];
  if (paths === undefined) return svg;
  const [w, h] = [Number(wide), Number(high)];
  const pixels = Array.from({ length: w * h }, () => "");
  for (const [, ink, runs] of paths.matchAll(/fill="([^"]+)" d="([^"]+)"/g))
    for (const [x, y, n] of [...runs!.matchAll(/M(\d+) (\d+)h(\d+)/g)].map((m) => m.slice(1).map(Number) as [number, number, number])) {
      if (x + n > w || y >= h) return svg;
      pixels.fill(ink!, y * w + x, y * w + x + n);
    }
  return !pixels.includes("") ? `${head}${cellsImage({ w, h, pixels })}</svg>` : svg;
}

/** The ink a glyph's lines take in a picture where the glyph draws in the current colour. */
const GLYPH_INK = "#2b2520";

/** A glyph's drawing (an SVG body on the glyph set's 24 by 24 grid) as a picture of its own, square at `size`'s longer side. */
export function glyphPicture(body: string, size: { readonly w: number; readonly h: number }): string {
  const side = Math.max(size.w, size.h);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="-4 -4 32 32" color="${GLYPH_INK}">${body}</svg>`;
}

/** The size of a drawing whose viewBox follows the size it is drawn at (a place's ground): a place's frame, 16:9. */
const PLACE_SIZE = { w: 640, h: 360 } as const;
/** The longer side of a drawing that keeps its own shape (a card's, a keepsake's, a figure's). */
const LONG_SIDE = 480;

const viewBoxOf = (svg: string): string | null => /viewBox="([^"]+)"/.exec(svg)?.[1] ?? null;

/** A key's drawing as the site carries it: at its own shape where its viewBox keeps one at any size, else at a place's; null for a key not drawn. */
export function drawnSvg(draw: Draw, key: string): string | null {
  const [wide, high] = [{ w: 400, h: 300 }, { w: 300, h: 400 }].map((size) => viewBoxOf(draw(key, size) ?? ""));
  if (wide === undefined || wide === null || wide !== high) return draw(key, PLACE_SIZE);
  const [, , w = 1, h = 1] = wide.split(/[\s,]+/).map(Number);
  const k = LONG_SIDE / Math.max(w, h);
  return draw(key, { w: Math.round(w * k), h: Math.round(h * k) });
}

/**
 * Fills each page's pictures: `src` from the page to `art/<file>`, the key kept. A key with a final takes it, in a list
 * (`pic-thumb`, `pic-tile`, `pic-plan`) its small one where the art run has `<name>.small` (2026-12-23, Only Skating's 62
 * places), and where it has none and the frame is a thumb's or the plan's, a small copy of it as `art/<name>.small.webp`
 * (`carried`), and on a page that lists all of a kind one as wide as the game says for its frame (`listed`); one with none takes the game's drawing of it (`drawings`, or `draw` where the client draws in code, and in a
 * list `drawSmall`), written into `files` as `art/<final name>.svg`, a small one as `.small.svg`; any other is left empty.
 * Returns the finals the site must carry, by their path in the site, each with the file it copies.
 */
export function fillPictures(files: Map<string, string>, finals: Finals, draw?: Draw, drawings: Readonly<Record<string, string>> = {}, drawSmall: DrawSmall = () => null, listed: Readonly<Record<string, number>> = {}): Map<string, string> {
  const art = new Map<string, string>();
  const drawn = new Map<string, string>();
  if (finals.size === 0 && draw === undefined && Object.keys(drawings).length === 0) return art;
  for (const [path, html] of files) {
    if (!path.endsWith(".html") || !html.includes("data-art=")) continue;
    const up = rel(path, "");
    files.set(
      path,
      html.replace(/(<span class="pic ([^"]*)">)?<img data-art="([^"]+)"/g, (all, frame: string | undefined, cls: string | undefined, key: string) => {
        const named = key.replace(/&amp;/g, "&");
        const name = finalName(named);
        const small = /\bpic-(thumb|tile|plan)\b/.test(cls ?? "");
        const own = small ? finals.get(`${name}.small`) : undefined;
        const file = own ?? finals.get(name);
        if (file !== undefined) {
          const copied = own === undefined && /\bpic-(thumb|plan)\b/.test(cls ?? "") && PICTURE.test(file);
          const across = LISTS.test(path) && own === undefined ? (cls ?? "").split(" ").map((c) => listed[c]).find((w) => w !== undefined) : undefined;
          const site = `${ART_DIR}/${copied ? basename(file).replace(PICTURE, SMALL_COPY) : across !== undefined ? basename(file).replace(PICTURE, `.${across}.webp`) : basename(file)}`;
          art.set(site, file);
          return `${frame ?? ""}<img src="${up}${site}" data-art="${key}"`;
        }
        const drawing = drawings[named];
        if (draw === undefined && drawing === undefined) return all;
        const drawnSmall = small && drawing === undefined ? drawSmall(named) : null;
        const site = `${ART_DIR}/${name}${drawnSmall === null ? "" : ".small"}.svg`;
        const svg = drawn.get(site) ?? drawnSmall ?? drawing ?? drawnSvg(draw!, named);
        if (svg === null) return all;
        drawn.set(site, svg);
        return `${frame ?? ""}<img src="${up}${site}" data-art="${key}"`;
      }),
    );
  }
  for (const [site, svg] of drawn) files.set(site, inCells(svg));
  return art;
}
