/** What the wiki lights up of a page: what lies on the table, and a card that is only shown (a first hand to choose from). */
import { afterEach, expect, it, vi } from 'vitest';
import type { GameModule } from './module';
import { onTable } from './pointed';
import type { Board } from './types';

afterEach(() => vi.restoreAllMocks());

it('a card shown to be chosen is asked about like one that lies there; a sign and a second picture of a card are not', () => {
  document.body.innerHTML = `<div class="t-play">
    <b data-thing="imp"><i data-look="imp"></i></b>
    <div data-hand=""><b data-thing="bolt"></b></div>
    <span data-look="rock"></span><span data-look="imp"></span>
    <span data-look="sign" data-small="no"></span><span data-look="tiny"></span>
  </div>`;
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) { return new DOMRect(0, 0, (this as HTMLElement).dataset.look === 'tiny' ? 20 : 120, 160); });
  const cards = Object.fromEntries(['imp', 'bolt', 'rock', 'sign', 'tiny'].map((id) => [id, { id, name: id }]));
  const game = { about: (card: { name: string }) => ({ name: card.name, wiki: `card-${card.name}` }) } as unknown as GameModule;
  expect(onTable(game, { cards } as unknown as Board, { yours: false, over: null, lookingBack: false, moves: [] }).things.map(({ id, wiki, kind }) => [id, wiki, kind])).toEqual([
    ['imp', 'card-imp', 'thing'], ['bolt', 'card-bolt', 'card'], ['rock', 'card-rock', 'card'],
  ]);
});
