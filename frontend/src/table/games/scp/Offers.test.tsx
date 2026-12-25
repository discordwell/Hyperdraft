/** What a card holds out lies in one row that stays as it lies: over the hand and nothing else, cards alike as one, and one press takes. */
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import type { Move } from '../../types';
import { Offers } from './Offers';
import { rowOf, site } from './plan';
import type { Scp } from './types';

afterEach(cleanup);

const NAMES: Record<string, string> = { k1: 'Archive Sprint', k2: 'The Volunteer Bell', k3: 'The Volunteer King', k4: 'The Volunteer Bell', k5: 'The Quiet Motorcade' };
const cards = Object.fromEntries(Object.entries(NAMES).map(([id, name]) => [id, { name, kind: 'job', side: 'thieves', cost: 1, art: '', text: '' }]));
const side = { hand: [], table: [], hand_size: 0 };
const asks = (left: number, held: string[]) => ({ cards, you: side, foe: side, office: { doors: [], card: null }, cells: [], question: { who: 'you', kind: 'find', card: 'k1', cards: held, left } }) as unknown as Scp;
const take = (id: string) => ({ id: `pick:${id}`, kind: 'pick', label: `Take ${NAMES[id]}`, source: null, targets: [id], placement: null, modes: [], why_not: null, chance: false }) as unknown as Move;
const s = site(1728, 894), make = vi.fn();

function drawn(board: Scp, yours = true) {
  const none = () => undefined, nowhere = { current: { x: 0, y: 0 } };
  const play = { game: {}, board, table: { moves: yours ? board.question!.cards.map(take) : [], yours }, bind: () => none, el: () => null, rest: none, make, pointer: nowhere, pressedAt: nowhere, aimed: null } as unknown as Play;
  return <Here.Provider value={play}><Offers s={s} row={rowOf(s, true)} /></Here.Provider>;
}
const row = (el: Element) => [...el.querySelectorAll<HTMLElement>('.scp-offer')].map((o) => [o.style.left, o.querySelector('b')?.textContent ?? '', o.querySelector('em')?.textContent ?? '']);

// Six of the seventeen cards of the Last Shepherd were doubles, and after the first the others slid 98 px, under a pointer that pressed again (critic-14g).
it('shows cards alike as one with their number, and every one stays where it lies after the first is taken', () => {
  const { container, rerender } = render(drawn(asks(2, ['k2', 'k3', 'k4', 'k5'])));
  const before = row(container);
  expect(before.map(([, ...rest]) => rest)).toEqual([['The Volunteer Bell', '×2'], ['The Volunteer King', ''], ['The Quiet Motorcade', '']]);
  rerender(drawn(asks(2, ['k2', 'k3', 'k4', 'k5']), false)); // your answer is on its way
  expect(row(container)).toEqual(before);
  rerender(drawn(asks(1, ['k3', 'k4', 'k5'])));
  expect(row(container)).toEqual([[before[0][0], 'The Volunteer Bell', ''], before[1], before[2]]);
  expect(container.querySelector('.scp-offers-by')).toHaveTextContent('Choose one more');
  rerender(drawn(asks(1, ['k4', 'k5'])));
  expect(row(container)).toEqual([[before[0][0], 'The Volunteer Bell', ''], [before[1][0], '', ''], before[2]]);
});

it('takes a card with one press of the mouse', () => {
  const { container } = render(drawn(asks(2, ['k2', 'k3'])));
  fireEvent.click(container.querySelectorAll('.scp-take')[1], { detail: 1, clientX: 400, clientY: 400 });
  expect(make).toHaveBeenCalledTimes(1);
  expect(make.mock.calls[0][0].id).toBe('pick:k3');
});

it('is not there for what one picks on the board itself, nor for their question', () => {
  const { container } = render(drawn({ ...asks(1, ['k2']), you: { ...side, hand: ['k2'] } } as unknown as Scp));
  expect(container.querySelector('.scp-offers')).toBeNull();
});
