// Her containers as they stand in her open hold, each a thing of its own: behind them the hold, the lower ones first. Her walls and the rim before them are her own picture, drawn over this.
import { gold } from '../client/fight/gold.ts';
import type { Place } from './bays.ts';

/** One that stands there. `gold`: how far it has turned to gold; `lit`: how brightly it is lit. */
export type Stowed = { readonly at: Place; readonly picture: HTMLImageElement; /** its paint, #rrggbb */ readonly paint: string; readonly lit: number; readonly gold?: number };
/** How much of the top of a box is seen from where we stand, and how much narrower it is at the back; and how far the wall to the left keeps the light from it. */
const LID = { high: 8, in: 9 }, WALL = 30;

const mixed = (paint: string, to: readonly [number, number, number], how: number): string => `rgb(${[1, 3, 5].map((i, n) => Math.round(parseInt(paint.slice(i, i + 2), 16) * (1 - how) + to[n]! * how)).join()})`;

/** The hold and what is in it. `floor` and `deck`: how deep it is, for the deeper a box stands the darker it is. */
export function stow(g: CanvasRenderingContext2D, behind: HTMLImageElement, all: readonly Stowed[], size: { readonly w: number; readonly h: number }, floor: number, deck: number): void {
  g.drawImage(behind, 0, 0, size.w, size.h);
  for (const b of [...all].sort((p, q) => q.at.y - p.at.y)) {
    const { x, y, wide: w, high: h } = b.at, l = x - w / 2, t = y - h / 2, r = l + w;
    // Its top, seen a little from above: the light comes from there.
    g.fillStyle = mixed(b.paint, [255, 226, 200], b.at.deck ? 0.34 : 0.2); g.beginPath(); g.moveTo(l + 1, t + 1); g.lineTo(l + LID.in, t - LID.high); g.lineTo(r - LID.in, t - LID.high); g.lineTo(r - 1, t + 1); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(20,6,16,.55)'; g.lineWidth = 1.4; g.stroke();
    g.drawImage(b.picture, l, t, w, h);
    if (b.lit > 0) { g.fillStyle = `rgba(255,236,190,${0.25 * b.lit})`; g.fillRect(l, t, w, h); }
    if (!b.at.deck) {
      const deep = Math.max(0, Math.min(1, (y - deck) / (floor - deck))); g.fillStyle = `rgba(14,4,16,${0.06 + 0.32 * deep})`; g.fillRect(l, t, w, h);
      const side = g.createLinearGradient(l, 0, l + WALL, 0); side.addColorStop(0, 'rgba(14,4,16,.5)'); side.addColorStop(1, 'rgba(14,4,16,0)'); g.fillStyle = side; g.fillRect(l, t, WALL, h);
    }
    // One stands on another: a dark line between them.
    g.fillStyle = 'rgba(12,3,12,.5)'; g.fillRect(l, t + h - 2, w, 2.5);
    if (b.gold !== undefined) gold(g, { x, y, r: w / 2 - 1, high: h - 2 }, b.gold, false);
  }
}
