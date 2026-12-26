// An arm that is none of the five along her back: of another freighter that was grown like her. It is of the same make, and ends in a hand as that is painted.
import type { Spot } from '../../client/fight/arms-types.ts';
import { inked } from '../dress.ts';
import { TONES } from '../flank.ts';
import { inkJib } from '../ink-jib.ts';
import { boom, coloursAt, jib, KNUCKLES, slender, THICK } from '../jib.ts';
import type { Colour, Tones } from '../hide.ts';
import type { Art, G } from './call.ts';

/** In dots of the open hand, whose forearm comes from the left: the column, the middle and half the breadth of that where it is wholly there, and where the picture begins; its palm, and half of that; and from where on nothing of it is made slender. */
const OPEN = { picture: inked ? 'sister-hand' : 'hand-open', wrist: [41, 253, 56], whole: [89, 257.5, 53.5], palm: [270, 260], wide: 92, ends: 150 } as const;
/** Her hide: in ink hers is moss green. */
const HIDE: Tones = inked ? { ...TONES, pale: [0.55, 0.59, 0.36], wrist: [0.67, 0.66, 0.44] } : TONES;
type Made = { readonly c: HTMLCanvasElement; readonly tones: readonly Colour[] };
const made = new WeakMap<object, Made>(), HALF = (THICK.wrist * OPEN.wide) / KNUCKLES;
export const HAND = OPEN.picture;
/** Where it grows out of her and which way, where its palm is and which way that reaches, in radians; `turned`: its picture is turned over; and how wide it is over its knuckles. */
export type Limb = { readonly foot: Spot; readonly out: Spot; readonly palm: Spot; readonly aim: number; readonly turned?: true; readonly knuckles: number; /** How long its last length is, of so many knuckles. */ readonly last?: number };
export function limb(g: G, art: Art, { foot, out, palm, aim, turned, knuckles, last = 3 }: Limb): void {
  const im = art(OPEN.picture); if (im.width === 0) return;
  let it = made.get(im); if (it === undefined) { const c = slender(im, OPEN.wrist, OPEN.whole, HALF, OPEN.ends); it = { c, tones: coloursAt(c, OPEN.whole, HALF) }; if ('naturalWidth' in im) made.set(im, it); }
  const k = knuckles / (2 * OPEN.wide), unit = knuckles / KNUCKLES, side = turned === true ? -1 : 1, into = { x: Math.cos(aim), y: Math.sin(aim) }, back = (OPEN.palm[0] - OPEN.whole[0]) * k, low = (OPEN.whole[1] - OPEN.palm[1]) * k * side;
  const end = { x: palm.x - into.x * back - into.y * low, y: palm.y - into.y * back + into.x * low }, { line, bend } = boom(foot, out, end, into, last * knuckles, unit);
  g.save(); (inked ? inkJib : jib)(g, g.getTransform().a, { line, bend, from: 0, unit, post: true, her: () => foot.y, tones: HIDE, hand: turned === true ? it.tones.toReversed() : it.tones, light: 1, spent: 0 }); g.restore();
  // The hand begins where the arm ends.
  g.save(); g.translate(palm.x, palm.y); g.rotate(aim); g.scale(k, side * k); g.beginPath(); g.rect(OPEN.whole[0] - OPEN.palm[0] - 1, -900, 1800, 1800); g.clip(); g.drawImage(it.c, -OPEN.palm[0], -OPEN.palm[1]); g.restore();
}
