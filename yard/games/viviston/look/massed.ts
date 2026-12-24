// The Muster as it comes: twelve ships that hang on one another and are one great one, painted as one (asked for so, 2026-12-24). As its seams open the painting goes, and the twelve are there where it had them (`hangsAt` in ships.ts).
import type { Spot } from '../client/fight/arms-types.ts';
import type { Art } from './hull.ts';
import { type Gang, middleOf } from './ships.ts';

/** `at`: the middle of all twelve; `r`: how large one of them is; `plate`: how closed the seams are, 1 to 0. */
export function paintMassed(g: CanvasRenderingContext2D, art: Art, d: number, gang: Gang, { at, r, turn, plate }: { readonly at: Spot; readonly r: number; readonly turn: number; readonly plate: number }, now: number, calm: boolean): void {
  const k = (gang.long * r) / gang.w, [x, y] = middleOf(gang), fire = art('fire'); g.save(); g.setTransform(d, 0, 0, d, at.x * d, at.y * d); g.rotate(turn); g.scale(k, k); g.translate(-x, -y); /* it is gone before they are far from it */ g.globalAlpha = plate ** 3; g.filter = 'none';
  gang.fires.forEach(([x, y, high], i) => { g.drawImage(fire, x - high / 6, y - high / 2, (fire.width * 0.95 * (calm ? 0.8 : 0.8 + 0.12 * Math.sin(now * 23 + i * 2)) * high) / 60, high); });
  g.drawImage(art(gang.picture), 0, 0); g.restore();
}
