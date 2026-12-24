import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { along, beat, goesOn, lands, leaves, sentOf, until } from './sent-ways';
import type { Scp } from './types';

const cell = (p: number, card: string | null = null, heat = 0, doors: string[] = []) => ({ place: `cell/${p}`, corridor: `door/${p}`, heat, doors, card });
const board = (more: Partial<Scp> = {}): Scp => ({
  you: { side: 'thieves', money: 3 }, foe: { side: 'guards', hand: [], hand_size: 5, library: 20, money: 3 }, run: null, active: 'foe',
  office: cell(0), cells: [cell(1), cell(2, 'in/2', 1), cell(3), cell(4)], cards: { 'in/1': { hidden: true, laid: true }, 'in/2': { hidden: true, laid: true }, 'door/3/0': { hidden: true } }, ...more,
}) as unknown as Scp;
const step = (kind: string, after: Scp, more: Partial<Step<Scp>> = {}) => ({ n: 2, by: 'foe', kind, label: '', source: null, targets: [], undoes: null, beats: [], board: after, ...more }) as unknown as Step<Scp>;

const was = board(), less = { ...was.foe, hand_size: 4 };
const laid = board({ foe: less, cells: [cell(1, 'in/1'), ...was.cells.slice(1)] });
const hung = board({ foe: less, cells: [was.cells[0], was.cells[1], cell(3, null, 0, ['door/3/0']), was.cells[3]] });
const heated = board({ cells: [was.cells[0], cell(2, 'in/2', 2), ...was.cells.slice(2)] });

it('sees every free move of the guards come out of the office, and the house as it was until then', () => {
  expect(sentOf(was, laid)).toEqual([{ what: 'card', place: 1 }]);
  expect(sentOf(was, hung)).toEqual([{ what: 'door', place: 3, i: 0 }]);
  expect(sentOf(was, heated)).toEqual([{ what: 'heat', place: 2 }]);
  expect(sentOf(was, board({ foe: { ...was.foe, hand_size: 6, library: 19, money: 4 } }))).toEqual([{ what: 'draw', n: 1 }, { what: 'coin', n: 1 }]);
  const waits = until(was, laid, sentOf(was, laid));
  expect([waits.cells[0].card, waits.foe.hand_size]).toEqual([null, 4]); // the card has left the hand and is not there yet
});

/** What they lay stays hidden: neither how long it is on its way nor when the next step begins may tell a monster from a lie. */
it('has the same time for each of them, whatever it is, and no pause between two', () => {
  const all = [step('lay', laid), step('door', hung), step('heat', heated)];
  expect(new Set(all.map((s) => lands(s, 520))).size).toBe(1);
  expect(new Set(all.map((s) => leaves(s, was))).size).toBe(1);
  expect(goesOn(all[1], all[0])).toBe(true);
  expect(goesOn(all[0], step('end_turn', was, { by: 'you' }))).toBeUndefined();
});

it('leaves to the corridor what is seen there', () => {
  const run = { place: 'cell/2' } as unknown as Scp['run'];
  expect(lands(step('close', board({ run })), 520)).toBeNull();
  const raw = { what: 'heat', place: 'cell/2', n: 1 }, two = [raw, { what: 'money', side: 'foe', n: 2 }], own = step('play', heated, { beats: two as never });
  expect(beat(raw, was, own)).toMatchObject({ kind: 'heat', sent: true });
  expect(beat(raw, was, { ...own, by: 'you' })!.sent).toBeUndefined();
});

