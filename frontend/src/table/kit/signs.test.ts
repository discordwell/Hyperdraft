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
    ['a plate with the one number on it', '<span id="on" data-say="Whoever gets in sees one."><i></i><b aria-label="Cards in the office 3">3</b></span>', { name: 'Cards in the office 3', text: 'Whoever gets in sees one.' }],
    ['its name and what it means', '<span id="on" title="Last one out loses." aria-label="Candles: 2">2</span>', { name: 'Candles: 2', text: 'Last one out loses.' }],
    ['nothing twice', '<span id="on" title="Flying: only what flies can block it." aria-label="Flying">f</span>', { name: '', text: 'Flying: only what flies can block it.' }],
    ['its name, where that is not how the words begin', '<span id="on" title="Borrowed on somebody: 1 more." aria-label="Borrow"></span>', { name: 'Borrow', text: 'Borrowed on somebody: 1 more.' }],
    ['nothing of what stands beside it in the same box', '<span title="4 cards in their hand"><b id="on" aria-label="Their money 5"></b><i aria-label="Their deck: 9"></i></span>', { name: 'Their money 5', text: '' }],
    ['the same number once, however it is put', '<span title="3 cards in their hand, 23 in their deck"><b id="on" aria-label="Cards in their hand 3"></b></span>', { name: '', text: '3 cards in their hand, 23 in their deck' }],
    ['its number, where what is said of it has none', '<span title="wood"><b id="on" aria-label="wood 3"></b></span>', { name: 'wood 3', text: '' }],
    ['no second time what it is', '<span id="on" data-say="Your money. It pays for cards." aria-label="Your money 3"></span>', { name: 'Your money 3', text: 'It pays for cards.' }],
    ['one card as one', '<span id="on" title="1 cards in their hand"></span>', { name: '', text: '1 card in their hand' }],
    ['a name alone', '<span id="on" aria-label="Their side"></span>', { name: 'Their side', text: '' }],
  ])('%s', (_, html, told) => {
    expect(tellOf(draw(html)('#on'))).toEqual(told);
  });

  it('a card says of the signs it wears what its words do not say yet: a sentence each, short ones in one line, and the words that the game explains', () => {
    const signs = ['Tired: it does nothing.', 'Asleep', 'Fire', 'Worth 2', 'Worth 2', 'Bravery Charm', 'Flying'].map((t) => `<i title="${t}"></i>`).join('');
    const card = draw(`<div id="card" data-thing="a">${signs}<button data-own-touch title="Press me now please"></button></div>`)('#card');
    expect(wornBy(card, ['Dragon', 'Flying. Breathes.'], { Asleep: 'It wakes when it is struck.', Flying: 'Over the wall.' })).toEqual({ lines: ['Tired: it does nothing.', 'Worth 2, Bravery Charm'], terms: ['Asleep'] });
  });

  // "It costs 2 stone / stone", "It let this pass. It does not answer this." (critics, 2026-12-23)
  it.each([
    ['the name of a picture in its price', 'It costs 2 stone', ['stone', 'stone']],
    ['a word its explanation does not have', 'It costs 2 stone', ['wood']],
    ['the same in other words of the same sentence', 'It let pass: a summon of 2400. It does not answer a summon.', ['It let this pass', 'It does not answer this']],
  ])('and never %s', (_, told, titles) => {
    const card = draw(`<div id="card">${titles.map((t) => `<i title="${t}"></i>`).join('')}</div>`)('#card');
    expect(wornBy(card, [told], {})).toEqual({ lines: [], terms: [] });
  });
});
