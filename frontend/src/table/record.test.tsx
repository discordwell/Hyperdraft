/** What counts in your record and what does not. */
import { fireEvent, render } from '@testing-library/react';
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

const strip = () => render(<YourRecord game="cats" />).container, titles = (el: Element) => [...el.querySelectorAll('[title]')].map((e) => e.getAttribute('title'));

it('a browser that remembers a pace and a match left standing, but no record, shows none and can begin one', () => {
  localStorage.setItem('hyperdraft:table:left', '{"cats":{"id":"m0","game":"cats"}}');
  localStorage.setItem('hyperdraft:table:pace', '"fast"');
  expect(strip()).toBeEmptyDOMElement();
  play(true);
  expect(titles(strip())).toEqual(['Won on Hard.']);
});

it('says of each sign what it came to, and how many were won one after another while there are several', () => {
  play(true, true, false, true, true, true);
  const { container } = render(<YourRecord game="cats" />);
  expect(titles(container)).toEqual([...['Won', 'Won', 'Lost', 'Won', 'Won', 'Won'].map((how) => `${how} on Hard. Your best there: 3 in a row.`), '3 won in a row on Hard, 3 at best. 5 of 6 won in all.']);
  expect(container.querySelector('.t-record-now')).toHaveTextContent(/^3$/);
  play(false);
  expect(strip().querySelector('.t-record-now')).toBeNull();
});

it('a finger is told what the sign means that it touches, until it touches elsewhere', () => {
  play(false);
  const { container } = render(<YourRecord game="cats" />), told = () => container.querySelector('.t-record-told')?.textContent;
  const touch = (on: Element) => fireEvent(on, new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch' }));
  touch(container.querySelector('i svg')!);
  expect(told()).toBe('Lost on Hard.');
  touch(document.body);
  expect(told()).toBeUndefined();
});

// Every game's record was the same row of check boxes (2026-12-24).
it('every game has a sign of its own for a match, and won and lost do not look alike', () => {
  const games = Object.keys(import.meta.glob('./games/*/index.tsx')).map((path) => path.split('/')[2]);
  expect(games.length).toBeGreaterThan(11);
  const signs = games.flatMap((game) => [true, false].map((won) => {
    countMatch(ended(won, { game }));
    const { container, unmount } = render(<YourRecord game={game} />), sign = [...container.querySelectorAll('.t-record-last > i')].pop()!.innerHTML;
    unmount();
    return sign;
  }));
  expect(signs.every((s) => s.includes('<svg'))).toBe(true);
  expect(new Set(signs).size).toBe(2 * games.length);
});

it('a draft has a sign for each of its matches, and a drawn match half of each', () => {
  countRun('draft', { id: 'd1', level: 'hard', won: 2, lost: 1 });
  const { container } = render(<YourRecord game="draft" />), cards = [...container.querySelectorAll('.t-record-last > i > svg')].map((s) => s.innerHTML);
  expect(cards).toHaveLength(3);
  expect(cards[0]).toBe(cards[1]);
  expect(cards[2]).not.toBe(cards[0]);
  expect(titles(container)).toEqual(['2–1 on Hard. Your best draft there: 2–1.']);
  play(null);
  expect(strip().querySelectorAll('.t-record-half > svg')).toHaveLength(2);
});
