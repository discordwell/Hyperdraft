import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Fx } from './Fx';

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
