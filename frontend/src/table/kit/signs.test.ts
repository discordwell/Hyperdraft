import { afterEach, describe, expect, it } from 'vitest';
import { boxes } from './Inspect';
import { tellOf, wornBy } from './signs';

const draw = (html: string) => {
  document.body.innerHTML = `<div class="t-board">${html}</div>`;
  return (query: string) => document.querySelector(query)!;
};
afterEach(() => { document.body.innerHTML = ''; });

/** 2026-12-24: a sign of three sentences was held under a finger, and its card told them twice. */
it('a sign that has been told in several sentences is not told again among what its card wears', () => {
  const says = 'It can block. Drag it in front of a robot that attacks. Or touch it, and then that robot.', card = draw(`<div id="card"><i data-say="${says}">x</i><i data-say="It repairs one each turn.">y</i></div>`)('#card');
  expect(wornBy(card, ['Walker', says], {}).lines).toEqual(['It repairs one each turn.']);
});

describe('what is told of a sign', () => {
  it.each([
    ['of a number what its plate says, the number first', '<span data-say="Their money. It pays for cards."><b id="on" aria-label="Their money 1">1</b></span>', '1 money. It pays for cards.'],
    ['a number in the middle of its name', '<span id="on" data-say="Red light. A monster needs it." aria-label="Heat in cell 2 4">4</span>', '4 heat in cell 2. Red light. A monster needs it.'],
    ['a pile as it is called', '<span id="on" title="Whoever draws from an empty one loses." aria-label="Their library: 50">50</span>', 'Their library: 50. Whoever draws from an empty one loses.'],
    ['what it would be too', '<span id="on" title="It pays for cards." aria-label="Your money 0, would be 2">0 2</span>', '0 money, would be 2. It pays for cards.'],
    ['a plate with the one number on it', '<span id="on" data-say="Whoever gets in sees one."><i></i><b aria-label="Cards in the office 1">1</b></span>', '1 card in the office. Whoever gets in sees one.'],
    ['no number that is not drawn on it', '<span id="on" data-say="The first of three matches." aria-label="Match 1"><svg></svg></span>', 'The first of three matches.'],
    ['a number that its sentence has only there', '<span id="on" title="1 compute left. Next turn: 4" aria-label="1 compute left, 4 next turn">1</span>', '1 compute left. Next turn: 4'],
    ['the same number once, however it is put', '<span title="3 cards in their hand, 23 in their deck"><b id="on" aria-label="Cards in their hand 3">3</b></span>', '3 cards in their hand, 23 in their deck'],
    ['no name before its sentence', '<span id="on" title="Borrowed on somebody: 1 more." aria-label="Borrow"></span>', 'Borrowed on somebody: 1 more.'],
    ['one card as one', '<span id="on" title="1 cards in their hand"></span>', '1 card in their hand'],
    ['a count that begins with its number', '<span id="on" data-say="It pays for everything." aria-label="0 compute left, 6 next turn"><svg></svg></span>', '0 compute left, 6 next turn. It pays for everything.'],
    ['a count that its rule has only by chance', '<span id="on" data-say="2 points for each cat in your sunbeam." aria-label="Your sunbeam: 2 points">2</span>', 'Your sunbeam: 2 points. 2 points for each cat in your sunbeam.'],
    ['a count that is drawn as so many pictures', '<span id="on" data-say="Each breaks into one cell." aria-label="Matches left: 3"><i></i><i></i><i></i></span>', 'Matches left: 3. Each breaks into one cell.'],
  ])('%s', (_, html, told) => {
    expect(tellOf(draw(html)('#on'))).toEqual({ name: '', text: told });
  });

  it.each([
    ['its number, where what is said of it has none', '<span title="wood"><b id="on" aria-label="wood 3">3</b></span>', 'wood 3'],
    ['nothing of what stands beside it in the same box', '<span title="4 cards in their hand"><b id="on" aria-label="Their money 5">5</b><i aria-label="Their deck: 9"></i></span>', 'Their money 5'],
    ['what it is called', '<span id="on" aria-label="Their side"></span>', 'Their side'],
  ])('without a sentence it has only a name: %s', (_, html, name) => {
    expect(tellOf(draw(html)('#on'))).toEqual({ name, text: '' });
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

// The house of SCP lies hidden under its corridor: the words about a door kept off its cells, and stood over "Turn back" (2026-12-24).
it('keeps out of the way of what is drawn, and not of what is hidden', () => {
  const at = (left: number, seen: boolean) => Object.assign(document.createElement('i'), { getBoundingClientRect: () => new DOMRect(left, 0, 10, 10), checkVisibility: () => seen });
  const door = at(0, true), inIt = at(1, true);
  door.append(inIt);
  expect(boxes([door, inIt, at(20, true), at(40, false)], door).map((r) => r.left)).toEqual([20]);
});
