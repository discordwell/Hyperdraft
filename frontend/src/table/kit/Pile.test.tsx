/** A pile whose number is asked about answered with its topmost card, in every game (a critic, 23 December 2026). */
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { tellOf, toldAt } from './signs';
import { Pile } from './Pile';

const board = { you: { graveyard: ['a', 'b'], hand: [] }, foe: { graveyard: [] }, cards: { a: { name: 'Imp' }, b: { name: 'Bolt' } } };
vi.mock('../here', () => ({
  usePlay: () => ({
    board, game: { Face: () => <i /> }, bind: () => () => undefined, look: () => undefined, preview: null,
    zone: (of: string) => (of === 'you.graveyard' ? board.you.graveyard : []).map((id) => ({ id, ghost: false })),
  }),
}));
const at = (el: Element) => { document.elementsFromPoint = () => [el, screen.getByRole('button')]; return toldAt(document.body, 1, 1, false, (id) => id in board.cards); };

it.each([
  ['Your used spells lie here.', 'Your graveyard: 2. Your used spells lie here.'],
  ['2 cards that are used up.', '2 cards that are used up.'],
  [undefined, 'Your graveyard: 2.'],
])('its number says what lies there and how many, its picture tells of the card on top: %s', (says, told) => {
  render(<Pile of="you.graveyard" label="Your graveyard" says={says} />);
  const it = at(screen.getByText('2'));
  expect(it && 'sign' in it && tellOf(it.sign).text).toBe(told);
  expect(at(screen.getByRole('button').firstElementChild!)).toMatchObject({ id: 'b' });
});

it('an empty one says it as a whole', () => {
  render(<Pile of="foe.graveyard" label="Their graveyard" says="Used spells lie here." />);
  expect(tellOf(screen.getByRole('button')).text).toBe('Their graveyard: 0. Used spells lie here.');
});
