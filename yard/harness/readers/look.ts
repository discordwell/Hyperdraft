// What a reader was shown, coarsely (the HE check, 2026-12-09: a page's reader key held its words, boxes, controls and
// cards, so a hand filtered to 12% brightness after a first read was never asked again, and the gate passed on the old
// answers). A look is the page's photograph cut into a grid of cells, each cell its mean red, green and blue. The facts
// step takes it from the photograph it reads contrast off (loops/facts.ts), the camera from the picture it hands a
// reader (pictures.ts), and an answer is filed with the look of the picture its reader saw (cache.ts): it answers for a
// page only while the page's look is within `LOOK_SAME` of that one.
//
// A look is compared by distance, not hashed, because any exact hash of a coarse picture flips when noise moves one
// cell's mean across a step's edge, however coarse the steps. The distance is the largest change of one channel of one
// cell, so a change to a small part of the page (one card's picture) counts as fully as a change to the whole.
//
// The grid and the tolerance were chosen on measured pages (yard/notes/harness-HF.md, "The look"): anti-aliasing
// noise (the page drawn again, shifted by a fraction of a pixel, its text smoothed another way, its pictures resampled
// another way) on one side, and a veil, a filter, a recolour and a swapped picture on the other.

/** A decoded picture: RGBA bytes, row by row (loops/picture-diff.ts `decodePng`). */
export type Pixels = { readonly width: number; readonly height: number; readonly rgba: Uint8Array };

/** The grid's cells across and down, the same at every window size, so a cell covers the same share of any page. */
export const LOOK_GRID = { across: 48, down: 30 } as const;

/** The largest change of one channel of one cell's mean, out of 255, that is still the same look. */
export const LOOK_SAME = 12;

const PREFIX = "l1";

/** The look of a picture: "l1:<across>x<down>:<base64 of each cell's mean r, g, b>". */
export function lookOf(p: Pixels, grid: { readonly across: number; readonly down: number } = LOOK_GRID): string {
  const { across, down } = grid;
  const sums = new Float64Array(across * down * 3);
  const counts = new Float64Array(across * down);
  for (let y = 0; y < p.height; y++) {
    const cy = Math.min(down - 1, Math.floor((y * down) / p.height));
    for (let x = 0; x < p.width; x++) {
      const cx = Math.min(across - 1, Math.floor((x * across) / p.width));
      const c = cy * across + cx;
      const i = (y * p.width + x) * 4;
      sums[c * 3] = sums[c * 3]! + p.rgba[i]!;
      sums[c * 3 + 1] = sums[c * 3 + 1]! + p.rgba[i + 1]!;
      sums[c * 3 + 2] = sums[c * 3 + 2]! + p.rgba[i + 2]!;
      counts[c] = counts[c]! + 1;
    }
  }
  const bytes = Buffer.alloc(across * down * 3);
  for (let c = 0; c < across * down; c++) for (let k = 0; k < 3; k++) bytes[c * 3 + k] = counts[c]! === 0 ? 0 : Math.round(sums[c * 3 + k]! / counts[c]!);
  return `${PREFIX}:${across}x${down}:${bytes.toString("base64")}`;
}

/** A look's grid and cells, or null when it is not one. */
function parse(look: string): { readonly across: number; readonly down: number; readonly cells: Buffer } | null {
  const m = /^l1:(\d+)x(\d+):([A-Za-z0-9+/=]*)$/.exec(look);
  if (m === null) return null;
  const across = Number(m[1]);
  const down = Number(m[2]);
  const cells = Buffer.from(m[3]!, "base64");
  return cells.length === across * down * 3 ? { across, down, cells } : null;
}

/** How far apart two looks are: the largest change of one channel of one cell; Infinity when their grids differ. */
export function lookDistance(a: string, b: string): number {
  const x = parse(a);
  const y = parse(b);
  if (x === null || y === null || x.across !== y.across || x.down !== y.down) return Infinity;
  let most = 0;
  for (let i = 0; i < x.cells.length; i++) most = Math.max(most, Math.abs(x.cells[i]! - y.cells[i]!));
  return most;
}

/** Whether two looks are the same picture, as far as a reader's answer goes. */
export const sameLook = (a: string, b: string): boolean => lookDistance(a, b) <= LOOK_SAME;

/** The look a fact file holds, or null: written before looks were, or read without photographs. */
export const lookIn = (f: object): string | null => {
  const l = (f as { readonly look?: unknown }).look;
  return typeof l === "string" ? l : null;
};

/** Whether an answer filed with `filed` answers for a page whose facts hold `now`: both the same picture, or both none. */
export const answersFor = (filed: string | null | undefined, now: string | null): boolean => (filed ?? null) === null ? now === null : now !== null && sameLook(filed!, now);
