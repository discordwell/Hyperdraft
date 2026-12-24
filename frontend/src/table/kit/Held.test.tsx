import { render } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../here';
import { Held } from './Over';

const goes = vi.fn();
const card = document.createElement('div');
Object.assign(card, { animate: goes, getBoundingClientRect: () => new DOMRect(900, 300, 100, 140) });
Object.defineProperties(card, { offsetWidth: { value: 100 }, offsetHeight: { value: 140 } });
const hand = (carried: boolean, coming: object | null) => ({
  hold: carried ? { source: 'whale', picked: [] } : null, carried, by: 'drag', aim: null, sent: false, ways: null, points: false, notes: null, aimed: null,
  el: (key: string) => (key === 'thing:whale' ? card : null), pointer: { current: { x: 400, y: 300 } }, readAt: { current: null }, table: { step: { n: 4 }, coming },
}) as unknown as Play;
const lets = (coming: object | null) => {
  const { rerender } = render(<Here.Provider value={hand(true, null)}><Held /></Here.Provider>);
  rerender(<Here.Provider value={hand(false, coming)}><Held /></Here.Provider>);
};
beforeEach(() => { goes.mockClear(); });

it('a card that is put back goes home from the pointer', () => {
  lets(null);
  expect(goes).toHaveBeenCalledOnce();
});
// Finance, found in a film of 23 December 2026: Whale stood at its place at once instead of flying there, for the way home was laid over the way down.
it('one that was played does not, while what it does is still being told', () => {
  lets({ n: 5, source: 'whale' });
  expect(goes).not.toHaveBeenCalled();
});
