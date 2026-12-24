import { act, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ENDS_MS } from './arrive';
import { beat } from './beat';
import { Fx } from './Fx';
import type { PokemonBoard } from './types';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
let table: object;
vi.mock('../../kit', async (all) => ({ ...(await all<object>()), usePlay: () => ({ table, el: () => null }) }));

/** The other side lays cards open: the nth thing that happens in its move. */
const open = (n: number, kind: string) => ({
  coming: { n: 7 }, beat: { kind, seat: 'foe', arts: ['a.png'] }, beats: Array(n).fill({}), beatMs: 400, shows: null,
});

const laidOut = () => [...document.querySelectorAll<HTMLElement>('.pk-shown')].map((e) => e.dataset.kind);

// Cards laid open lay one over the other, and behind the card that was held up next (2026-12-22).
it('lays out the cards of one thing at a time, and none behind a card held up', () => {
  table = open(1, 'mulligan');
  const { rerender } = render(<Fx />);
  expect(laidOut()).toEqual(['mulligan']);
  table = open(2, 'look');
  rerender(<Fx />);
  expect(laidOut()).toEqual(['look']);
  table = { ...open(0, ''), coming: { n: 8 }, beat: null, beats: [], shows: { id: 'c1', fresh: true } };
  rerender(<Fx />);
  expect(laidOut()).toEqual([]);
});

// Every card they threw away or took lay large in the middle, and of twenty steps none was the important one (2026-12-23).
it('lets what they throw away and take go by, and leaves the middle to what touches you', () => {
  table = open(1, 'discard');
  const { container, rerender } = render(<Fx />);
  table = open(2, 'find');
  rerender(<Fx />);
  expect(laidOut()).toEqual([]);
  expect([...container.querySelectorAll<HTMLElement>('.pk-passes')].map((e) => [e.dataset.kind, e.children.length])).toEqual([['discard', 1], ['find', 1]]);
});

// With less motion an animation is over at once: the cards the other side took were never seen (2026-12-23).
it('whoever asked for less motion sees all that is told', () => {
  const css = process.getBuiltinModule('fs').readFileSync('src/table/games/pokemon/pokemon.css', 'utf8');
  const fades = [...css.matchAll(/@keyframes ([\w-]+) \{.*(?:100%|to) \{[^}]*opacity: 0/g)].map((m) => m[1]);
  const ends = [...css.matchAll(/^(\.[^{]+) \{[^}]*animation: ([\w-]+)[^;}]* both/gm)].filter((m) => fades.includes(m[2])).map((m) => m[1]);
  const stands = /reduce\) \{\s+([^{]+) \{ animation: none !important; \}\s+\.pk-burst > :not\(b\) \{ display: none; \}/.exec(css)![1].split(', ');
  const ornaments = ['.pk-cheer i', '.pk-last-card > u', '.pk-toss', '.pk-flashes i', '.pk-pane', '.pk-wave', '.pk-star', '.pk-burst i'];
  expect(ends).toContain('.pk-shown');
  expect(ends.filter((e) => !stands.includes(e) && !ornaments.includes(e))).toEqual([]);
});

// The last Prize card sank half transparent into the hand, and then nothing moved for a second and a half (2026-12-23).
// Theirs went into their hand like any other, and that it was the last was neither seen nor heard (2026-12-24).
it('the last Prize card, mine or theirs, stands there until the page of the end comes; one before the last does not', () => {
  vi.useFakeTimers();
  try {
    const takes = (seat: 'you' | 'foe', left: number) => beat({ kind: 'prize', seat, n: 1, arts: ['a.png'] }, { you: { prizes_left: left, hand_size: 1 }, foe: { prizes_left: left, hand_size: 1 }, cards: {} } as unknown as PokemonBoard)!;
    const lit = (one: object, n: number) => {
      table = { coming: { n }, beat: one, beats: [one], beatMs: 950, shows: null };
      const { unmount } = render(<Fx />);
      act(() => void vi.advanceTimersByTime(950 + ENDS_MS));
      const there = !!document.querySelector('.pk-last');
      unmount();
      return there;
    };
    expect([lit(takes('you', 1), 1), lit(takes('you', 2), 2), lit(takes('foe', 1), 3), lit(takes('foe', 2), 4)]).toEqual([true, false, true, false]);
  } finally {
    vi.useRealTimers();
  }
});
