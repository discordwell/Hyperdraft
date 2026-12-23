import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import type { Move } from '../../types';
import { Tray } from './Asked';
import { courtOf, spanOf } from './layout';
import { Place3 } from './Slab';

/** Stratos takes a HERO out of the deck or destroys a face-down card: the panel with the HEROes lay over those cards. */
it.each([['at a desk', 1728, 894], ['on a phone', 390, 800]])('holds out cards from a deck beside those on the table that may be picked too, %s', (_where, w, h) => {
  const court = courtOf(w, h), row = (id: string) => [id, null, null, null, null];
  const pick = (id: string): Move => ({ id: `pick:s:${id}`, label: id, kind: 'pick', source: null, targets: [id], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const side = (back: string) => ({ monsters: row(`${back}-m`), backs: row(back), hand: [], grave: [], banished: [], extra: [] }), moves = [pick('mine'), pick('theirs'), pick('hero')];
  const play = {
    board: { you: side('mine'), foe: side('theirs'), cards: { s: { name: 'Stratos' } }, asks: { asked: 'you', card: 's', what: 'hero' } }, table: { moves }, asked: { spots: new Map([['thing:hero', moves]]), whole: [] },
    hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => ({ name: 'Wildheart', kind: 'monster', yours: true, answers: [], printed: [1500, 1600], atk: 1500, def: 1600 }), bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {}, zone: () => [], things: () => ({}),
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Place3.Provider value={court}><Tray /></Place3.Provider></Here.Provider>);
  const { style } = container.querySelector<HTMLElement>('.yg-tray')!, top = parseFloat(style.getPropertyValue('--yg-from')), foot = top + parseFloat(style.getPropertyValue('--yg-room'));
  for (const [s, id] of [['you', 'mine'], ['foe', 'theirs']] as const) {
    const [from, to] = spanOf(court, court.back(s, 0, row(id), true));
    expect(foot <= from || top >= to).toBe(true);
  }
  expect(foot - top).toBeGreaterThan(200);
});

/** Stratos came down beside the Captain, and the HEROes of the deck were held out over both of them, though the other half was empty. */
it('holds cards out of a deck where nobody stands', () => {
  const court = courtOf(1728, 894), row = [null, null, 'captain', null, null], none = { monsters: [null, null, null, null, null], backs: [null, null, null, null, null], hand: [], grave: [], banished: [], extra: [] };
  const moves = [{ id: 'pick:hero', label: 'hero', kind: 'pick', source: null, targets: ['hero'], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] }] as Move[];
  const play = {
    board: { you: { ...none, monsters: row }, foe: none, cards: { s: { name: 'Stratos' }, captain: { atk: 1200 } }, asks: { asked: 'you', card: 's', what: 'hero' } }, table: { moves }, asked: { spots: new Map([['thing:hero', moves]]), whole: [] },
    hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => ({ name: 'Wildheart', kind: 'monster', yours: true, answers: [], printed: [1500, 1600], atk: 1500, def: 1600 }), bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {},
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Place3.Provider value={court}><Tray /></Place3.Provider></Here.Provider>);
  const { style } = container.querySelector<HTMLElement>('.yg-tray')!, top = parseFloat(style.getPropertyValue('--yg-from')), foot = top + parseFloat(style.getPropertyValue('--yg-room'));
  const [from, to] = spanOf(court, court.monster('you', 2, row, 'atk', 1200));
  expect(foot <= from || top >= to).toBe(true);
  expect(foot - top).toBeGreaterThan(300);
});

/** Don Zaloog's two answers have no card to touch, as "none" has not: the button "None" took a card of their hand. */
it('names an answer that no card stands for, and offers each', () => {
  const pick = (id: string, label: string, modes: number[]): Move => ({ id, label, kind: 'pick', source: null, targets: [], modes, placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const ask = (what: string, moves: Move[]) => {
    const none = { monsters: [], backs: [], hand: [], grave: [], banished: [], extra: [] };
    const play = {
      board: { you: none, foe: none, cards: { z: { name: 'Don Zaloog' } }, asks: { asked: 'you', card: 'z', what } }, table: { moves }, asked: { spots: new Map(), whole: [] },
      hold: null, sent: null, ways: null, gathered: new Set<string>(), card: () => undefined, bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {},
    } as unknown as Play;
    const page = render(<Here.Provider value={play}><Tray /></Here.Provider>), said = screen.getAllByRole('button').map((b) => b.textContent);
    page.unmount();
    return said;
  };
  expect(ask('steal', [pick('pick:z:hand', 'A random card of their hand', [2]), pick('pick:z:deck', 'The top 2 of their deck', [3])])).toEqual(['A random card of their hand', 'The top 2 of their deck']);
  expect(ask('destroy', [pick('pick:z:', 'Destroy none', [])])).toEqual(['None']);
});
