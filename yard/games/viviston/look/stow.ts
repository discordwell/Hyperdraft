// The containers in her open hold, each a thing of its own, the lower ones first. Behind them is the sky, and nothing is drawn there. Her ribs, her strip and the rim are her own picture, drawn over this.
import { gold } from '../client/fight/gold.ts';
import type { Place } from './bays.ts';
import type { Colour } from './hide.ts';

/** A container that stands there. `gold`: how far it has turned to gold; `lit`: how brightly it is lit. */
export type Stowed = { readonly at: Place; readonly picture: HTMLImageElement; /** its paint, #rrggbb */ readonly paint: string; readonly lit: number; readonly gold?: number; /** how much of the shade of a bay lies on it, when it is on its way */ readonly shade?: number };
/** Hide in the light, as it is, and in the shade. */
export type Hide = readonly [string, string, string];
export const hideOf = (tone: Colour): Hide => [1.12, 0.84, 0.48].map((how) => `rgb(${tone.map((c) => Math.min(255, Math.round(255 * c * how))).join()})`) as unknown as Hide;
/** How much of the top of a box is seen from where we stand, and how much narrower it is at the back; and how far the wall to the left keeps the light from it. */
const LID = { high: 7, in: 8 }, WALL = 26;

const mixed = (paint: string, to: readonly [number, number, number], how: number): string => `rgb(${[1, 3, 5].map((i, n) => Math.round(parseInt(paint.slice(i, i + 2), 16) * (1 - how) + to[n]! * how)).join()})`;

export function box(g: CanvasRenderingContext2D, b: Stowed): void {
  const { x, y, wide: w, high: h } = b.at, shade = b.shade ?? (b.at.deck ? 0 : 1), l = x - w / 2, t = y - h / 2, r = l + w;
  // Its top, seen a little from above: the light comes from there.
  g.fillStyle = mixed(b.paint, [255, 226, 200], 0.34 - 0.14 * shade); g.beginPath(); g.moveTo(l + 1, t + 1); g.lineTo(l + LID.in, t - LID.high); g.lineTo(r - LID.in, t - LID.high); g.lineTo(r - 1, t + 1); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(20,6,16,.55)'; g.lineWidth = 1.4; g.stroke();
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
