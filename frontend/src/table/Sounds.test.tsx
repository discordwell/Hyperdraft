/** What the hand and the match let be heard, as the page tells it. */
import { render } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { Here, type Play } from './here';
import { Sounds } from './Sounds';
import type { Board, Step } from './types';

const said: string[] = [], drawn: string[] = [];
const own: { voices?: object; hears?: (m: { is: string; usual: { voice: string }[] }) => unknown } = {};
vi.mock('./audio', () => ({ ahead: (voice: string) => void drawn.push(voice), listen() {}, enter() {}, leave() {}, say: (voice: string) => void said.push(voice), saidSoFar: () => said.length, touched: (id: string) => id === 'was early' || (id === 'waits' && said.push('splash') > 0), soundsOf: () => own }));

const board = (more: object = {}): Board => ({ turn: 1, active: 'you', you: { hand: ['a'], life: 20 }, foe: { life: 20 }, cards: { a: { name: 'A' } }, ...more });
const step = (n: number, more: Partial<Step> = {}): Step => ({ n, by: 'you', kind: 'play', label: '', source: null, targets: [], placement: null, board: board(), beats: [], undoes: null, ...more });
const page = (play: Partial<Play> = {}, table: object = {}): Play => ({
  game: { id: 'x' }, board: board(), raised: null, hold: null, sent: false, aim: null, marked: null, notes: null, pointer: { current: { x: 0, y: 0, touch: false } }, ...play,
  table: { step: step(1), steps: [step(0), step(1)], coming: null, beat: null, lookingBack: false, over: null, ...table },
}) as unknown as Play;
const held = { hold: { source: 'a', picked: [] } };

function shown(first: Play, covered = false) {
  const at = (play: Play, under: boolean, ends = false) => <Here.Provider value={play}><Sounds covered={under} ends={ends} /></Here.Provider>;
  const { rerender } = render(at(first, covered));
  return (play: Play, under = false, ends = false) => {
    said.length = 0;
    rerender(at(play, under, ends));
    return [...said];
  };
}
beforeEach(() => {
  said.length = 0;
  delete own.hears;
  delete own.voices;
});

it('a card under the pointer, taken up, over a place, let go; and it does not come home once it is played', () => {
  const next = shown(page());
  expect(next(page({ raised: 'a' }))).toEqual(['over']);
  expect(next(page({ raised: 'a', ...held }))).toEqual(['lift']);
  expect(next(page({ ...held, aim: 'table', sent: true }))).toEqual(['drop']);
  expect(next(page({ ...held, aim: 'table' }))).toEqual([]);
  expect(next(page())).toEqual([]);
  next(page({ ...held, sent: true }));
  next(page({ ...held, sent: true }, { step: step(2) })); // the new board is there a moment before the hand is empty
  expect(next(page({}, { step: step(2) }))).toEqual([]);
});

it('a held card is heard over a place where it stops, not over each that it passes, nor right before it is let go', () => {
  vi.useFakeTimers();
  const next = shown(page(held));
  next(page({ ...held, aim: 'thing:b' }));
  vi.advanceTimersByTime(60);
  next(page({ ...held, aim: 'thing:c' }));
  vi.advanceTimersByTime(60);
  expect(said).toEqual([]);
  vi.advanceTimersByTime(60);
  expect(said).toEqual(['aim']);
  next(page({ ...held, aim: 'thing:d' }));
  expect(next(page({ ...held, aim: 'thing:d', sent: true }))).toEqual(['drop']);
  vi.advanceTimersByTime(500);
  expect(said).toEqual(['drop']);
  vi.useRealTimers();
});

it('put back it goes home, and where it may not go it is refused', () => {
  const next = shown(page(held));
  expect(next(page())).toEqual(['back']);
  next(page(held));
  expect(next(page({ notes: { words: 'Too dear', at: 'thing:a', n: 1 } }))).toEqual(['refuse']);
});

it('a match begins when nothing lies over it any more, and one gone on with does not begin again', () => {
  const fresh = page({}, { step: step(0), steps: [step(0), step(1)] });
  const next = shown(fresh, true);
  expect(said).toEqual([]);
  expect(next(fresh)).toEqual(['begin']); // each card is heard as it lies down (kit/motion.tsx)
  expect(next(fresh)).toEqual([]);
  shown(page());
  expect(said).toEqual([]);
});

