/** That its notes go together is asked of every game's music in `audio/pieces.test.ts`. */
import { expect, it } from 'vitest';
import type { Note } from '../../audio';
import { comeBack, written } from '../../audio/written';
import type { McBoard } from './board';
import piece from './music';

const TEN = 267; // bars in ten minutes
const play = (scene: string, bars = TEN, seed = 3) => written(piece, seed, bars, () => scene);
const steps = (notes: readonly Note[]) => new Set(notes.flatMap((n) => (n.pitch === undefined || n.on === 'low' || (n.on === 'breath' && n.pitch < 52) ? [] : [n.pitch % 12])));

it('it follows the sky, the life of the two and the monsters', () => {
  const side = (health = 20, bed = true, oil = 0) => ({ health, oil, bed: bed ? 'bed' : null });
  const at = (you: object, foe: object, clock: object = { now: 'day' }, cards: object = {}): string => piece.scene({ page: 'match', board: { you, foe, clock, cards } as unknown as McBoard });
  expect(piece.scene({ page: 'door' })).toBe('door');
  expect([at(side(), side()), at(side(), side(), { now: 'night' }), at(side(), side(), { now: 'day', fog: true })]).toEqual(['day', 'night', 'night']);
  expect([at(side(9), side()), at(side(), side(20, false)), at(side(), side(20, true, 4))]).toEqual(['day costs', 'day costs', 'day costs']);
  expect([at(side(3), side()), at(side(8, false), side()), at(side(), side(8, false)), at(side(20, true, 6), side(2, false))]).toEqual(['day costs', 'day you', 'day them', 'day both']); // who has a Bed wakes once more
  const zombie = { name: 'Zombie', kind: 'monster', keywords: [] };
  expect([at(side(), side(), { now: 'night' }, { a: { ...zombie, side: 'foe' } }), at(side(), side(), { now: 'night' }, { a: zombie })]).toEqual(['night + monsters', 'night']); // in a hand it knocks at nothing
  expect(new Set(piece.scenes).size).toBe(21);
});

it('by day and by night it is the same tune on two ladders, and the sky turns over a bar that belongs to both', () => {
  expect([...steps(play('day').flat())].sort((a, b) => a - b)).toEqual([2, 4, 7, 9, 11]);
  expect([...steps(play('night').flat())].sort((a, b) => a - b)).toEqual([0, 2, 5, 7, 10]);
  const turns = written(piece, 3, 60, (bar) => (Math.floor(bar / 20) % 2 ? 'night' : 'day'));
  for (const bar of [20, 40]) {
    expect([...steps(turns[bar])].sort(), 'only G and D').toEqual([2, 7]);
    const tune = turns.slice(bar + 1, bar + 5).flat().filter((n) => n.on === (bar === 20 ? 'pipe' : 'bars')).map((n) => n.pitch! % 12);
    expect(tune.slice(0, 3), 'and then the tune one knows').toEqual(bar === 20 ? [7, 10, 2] : [7, 9, 2]);
  }
});

it('monsters knock, and never in time', () => {
  const knocks = (scene: string) => play(scene).flat().filter((n) => n.on === 'trunk');
  expect(knocks('night')).toEqual([]);
  expect(knocks('night + monsters').length).toBeGreaterThan(100);
  for (const { at } of knocks('night + monsters').concat(knocks('day costs + monsters'))) expect(Math.abs(at * 2 - Math.round(at * 2)), `${at}`).toBeGreaterThan(0.08);
});

it('nothing in it is "your turn": C and the G over it on wood', () => {
  for (const scene of piece.scenes) {
    const struck = play(scene).flatMap((notes, bar) => notes.filter((n) => n.on === 'bars' || n.on === 'thumb').map((n) => ({ pitch: n.pitch!, at: 3 * bar + n.at }))).sort((a, b) => a.at - b.at);
    expect(struck.filter((n, i) => n.pitch === 79 && struck.slice(Math.max(0, i - 4), i).some((m) => m.pitch === 72 && n.at - m.at < 0.6 && n.at > m.at)), scene).toEqual([]);
  }
});

it('a bar that is struck by itself is never "their turn", D on wood; and near your end no heart beats, but one tongue goes on', () => {
  for (const scene of piece.scenes) for (const notes of play(scene)) {
    const bars = notes.filter((n) => n.on === 'bars');
    if (bars.length === 1 && !/you|both|them/.test(scene)) expect(bars[0].pitch, scene).not.toBe(62);
  }
  for (const scene of ['day you', 'night you']) {
    const all = play(scene).flat();
    expect(all.some((n) => n.on === 'box')).toBe(false);
    expect(all.filter((n) => n.on === 'thumb' && n.pitch === 55).length).toBeGreaterThan(TEN);
  }
});

it('one is not tired of the night either', () => {
  for (const scene of ['night', 'day costs', 'night costs', 'day + monsters', 'night + monsters']) expect(comeBack(play(scene)), scene).toBeLessThan(TEN * 0.06);
});
