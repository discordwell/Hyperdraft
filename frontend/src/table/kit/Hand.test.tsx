import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../here';
import { Hand } from './Hand';

afterEach(() => vi.restoreAllMocks());

/** 2026-12-23: a card let go was held up over the board, and its place in the hand opened again until it had done its work. */
const seat = (cards: { id: string; ghost: boolean; n: number }[], more: object = {}) => ({
  game: { Face: () => null }, zone: () => cards, card: () => undefined, bind: () => () => {}, standing: () => null, gathered: new Set(), hold: null, carried: false,
  raised: null, preview: null, aim: null, ways: null, by: null, points: false, table: { coming: null, beat: null }, ...more,
}) as unknown as Play;

/** 2026-12-25: the hand wrote `--step`, and so did Minecraft's sheet: on a phone its hand of eight lay in strips of 33 pixels and no longer slid. */
it('writes nothing on itself that a game could have a name for', () => {
  const page = render(<Here.Provider value={seat([{ id: 'a', ghost: false, n: 1 }, { id: 'b', ghost: false, n: 1 }])}><Hand /></Here.Provider>);
  const own = page.container.querySelector('.t-hand')!.getAttribute('style')!.match(/--[\w-]+(?=\s*:)/g) ?? [];
  expect(own).not.toEqual([]);
  expect(own.filter((name) => !name.startsWith('--t-'))).toEqual([]);
});

it('stays closed behind a card that is held up over the board', () => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
  const cards = ['a', 'b', 'c', 'd'].map((id) => ({ id, ghost: false, n: 1 }));
  const places = (carried: boolean, coming: object | null) => {
    const play = seat(cards, { hold: carried ? { source: 'b', picked: [] } : null, carried, table: { coming, beat: null } });
    const page = render(<Here.Provider value={play}><Hand /></Here.Provider>), at = cards.filter((c) => c.id !== 'b').map((c) => page.container.querySelector<HTMLElement>(`[data-thing=${c.id}]`)!.style.getPropertyValue('--x'));
    page.unmount();
    return at;
  };
  const closed = places(true, null);
  expect(places(false, { source: 'b', by: 'you', targets: [] })).toEqual(closed);
  expect(places(false, null)).not.toEqual(closed);
});
