/** Yu-Gi-Oh!, 2026-12-25 (the critic): on the very first visit five cards were dealt without pictures, though the shelf had waited 1.5 s. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { firstPictures } from './first';
import type { Page } from './types';

let asked: { src: string; here: () => void }[] = [];
beforeEach(() => {
  asked = [];
  vi.useFakeTimers();
  Object.assign(HTMLImageElement.prototype, { decode(this: HTMLImageElement) { return new Promise<void>((here) => asked.push({ src: new URL(this.src).pathname, here })); } });
});
afterEach(() => {
  vi.useRealTimers();
  delete (HTMLImageElement.prototype as Partial<HTMLImageElement>).decode;
});

const side = (hand: string[]) => ({ hand, monsters: [null], backs: [null] });
const page = (n: number) => ({ game: 'yugioh', decks: { you: { id: 'burn', art: `ygo/you${n}.jpg` }, foe: { id: 'goat', art: `ygo/foe${n}.jpg` } }, steps: [{ board: { cards: { a: { art: `ygo/a${n}.jpg` }, b: { art: `ygo/b${n}.jpg` } }, you: side(['a', 'b']), foe: side([]) } }] }) as unknown as Page;

it('asks for the first hand and both leaders the moment the match is known, and is done when they are here', async () => {
  const done = vi.fn(), all = firstPictures(page(1)).then(done);
  expect(asked.map((o) => o.src)).toEqual(['a', 'b', 'you', 'foe'].map((of) => `/api/pic/ygo/${of}1.jpg`));
  asked.slice(1).forEach((o) => o.here());
  await vi.advanceTimersByTimeAsync(100);
  expect(done).not.toHaveBeenCalled();
  asked[0].here();
  await all;
  expect(done).toHaveBeenCalled();
});

it('waits for none of them longer than a moment', async () => {
  const done = vi.fn();
  void firstPictures(page(2)).then(done);
  await vi.advanceTimersByTimeAsync(1000);
  expect(done).toHaveBeenCalled();
});
