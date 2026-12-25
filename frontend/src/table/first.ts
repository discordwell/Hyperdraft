/** The pictures a match begins with are asked for the moment the match is known, beside the code of its game and not after it, and the page before waits
 *  for them a little. A game says which in `games/<id>/first.ts`: that comes with the shelf, so nothing but addresses belongs in it. */
import { unpack } from './kit/face';
import type { Board, Page } from './types';

/** A painting and about how wide it is drawn, as `Painting` is told; or an address as it stands. */
export type First = readonly (string | readonly [art: string, width: number])[];
const found = import.meta.glob<(page: Page, board: Board) => First>('./games/*/first.ts', { eager: true, import: 'first' });

const MOST_MS = 800; // and what `stands` gives the pictures of a page that lies there: 1.5 s in all
const held: HTMLImageElement[] = []; // of this match: the browser lets go of a picture that nobody holds

function plain(src: string): Promise<unknown> {
  const img = Object.assign(new Image(), { src });
  held.push(img);
  return img.decode().catch(() => undefined);
}

/** Done when they are here, or when it has taken too long. */
export function firstPictures(page: Page): Promise<unknown> {
  const board = page.steps[page.steps.length - 1]?.board, first = found[`./games/${page.game}/first.ts`];
  if (!board || !first || typeof Image === 'undefined' || !Image.prototype.decode) return Promise.resolve();
  held.length = 0;
  return Promise.race([Promise.all(first(page, board).map((one) => (typeof one === 'string' ? plain(one) : unpack(...one)))), new Promise((then) => setTimeout(then, MOST_MS))]);
}
