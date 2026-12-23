import { afterEach, describe, expect, it } from 'vitest';
import { tellOf, wornBy } from './signs';

const draw = (html: string) => {
  document.body.innerHTML = `<div class="t-board">${html}</div>`;
  return (query: string) => document.querySelector(query)!;
};
afterEach(() => { document.body.innerHTML = ''; });

describe('what is told of a sign', () => {
  it.each([
    ['a number with what its plate says of it', '<span data-say="It pays for cards."><b id="on" aria-label="Your money 3">3</b></span>', { name: 'Your money 3', text: 'It pays for cards.' }],
    ['its name and what it means', '<span id="on" title="Last one out loses." aria-label="Candles: 2">2</span>', { name: 'Candles: 2', text: 'Last one out loses.' }],
    ['nothing twice', '<span id="on" title="Flying: only what flies can block it." aria-label="Flying">f</span>', { name: '', text: 'Flying: only what flies can block it.' }],
    ['its name, where that is not how the words begin', '<span id="on" title="Borrowed on somebody: 1 more." aria-label="Borrow"></span>', { name: 'Borrow', text: 'Borrowed on somebody: 1 more.' }],
    ['nothing of what stands beside it in the same box', '<span title="4 cards in their hand"><b id="on" aria-label="Their money 5"></b><i aria-label="Their deck: 9"></i></span>', { name: 'Their money 5', text: '' }],
    ['a name alone', '<span id="on" aria-label="Their side"></span>', { name: 'Their side', text: '' }],
  ])('%s', (_, html, told) => {
    expect(tellOf(draw(html)('#on'))).toEqual(told);
  });

  it('a card says of the signs it wears what its words do not say yet, names in one line', () => {
    const card = draw('<div id="card" data-thing="a"><i title="Asleep: it does nothing."></i><i title="Fire"></i><i title="Fire"></i><i title="Charm"></i><i title="Flying"></i><button data-own-touch title="Press me now please"></button></div>')('#card');
    expect(wornBy(card, ['Dragon', 'Flying. Breathes.'])).toEqual(['Asleep: it does nothing.', 'Fire, Charm']);
  });
});
