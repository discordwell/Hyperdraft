import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import type { Move } from '../../types';
import { Tray } from './Asked';

/** Don Zaloog's two answers have no card to touch, as "none" has not: the button "None" took a card of their hand. */
it('names an answer that no card stands for, and offers each', () => {
  const pick = (id: string, label: string, modes: number[]): Move => ({ id, label, kind: 'pick', source: null, targets: [], modes, placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const ask = (what: string, moves: Move[]) => {
    const none = { monsters: [], backs: [], hand: [], grave: [], banished: [], extra: [] };
    const play = {
      board: { you: none, foe: none, cards: { z: { name: 'Don Zaloog' } }, asks: { asked: 'you', card: 'z', what } }, table: { moves }, asked: { spots: new Map(), whole: [] },
      hold: null, sent: null, ways: null, card: () => undefined, bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, rest: () => {},
    } as unknown as Play;
    const page = render(<Here.Provider value={play}><Tray /></Here.Provider>), said = screen.getAllByRole('button').map((b) => b.textContent);
    page.unmount();
    return said;
  };
  expect(ask('steal', [pick('pick:z:hand', 'A random card of their hand', [2]), pick('pick:z:deck', 'The top 2 of their deck', [3])])).toEqual(['A random card of their hand', 'The top 2 of their deck']);
  expect(ask('destroy', [pick('pick:z:', 'Destroy none', [])])).toEqual(['None']);
});