it('the first hand is heard as a whole where its game deals it, once where nothing moves, and not while the hand is empty', () => {
  const begins = (dealsItself: boolean, hand = ['a']) => {
    const of = board({ you: { hand, life: 20 } }), next = shown(page({ board: of, game: { id: 'x', dealsItself } as unknown as Play['game'] }, { step: step(0, { board: of }), steps: [step(0, { board: of })] }));
    void next;
    return said.splice(0);
  };
  expect(begins(true)).toEqual(['begin', 'deal']);
  expect(begins(true, [])).toEqual(['begin']); // the deck is still being cut (2026-12-23, Pokemon: a card was heard before the coin)
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  expect(begins(false)).toEqual(['begin', 'dealt']);
  vi.unstubAllGlobals();
});

it('a hand that is dealt in a step is not heard as one card drawn as well', () => {
  const cards = { a: { name: 'A' }, b: { name: 'B' }, c: { name: 'C' } }, before = board({ turn: 0, you: { hand: [], life: 20 }, cards }), after = board({ turn: 0, you: { hand: ['a', 'b', 'c'], life: 20 }, cards });
  const steps = [step(0, { board: before }), step(1, { board: after, by: 'foe' })];
  expect(shown(page({ board: before }, { step: steps[0], steps }))(page({ board: after }, { step: steps[1], steps }))).not.toContain('draw');
  const later = [steps[0], step(1, { board: { ...after, turn: 3 }, by: 'foe' })]; // in the middle of a match it is a draw like any other
  expect(shown(page({ board: before }, { step: later[0], steps: later }))(page({ board: later[1].board }, { step: later[1], steps: later }))).toContain('draw');
});

it('a lesson whose first move was made for the person begins as a match does', () => {
  render(<Here.Provider value={page()}><Sounds opens /></Here.Provider>);
  expect(said).toEqual(['begin']);
});

it('a game says what a move sounds like: something else, more, or nothing', () => {
  const after = page({ board: board({ foe: { life: 17 } }) }, { step: step(2) });
  expect(shown(page())(after)).toEqual(['hit']);
  own.hears = ({ usual }) => [...usual, { voice: 'weld' }];
  expect(shown(page())(after)).toEqual(['weld', 'hit', 'weld']); // the move, and what it changes
  own.hears = () => null;
  expect(shown(page())(after)).toEqual([]);
  own.hears = () => { throw new Error('a board it did not expect'); };
  expect(shown(page())(after)).toEqual(['hit']);
});

it('the end is heard as its page comes, after what falls with the last blow', () => {
  for (const [won, voice] of [[true, 'win'], [false, 'loss']] as const) {
    const over = page({}, { over: { won, reason: '' } }), next = shown(page());
    expect(next(over)).toEqual([]);
    expect(drawn.pop()).toBe(voice);
    expect(next(over, false, true)).toEqual([voice]);
    expect(next(over, false, true)).toEqual([]); // looked back, and returned
  }
  const opened = page({}, { over: { won: true, reason: '' } });
  expect(shown(opened)(opened, false, true)).toEqual([]); // it was over when it was opened
});

it('what touches the table is heard, but not as paper on wood in a game that has a sound of its own for a card', () => {
  shown(page());
  const lands = () => document.body.dispatchEvent(new CustomEvent('t-lands', { detail: { id: 'a', heavy: 0.5, x: 10, y: 10 } }));
  lands();
  expect(said).toEqual(['down']);
  own.voices = { play: {} };
  lands();
  expect(said).toEqual(['down']);
  own.voices = { play: {}, down: {} };
  lands();
  expect(said).toEqual(['down', 'down']);
});

it('what a game lets be heard itself as a thing touches the table takes the place of what the frame has for it', () => {
  shown(page());
  const its = () => void said.push('weld'), lands = () => document.body.firstElementChild!.dispatchEvent(new CustomEvent('t-lands', { bubbles: true, detail: { id: 'a', heavy: 0.5, x: 10, y: 10 } }));
  document.body.firstElementChild!.addEventListener('t-lands', its, { once: true });
  lands();
  expect(said).toEqual(['weld']);
  lands();
  expect(said).toEqual(['weld', 'down']);
  document.body.dispatchEvent(new CustomEvent('t-lands', { detail: { id: 'waits', heavy: 0.5, x: 10, y: 10 } })); // said before, for the moment it touches
  expect(said).toEqual(['weld', 'down', 'splash']);
  document.body.dispatchEvent(new CustomEvent('t-lands', { detail: { id: 'was early', heavy: 0.5, x: 10, y: 10 } })); // a slow page: it could not wait for it any longer
  expect(said).toEqual(['weld', 'down', 'splash']);
});
