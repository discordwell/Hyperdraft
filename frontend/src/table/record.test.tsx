/** What counts in your record and what does not. */
import { render } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { countMatch, countRun, recordOf } from './record';
import type { Page } from './types';
import { YourRecord } from './YourRecord';

let n = 0;
/** A match that has just ended: true won, false lost, null drawn. */
const ended = (won: boolean | null, more: Partial<Page> = {}): Page => ({
  id: `m${n++}`, game: 'cats', level: 'hard', decks: { you: { id: 'a', name: 'A' }, foe: { id: 'b', name: 'B' } }, last: 9, steps: [], turn: null, watch: false,
  moving: null, guest: null, ask: null, moves: [], undo: { can: false, why: null }, over: { won, cause: '', turns: 5 }, ...more,
});
const play = (...results: (boolean | null)[]) => results.forEach((won) => countMatch(ended(won)));
const guest = { side: 'foe', code: 'X', name: 'Claude', here: true, said: null } as const;
beforeEach(() => localStorage.clear());

it('a streak grows with each win, a loss or a draw ends it, and the best stays', () => {
  play(true, true, true, false, true);
  expect(recordOf('cats').matches.hard).toMatchObject({ played: 5, won: 4, lost: 1, streak: 1, best: 3 });
  play(null);
  expect(recordOf('cats').matches.hard).toMatchObject({ played: 6, won: 4, lost: 1, streak: 0, best: 3 });
});

it('Hard and Regular are counted apart, and so are the games and the decks', () => {
  play(true, true);
  countMatch(ended(false, { level: 'regular' }));
  countMatch(ended(true, { game: 'depths' }));
  expect(recordOf('cats').matches).toMatchObject({ hard: { played: 2, streak: 2 }, regular: { played: 1, streak: 0 } });
  expect(recordOf('cats').decks).toEqual({ a: { hard: 2 } });
  expect(recordOf('depths').matches.hard).toMatchObject({ played: 1 });
});

it('a match watched, broken off by the game, not begun by the other seat, still going on, or part of a draft does not count', () => {
  play(true);
  const before = recordOf('cats');
  countMatch(ended(false, { watch: true }));
  countMatch(ended(null, { over: { won: null, cause: 'The game broke', turns: 0, broke: true } }));
  countMatch(ended(false, { guest: { ...guest, name: null } }));
  countMatch(ended(null, { over: null }));
  countMatch(ended(false, { run: 'd1' }));
  expect(recordOf('cats')).toEqual(before);
});

it('a match against an AI of your own is kept beside the record and breaks no streak', () => {
  play(true, true);
  countMatch(ended(false, { guest }));
  countMatch(ended(true, { guest }));
  expect(recordOf('cats')).toMatchObject({ matches: { hard: { played: 2, streak: 2 } }, guests: { Claude: { played: 2, won: 1, lost: 1 } } });
});

it('the same match counts once, however often its end is seen', () => {
  const match = ended(true);
  countMatch(match);
  countMatch(match);
  expect(recordOf('cats').matches.hard).toMatchObject({ played: 1, streak: 1 });
});

it('a draft counts as one, and the best of them stays', () => {
  countRun('draft', { id: 'd1', level: 'regular', won: 2, lost: 1 });
  countRun('draft', { id: 'd1', level: 'regular', won: 2, lost: 1 });
  countRun('draft', { id: 'd2', level: 'regular', won: 0, lost: 3 });
  expect(recordOf('draft').runs.regular).toMatchObject({ played: 2, won: 0, streak: 0, top: [2, 1] });
  countRun('draft', { id: 'd3', level: 'regular', won: 3, lost: 0 });
  expect(recordOf('draft').runs.regular).toMatchObject({ played: 3, won: 1, streak: 1, top: [3, 0] });
});

it('a browser that remembers a pace and a match left standing, but no record, shows none and can begin one', () => {
  localStorage.setItem('hyperdraft:table:left', '{"cats":{"id":"m0","game":"cats"}}');
  localStorage.setItem('hyperdraft:table:pace', '"fast"');
  expect(render(<YourRecord game="cats" />).container).toBeEmptyDOMElement();
  play(true);
  expect(render(<YourRecord game="cats" />).container).toHaveTextContent('last match: won');
  expect(render(<YourRecord game="cats" />).container).toHaveTextContent('streak 1');
});

it('says in words what its squares are, so that an empty one is known for a lost match', () => {
  play(false);
  const { container } = render(<YourRecord game="cats" />);
  expect(container).toHaveTextContent('last match: lost');
});
