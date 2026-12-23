import * as T from 'three';
import { drawPlace } from '../hide.ts';
import { HIDE, REST } from '../hole.ts';

const r = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
const PLACES = { hide: HIDE, rest: REST };
/** Draws a place at `over` times its size and prints it down, as a WebP no heavier than `most` bytes. */
function draw(key: keyof typeof PLACES, most: number, over: number): string {
  const p = PLACES[key]; drawPlace(r, key, p.w*over, p.h*over);
  const small = document.createElement('canvas'); small.width = p.w; small.height = p.h;
  const c = small.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(r.domElement, 0, 0, small.width, small.height);
  let quality = .86, url = small.toDataURL('image/webp', quality);
  while (url.length*.75 > most && quality > .1) { quality -= .04; url = small.toDataURL('image/webp', quality); }
  return url;
}
Object.assign(window, { __hide: { draw, ids: () => Object.keys(PLACES) } });
