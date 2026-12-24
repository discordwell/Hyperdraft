// What a phone's home screen takes of a game (the YARD kit, DESIGN 1.1): its web manifest and its icons, written at build
// time beside the page (home-screen.ts). A game's own picture is cut for them (icon-cut.ts); for a game without one they are
// drawn here in code, from its skin's colours and its title's initial in a small block letter, and encoded as PNG over node:zlib.
// The icon is full-bleed (iOS rounds its own corners and fills transparency with black; Android masks it to a circle or
// a squircle), with everything that says what it is inside the middle 68%, so any mask leaves it whole.

import { deflateSync } from "node:zlib";
import { MANIFEST_LATER } from "../src/app/home-screen.ts";

/** The files a game's build writes for the home screen, by name, beside index.html. */
export const MANIFEST_FILE = "manifest.webmanifest";
/** The icon sizes: 180 for iOS's home screen (apple-touch-icon), 192 and 512 for the manifest. */
export const ICON_SIZES = [180, 192, 512] as const;
/** A browser's tab, twice as fine as most show it. */
export const TAB = 32;
export const iconFile = (size: number): string => `icon-${size}.png`;

/** The skin's colours an icon is drawn in (game.ts `ShellTokens`). */
export type IconInks = { readonly ground: string; readonly paper: string; readonly onPaper: string; readonly hot: string };

type RGB = readonly [number, number, number];

/** A colour the skin writes as `#rgb` or `#rrggbb`; anything else is `fallback`. */
export function rgbOf(css: string, fallback: RGB): RGB {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(css.trim());
  if (m === null) return fallback;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join("") : m[1]!;
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

// ---------------------------------------------------------------------------
// PNG.

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const v = new DataView(out.buffer);
  v.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  v.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** An RGB picture (`rgb`: w * h * 3 bytes, rows top first) as PNG bytes: 8 bits a channel, no filter, deflated. */
export function encodePng(w: number, h: number, rgb: Uint8Array): Uint8Array {
  if (rgb.length !== w * h * 3) throw new Error(`a ${w} by ${h} picture is ${w * h * 3} bytes, not ${rgb.length}`);
  return pngOf(w, h, rgb, 3);
}

/** The same of a picture in cells, each its ink as "#rrggbb": a list of its inks and one byte a cell, a third of the size; as RGB past the 256 inks that list holds. */
export function encodeCells(w: number, h: number, cells: readonly string[]): Uint8Array {
  const inks = [...new Set(cells)], rgb = (all: readonly string[]) => Uint8Array.from(all.flatMap((ink) => rgbOf(ink, [0, 0, 0])));
  if (inks.length > 256) return encodePng(w, h, rgb(cells));
  const at = new Map(inks.map((ink, i) => [ink, i]));
  return pngOf(w, h, Uint8Array.from(cells, (ink) => at.get(ink)!), 1, rgb(inks));
}

/** The bytes of a picture's cells, `each` a cell, as a PNG: RGB, or with the `inks` they number. */
function pngOf(w: number, h: number, cells: Uint8Array, each: 1 | 3, inks?: Uint8Array): Uint8Array {
  const ihdr = new Uint8Array(13);
  const v = new DataView(ihdr.buffer);
  v.setUint32(0, w);
  v.setUint32(4, h);
  ihdr.set([8, inks === undefined ? 2 : 3, 0, 0, 0], 8);
  const row = w * each;
  const raw = new Uint8Array(h * (row + 1));
  for (let y = 0; y < h; y++) raw.set(cells.subarray(y * row, (y + 1) * row), y * (row + 1) + 1);
  const parts = [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), ...(inks === undefined ? [] : [chunk("PLTE", inks)]), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// ---------------------------------------------------------------------------
// The mark.

/** Capital letters five cells wide and seven high, a row a string ("#" drawn). */
const LETTERS: Readonly<Record<string, readonly string[]>> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
};

/** Words a title's initial skips ("The Iron Gate" is I). */
const SKIP = new Set(["the", "a", "an"]);

/** The letter an icon draws for a title: its first word's first letter past an article, or null where it has none. */
export function initialOf(title: string): string | null {
  const words = title.split(/\s+/).filter((w) => /[a-z]/i.test(w));
  const word = words.find((w) => !SKIP.has(w.toLowerCase())) ?? words[0];
  const c = word?.match(/[a-z]/i)?.[0]?.toUpperCase() ?? null;
  return c !== null && LETTERS[c] !== undefined ? c : null;
}

/**
 * The name a home screen shows under the icon: the title where it is short (12 letters or fewer), else the title
 * without its leading article, else its first words that fit.
 */
export function shortNameOf(title: string): string {
  const t = title.trim();
  if (t.length <= 12) return t;
  const bare = t.replace(/^(the|a|an)\s+/i, "");
  if (bare.length <= 12) return bare;
  let out = "";
  for (const w of bare.split(/\s+/)) {
    const next = out === "" ? w : `${out} ${w}`;
    if (next.length > 12) break;
    out = next;
  }
  return out === "" ? bare.slice(0, 12) : out;
}

/** Subsamples a side per pixel, for the disc's and ring's edges. */
const SUB = 4;

/**
 * The icon at `size` px square: the skin's ground, a disc of its paper ringed in its hot ink, and on the disc the
 * title's initial in block letters (a diamond for a title with none) in the ink it writes on paper. A tab's has the disc edge to edge.
 */
export function drawIcon(size: number, title: string, inks: IconInks): Uint8Array {
  const ground = rgbOf(inks.ground, [38, 42, 51]);
  const paper = rgbOf(inks.paper, [242, 238, 228]);
  const onPaper = rgbOf(inks.onPaper, [20, 22, 28]);
  const hot = rgbOf(inks.hot, [179, 51, 46]);
  const c = size / 2;
  const big = size === TAB ? 1.46 : 1;
  const disc = size * 0.31 * big;
  const ring = size * 0.34 * big;
  const letter = initialOf(title);
  const rows = letter === null ? null : LETTERS[letter]!;
  const cell = (size * 0.3 * big) / 7;
  const left = c - (5 * cell) / 2;
  const top = c - (7 * cell) / 2;
  /** The ink at a point of the icon (x, y in px). */
  const inkAt = (x: number, y: number): RGB => {
    const d = Math.hypot(x - c, y - c);
    if (d > ring) return ground;
    if (d > disc) return hot;
    if (rows === null) return Math.abs(x - c) + Math.abs(y - c) <= size * 0.16 * big ? onPaper : paper;
    const col = Math.floor((x - left) / cell);
    const row = Math.floor((y - top) / cell);
    return row >= 0 && row < 7 && col >= 0 && col < 5 && rows[row]![col] === "#" ? onPaper : paper;
  };
  const rgb = new Uint8Array(size * size * 3);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < SUB; sy++)
        for (let sx = 0; sx < SUB; sx++) {
          const k = inkAt(x + (sx + 0.5) / SUB, y + (sy + 0.5) / SUB);
          r += k[0];
          g += k[1];
          b += k[2];
        }
      const i = (y * size + x) * 3;
      rgb[i] = Math.round(r / (SUB * SUB));
      rgb[i + 1] = Math.round(g / (SUB * SUB));
      rgb[i + 2] = Math.round(b / (SUB * SUB));
    }
  return encodePng(size, size, rgb);
}

