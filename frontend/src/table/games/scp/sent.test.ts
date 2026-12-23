import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { along, beat, goesOn, lands, leaves, sentOf, until } from './sent';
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

it('leaves to the corridor, and to the guards themselves, what is seen there', () => {
  const run = { place: 'cell/2' } as unknown as Scp['run'];
  expect(lands(step('close', board({ run })), 520)).toBeNull();
  expect(lands(step('lay', { ...laid, you: { ...laid.you, side: 'guards' } }), 520)).toBeNull();
  const raw = { what: 'heat', place: 'cell/2', n: 1 }, two = [raw, { what: 'money', side: 'foe', n: 2 }], own = step('play', heated, { beats: two as never });
  expect(beat(raw, was, own)).toMatchObject({ kind: 'heat', sent: true });
  expect(beat(raw, was, { ...own, by: 'you' })!.sent).toBeUndefined();
});

it('flies through each of its points, and comes to rest at the last', () => {
  const way = along([[0, 0, 1, 0], [100, -40, 1.5, 6], [600, -40, 1.5, 0], [640, 60, 2, 0]]);
  expect([way[0], way[way.length - 1]].map((at) => at.map(Math.round))).toEqual([[0, 0, 1, 0], [640, 60, 2, 0]]);
  expect(way.every(([x], i) => !i || x >= way[i - 1][0] - 1)).toBe(true);
});
