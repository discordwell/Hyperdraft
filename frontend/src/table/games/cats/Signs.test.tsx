import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Bet, Span } from './bets';
import type { House, Who } from './types';

let bet: Bet;
vi.mock('../../kit', () => ({
  Thing: () => null, useSeen: () => ({ then: null, went: null }),
  usePlay: () => ({
    board: { phase: 'lead', leader: 'you', bets: { bun: { couch: bet, sunbeam: bet, bowl: bet } } },
    hold: { source: 'bun', picked: [] }, bind: () => () => {}, preview: null,
  }),
}));
const { Score } = await import('./Signs');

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
