import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { answeredSays, rivalsSay, ticketSays, type Answered, type Bet, type Span } from './bets';
import type { House, Who } from './types';

let bet: Bet, here = false;
vi.mock('../../kit', () => ({
  Thing: () => null, useSeen: () => ({ then: null }),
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
  const all = [...container.querySelectorAll('.cats-ticket')].map((t) => t.getAttribute('aria-label'));
  unmount();
  return all;
}

it('tells at each score what your win brings it and what theirs does', () => {
  const won = points([3, 3, 3], [0, 0, 0]), lost = points([-3, 0, 0], [6, 9, 10]);
  expect(said('you', won, lost)).toEqual(['you win +3', 'they win −3 to 0']);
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

it('says in words what a ticket shows, to who holds the cat', () => {
  expect(ticketSays({ by: [2, 2, 2], who: 'you', place: 'sunbeam' })).toBe('With this move your sunbeam gets 2 points.');
  expect(ticketSays({ by: [0, 6, 9], who: 'foe', if: 'foe', mostly: true })).toBe('If they win this trick, their house gets 0 to 9 points, mostly 6. It hangs on the cat that meets yours.');
  expect(ticketSays({ by: [-3, 0, 4], who: 'you', asks: 'foe' })).toBe('With this move your house gets or loses: −3 to +4 points. They still choose something then.');
  expect(ticketSays({ by: [-5, -5, -1], who: 'you', if: 'you' })).toBe('If you win this trick, your house loses 1 to 5 points. It hangs on the cat that meets yours.');
  expect(ticketSays({ by: [1, 1, 1], who: 'foe', kind: 'better' })).toBe('With this move their cats are 1 better.');
});

const answered = (you: [number, number], foe: [number, number]): Answered => ({ you: { points: you[0], better: you[1] }, foe: { points: foe[0], better: foe[1] } });

it('tells of a cat you lead one number for each house, what comes when they answer it well, and nothing where nothing comes', () => {
  const told = (all: Answered) => {
    bet = { rivals: [], won: points([0, 9, 12], [0, 0, 0]), lost: points([0, 0, 0], [0, 6, 9]), asks: [], answered: all };
    here = true;
    const { container, unmount } = render(<>{(['you', 'foe'] as const).map((who) => <PlaceSign key={who} who={who} house={{ sick: false, holds: 4, points: { bowl: 0 }, counts: { bowl: 0 } } as House} place="bowl" size={40} over="bowl" />)}</>);
    const all_ = [...container.querySelectorAll<HTMLElement>('.cats-ticket')].map((t) => [t.closest('[data-who]')?.getAttribute('data-who'), t.querySelector('svg')?.getAttribute('aria-label'), t.dataset.way]);
    unmount();
    here = false;
    return all_;
  };
  expect(told(answered([3, 0], [5, 0]))).toEqual([['you', '+3', 'good'], ['foe', '+5', 'bad']]);
  expect(told(answered([0, 0], [6, 1]))).toEqual([['foe', '+6', 'bad']]);
  expect(told(answered([0, 1], [0, 0]))).toEqual([['you', '+1', 'good']]);
});

it('says what kind of number that is', () => {
  expect(answeredSays(answered([3, 0], [5, 0]))).toBe('Count on 3 points for you. Their best answer, as far as anybody can tell, brings them 5 points.');
  expect(answeredSays(answered([0, 0], [1, 2]))).toBe('Do not count on anything for you. Their best answer, as far as anybody can tell, brings them 1 point.');
  expect(answeredSays(answered([0, 1], [0, 0]))).toBe('Count on your cats being 1 better. Their best answer, as far as anybody can tell, brings them nothing.');
  expect(answeredSays(answered([-4, 0], [0, 2]))).toBe('It may well cost you 4 points. Their best answer, as far as anybody can tell, makes their cats 2 better.');
});

it('says in words how many of theirs a cat beats', () => {
  expect(rivalsSay([['a', 3, true], ['b', 9, false], ['c', 1, false]], false)).toBe('Your cat beats 2 of the 3 cats they may answer with.');
  expect(rivalsSay([['a', 3, true], ['b', null, null], ['c', 1, false]], true)).toBe('Your cat beats 1 to 2 of the 3 cats that may lie under the blanket.');
  expect(rivalsSay([['a', 3, false], ['b', 9, false]], false)).toBe('Your cat beats all of the 2 cats they may answer with.');
  expect(rivalsSay([['a', 3, true], ['b', 9, true]], false)).toBe('Your cat beats none of the 2 cats they may answer with.');
  expect(([false, null, true] as const).map((b) => rivalsSay([['a', 3, b]], false).slice(0, 18))).toEqual(['Your cat beats the', 'Your cat may beat ', 'Your cat loses to ']);
});
