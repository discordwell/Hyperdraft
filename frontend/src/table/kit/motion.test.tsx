import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../here';
import type { Beat, Board, Step } from '../types';
import { Motion } from './motion';

afterEach(() => vi.restoreAllMocks());

/** Yu-Gi-Oh! 2026-12-23: a monster its beat had laid down was thrown out of the card held up once more when the move ended. */
it('lays a card down once: out of the card held up when it comes, and not again when its move ends', () => {
  const board = (row: string[]): Board => ({ you: { row }, foe: {}, cards: { a: { name: 'A' } } }) as unknown as Board;
  const step = (n: number, of: Board) => ({ n, kind: 'summon', by: 'foe', source: 'a', targets: [], placement: null, beats: [], board: of }) as unknown as Step;
  const [none, there, after] = [board([]), board(['a']), board(['a'])], ways: Keyframe[][] = [];
  const at = (left: number) => ({ left, top: 0, width: 100, height: 100, right: left + 100, bottom: 100 }) as DOMRect;
  const thing = document.createElement('div');
  thing.getBoundingClientRect = () => at(0);
  thing.animate = ((frames: Keyframe[]) => { ways.push(frames); return {}; }) as unknown as typeof thing.animate;
  document.body.innerHTML = '<div class="t-announce-card" data-card="a"><div class="t-announce-face"></div></div>';
  document.querySelector('.t-announce-face')!.getBoundingClientRect = () => at(600);
  const page = (s: Step, now: Board, beat: Beat | null) => {
    const has = now !== none;
    const play = { game: { Face: () => null }, table: { step: s, beat }, board: now, landed: { current: null }, keys: () => (has ? ['thing:a'] : []), el: (key: string) => (has && key === 'thing:a' ? thing : null) } as unknown as Play;
    return <Here.Provider value={play}><Motion /></Here.Provider>;
  };
  const first = step(1, none), view = render(page(first, none, null));
  view.rerender(page(first, there, { kind: 'land' } as Beat));
  expect(ways.map(([from]) => from.translate)).toEqual(['600px 0px']);
  view.rerender(page(step(2, after), after, null));
  expect(ways).toHaveLength(1);
});
