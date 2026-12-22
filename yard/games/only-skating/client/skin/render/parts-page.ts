import * as T from 'three';
import { drawPart } from '../partkit.ts';
import { PART_SHOTS } from '../partshots.ts';
import { GIFT_SHOTS, drawGift } from '../giftshots.ts';

const r = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
/** The gods' gifts by their picture's key (offer.tsx `giftArt`). */
const GIFTS = Object.fromEntries(Object.entries(GIFT_SHOTS).map(([id, shot]) => [`gift_${id}`, shot]));
/** Draws a part's or a gift's picture at three times its size and prints it down, as a WebP no heavier than `most` bytes. */
function draw(id: string, size: number, most: number): string {
  const gift = GIFTS[id];
  if (gift !== undefined) drawGift(r, gift, size*3); else drawPart(r, PART_SHOTS[id as keyof typeof PART_SHOTS], size*3);
  const small = document.createElement('canvas'); small.width = small.height = size;
  const c = small.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(r.domElement, 0, 0, size, size);
  let quality = .9, url = small.toDataURL('image/webp', quality);
  while (url.length*.75 > most && quality > .5) { quality -= .04; url = small.toDataURL('image/webp', quality); }
  return url;
}
Object.assign(window, { __parts: { ids: () => [...Object.keys(PART_SHOTS), ...Object.keys(GIFTS)], draw } });
