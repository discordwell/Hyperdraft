// The game's pictures as the page is sent them, made at the build (ADDENDUM of 2026-12-22: on the owner's line, 60 to 90
// KB a second, a card's painting of 118 KB drawn an inch across is a second and a half of an empty frame). None is sent
// larger than the game draws it on a screen of twice the pixels, and none finer than an eye tells apart: a build of the
// shell takes each painting out of `art-runs/`, writes it again no wider than its row of the table says, as a WebP at
// `QUALITY`, and serves that under the painting's own name. The paintings stay as they are; the copies are kept beside
// the build's other caches by what they were made of, so a second build makes none.
//
// A machine with no ffmpeg builds with the paintings as they are, and says so.

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, renameSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism, homedir } from "node:os";
import { basename, dirname, extname, join, resolve } from "node:path";
import type { Plugin } from "vite";
import type { Painted, SentTable } from "../src/art/sent.ts";
import { SENT, sentRow } from "../src/art/sent.ts";

/** The WebP quality of a copy: at 82 the paintings of three games measured 0.99 of their own likeness (SSIM), at about half their weight. */
export const QUALITY = 82;

/**
 * A copy at its painting's own size is worth a second loss only where it weighs less than this share of it: a set kept
 * light already goes as it was painted (a sky drawn twice as wide as its file showed its clouds' edges softened, for a
 * quarter of a second of the owner's line).
 */
const WORTH = 0.6;

/** A change here makes every copy again. */
const MADE = "2";

export type Size = { readonly w: number; readonly h: number };

/** A picture's own size from its first bytes, or null for a file that is no picture (a pointer to one that was not fetched). */
export function sizeOf(file: string): Size | null {
  if (/\.jpe?g$/.test(file)) return jpegSize(readFileSync(file));
  const b = Buffer.alloc(32);
  const f = openSync(file, "r");
  try {
    readSync(f, b, 0, 32, 0);
  } finally {
    closeSync(f);
  }
  return sizeIn(b);
}

/** The same of a picture's bytes, of which the first 32 are enough (an AVIF's: its first 512). */
export function sizeIn(b: Buffer): Size | null {
  if (b.toString("latin1", 4, 12) === "ftypavif") {
    const at = b.subarray(0, 512).indexOf("ispe");
    return at < 0 ? null : { w: b.readUInt32BE(at + 8), h: b.readUInt32BE(at + 12) };
  }
  if (b.toString("latin1", 1, 4) === "PNG") return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP") return null;
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === "VP8L") return { w: 1 + (b.readUInt32LE(21) & 0x3fff), h: 1 + ((b.readUInt32LE(21) >>> 14) & 0x3fff) };
  return kind === "VP8 " ? { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff } : null;
}

/** A JPEG's size, from its frame's own mark (SOF0 to SOF2), which may lie past any length of others. */
function jpegSize(b: Buffer): Size | null {
  for (let at = 2; at + 9 < b.length && b[at] === 0xff; at += 2 + b.readUInt16BE(at + 2)) if (b[at + 1]! >= 0xc0 && b[at + 1]! <= 0xc2) return { w: b.readUInt16BE(at + 7), h: b.readUInt16BE(at + 5) };
  return null;
}

const nameOf = (file: string): string => basename(file, extname(file));

/**
 * The picture a painting's row measures: a figure's idle (`char.<id>.idle`) for every pose of it, since the stage stands
 * all of a figure's poses at its idle's scale and a pose sent at another would jump; any other picture, itself.
 */
function measuredBy(file: string): string {
  const parts = nameOf(file).split(".");
  if (parts[0] !== "char" || parts.length !== 3) return file;
  const idle = [".webp", ".png"].map((ext) => join(dirname(file), `char.${parts[1]!}.idle${ext}`)).find((f) => existsSync(f));
  return idle ?? file;
}

/** What a program writes, fed this. */
export const run = (cmd: string, args: readonly string[], fed?: Uint8Array): Promise<Buffer> =>
  new Promise((ok, no) => {
    const child = execFile(cmd, [...args], { encoding: "buffer", maxBuffer: 1 << 26 }, (e, out) => (e === null ? ok(out) : no(e)));
    if (fed === undefined) return;
    // One that ends before it has read them all says why by its exit.
    child.stdin?.on("error", () => {});
    child.stdin?.end(fed);
  });

/**
 * `painted`, kept beside the copies by what the picture is: without it a build that makes no copy still read every figure
 * through ffmpeg, some four hundred of one game's.
 */
async function paintedKept(file: string, size: Size, cache: string): Promise<number> {
  const kept = join(cache, `${createHash("sha256").update(readFileSync(file)).update(`${MADE}/painted`).digest("hex").slice(0, 20)}.painted`);
  if (existsSync(kept)) return Number(readFileSync(kept, "utf8"));
  const share = await painted(file, size);
  mkdirSync(cache, { recursive: true });
  const making = `${kept}-${process.pid}-${++begun}`;
  writeFileSync(making, String(share));
  renameSync(making, kept);
  return share;
}

