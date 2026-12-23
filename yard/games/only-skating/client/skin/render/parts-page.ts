import * as T from 'three';
import { type PartShot, drawCutout, drawPart } from '../partkit.ts';
import { CHIPPER_SHOTS } from '../chippershots.ts';
import { HIDE_SHOTS } from '../hideshots.ts';
import { PART_SHOTS } from '../partshots.ts';
import { GIFT_SHOTS, drawGift } from '../giftshots.ts';

const r = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
/** The gods' gifts by their picture's key (offer.tsx `giftArt`). */
const GIFTS = Object.fromEntries(Object.entries(GIFT_SHOTS).map(([id, shot]) => [`gift_${id}`, shot]));
/** What stands on the stage or in a Stash, cut out: on a clear canvas of its own. */
const CUTOUTS: Readonly<Record<string, PartShot>> = { ...CHIPPER_SHOTS, ...HIDE_SHOTS };
let clear: T.WebGLRenderer | null = null;
/** Draws a part's, a gift's or a cut-out's picture at three times its size and prints it down, as a WebP no heavier than `most` bytes. */
function draw(id: string, size: number, most: number): string {
  const gift = GIFTS[id], cut = CUTOUTS[id], from = cut === undefined ? r : (clear ??= new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }));
  if (cut !== undefined) drawCutout(from, cut, size*3, id in CHIPPER_SHOTS ? CHIPPER_SHOTS['thing.chipper'] : cut); else if (gift !== undefined) drawGift(r, gift, size*3); else drawPart(r, PART_SHOTS[id as keyof typeof PART_SHOTS], size*3);
  const small = document.createElement('canvas'); small.width = size; small.height = Math.round(size*from.domElement.height/from.domElement.width);
  const c = small.getContext('2d')!; c.imageSmoothingQuality = 'high'; if (id in HIDE_SHOTS) c.filter = 'brightness(1.22)'; c.drawImage(from.domElement, 0, 0, small.width, small.height);
  let quality = .9, url = small.toDataURL('image/webp', quality);
  while (url.length*.75 > most && quality > .5) { quality -= .04; url = small.toDataURL('image/webp', quality); }
  return url;
}
Object.assign(window, { __parts: { ids: () => [...Object.keys(PART_SHOTS), ...Object.keys(GIFTS), ...Object.keys(CUTOUTS)], draw } });
