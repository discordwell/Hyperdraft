/** Pictures are fetched before they are needed, so that nothing comes onto the table as an empty sheet or a moment late. */
import { pic } from '../../kit';
import { paper, shadow, smoke } from './figures';
import type { Card } from './types';

const had = new Set<string>();
const kept: HTMLImageElement[] = []; // an image nobody holds may be thrown away again

export function warm(urls: readonly (string | undefined)[]): void {
  if (typeof Image === 'undefined') return;
  for (const url of urls) {
    if (!url || had.has(url)) continue;
    had.add(url);
    const image = new Image();
    image.src = url;
    image.decode?.().catch(() => {});
    kept.push(image);
  }
}

/** What a card may show: its photograph, and for a creature the figure, the smoke it leaves, and whatever it may become next. */
export function picturesOf(card: Card): (string | undefined)[] {
  const twice = typeof devicePixelRatio === 'number' && devicePixelRatio > 1;
  const photo = card.art ? pic(card.art, twice ? 560 : 280) : undefined;
  if (card.kind !== 'creature') return [photo];
  const next = card.can_become?.map((b) => b.form) ?? card.grows_into ?? [];
  return [photo, paper(card.form), smoke(card.form), ...next.flatMap((form) => [shadow(form), paper(form)])];
}
