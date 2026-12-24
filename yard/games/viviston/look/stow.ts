// The containers in her open hold, each a thing of its own, the lower ones first. Behind them is the sky, and nothing is drawn there. Her ribs, her strip and the rim are her own picture, drawn over this.
import type { Painting } from './softly.ts';
import { gold } from '../client/fight/gold.ts';
import type { Place } from './bays.ts';
import type { Colour } from './hide.ts';

/** A container that stands there. `gold`: how far it has turned to gold; `lit`: how brightly it is lit. */
export type Stowed = { readonly at: Place; readonly picture: Painting; /** its paint, #rrggbb */ readonly paint: string; readonly lit: number; readonly gold?: number; /** how much of the shade of a bay lies on it, when it is on its way */ readonly shade?: number };
/** Hide in the light, as it is, and in the shade. */
export type Hide = readonly [string, string, string];
export const hideOf = (tone: Colour): Hide => [1.12, 0.84, 0.48].map((how) => `rgb(${tone.map((c) => Math.min(255, Math.round(255 * c * how))).join()})`) as unknown as Hide;
/** How far the wall to the left keeps the light from it. */
const WALL = 26;

export function box(g: CanvasRenderingContext2D, b: Stowed): void {
  const { x, y, wide: w, high: h } = b.at, shade = b.shade ?? (b.at.deck ? 0 : 1), l = x - w / 2, t = y - h / 2;
  // We stand beside it: of its top nothing is seen (asked for so, 2026-12-23).
  g.drawImage(b.picture, l, t, w, h);
  if (b.lit > 0) { g.fillStyle = `rgba(255,236,190,${0.25 * b.lit})`; g.fillRect(l, t, w, h); }
  if (shade > 0) { g.globalAlpha = shade; const side = g.createLinearGradient(l, 0, l + WALL, 0); side.addColorStop(0, 'rgba(14,4,16,.5)'); side.addColorStop(1, 'rgba(14,4,16,.08)'); g.fillStyle = side; g.fillRect(l, t, w, h); g.globalAlpha = 1; }
  // One stands on another: a dark line between them.
  g.fillStyle = 'rgba(12,3,12,.5)'; g.fillRect(l, t + h - 2, w, 2.5);
  if (b.gold !== undefined) gold(g, { x, y, r: w / 2 - 1, high: h - 2 }, b.gold, false);
}
export function stow(g: CanvasRenderingContext2D, containers: readonly Stowed[]): void {
  for (const b of [...containers].sort((p, q) => q.at.y - p.at.y)) box(g, b);
}