/** How tall what is painted stands in a picture, as a share of its height: its rows that are not clear. */
async function painted(file: string, size: Size): Promise<number> {
  const h = 256;
  const w = Math.max(1, Math.round((size.w * h) / size.h));
  const alpha = await run("ffmpeg", ["-v", "error", "-i", file, "-vf", `format=yuva420p,alphaextract,scale=${w}:${h}:flags=area`, "-f", "rawvideo", "-pix_fmt", "gray", "-"]);
  let top = h;
  let bottom = -1;
  for (let y = 0; y < h; y++)
    if (alpha.subarray(y * w, (y + 1) * w).some((a) => a > 16)) {
      top = Math.min(top, y);
      bottom = y;
    }
  return bottom < top ? 1 : (bottom - top + 1) / h;
}

/** The share of its own size a painting is sent at: 1 for one no larger than it is drawn. */
export async function shareOf(file: string, table: SentTable, cache: string): Promise<number> {
  const row = sentRow(table, nameOf(file));
  if (row === null) return 1;
  const by = measuredBy(file);
  const size = sizeOf(by);
  if (size === null) return 1;
  if ("across" in row) return Math.min(1, row.across / size.w);
  return Math.min(1, row.tall / (size.h * (await paintedKept(by, size, cache))));
}

/** At most this many encodes at once. */
export function pool(n: number): <T>(job: () => Promise<T>) => Promise<T> {
  let free = n;
  const waiting: (() => void)[] = [];
  return async (job) => {
    if (free > 0) free--;
    else await new Promise<void>((go) => waiting.push(go));
    try {
      return await job();
    } finally {
      const next = waiting.shift();
      if (next !== undefined) next();
      else free++;
    }
  };
}

/** How many copies this build has begun: each is made under a name of its own, for two paintings may be the same picture. */
let begun = 0;

/** The copy of a painting the page is sent, made if it is not kept yet; the painting itself where it is no picture, or a copy would weigh about as much. */
export async function sentCopy(file: string, table: SentTable, cache: string): Promise<string> {
  const size = sizeOf(file);
  if (size === null) return file;
  const share = await shareOf(file, table, cache);
  const w = Math.max(1, Math.round(size.w * share));
  const h = Math.max(1, Math.round(size.h * share));
  const dir = join(cache, createHash("sha256").update(readFileSync(file)).update(`${MADE}/${w}x${h}/${QUALITY}`).digest("hex").slice(0, 20));
  const copy = join(dir, `${nameOf(file)}.webp`);
  const asPainted = join(dir, "as-painted");
  if (existsSync(copy)) return copy;
  if (existsSync(asPainted)) return file;
  mkdirSync(dir, { recursive: true });
  const making = join(dir, `making-${process.pid}-${++begun}`);
  await run("ffmpeg", ["-v", "error", "-y", "-i", file, ...(share < 1 ? ["-vf", `scale=${w}:${h}:flags=lanczos`] : []), "-c:v", "libwebp", "-quality", String(QUALITY), "-compression_level", "6", "-f", "webp", making]);
  const worth = statSync(making).size < statSync(file).size * (share < 1 ? 1 : WORTH);
  renameSync(making, worth ? copy : asPainted);
  return worth ? copy : file;
}

/** How many pixels a still has, at most, and its WebP quality: a hall of 1728 by 934 is 2 KB, its hero 10. */
const STILL_PIXELS = 100_000;
const STILL_QUALITY = 45;
/** How many all a page's stills have together: they are in the page itself, and nothing of it shows before the last of them has come. */
const STILLS_PIXELS = 500_000;
/** How many pixels each of a page's `n` stills has, at most. */
export const stillPixels = (n: number): number => Math.min(STILL_PIXELS, STILLS_PIXELS / n);
/** A still's edge in this many steps, from clear to whole: a WebP holds that part of a picture without loss, and it was most of a cut-out's still. In five
 *  the glow round a lamp was a disc with a hard rim (seen 2026-12-24); sixteen weigh a seventh more. */
const STILL_EDGE = 16;

/** A still's size: of the widths a little under the widest it may have, the one that keeps the picture's shape best in whole pixels, for the picture comes over it in its place (src/app/early.ts). */
export function stillSize(of: Size, across: number, pixels = STILL_PIXELS): Size {
  const widest = Math.max(1, Math.floor(of.w * Math.min(1, across / of.w, Math.sqrt(pixels / (of.w * of.h)))));
  const sizes = Array.from({ length: Math.ceil(widest / 20) }, (_, i) => ({ w: widest - i, h: Math.max(1, Math.round(((widest - i) * of.h) / of.w)) }));
  const off = ({ w, h }: Size) => Math.abs((h * of.w) / (w * of.h) - 1);
  return sizes.reduce((best, x) => (off(x) < off(best) ? x : best));
}

