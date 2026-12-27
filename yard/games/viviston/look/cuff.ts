// Where a painted hand of its own picture begins: read out of that picture, so that every hand that is painted later goes over into its arm the same way (asked for so, 2026-12-23).
// The forearm stands at the foot of the picture and fades there; the arm (`arms.ts`) goes over into it between the first dots that are seen and the first that are wholly there.

import type { Painted } from "../client/hold-hand.ts";

/** Of a picture, in its own dots: the middle and half of its forearm where it begins and where it is whole, and a strip of it there, its arm coming from the left. */
export type Wrist = { readonly begins: Row; readonly whole: Row; readonly strip: HTMLCanvasElement };
type Row = { readonly x: number; readonly y: number; readonly half: number };

/** How much of the picture's foot is read, and how thick the strip is. */
const FOOT = 0.22;
export const STRIP = 48;
/** By the address of the picture: a hand on the page takes up another thing, and is another picture then. */
const had = new Map<string, Wrist>();

/** Null until the picture is there. Its wrist is looked for where the table of the parts has it. */
export function wristIn(im: HTMLImageElement, { wrist, half, ends, set }: Pick<Painted, "wrist" | "half" | "ends" | "set">): Wrist | null {
  const old = had.get(im.src);
  if (old !== undefined) return old;
  const { naturalWidth: w, naturalHeight } = im, h = Math.ceil(ends ?? naturalHeight);
  if (!im.complete || w === 0) return null;
  const n = Math.round(h * FOOT), g = canvas(w, n).getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  g.drawImage(im, 0, n - h);
  const seen = g.getImageData(0, 0, w, n).data, alpha = (x: number, y: number): number => seen[(y * w + x) * 4 + 3] as number;
  /** Beside the arm there may hang a chain, or a hook that is broader than it and goes on below it. */
  const reach = (set === true ? 0.5 : 1.7) * half, [left, right] = [Math.max(0, Math.round(wrist.x - reach)), Math.min(w, Math.round(wrist.x + reach))];
  /** The broadest stretch of a row that is seen there. Where the forearm is painted before something broader the picture does not say how broad it is, and the table does. */
  const row = (y: number): Row & { readonly most: number } => {
    let most = 0, from = left, best: readonly [number, number] = [left, left];
    for (let x = left; x < right; x++) most = Math.max(most, alpha(x, y));
    if (set === true) return { x: wrist.x, y: y + h - n, half, most };
    for (let x = left; x <= right; x++) if (x === right || alpha(x, y) <= most / 2) { if (x - from > best[1] - best[0]) best = [from, x]; from = x + 1; }
    // What she holds may hang below her wrist or lie against it, line on line: the first is no row of the wrist, and of the second the table says how broad it is (the Long Lance in the clear line, 2026-12-26).
    if (best[0] > wrist.x || best[1] < wrist.x) return { x: wrist.x, y: y + h - n, half, most: 0 };
    if (best[1] - best[0] > 2.36 * half) return { x: wrist.x, y: y + h - n, half, most };
    return { x: (best[0] + best[1]) / 2, y: y + h - n, half: (best[1] - best[0]) / 2, most };
  };
  const rows = Array.from({ length: n }, (_, y) => row(y)), first = rows.findLastIndex((r) => r.most > 244), begins = rows.findLast((r) => r.most > 14) ?? (rows[0] as Row);
  // The arm ends square to its own line and not level: it goes on under the hand for a bit, or the dark shows through at one side.
  const whole = rows[Math.max(0, first - Math.ceil(0.16 * begins.half))] as Row;
  const strip = canvas(STRIP, w), s = strip.getContext("2d") as CanvasRenderingContext2D;
  s.setTransform(0, 1, -1, 0, STRIP / 2 + whole.y, 0);
  s.drawImage(im, 0, 0);
  const it: Wrist = { begins, whole, strip };
  had.set(im.src, it);
  return it;
}
const canvas = (width: number, height: number): HTMLCanvasElement => Object.assign(document.createElement("canvas"), { width, height });
