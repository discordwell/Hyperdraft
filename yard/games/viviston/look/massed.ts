// The Muster as it comes: twelve ships that hang on one another and are one great one, painted as one (asked for so, 2026-12-24). As its seams open the painting goes, and the twelve are there where it had them (`inGreat` in stage.ts).
import type { Spot } from '../client/fight/arms-types.ts';
import { GREAT_LONG } from '../client/fight/late.ts';
import type { Art } from './hull.ts';

/** In dots of the painting: the middle of the back end of each engine, and how high its flame is; and how far under the middle of it that of the twelve lies, as a part of its length. */
const FIRES = [[1336, 71, 90], [1396, 193, 125], [1396, 320, 125], [1396, 449, 125]] as const, LOW = 0.057;
/** `at`: the middle of all twelve; `r`: how large one of them is; `plate`: how closed the seams are, 1 to 0. */
export function paintMassed(g: CanvasRenderingContext2D, art: Art, d: number, gang: string, { at, r, turn, plate }: { readonly at: Spot; readonly r: number; readonly turn: number; readonly plate: number }, now: number, calm: boolean): void {
  const im = art(gang), k = (GREAT_LONG * r) / im.width, fire = art('fire'); g.save(); g.setTransform(d, 0, 0, d, at.x * d, at.y * d); g.rotate(turn); g.scale(k, k); g.translate(-im.width / 2, -im.height / 2 - LOW * im.width); g.globalAlpha = plate; g.filter = 'none';
  FIRES.forEach(([x, y, high], i) => { g.drawImage(fire, x - high / 6, y - high / 2, (fire.width * 0.95 * (calm ? 0.8 : 0.8 + 0.12 * Math.sin(now * 23 + i * 2)) * high) / 60, high); });
  g.drawImage(im, 0, 0); g.restore();
}