/**
 * A picture's still: itself once more, very small, as an address of its own (src/art/coming.ts `stillOf`), for the title
 * that stands before the script (node/early.ts). `across`: how wide it is at most; `pixels`: how many it may have. Null for a file that is no picture,
 * and on a machine with no ffmpeg: its drawing stands in for it, as before.
 */
export async function stillFrom(file: string, across: number, pixels = STILL_PIXELS): Promise<string | null> {
  const size = existsSync(file) ? sizeOf(file) : null;
  if (size === null) return null;
  const { w, h } = stillSize(size, across, pixels);
  return webpAddress(["-i", file, "-vf", `scale=${w}:${h}:flags=area,format=rgba,lutrgb=a='round(val*${STILL_EDGE}/255)*255/${STILL_EDGE}'`], ["-quality", String(STILL_QUALITY)]);
}

/** The same of a scene painted in code (src/art/use-coming.ts `useEarlyPainting`): every pixel as it is, for its page draws it with hard edges. */
export function stillOfPainting(p: Painted): Promise<string | null> {
  return webpAddress(["-f", "rawvideo", "-pix_fmt", p.clear === true ? "rgba" : "rgb24", "-s", `${p.w}x${p.h}`, "-i", "-"], ["-lossless", "1", "-quality", "100"], p.rgb);
}

/** One picture through ffmpeg into a WebP's address, or null where it writes none. */
async function webpAddress(from: readonly string[], as: readonly string[], fed?: Uint8Array): Promise<string | null> {
  const made = await run("ffmpeg", ["-v", "error", ...from, "-frames:v", "1", "-c:v", "libwebp", ...as, "-compression_level", "6", "-f", "image2pipe", "-"], fed).catch(() => null);
  return made === null || made.length === 0 ? null : `data:image/webp;base64,${made.toString("base64")}`;
}

/** A module's import of a painting by its address or whole (`?url`, `?inline`). */
const PAINTING = /\/art-runs\/.*\.(webp|png)\?(url|inline)$/;

/**
 * A module's import of a painting's still (`?still`), for a page a game may turn to before its painting is here: an address
 * that holds a copy `STILL_ACROSS` wide. Only a build makes one; a page served as it is written gets the painting itself.
 */
const STILL = /\/art-runs\/.*\.(?:webp|png)\?still$/;
const STILL_MODULE = "\0yard-still:";
const STILL_ACROSS = 240;

/** The copies a build has made, by the painting each was made of. */
export type Copies = Map<string, Promise<string>>;

/** The build's part: every painting the game's client imports out of `art-runs/` is the copy the page is sent. */
export function yardPictures(tableOf: () => Promise<SentTable>, cache: string, made: Copies = new Map()): Plugin {
  const slot = pool(availableParallelism());
  let table: SentTable = SENT;
  let able = true;
  return {
    name: "yard-pictures",
    enforce: "pre",
    apply: "build",
    async buildStart() {
      table = { ...SENT, ...(await tableOf()) };
      able = await run("ffmpeg", ["-hide_banner", "-encoders"]).then((out) => out.toString("utf8").includes("libwebp"), () => false);
      if (!able) this.warn("no ffmpeg that writes WebP here: the page is sent every picture as it was painted");
    },
    async load(id) {
      return id.startsWith(STILL_MODULE) ? `export default ${JSON.stringify((await stillFrom(id.slice(STILL_MODULE.length), STILL_ACROSS)) ?? "")};` : null;
    },
    async resolveId(id, importer) {
      if (able && importer !== undefined && STILL.test(id.startsWith(".") ? resolve(dirname(importer), id) : id)) return STILL_MODULE + resolve(dirname(importer), id.slice(0, -"?still".length));
      if (!able || importer === undefined || !PAINTING.test(id.startsWith(".") ? resolve(dirname(importer), id) : id)) return null;
      const [path, query] = id.split("?") as [string, string];
      const file = path.startsWith(".") ? resolve(dirname(importer), path) : path;
      if (!existsSync(file)) return null;
      let copy = made.get(file);
      if (copy === undefined) made.set(file, (copy = slot(() => sentCopy(file, table, cache))));
      return `${await copy}?${query}`;
    },
    async generateBundle() {
      const all = await Promise.all([...made].map(async ([file, copy]) => [statSync(file).size, statSync(await copy).size] as const));
      const kb = (i: 0 | 1) => Math.round(all.reduce((n, x) => n + x[i], 0) / 1000);
      if (all.length > 0) this.info(`${all.length} pictures: ${kb(0)} KB as painted, ${kb(1)} KB as sent`);
    },
  };
}

/**
 * Where a build keeps what it made: the place the site's build names, else one for the whole machine. Under a checkout's own packages, as it was
 * until 2026-12-31, a rented machine began anew with each job, and six minutes of every build were the same four hundred pictures.
 */
export const buildCache = (): string => {
  const given = process.env["YARD_AUDIO_CACHE"];
  return given !== undefined && given !== "" ? resolve(given) : join(homedir(), ".cache/yard-build");
};
/** Where the copies are kept. */
export const picturesCache = (): string => join(buildCache(), "pictures");
