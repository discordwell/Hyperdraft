// The rain's two tiles, drawn once on canvases of their own: the stage scrolls them as sprites (rain.ts), and the page
// without WebGL as a CSS background (fallback.tsx).

import { skin, withAlpha } from "../shared/theme/skin.ts";

/** Tile size in pixels. A streak that leaves one edge enters at the other, so the tiles wrap. */
export const RAIN_TILE = 512;
/** The streaks' slant: x moves this much for each pixel of fall (B's mock: 0.22, about 12 degrees off vertical). */
export const RAIN_SLANT = 0.22;

/** The two depths: far streaks are fine, short, faint and slower; near ones longer, brighter and faster. */
export const RAIN_LAYERS = [
  { count: 150, len: [16, 34], width: 1, alpha: [0.22, 0.5], speed: 0.75, seed: 11 },
  { count: 46, len: [38, 78], width: 1.6, alpha: [0.3, 0.7], speed: 1.35, seed: 29 },
] as const;

/** A small deterministic generator, so every page draws the same tiles. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One depth's streaks on a transparent tile: each fades from its tail to a bright head, the way a lit drop streaks. */
export function rainTile(layer: (typeof RAIN_LAYERS)[number], doc: Document = document): HTMLCanvasElement {
  const c = doc.createElement("canvas");
  c.width = RAIN_TILE;
  c.height = RAIN_TILE;
  const g = c.getContext("2d");
  if (g === null) return c;
  const r = rng(layer.seed);
  const clear = withAlpha(skin.stage.rain, 0);
  g.lineCap = "round";
  g.lineWidth = layer.width;
  for (let i = 0; i < layer.count; i++) {
    const x = r() * RAIN_TILE;
    const y = r() * RAIN_TILE;
    const len = layer.len[0] + r() * (layer.len[1] - layer.len[0]);
    const a = layer.alpha[0] + r() * (layer.alpha[1] - layer.alpha[0]);
    for (const ox of [-RAIN_TILE, 0, RAIN_TILE])
      for (const oy of [-RAIN_TILE, 0, RAIN_TILE]) {
        const x0 = x + ox;
        const y0 = y + oy;
        const x1 = x0 + len * RAIN_SLANT;
        const y1 = y0 + len;
        if (Math.max(x0, x1) < 0 || Math.min(x0, x1) > RAIN_TILE || y1 < 0 || y0 > RAIN_TILE) continue;
        const grad = g.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, clear);
        grad.addColorStop(1, withAlpha(skin.stage.rain, a));
        g.strokeStyle = grad;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
  }
  return c;
}
