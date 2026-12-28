// The painted hands as the pages have them that lay them over an arm (`hands.tsx`): the forearm is as slender as the arms of the fight are, and cut close behind the hand, where the arm goes over into it (asked for so, 2026-12-23).
import type { Painted } from '../client/hold-hand.ts';
import { highOf } from '../client/hold-hand.ts';
import { cutOf, laidFlat } from './grips.ts';
import { KNUCKLES, slender, THICK } from './jib.ts';
import { LIKE } from './parts.ts';

export type InPicture = { readonly hand: Painted; readonly src: string };
/** So wide a hand is over its knuckles, in dots of its picture. */
export const wideOf = (hand: Painted): number => (highOf(hand) * LIKE.knuckles) / LIKE.high;

const made = new Map<string, InPicture>(), coming = new Map<string, Promise<void>>();
/** Null: it is not made yet (`slims`). */
export const slimOf = ({ src }: InPicture): InPicture | null => made.get(src) ?? null;
/** Makes it from its picture, once; where that fails she has the hand as it is painted. */
export function slims(it: InPicture, im: HTMLImageElement): Promise<void> { let to = coming.get(it.src); if (to === undefined) coming.set(it.src, (to = make(it, im).catch((e: unknown) => { console.warn('a hand is not slender', e); return it; }).then((slim) => { made.set(it.src, slim); }))); return to; }
async function make({ hand, src }: InPicture, im: HTMLImageElement): Promise<InPicture> {
  /* one in ink is as slender as its arm, and ends where that begins */ if (hand.ink === true) return { hand, src };
  const { ends, whole } = cutOf(hand), { h } = hand, flat = laidFlat(im, { wrist: [h - ends, hand.wrist.x, hand.half], whole: [h - whole, hand.wrist.x, hand.half], heel: [h - (hand.heel ?? whole), hand.wrist.x], ...(hand.set === true ? { set: true } : {}) }), { held } = flat, half = (0.5 * THICK.wrist * wideOf(hand)) / KNUCKLES;
  const thin = slender(flat.picture, held.wrist, held.whole, half, Math.max(held.whole[0] + 30, held.heel[0]), hand.set, flat.arm), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!; c.width = im.naturalWidth; c.height = h; g.translate(0, h); g.rotate(-Math.PI / 2); g.drawImage(thin, 0, 0);
  const blob = await new Promise<Blob | null>((done) => c.toBlob(done)); if (blob === null) throw new Error(`no slender hand of ${src}`);
  return { src: URL.createObjectURL(blob), hand: { ...hand, wrist: { x: held.wrist[1], y: ends }, half: Math.min(half, held.whole[2]), ends } };
}
