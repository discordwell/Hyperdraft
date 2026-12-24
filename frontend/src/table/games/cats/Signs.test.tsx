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
/** A cat you lead: it wins as `won` says and loses as `lost` says, and `all` is what comes when they answer it well. */
const lead = (all: Answered, won: Bet['won'], lost: Bet['lost'] = null) => ({ rivals: [], won, lost, asks: [], answered: all });

// critic-14c, 2026-12-24: Princess Mayhem was led in the last round over a "+2" and brought 24 points.
it('tells of a cat you lead what you can count on and the best it may bring, and of their house their worst and their likely best', () => {
  const told = (one: ReturnType<typeof lead>) => {
    [bet, here] = [one, true];
    const { container, unmount } = render(<>{(['you', 'foe'] as const).map((who) => <PlaceSign key={who} who={who} house={{ sick: false, holds: 4, points: { bowl: 0 }, counts: { bowl: 0 } } as House} place="bowl" size={40} over="bowl" />)}</>);
    const all = [...container.querySelectorAll<HTMLElement>('.cats-ticket')].map((t) => [t.closest('[data-who]')?.getAttribute('data-who'), t.getAttribute('aria-label'), t.dataset.way, t.dataset.kind]);
    unmount();
    here = false;
    return all;
  };
  const won = points([0, 9, 12], [-10, 0, 0]), lost = points([0, 0, 0], [0, 6, 9]);
  expect(told(lead(answered([3, 0], [5, 0]), won, lost))).toEqual([['you', '+3 to 12', 'good', 'points'], ['foe', '−10 to +5', undefined, 'points']]);
  expect(told(lead(answered([3, 0], [5, 0]), points([3, 3, 3], [5, 5, 5])))).toEqual([['you', '+3', 'good', 'points'], ['foe', '+5', 'bad', 'points']]);
  expect(told(lead(answered([0, 0], [6, 1]), null, points([0, 0, 0], [0, 6, 9])))).toEqual([['foe', '0 to +6', 'bad', 'points']]);
  const couch = (most: number): Bet['won'] => ({ you: { points: [0, 0, most], better: [2, 2, 2] }, foe: { points: [0, 0, 0], better: [0, 0, 0] } });
  expect(told(lead(answered([0, 2], [0, 0]), couch(1)))).toEqual([['you', '+2', 'good', 'better']]);
  expect(told(lead(answered([0, 2], [0, 0]), couch(14)))).toEqual([['you', '0 to +14', 'good', 'points']]);
});

it('says what kind of numbers those are', () => {
  const says = (all: Answered, won: Bet['won'] = null) => answeredSays(lead(all, won));
  expect(says(answered([3, 0], [5, 0]))).toBe('You can count on 3 points. The best answer they are likely to have brings them 5 points.');
  expect(says(answered([3, 0], [5, 0]), points([3, 7, 14], [-2, 0, 5]))).toBe('You can count on 3 points, at best you get 14. The best answer they are likely to have brings them 5 points, at worst they lose 2.');
  expect(says(answered([0, 0], [1, 2]), points([0, 0, 6], [0, 0, 1]))).toBe('You cannot count on anything, at best you get 6 points. The best answer they are likely to have brings them 1 point, at worst nothing.');
  expect(says(answered([0, 1], [0, 0]))).toBe('You can count on your cats getting 1 better. The best answer they are likely to have brings them nothing.');
  expect(says(answered([0, 1], [0, 0]), { you: { points: [0, 0, 0], better: [0, 2, 3] }, foe: { points: [0, 0, 0], better: [0, 0, 0] } })).toBe('You can count on your cats getting 1 better, at best 3 better. The best answer they are likely to have brings them nothing.');
  expect(says(answered([-4, 0], [0, 2]))).toBe('It may well cost you 4 points. The best answer they are likely to have makes their cats 2 better.');
});

it('says in words how many of theirs a cat beats', () => {
  expect(rivalsSay([['a', 3, true], ['b', 9, false], ['c', 1, false]], false)).toBe('Your cat beats 2 of the 3 cats they may answer with.');
  expect(rivalsSay([['a', 3, true], ['b', null, null], ['c', 1, false]], true)).toBe('Your cat beats 1 to 2 of the 3 cats that may lie under the blanket.');
  expect(rivalsSay([['a', 3, false], ['b', 9, false]], false)).toBe('Your cat beats all of the 2 cats they may answer with.');
  expect(rivalsSay([['a', 3, true], ['b', 9, true]], false)).toBe('Your cat beats none of the 2 cats they may answer with.');
  expect(([false, null, true] as const).map((b) => rivalsSay([['a', 3, b]], false).slice(0, 18))).toEqual(['Your cat beats the', 'Your cat may beat ', 'Your cat loses to ']);
});
