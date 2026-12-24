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

/** 2026-12-24: after each card the row closed up and lay in the middle again, 20 to 40 px from where one had looked for the next. */
it('keeps the cards on the left of one that is played where they lie, while the turn runs', () => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
  const hand = (ids: string, carried: string | null, stays: boolean) => {
    const cards = [...ids].map((id) => ({ id, ghost: false, n: 1 }));
    const play = {
      game: { Face: () => null }, zone: () => cards, card: () => undefined, bind: () => () => {}, standing: () => null, gathered: new Set(), hold: carried ? { source: carried, picked: [] } : null, carried: !!carried,
      raised: null, preview: null, aim: null, ways: null, by: null, points: false, table: { coming: null, beat: null },
    } as unknown as Play;
    return <Here.Provider value={play}><Hand stays={stays} /></Here.Provider>;
  };
  const page = render(hand('abcde', null, true)), at = (ids: string) => [...ids].map((id) => page.container.querySelector<HTMLElement>(`[data-thing=${id}]`)!.style.cssText.replace(/z-index: \d+;?/, ''));
  const [ab, de] = [at('ab'), at('de')];
  page.rerender(hand('abcde', 'c', true));
  expect(at('ab')).toEqual(ab);
  const closed = at('de').map((css) => /--x: [^;]+/.exec(css)![0]);
  page.rerender(hand('abde', null, true));
  expect(at('ab')).toEqual(ab);
  expect(at('de').map((css) => /--x: [^;]+/.exec(css)![0])).toEqual(closed); // and nothing moves any more once it is played
  page.rerender(hand('abde', null, false));
  expect(at('ab')).not.toEqual(ab); // the turn is over: in the middle again
  expect(at('de')).not.toEqual(de);
});
