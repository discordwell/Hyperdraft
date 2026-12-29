/** That its notes go together is asked of every game's music in `audio/pieces.test.ts`. */
import { expect, it } from 'vitest';
import { written } from '../../audio/written';
import type { MagicBoard } from '../../magic';
import piece, { SAID, type Scene } from './music';

const side = (life: number, creatures = 0, library = 40) => ({ life, library, creatures: Array.from({ length: creatures }, (_, i) => `c${i}`) });
const at = (you: object, foe: object, lanes = 0): Scene => piece.scene({ page: 'match', board: { you, foe, combat: lanes ? { by: 'you', stage: 'blocked', lanes: Array(lanes).fill({}) } : null } as unknown as MagicBoard });
const count = (scene: Scene, on: string) => written(piece, 1, 160, () => scene).flat().filter((n) => n.on === on).length;

it('it follows the match: more creatures more threads, and you near the end is not them near the end', () => {
  expect(piece.scene({ page: 'door' })).toBe('door');
  expect([at(side(20), side(18, 1)), at(side(20), side(12)), at(side(20, 3), side(20, 2)), at(side(20, 5), side(20, 3)), at(side(20, 3), side(20), 3)]).toEqual(['whole', 'costs', 'costs', 'battle', 'battle']);
  expect([at(side(5), side(14, 9)), at(side(14), side(5)), at(side(3), side(4)), at(side(20, 0, 3), side(20))]).toEqual(['you', 'them', 'both', 'you']);
  const notes = (scene: Scene) => written(piece, 1, 160, () => scene).flat().length;
  expect(count('door', 'reed')).toBe(0); // the loom is only touched there
  expect(notes('costs')).toBeGreaterThan(1.3 * notes('whole'));
  expect(notes('battle')).toBeGreaterThan(notes('costs'));
  expect(notes('you')).toBeLessThan(0.7 * notes('whole'));
});

it('near your end one thread after the other is gone, and the loom misses', () => {
  const bars = written(piece, 1, 8, () => 'you' as const).map((notes) => new Set(notes.map((n) => n.on)));
  const last = (on: string) => bars.map((names) => names.has(on)).lastIndexOf(true);
  expect([last('harp'), last('viol'), last('strings')].every((bar) => bar < 7)).toBe(true);
  expect(last('harp')).toBeLessThan(last('viol'));
  expect(bars[0].size).toBeGreaterThan(4);
  expect(bars[7].size).toBeLessThan(2);
});

it('F sharp is the light in it: it is F when you are near the end, and never in the same measure as F', () => {
  const has = (scene: Scene, pc: number) => written(piece, 2, 160, () => scene).flat().some((n) => n.pitch !== undefined && n.pitch % 12 === pc);
  for (const scene of ['door', 'whole', 'costs', 'battle', 'them'] as const) expect([scene, has(scene, 6), has(scene, 5)]).toEqual([scene, true, false]);
  expect([has('you', 6), has('you', 5)]).toEqual([false, true]);
  expect([has('both', 6), has('both', 5)]).toEqual([true, true]);
  const ends = (how: 'win' | 'loss') => new Set(piece.ends[how].map((n) => n.pitch! % 12));
  expect([ends('win').has(6), ends('win').has(5), ends('loss').has(6), ends('loss').has(5)]).toEqual([true, false, false, true]);
});

it('the harp never plays what the strings of the game say', () => {
  for (const scene of piece.scenes) for (const seed of [1, 2, 3]) {
    const harp = written(piece, seed, 160, () => scene).flat().filter((n) => n.on === 'harp').map((n) => n.pitch!);
    for (const said of SAID) expect(harp.some((_, i) => said.every((p, j) => harp[i + j] === p)), `${scene}: ${said}`).toBe(false);
  }
});
