import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import recorded from '../../recorded/pokemon.json';
import type { Step } from '../../types';
import { COMMON_MS, growsFor, growthOf } from './arrive';
import game from '.';
import { useEvolves } from './Evolve';
import sound from './sound';
import type { Card, PokemonBoard } from './types';

let play: { board: PokemonBoard; table: object; el: () => null };
vi.mock('../../kit', async (all) => ({ ...(await all<object>()), usePlay: () => play }));
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const board = Object.values(recorded).map((r) => r.board as unknown as PokemonBoard).find((b) => b.you.active && b.foe.active)!;
const theirs = board.foe.active!;
const as = (card: Partial<Card>): PokemonBoard => ({ ...board, cards: { ...board.cards, [theirs]: { ...board.cards[theirs], ...card } } });
const [small, middle, great] = [as({ name: 'Ralts', stage: 'Basic', hp: 70 }), as({ name: 'Kirlia', stage: 'Stage 1', hp: 80 }), as({ name: 'Gardevoir ex', stage: 'Stage 2', hp: 310 })];
const step = (n: number, now: PokemonBoard, beats: object[] = []) => ({ n, by: 'foe', kind: 'evolve', label: '', source: null, targets: [], placement: null, board: now, beats, undoes: null }) as unknown as Step<PokemonBoard>;
const sits = (n: number, now: PokemonBoard) => { play = { board: now, table: { step: step(n, now), lookingBack: false, pace: 1300 }, el: () => null }; };

function Seen() {
  const on = useEvolves(theirs, true);
  return <p>{on ? `${on.open ? on.is.name : on.was.name}, ${on.was.hp}` : `${play.board.cards[theirs].name}, ${play.board.cards[theirs].hp}`}</p>;
}
const reads = () => document.querySelector('p')!.textContent;

// The number ran to 310 over the small one, and the next card was held up while it was still white (2026-12-23).
it('shows the one it was until it opens, and its Hit Points until the new one is back in its place', () => {
  sits(1, middle);
  const { rerender } = render(<Seen />);
  sits(2, great);
  rerender(<Seen />);
  const { comes, glows, stands, home } = growthOf(great.cards[theirs]);
  expect(reads()).toBe('Kirlia, 80');
  act(() => void vi.advanceTimersByTime(comes + glows - 20));
  expect(reads()).toBe('Kirlia, 80');
  act(() => void vi.advanceTimersByTime(40));
  expect(reads()).toBe('Gardevoir ex, 80');
  sits(3, { ...great, turn: great.turn + 1 }); // what comes next does not end it
  rerender(<Seen />);
  expect(reads()).toBe('Gardevoir ex, 80');
  act(() => void vi.advanceTimersByTime(stands + home));
  expect(reads()).toBe('Gardevoir ex, 310');
});

it('has what comes next wait until the new one has been seen, longer for a Stage 2', () => {
  const of = (was: PokemonBoard, now: PokemonBoard) => growsFor(was, now, step(2, now)), { comes, glows, stands } = growthOf(middle.cards[theirs]);
  expect(of(small, middle)).toBe(comes + glows + stands);
  expect(of(small, middle)).toBeGreaterThanOrEqual(700);
  expect(of(middle, great)).toBeGreaterThan(of(small, middle));
  expect(of(great, great)).toBe(0);
});

// Their last attack evolved two (Technical Machine: Evolution), and "Your turn" stood over the second one, which was still large (2026-12-23).
it('has your turn called only once the last one lies in its place again', () => {
  const last = step(2, middle), { comes, glows, stands, home } = growthOf(middle.cards[theirs]);
  expect(game.leaves!(last, small, undefined) * COMMON_MS).toBeCloseTo(comes + glows + stands + home);
  expect(game.leaves!(last, small, step(3, middle)) * COMMON_MS).toBeCloseTo(comes + glows + stands);
});

// Bravery Charm counts for a Basic only: 50 Hit Points fewer were heard as a blow (2026-12-23).
it('lets no blow be heard when one evolves', () => {
  const heard = sound.hears({ is: 'beat', step: step(2, middle), beat: null, before: small, after: middle, theirs: true, usual: [{ voice: 'graze' }, { voice: 'end' }] })!;
  expect(heard.map((c) => c.voice)).toEqual(['end']);
});
