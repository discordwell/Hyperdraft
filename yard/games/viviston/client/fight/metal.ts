// What a weapon of theirs is made of: the plates of the hull it belongs to, cut out of that ship's own picture, so that the one is lit and worn as the other is and goes on being so when the pictures change
// (asked for by the lead, 2026-12-23).
import { painted } from "../art.ts";
import { standIn } from "../peoples.ts";
import { picture } from "./foes.ts";

/** Null: its picture is not here yet, and the weapon is plain dark iron. */
export type Metal = CanvasPattern | null;
const cut = new Map<string, Metal>();
export function metalOf(kind: string): Metal {
  const slot = painted(`foe/${kind}`) === null ? `foe/${standIn(kind)}` : `foe/${kind}`, had = cut.get(slot); if (had !== undefined) return had;
  const im = picture(slot); if (im === null) return null; const made = plates(im); cut.set(slot, made); return made;
}
const canvas = (w: number, h: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D]; };
/** The square of a hull that shows its plates without a loud pattern of its own: all metal, no sky and nothing that glows. Laid out with its mirror images, so that no seam shows. */
function plates(im: HTMLImageElement): Metal {
  const W = 240, k = W / im.naturalWidth, H = Math.round(im.naturalHeight * k), [, g] = canvas(W, H); g.drawImage(im, 0, 0, W, H); const { data } = g.getImageData(0, 0, W, H);
  for (const side of [38, 28, 20, 14, 9]) {
    let best: { readonly x: number; readonly y: number; readonly n: number } | null = null;
    for (let y = 0; y + side <= H; y += 3) for (let x = 0; x + side <= W; x += 3) {
      let sum = 0, square = 0, hot = 0, whole = true; for (let j = y; whole && j < y + side; j += 2) for (let i = x; i < x + side; i += 2) { const o = (j * W + i) * 4, r = data[o] as number, b = data[o + 2] as number; if ((data[o + 3] as number) < 250) { whole = false; break; } const l = (r + 2 * (data[o + 1] as number) + b) / 4; sum += l; square += l * l; hot += Math.max(0, r - b - 40); }
      if (!whole) continue; const many = Math.ceil(side / 2) ** 2, mean = sum / many, n = -Math.abs(Math.sqrt(Math.max(0, square / many - mean * mean)) - 24) - (3 * hot) / many - 0.3 * Math.max(0, 60 - mean); if (best === null || n > best.n) best = { x, y, n };
    }
    if (best === null) continue;
    const s = Math.round(side / k), [tile, t] = canvas(2 * s, 2 * s); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) { t.setTransform(a, 0, 0, b, a < 0 ? 2 * s : 0, b < 0 ? 2 * s : 0); t.drawImage(im, best.x / k, best.y / k, s, s, 0, 0, s, s); }
    const made = t.createPattern(tile, "repeat"); made?.setTransform(new DOMMatrix().scale(104 / s)); return made;
  }
  return null;
}
