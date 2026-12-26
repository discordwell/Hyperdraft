// What a ship of the Bitaxi breaks into, all of it on the painter's one sheet of their torn side (torn-bitaxi.webp): splinters of its pale spars, panes of its glass with the leaves still on them, the open end of a gallery, and that of a bare spar (asked for so, 2026-12-23).
import { inked } from './dress.ts';
import type { Painting } from './softly.ts';
type G = CanvasRenderingContext2D;
type Box = readonly [number, number, number, number];
/** One place of a sheet that was `wide` dots wide as its places were read off; the ink dress may have it finer. */
const off = (g: G, from: Painting, wide: number, [x, y, w, h]: Box, tx: number, ty: number, tw: number, th: number): void => { const f = from.width / wide; g.drawImage(from, x * f, y * f, w * f, h * f, tx, ty, tw, th); };
/** The sheet, and the crushed side that lies over any of their hulls. */
/** And what comes loose out of them, on another sheet of the painter's. */
export const LOOSE = 'pieces-bitaxi';
export const SHEET = 'torn-bitaxi', CRUSHED = { name: 'burst-bitaxi', at: [254, 190], w: 480, h: 400, thick: 350 } as const;
/** Each lies along x there. */
const SPARS: readonly Box[] = [[0, 463, 160, 52], [164, 463, 173, 54], [341, 463, 195, 51], [540, 463, 167, 35], [0, 521, 128, 55], [132, 521, 113, 47]];
const PANES: readonly Box[] = [[447, 390, 83, 37], [534, 390, 171, 40], [249, 521, 163, 46], [416, 521, 125, 30], [545, 521, 145, 60]];
/** The open end of a piece that points to the bow and of one that points to the stern: `at` is where it goes on as the ship's own hull, which is so thick there. Until that it fades. */
const GALLERY = { bow: { box: [0, 0, 322, 382], at: [33, 194], thick: 308 }, stern: { box: [326, 0, 370, 386], at: [333, 192], thick: 288 } } as const;
/** Two bare spars, broken on the left. */
const BARE = [{ box: [0, 390, 218, 67], at: [150, 38], thick: 44 }, { box: [222, 390, 221, 69], at: [150, 35], thick: 42 }] as const;

/** Each of those on its sheet: a rib of a hull, a clear pane, the engine from behind, plants with their earth, a leaf, a whole tree and a drop of water (asked for so, 2026-12-23). */
const PIECES = { rib: [0, 0, 400, 57], pane: [406, 0, 280, 72], engine: [0, 78, 230, 217], plants: [236, 78, 210, 244], leaf: [452, 78, 110, 160], tree: [568, 78, 170, 133], drop: [692, 0, 60, 60] } as const satisfies Readonly<Record<string, Box>>;
export type Piece = keyof typeof PIECES;
/** One of them, its middle at 0,0 and so long on its longer side. */
export function piece(g: G, from: Painting, name: Piece, long: number): void { const at = PIECES[name], [, , w, h] = at, k = long / Math.max(w, h); off(g, from, 758, at, (-w * k) / 2, (-h * k) / 2, w * k, h * k); }

/** What comes out of the Glasshouse, on a sheet of its own: thick splinters of its panes, corners of its frame, and its trees with the earth they stood in (asked for so, 2026-12-24). */
export const HOUSE = 'pieces-glass';
const HOUSES = { shard: [[0, 0, 208, 138], [212, 0, 99, 142], [315, 0, 205, 109], [524, 0, 178, 137], [706, 0, 121, 139], [831, 0, 186, 131]], corner: [[0, 146, 230, 181], [234, 146, 181, 184]], grove: [[419, 146, 173, 213], [596, 146, 213, 209], [813, 146, 161, 220]] } as const satisfies Readonly<Record<string, readonly Box[]>>;
export type OfHouse = keyof typeof HOUSES;
export const isOfHouse = (what: string): what is OfHouse => what in HOUSES;
/** The `n`th of a kind of them, its middle at 0,0 and so long on its longer side. */
export function ofHouse(g: G, from: Painting, what: OfHouse, n: number, long: number): void { const all: readonly Box[] = HOUSES[what], [x, y, w, h] = all[n % all.length]!, k = long / Math.max(w, h); g.drawImage(from, x, y, w, h, (-w * k) / 2, (-h * k) / 2, w * k, h * k); }

/** The `n`th of them, its middle at 0,0 and so long: every third one is a pane, and shorter. */
export function splinter(g: G, from: Painting, n: number, long: number): void {
  const pane = n % 3 === 2, all = pane ? PANES : SPARS, at = all[(pane ? (n - 2) / 3 : n) % all.length]!, [, , w, h] = at, size = pane ? 0.7 * long : long, high = ((pane || inked ? 1 : 0.6) * size * h) / w; off(g, from, 711, at, -size / 2, -high / 2, size, high);
}
/** The open end of a hull of theirs that is so thick there, its middle at 0,0; `spar`: it is no more than that, and lies so there, in radians. */
export function tornEnd(g: G, from: Painting, side: 'bow' | 'stern', one: number, spar: { readonly n: number; readonly lies: number } | null): void {
  const { box, at, thick } = spar === null ? GALLERY[side] : BARE[spar.n % BARE.length]!, k = one / thick; g.save(); if (spar !== null) { g.rotate(spar.lies); if (side === 'bow') g.scale(-1, 1); } off(g, from, 711, box, -at[0] * k, -at[1] * k, box[2] * k, box[3] * k); g.restore();
}

/** What comes off stone: chips of it, cut out of the front of the Adjutant, each with the side it broke along in the shade. In shares of its length, from the upper left on round it, and then that side (asked for so, 2026-12-24). */
const CHIPS: readonly { readonly round: readonly (readonly [number, number])[]; readonly broke: readonly (readonly [number, number])[] }[] = [
  { round: [[-0.5, -0.12], [-0.18, -0.34], [0.3, -0.26], [0.5, 0.04], [0.22, 0.32], [-0.3, 0.26]], broke: [[0.5, 0.04], [0.22, 0.32], [-0.3, 0.26], [-0.16, 0.12], [0.24, 0.1]] },
  { round: [[-0.44, -0.22], [0.12, -0.3], [0.5, -0.06], [0.2, 0.24], [-0.38, 0.14]], broke: [[0.5, -0.06], [0.2, 0.24], [-0.38, 0.14], [0.12, 0.06]] },
  { round: [[-0.5, 0.06], [-0.24, -0.24], [0.34, -0.2], [0.46, 0.12], [0.04, 0.22]], broke: [[-0.5, 0.06], [0.04, 0.22], [0.46, 0.12], [0.06, 0.08]] }];
/** The picture they are cut from. */
export const STONE = 'adjutant';
export function chip(g: CanvasRenderingContext2D, im: Painting, n: number, long: number): void {
  const { round, broke } = CHIPS[n % CHIPS.length]!, line = (at: typeof round): void => { g.beginPath(); for (const [x, y] of at) g.lineTo(x * long, y * long); g.closePath(); };
  g.save(); line(round); g.clip(); g.drawImage(im, 60 + 130 * (n % CHIPS.length), 440, 120, 90, -0.5 * long, -0.375 * long, long, 0.75 * long); g.fillStyle = 'rgba(38,30,42,.55)'; line(broke); g.fill(); g.restore();
}