/**
 * The web manifest: the game's title, full screen held landscape (a browser that cannot goes to standalone), its
 * colours the skin's ground, the icons beside it. Every URL is relative to the manifest, which stands beside the page,
 * so the build serves from any path (`/roguelike/<id>/`).
 */
export function webManifest(title: string, ground: string): string {
  const manifest = {
    name: title,
    short_name: shortNameOf(title),
    start_url: "./",
    scope: "./",
    display: "fullscreen",
    display_override: ["fullscreen", "standalone"],
    orientation: "landscape",
    background_color: ground,
    theme_color: ground,
    icons: ICON_SIZES.filter((s) => s !== 180).map((s) => ({ src: `./${iconFile(s)}`, sizes: `${s}x${s}`, type: "image/png", purpose: "any maskable" })),
  };
  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/** One file of the home screen's, by its name beside the page. */
export type HomeFile = { readonly name: string; readonly bytes: Uint8Array | string };

/** Every file of the home screen's for a game: the manifest and its icons. */
export function homeScreenFiles(title: string, inks: IconInks): readonly HomeFile[] {
  return [{ name: MANIFEST_FILE, bytes: webManifest(title, inks.ground) }, ...ICON_SIZES.map((s) => ({ name: iconFile(s), bytes: drawIcon(s, title, inks) }))];
}

/** The tags the page's head takes for the home screen: the manifest, iOS's icon and title, the bar's colour. */
export function homeScreenTags(title: string, ground: string): readonly { readonly tag: "meta" | "link"; readonly attrs: Readonly<Record<string, string>> }[] {
  return [
    { tag: "meta", attrs: { name: "theme-color", content: ground } },
    { tag: "meta", attrs: { name: "mobile-web-app-capable", content: "yes" } },
    { tag: "meta", attrs: { name: "apple-mobile-web-app-capable", content: "yes" } },
    { tag: "meta", attrs: { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" } },
    { tag: "meta", attrs: { name: "apple-mobile-web-app-title", content: shortNameOf(title) } },
    { tag: "link", attrs: { rel: MANIFEST_LATER, href: `./${MANIFEST_FILE}` } },
    { tag: "link", attrs: { rel: "apple-touch-icon", href: `./${iconFile(180)}` } },
  ];
}
