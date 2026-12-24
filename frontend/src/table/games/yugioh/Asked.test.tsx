import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import type { Move } from '../../types';
import { Tray } from './Asked';
import { courtOf, spanOf } from './layout';
import { Place3 } from './Slab';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };

/** Stratos takes a HERO out of the deck or destroys a face-down card: the panel with the HEROes lay over those cards. */
it.each([['at a desk', 1728, 894], ['on a phone', 390, 800]])('holds out cards from a deck beside those on the table that may be picked too, %s', (_where, w, h) => {
  const court = courtOf(w, h), row = (id: string) => [id, null, null, null, null];
  const pick = (id: string): Move => ({ id: `pick:s:${id}`, label: id, kind: 'pick', source: null, targets: [id], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const side = (back: string) => ({ monsters: row(`${back}-m`), backs: row(back), hand: [], grave: [], banished: [], extra: [] }), moves = [pick('mine'), pick('theirs'), pick('hero')];
  const play = {
    board: { you: side('mine'), foe: side('theirs'), cards: { s: { name: 'Stratos' } }, asks: { asked: 'you', card: 's', what: 'hero' } }, table: { moves, yours: true }, asked: { spots: new Map([['thing:hero', moves]]), whole: [] },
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
    board: { you: { ...none, monsters: row }, foe: none, cards: { s: { name: 'Stratos' }, captain: { atk: 1200 } }, asks: { asked: 'you', card: 's', what: 'hero' } }, table: { moves, yours: true }, asked: { spots: new Map([['thing:hero', moves]]), whole: [] },
    hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => ({ name: 'Wildheart', kind: 'monster', yours: true, answers: [], printed: [1500, 1600], atk: 1500, def: 1600 }), bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {},
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Place3.Provider value={court}><Tray /></Place3.Provider></Here.Provider>);
  const { style } = container.querySelector<HTMLElement>('.yg-tray')!, top = parseFloat(style.getPropertyValue('--yg-from')), foot = top + parseFloat(style.getPropertyValue('--yg-room'));
  const [from, to] = spanOf(court, court.monster('you', 2, row, 'atk', 1200));
  expect(foot <= from || top >= to).toBe(true);
  expect(foot - top).toBeGreaterThan(300);
});

/** 2026-12-23: twelve warriors held out of the deck lay over both sides, and over the strength of whom they would have to beat. */
it.each([['at a desk', 1728, 894], ['on a phone', 390, 800]])('holds out twelve cards where the whole field is still seen, %s', (_where, w, h) => {
  const court = courtOf(w, h), row = (s: string) => ['a', 'b', 'c', null, null].map((n) => n && s + n), none = { hand: ['held'], grave: [], banished: [], extra: [] };
  const moves = Array.from({ length: 12 }, (_, i) => ({ id: `pick:${i}`, label: '', kind: 'pick', source: null, targets: [`w${i}`], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] })) as Move[];
  const cards = Object.fromEntries([...row('y'), ...row('f')].flatMap((id) => (id ? [[id, { atk: 1900, stands: 'atk' }]] : [])));
  const play = {
    board: { you: { ...none, monsters: row('y'), backs: row('y') }, foe: { ...none, monsters: row('f'), backs: row('f') }, cards: { ...cards, s: { name: 'Reinforcement of the Army' } }, asks: { asked: 'you', card: 's', what: 'take' } }, table: { moves, yours: true },
    asked: { spots: new Map(moves.map((m) => [`thing:${m.targets[0]}`, [m]])), whole: [] }, hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => ({ name: 'Wildheart', kind: 'monster', yours: true, answers: [], printed: [1500, 1600], atk: 1500, def: 1600 }), bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {},
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Place3.Provider value={court}><Tray /></Place3.Provider></Here.Provider>), { style, dataset } = container.querySelector<HTMLElement>('.yg-tray')!;
  if (!court.phone) return expect(dataset.beside).toBe(''); // at the edge, over the piles
  const top = parseFloat(style.getPropertyValue('--yg-from')), line = court.controls.top + court.controls.height;
  expect(top).toBeGreaterThanOrEqual(line); // under the button that takes the one you touch, and under everybody
  expect(top + parseFloat(style.getPropertyValue('--yg-room'))).toBeLessThanOrEqual(h);
});

/** 2026-12-24: ten warriors were held out in a strip high enough for one row of them, and lay in two: the second was cut through the middle. */
it.each([[10, 1728, 'clear'], [12, 1728, 'clear'], [14, 1728, 'beside'], [10, 900, 'beside']] as const)('holds out %i cards in a window %i wide where all of them are seen: %s', (n, w, where) => {
  const court = courtOf(w, 894), row = ['knight', null, null, null, null], none = { monsters: [null, null, null, null, null], backs: [null, null, null, null, null], hand: ['held'], grave: [], banished: [], extra: [] };
  const moves = Array.from({ length: n }, (_, i) => ({ id: `pick:${i}`, label: '', kind: 'pick', source: null, targets: [`w${i}`], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] })) as Move[];
  const play = {
    board: { you: { ...none, monsters: row, backs: ['s', null, null, null, null] }, foe: { ...none, hand: [] }, cards: { knight: { atk: 1900, stands: 'atk' }, s: { name: 'Reinforcement of the Army' } }, asks: { asked: 'you', card: 's', what: 'take' } }, table: { moves, yours: true },
    asked: { spots: new Map(moves.map((m) => [`thing:${m.targets[0]}`, [m]])), whole: [] }, hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => ({ name: 'Wildheart', kind: 'monster', yours: true, answers: [], printed: [1500, 1600], atk: 1500, def: 1600 }), bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {},
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Place3.Provider value={court}><Tray /></Place3.Provider></Here.Provider>);
  expect(container.querySelector<HTMLElement>('.yg-tray')!.dataset[where]).toBe('');
});

