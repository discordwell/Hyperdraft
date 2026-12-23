import * as T from 'three';
import { drawCover, type Cover } from '../cover.ts';
import { COVERED, coverOf, lightOf } from '../covers.ts';
import { fetchEveryBody } from '../figures.ts';

const r = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
/** Draws a card's picture at twice its size and prints it down, so its edges are clean; as a WebP, no heavier than `most` bytes. */
async function draw(id: string, w: number, h: number, most: number, change: Partial<Cover> = {}): Promise<{ readonly url: string; readonly quality: number }> {
  await fetchEveryBody();
  drawCover(r, id, { ...coverOf(id), ...change }, lightOf(id), w*2, h*2);
  const small = document.createElement('canvas'); small.width = w; small.height = h;
  const c = small.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(r.domElement, 0, 0, w, h);
  let quality = .86, url = small.toDataURL('image/webp', quality);
  while (url.length*.75 > most && quality > .38) { quality -= .04; url = small.toDataURL('image/webp', quality); }
  return { url, quality };
}
Object.assign(window, { __cards: { ids: () => COVERED, draw } });
