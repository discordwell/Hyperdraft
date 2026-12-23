/** Pictures are fetched before they are needed, so that nothing comes onto the table as an empty sheet or a moment late. */
import { pic } from '../../kit';
import { paper, shadow, smoke } from './figures';
import type { Card } from './types';

const kept = new Map<string, HTMLImageElement>(); // an image nobody holds may be thrown away again

export function warm(urls: readonly (string | undefined)[]): void {
  if (typeof Image === 'undefined') return;
  for (const url of urls) {
    if (!url || kept.has(url)) continue;
    const image = new Image();
    image.src = url;
    image.decode?.().catch(() => {});
    kept.set(url, image);
  }
}

/** A new `img` is a blank sheet until the browser has gone to look for its picture, had it or not. */
function painted(img: HTMLImageElement): HTMLCanvasElement | undefined {
  const had = kept.get((twice() && /(\S+) 2x/.exec(img.srcset)?.[1]) || img.getAttribute('src') || '');
  if (!had?.complete || !had.naturalWidth) return undefined;
  const canvas = document.createElement('canvas');
  for (const { name, value } of img.attributes) if (!/^(src|srcset|alt|decoding|draggable)$/.test(name)) canvas.setAttribute(name, value);
  [canvas.width, canvas.height] = [had.naturalWidth, had.naturalHeight];
  canvas.getContext('2d')?.drawImage(had, 0, 0);
  return canvas;
}

/** What lives for half a second is painted instead. */
export function paintNow(img: HTMLImageElement): void {
  const canvas = painted(img);
  if (canvas) img.replaceWith(canvas);
}

/** What stays has a painting over it until the picture itself is there; answers with what takes the painting away. */
export function cover(img: HTMLImageElement): (() => void) | undefined {
  const canvas = painted(img);
  if (!canvas) return undefined;
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  img.before(canvas);
  let last = 0;
  const away = () => { last = requestAnimationFrame(() => canvas.remove()); };
  img.decode().then(away, away);
  return () => { cancelAnimationFrame(last); canvas.remove(); };
}

const twice = () => typeof devicePixelRatio === 'number' && devicePixelRatio > 1;
/** Its photograph as it is held up to be read. */
export const largeOf = (card: Card | undefined): string | undefined => (card?.art ? pic(card.art, twice() ? 960 : 480) : undefined);

/** What a card may show: its photograph, and for a creature the figure, the smoke it leaves, and whatever it may become next. */
export function picturesOf(card: Card): (string | undefined)[] {
  const photo = card.art ? pic(card.art, twice() ? 560 : 280) : undefined;
  if (card.kind !== 'creature') return [photo];
  const next = card.can_become?.map((b) => b.form) ?? card.grows_into ?? [];
  return [photo, paper(card.form), smoke(card.form), ...next.flatMap((form) => [shadow(form), paper(form)])];
}