/** 2026-12-23, on a phone: with three cards that could answer, "Let it happen" stood outside the window. */
it('lets the row of what can answer be no wider than a phone', () => {
  const sheet = document.createElement('style'), page = document.createElement('div');
  sheet.textContent = process.getBuiltinModule('fs').readFileSync('src/table/games/yugioh/yugioh.css', 'utf8');
  page.innerHTML = '<div class="yg" data-phone><div class="yg-question"></div></div>';
  document.head.append(sheet);
  document.body.append(page);
  expect(getComputedStyle(page.querySelector('.yg-question')!).gridTemplateColumns).toBe('minmax(0, 1fr)'); // the row is as wide as the window, and the cards in it give way
  sheet.remove();
  page.remove();
});

/** Don Zaloog's two answers have no card to touch, as "none" has not: the button "None" took a card of their hand. */
it('names an answer that no card stands for, and offers each', () => {
  const pick = (id: string, label: string, modes: number[]): Move => ({ id, label, kind: 'pick', source: null, targets: [], modes, placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const ask = (what: string, moves: Move[]) => {
    const none = { monsters: [], backs: [], hand: [], grave: [], banished: [], extra: [] };
    const play = {
      board: { you: none, foe: none, cards: { z: { name: 'Don Zaloog' } }, asks: { asked: 'you', card: 'z', what } }, table: { moves, ask: 'choice', yours: true }, asked: { spots: new Map(), whole: [] },
      hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => undefined, bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {},
    } as unknown as Play;
    const page = render(<Here.Provider value={play}><Tray /></Here.Provider>), said = screen.getAllByRole('button').map((b) => b.textContent);
    page.unmount();
    return said;
  };
  expect(ask('steal', [pick('pick:z:hand', 'A random card of their hand', [2]), pick('pick:z:deck', 'The top 2 of their deck', [3])])).toEqual(['A random card of their hand', 'The top 2 of their deck']);
  expect(ask('destroy', [pick('pick:z:', 'Destroy none', [])])).toEqual(['None']);
  // On 2026-12-24 D.D. Warrior Lady asked "Banish them both?" with one button, "Neither": nothing said that a touch on the other one is the yes.
  const both = { ...pick('pick:z:foe', 'Banish both', []), targets: ['foe'] };
  expect(ask('banish both', [both, pick('pick:z:', 'Banish neither', [])])).toEqual(['Both', 'Neither']);
  expect(ask('summon', [{ ...both, label: 'Summon Giant Germ' }, pick('pick:z:', 'Summon none', [])])).toEqual(['Summon it', 'None']);
  expect(ask('summon', [both, { ...both, id: 'pick:z:other', targets: ['other'] }, pick('pick:z:', 'Summon none', [])])).toEqual(['None']); // which of them is said by a touch
});

/** 2026-12-24: "Take a HERO, or destroy which?", with nothing on the field to destroy. */
it.each([[['deck'], 'Take a HERO'], [['deck', 'set'], 'Take a HERO, or destroy which?'], [['set'], 'Destroy which?']])('asks what Stratos does with only what there is: %s', (ids, question) => {
  const pick = (id: string): Move => ({ id: `pick:s:${id}`, label: id, kind: 'pick', source: null, targets: [id], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const none = { monsters: [null, null, null, null, null], backs: [null, null, null, null, null], hand: [], grave: [], banished: [], extra: [] }, moves = ids.map(pick);
  const play = {
    board: { you: none, foe: { ...none, backs: ['set', null, null, null, null] }, cards: { s: { name: 'Stratos' }, set: { hidden: true } }, asks: { asked: 'you', card: 's', what: 'hero' } }, table: { moves, yours: true }, asked: { spots: new Map(moves.map((m) => [`thing:${m.targets[0]}`, [m]])), whole: [] },
    hold: null, sent: null, ways: null, gathered: new Set<string>(), standing: () => null, card: () => ({ name: 'Wildheart', kind: 'monster', yours: true, answers: [], printed: [1500, 1600], atk: 1500, def: 1600 }), bind: () => () => {}, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } }, rest: () => {},
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Place3.Provider value={courtOf(1728, 894)}><Tray /></Place3.Provider></Here.Provider>);
  expect(container.querySelector(':is(.yg-tray-head, .yg-asks) > span')!.textContent).toContain(question);
  expect(container.textContent!.includes('or destroy')).toBe(question.includes('or destroy'));
});