/** The same turned round: what the thieves are paid and what they draw comes up out of the water, and nothing about it says what they have drawn. */
it('sees what the thieves do from the guards\' chair, and learns no more from it than they show', () => {
  const guards = (foe: object = {}) => board({ you: { side: 'guards', money: 3 } as never, foe: { side: 'thieves', hand: [], hand_size: 3, library: 20, money: 3, table: ['a'], graveyard: [], ...foe } as never });
  const [first, drew, paid] = [guards(), guards({ hand_size: 4, library: 19 }), guards({ money: 4 })], all = [step('draw', drew), step('gain', paid)];
  expect([sentOf(first, drew), sentOf(first, paid)]).toEqual([[{ what: 'draw', n: 1 }], [{ what: 'coin', n: 1 }]]);
  expect(new Set(all.map((s) => lands(s, 520))).size).toBe(1);
  expect(new Set(all.map((s) => leaves(s, first))).size).toBe(1);
  expect(goesOn(all[1], all[0])).toBe(true);
  const hired = guards({ table: ['a', 'b'], hand_size: 2 });
  expect(leaves(step('play', hired, { source: 'b' }), first)).toBeGreaterThan(leaves(all[0], first)); // out of the card, under the water and up again
  const out = { what: 'money', side: 'foe', n: 2 }, two = [{ what: 'open', place: 'cell/2' }, out] as never;
  const inside = { ...first, run: { place: 'cell/2' } } as unknown as Scp, home = beat(out, inside, step('run', guards({ money: 5 }), { beats: two }))!;
  expect(home).toMatchObject({ sent: true, set: { 'foe.money': 5, run: null } }); // back from a break-in with it: seen in the house
  const stolen = { ...guards({ money: 5, won: ['m'], score: 2 }), cells: [cell(1), cell(2), cell(3), cell(4)], cards: { m: { name: 'Red Room Static' } } } as unknown as Scp, set = beat(out, inside, step('run', stolen, { beats: two }))!.set as { cells: Scp['cells'] };
  expect(set.cells.map((c) => c.card)).toEqual([null, null, null, null]); // the cell is empty by then
  expect(set).toMatchObject({ 'foe.won': ['m'], 'foe.score': 2, 'cards.m': { name: 'Red Room Static' } }); // and the box has a picture in it
  expect(beat({ ...out, n: -2 }, first, step('play', guards({ money: 1 }), { beats: two }))!.sent).toBeUndefined(); // what they pay is gone at once, and is heard
});

it('flies through each of its points, and comes to rest at the last', () => {
  const way = along([[0, 0, 1, 0], [100, -40, 1.5, 6], [600, -40, 1.5, 0], [640, 60, 2, 0]]);
  expect([way[0], way[way.length - 1]].map((at) => at.map(Math.round))).toEqual([[0, 0, 1, 0], [640, 60, 2, 0]]);
  expect(way.every(([x], i) => !i || x >= way[i - 1][0] - 1)).toBe(true);
});

// The guards' own two money for a monster that was stolen, and the cards the thieves drew, were told while the great curtain still covered the house (2026-12-23).
it('takes the great curtain away before what comes of it is seen in the house', () => {
  const open = { what: 'open', place: 'cell/2', card: 'k' }, run = { place: 'cell/2' }, cards = { k: { name: 'Unlicensed Heaven' } } as never;
  const inside = board({ run, cards } as never), after = board({ cards }), of = (...more: object[]) => beat(open, inside, step('run', after, { beats: [open, { what: 'steal', worth: 2 }, ...more] as never }))!;
  expect(of()).toMatchObject({ kind: 'reveal', lasts: 2.6 });
  expect(of().holds).toBeUndefined();
  for (const side of ['you', 'foe']) {
    expect(of({ what: 'money', side, n: 2 }).holds).toBeUndefined(); // money is seen on the curtain itself
    const { lasts, holds } = of({ what: 'draw', side, n: 1 }) as unknown as { lasts: number; holds: number };
    expect(lasts * holds).toBeCloseTo(2.6); // it hangs as long as any other
    expect(lasts * (1 - holds)).toBeGreaterThan(0.4);
  }
});

it('lets the heat a monster leaves behind run out of its cell, to the nearest first', () => {
  const heat = (n: number) => ({ what: 'heat', place: `cell/${n}`, n: 2 }), beats = [{ what: 'lock', place: 'cell/4', card: 'm', worth: 2 }, heat(1), heat(2), heat(3)];
  const laid = board({ cells: [cell(1, 'a'), cell(2, 'b'), cell(3, 'c'), cell(4, 'm')] } as never), after = board({ cells: [cell(1, 'a'), cell(2, 'b'), cell(3, 'c'), cell(4)] } as never);
  const told = beats.slice(1).map((raw) => beat(raw, laid, step('lock', after, { by: 'you', beats: beats as never }))!);
  expect(told.map((b) => [b.place, b.out, b.nth, b.sent])).toEqual([['cell/3', 4, 0, true], ['cell/2', 4, 1, true], ['cell/1', 4, 2, true]]);
});
