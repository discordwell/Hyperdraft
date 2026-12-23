import * as T from 'three';
import { hide } from '../hide.ts';
import { HIDE } from '../hole.ts';
import { expose, stage } from '../stage.ts';

const r = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
/** Draws the Stash's place at twice its size and prints it down, as a WebP no heavier than `most` bytes. */
function draw(most: number): string {
  const s = stage(HIDE.w*2, HIDE.h*2);
  hide(s); expose(r, s);
  const small = document.createElement('canvas'); small.width = HIDE.w; small.height = HIDE.h;
  const c = small.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(r.domElement, 0, 0, small.width, small.height);
  let quality = .86, url = small.toDataURL('image/webp', quality);
  while (url.length*.75 > most && quality > .1) { quality -= .04; url = small.toDataURL('image/webp', quality); }
  return url;
}
Object.assign(window, { __hide: { draw } });
