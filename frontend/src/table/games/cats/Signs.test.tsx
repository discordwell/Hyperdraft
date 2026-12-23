import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Bet, Span } from './bets';
import type { House, Who } from './types';

let bet: Bet, here = false;
vi.mock('../../kit', () => ({
  Thing: () => null, useSeen: () => ({ then: null, went: null }),
  usePlay: () => ({
    board: { phase: 'answer', leader: 'foe', trick: { covered: false, place: 'bowl' }, bets: { bun: here ? { couch: bet, sunbeam: bet, bowl: bet } : bet } },
    hold: { source: 'bun', picked: [] }, bind: () => () => {}, preview: null,
  }),
}));
const { PlaceSign, Score } = await import('./Signs');

const points = (you: Span, foe: Span) => Object.fromEntries((['you', 'foe'] as const).map((who) => [who, { points: who === 'you' ? you : foe, better: [0, 0, 0] }])) as NonNullable<Bet['won']>;
/** The tickets at a score, read aloud, while a cat is held over the bowl. */
function said(who: Who, won: Bet['won'], lost: Bet['lost'], asks: Who[] = []) {
  bet = { rivals: [], won, lost, asks };
  const { container, unmount } = render(<Score who={who} house={{ score: 6, points: { more: 0 } } as House} size={40} over="bowl" />);
  const all = [...container.querySelectorAll('.cats-ticket')].map((t) => [...t.querySelectorAll('small, svg')].map((e) => e.getAttribute('aria-label') ?? e.textContent).join(' '));
  unmount();
  return all;
}

it('tells at each score what your win brings it and what theirs does', () => {
  const won = points([3, 3, 3], [0, 0, 0]), lost = points([-3, 0, 0], [6, 9, 10]);
  expect(said('you', won, lost)).toEqual(['you win +3', 'they win -3 to 0']);
  expect(said('foe', won, lost)).toEqual(['they win +6 to 10']);
});

it('tells it once where both ends bring the same', () => {
  const end = points([5, 8, 8], [0, 0, 0]);
  expect(said('you', end, end)).toEqual(['+5 to 8']);
  expect(said('foe', end, end)).toEqual([]);
});

it('names who chooses where who wins is certain', () => {
  expect(said('you', null, points([0, 0, 4], [6, 6, 6]), ['foe'])).toEqual(['they choose 0 to +4']);
});

it('leaves it to the place under the cat, which has one number for each house, where that says it all', () => {
  const won = points([0, 6, 9], [0, 0, 0]), lost = points([0, 0, 0], [0, 2, 4]);
  here = true;
  expect([...said('you', won, lost), ...said('foe', won, lost)]).toEqual([]);
  const { container } = render(<>{(['you', 'foe'] as const).map((who) => <PlaceSign key={who} who={who} house={{ sick: false, holds: 4, points: { bowl: 0 }, counts: { bowl: 0 } } as House} place="bowl" size={40} over="bowl" />)}</>);
  expect([...container.querySelectorAll('.cats-ticket')].map((t) => t.querySelector('svg')?.getAttribute('aria-label'))).toEqual(['~+6', '~+2']);
  here = false;
});
