import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../here';
import { Hand } from './Hand';

afterEach(() => vi.restoreAllMocks());

/** 2026-12-23: a card let go was held up over the board, and its place in the hand opened again until it had done its work. */
it('stays closed behind a card that is held up over the board', () => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
  const cards = ['a', 'b', 'c', 'd'].map((id) => ({ id, ghost: false, n: 1 }));
  const places = (carried: boolean, coming: object | null) => {
    const play = {
      game: { Face: () => null }, zone: () => cards, card: () => undefined, bind: () => () => {}, standing: () => null, gathered: new Set(), hold: carried ? { source: 'b', picked: [] } : null, carried,
      raised: null, preview: null, aim: null, ways: null, by: null, points: false, table: { coming, beat: null },
    } as unknown as Play;
    const page = render(<Here.Provider value={play}><Hand /></Here.Provider>), at = cards.filter((c) => c.id !== 'b').map((c) => page.container.querySelector<HTMLElement>(`[data-thing=${c.id}]`)!.style.getPropertyValue('--x'));
    page.unmount();
    return at;
  };
  const closed = places(true, null);
  expect(places(false, { source: 'b', by: 'you', targets: [] })).toEqual(closed);
  expect(places(false, null)).not.toEqual(closed);
});
