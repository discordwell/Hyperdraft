/** Your record on every door (the owner, 22 December 2026): what counts in it and what does not, and that each sign says what it stands for. */
import { fireEvent, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { leftMatches, remember } from './memory';
import { countMatch, countRun, recordOf } from './record';
import type { Page } from './types';
import { Ways } from './Ways';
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

it('a streak grows with each win and ends with a loss or a draw, the best stays, and Hard, Regular and each game are apart', () => {
  play(true, true, true, false, true);
  countMatch(ended(false, { level: 'regular' }));
  countMatch(ended(true, { game: 'depths' }));
  expect(recordOf('cats').matches).toMatchObject({ hard: { played: 5, won: 4, lost: 1, streak: 1, best: 3 }, regular: { played: 1, streak: 0 } });
  play(null);
  expect(recordOf('cats').matches.hard).toMatchObject({ played: 6, won: 4, lost: 1, streak: 0, best: 3 });
  expect(recordOf('depths').matches.hard).toMatchObject({ played: 1 });
});

it('a match watched, broken off by the game, not begun by the other seat, still going on, part of a draft or seen to end twice does not count; one against an AI of your own is kept beside', () => {
  const match = ended(true);
  countMatch(match);
  const before = recordOf('cats');
  [match, ended(false, { watch: true }), ended(null, { over: { won: null, cause: 'The game broke', turns: 0, broke: true } }), ended(false, { guest: { ...guest, name: null } }), ended(null, { over: null }), ended(false, { run: 'd1' })].forEach(countMatch);
  expect(recordOf('cats')).toEqual(before);
  countMatch(ended(false, { guest }));
  expect(recordOf('cats')).toMatchObject({ matches: { hard: { played: 1, streak: 1 } }, guests: { Claude: { played: 1, lost: 1 } } });
});

it('a draft counts as one, however often its end is seen, and the best of them stays', () => {
  const run = (id: string, won: number, lost: number) => countRun('draft', { id, level: 'regular', won, lost });
  [run('d1', 2, 1), run('d1', 2, 1), run('d2', 0, 3)];
  expect(recordOf('draft').runs.regular).toMatchObject({ played: 2, won: 0, streak: 0, top: [2, 1] });
  run('d3', 3, 0);
  expect(recordOf('draft').runs.regular).toMatchObject({ played: 3, won: 1, streak: 1, top: [3, 0] });
});

// Seven new players of five games asked what the one small sign was that stood there after their first match (2026-12-29): each has its number now, from the first match on.
it('is a score, a sign and its number for won and for lost, told in words to a mouse and to a finger until that touches elsewhere; who has no record is shown none', () => {
  const strip = () => render(<YourRecord game="cats" />).container;
  expect(strip()).toBeEmptyDOMElement();
  play(true);
  const read = (el: Element) => [...el.querySelectorAll('.t-record-score > *')].map((e) => (e.querySelector('svg') ? 'sign' : e.textContent)).join(' ');
  expect(read(strip())).toBe('sign 1 won sign 0 lost');
  play(false);
  const el = strip(), told = () => document.querySelector('.t-record-told')?.textContent;
  expect(read(el)).toBe('sign 1 won sign 1 lost');
  const touch = (on: Element) => fireEvent(on, new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
  touch(el.querySelector('svg')!);
  expect(told()).toMatch(/^On Hard: 1 won, 1 lost/);
  touch(document.body);
  expect(told()).toBeUndefined();
  // A mouse that pointed at it, and pressed it, was told nothing (2026-12-27).
  const mouse = (what: string, on: Element) => fireEvent(on, new PointerEvent(what, { bubbles: true, pointerType: 'mouse' }));
  mouse('pointerover', el.querySelector('svg')!);
  expect(told()).toMatch(/^On Hard/);
  mouse('pointerout', el.querySelector('svg')!);
  expect(told()).toBeUndefined();
});

it('stands on the button of the strength it counts, and the other button is bare', () => {
  play(true, true);
  const { container } = render(<MemoryRouter><Ways game="cats" levels={['regular', 'hard']} first="regular" busy={false} isNew={false} onPlay={() => {}} /></MemoryRouter>);
  expect([...container.querySelectorAll('.t-start')].map((b) => [b.firstChild!.textContent, b.querySelector('.t-record-score')?.textContent ?? null, b.querySelector('.t-record-now')?.textContent ?? null]))
    .toEqual([['Regular', null, null], ['Hard', '2won0lost', '2in a row']]);
});

// The same button twice, in twenty looks at twelve doors (2026-12-29).
it('one strength is the first button of the door, the other stands beside it where it always stands', () => {
  const ways = (first: 'regular' | 'hard') => {
    const { container, unmount } = render(<MemoryRouter><Ways levels={['regular', 'hard']} first={first} busy={false} isNew={false} onPlay={() => {}} onLearn={() => {}} /></MemoryRouter>);
    const is = [...container.querySelectorAll('button')].map((b) => [b.textContent, b.matches('.t-main')]);
    unmount();
    return is;
  };
  expect(ways('regular')).toEqual([['Regular', true], ['Hard', false], ['Tutorial', false]]);
  expect(ways('hard')).toEqual([['Regular', false], ['Hard', true], ['Tutorial', false]]);
});

// Every game's record was the same row of check boxes (2026-12-24).
it('every game has a sign of its own for a match, and won and lost do not look alike', () => {
  const games = Object.keys(import.meta.glob('./games/*/index.tsx')).map((path) => path.split('/')[2]);
  expect(games.length).toBeGreaterThan(11);
  const signs = games.flatMap((game) => [true, false].map((won) => {
    countMatch(ended(won, { game }));
    const { container, unmount } = render(<YourRecord game={game} />), sign = container.querySelectorAll('.t-record-score > i')[won ? 0 : 1].innerHTML;
    unmount();
    return sign;
  }));
  expect(signs.every((s) => s.includes('<svg'))).toBe(true);
  expect(new Set(signs).size).toBe(2 * games.length);
});

// A player, 2026-12-28: a match left with "come back later" was gone once another had been begun and ended.
it('a match left standing is there again when the one begun after it is over', () => {
  const going = [ended(null, { over: null }), ended(null, { over: null })], waits = () => leftMatches().cats?.id;
  going.forEach((page) => remember(page, 'Round 1 of 10'));
  expect(waits()).toBe(going[1].id);
  remember({ ...going[1], over: ended(true).over }, 'Round 10 of 10');
  expect(waits()).toBe(going[0].id);
  remember({ ...going[0], over: ended(true).over }, 'Round 10 of 10');
  expect(waits()).toBeUndefined();
});
