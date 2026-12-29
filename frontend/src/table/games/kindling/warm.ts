/** Pictures are fetched before they are needed, so that nothing comes onto the table as an empty sheet or a moment late. */
import { pic, unpack } from '../../kit';
import { paper, shadow, smoke } from './figures';
import type { Card } from './types';

const kept = new Map<string, HTMLImageElement>(); // an image nobody holds may be thrown away again

export function warm(urls: readonly string[]): void {
  if (typeof Image === 'undefined') return;
  for (const url of urls) {
    if (kept.has(url)) continue;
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
const asked = new Set<string>();
/** Their photographs, as wide as a `Slip` in the hand (280) or held up to be read (480) shows them. */
export function warmPhotos(cards: readonly (Card | undefined)[], width: 280 | 480): void {
  for (const { art } of cards.filter((c) => c !== undefined)) {
    if (!art || asked.has(`${art} ${width}`)) continue;
    asked.add(`${art} ${width}`);
    warm([pic(art, twice() ? width * 2 : width)]);
    void unpack(art, width);
  }
}

/** The cut figures a card may show: for a creature its own, the smoke it leaves, and whatever it may become next. */
/** Before anybody stands in front only those who may begin are seen, with the shadows of what they can become. */
export const firstFigures = (card: Card): string[] => (card.kind === 'creature' ? [paper(card.form), ...(card.grows_into ?? []).map(shadow)] : []);
export function figuresOf(card: Card): string[] {
  if (card.kind !== 'creature') return [];
  const next = card.can_become?.map((b) => b.form) ?? card.grows_into ?? [];
  return [paper(card.form), smoke(card.form), ...next.flatMap((form) => [shadow(form), paper(form)])];
}
