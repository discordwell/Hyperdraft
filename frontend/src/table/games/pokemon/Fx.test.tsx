import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Fx } from './Fx';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
let table: object;
vi.mock('../../kit', async (all) => ({ ...(await all<object>()), usePlay: () => ({ table, el: () => null }) }));

/** The other side lays cards open: the nth thing that happens in its move. */
const open = (n: number, kind: string) => ({
  coming: { n: 7 }, beat: { kind, seat: 'foe', arts: ['a.png'] }, beats: Array(n).fill({}), beatMs: 400, shows: null,
});

// Cards thrown away and cards found lay one over the other, and behind the card that was held up next (2026-12-22).
it('lays out the cards of one thing at a time, and none behind a card held up', () => {
  table = open(1, 'discard');
  const { rerender } = render(<Fx />);
  expect(screen.getByText('Throws away')).toBeTruthy();
  table = open(2, 'find');
  rerender(<Fx />);
  expect(screen.queryByText('Throws away')).toBeNull();
  expect(screen.getByText('Takes')).toBeTruthy();
  table = { ...open(0, ''), coming: { n: 8 }, beat: null, beats: [], shows: { id: 'c1', fresh: true } };
  rerender(<Fx />);
  expect(screen.queryByText('Takes')).toBeNull();
});

// With less motion an animation is over at once: the cards the other side took were never seen (2026-12-23).
it('whoever asked for less motion sees all that is told', () => {
  const css = process.getBuiltinModule('fs').readFileSync('src/table/games/pokemon/pokemon.css', 'utf8');
  const fades = [...css.matchAll(/@keyframes ([\w-]+) \{.*(?:100%|to) \{[^}]*opacity: 0/g)].map((m) => m[1]);
  const ends = [...css.matchAll(/^(\.[^{]+) \{[^}]*animation: ([\w-]+)[^;}]* both/gm)].filter((m) => fades.includes(m[2])).map((m) => m[1]);
  const stands = /reduce\) \{\s+([^{]+) \{ animation: none !important; \}\s+\.pk-burst > :not\(b\) \{ display: none; \}/.exec(css)![1].split(', ');
  const ornaments = ['.pk-was', '.pk-rays', '.pk-paper i', '.pk-pane', '.pk-wave', '.pk-star', '.pk-burst i'];
  expect(ends).toContain('.pk-shown');
  expect(ends.filter((e) => !stands.includes(e) && !ornaments.includes(e))).toEqual([]);
});
