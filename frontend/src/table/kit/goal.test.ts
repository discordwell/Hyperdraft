import { afterEach, expect, it } from 'vitest';
import type { Play } from '../here';
import type { Step } from '../types';
import { goalOf } from './Over';

afterEach(() => { document.body.innerHTML = ''; });

const at = (left: number, top: number, className = '') => {
  const el = document.body.appendChild(document.createElement('i'));
  el.className = className;
  el.getBoundingClientRect = () => new DOMRect(left, top, 100, 100);
  return el;
};

// Kindling calls its pile `used`: a card thrown at somebody went up toward that while one read it, and then came down (2026-12-23).
it('a card held up goes toward whom it is aimed at or about, not to its pile, whatever the game calls that', () => {
  const els: Record<string, HTMLElement> = { 'thing:imp': at(400, 300), 'zone:foe.used': at(900, 0, 't-pile'), 'zone:foe.yard': at(700, 100), 'kin:matches:foe': at(500, 600) };
  const play = { el: (key: string) => els[key] ?? null, board: { cards: { bolt: {} }, foe: { hand: ['bolt'], used: [] } } } as unknown as Pick<Play, 'el' | 'board'>;
  const step = (zone: string, targets: string[]) => ({ n: 1, by: 'foe', kind: 'play', source: 'bolt', targets, placement: null, beats: [], board: { cards: { bolt: {} }, foe: { hand: [], [zone]: ['bolt'] } } }) as unknown as Step;
  expect(goalOf(play, step('used', ['imp']), 'bolt', [])).toEqual({ x: 450, y: 350 });
  expect(goalOf(play, step('used', []), 'bolt', [new DOMRect(400, 300, 100, 100)])).toEqual({ x: 450, y: 350 });
  expect(goalOf(play, step('used', []), 'bolt', [])).toEqual({ x: 950, y: 50 }); // for nobody: to its pile
  expect(goalOf(play, step('yard', ['imp']), 'bolt', [])).toEqual({ x: 750, y: 150 }); // it stays on the table
  expect(goalOf(play, step('used', []), 'bolt', [], ['kin:matches:foe'])).toEqual({ x: 550, y: 650 });
});
