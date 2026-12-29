/** That its notes go together is asked of every game's music in `audio/pieces.test.ts`. */
import { expect, it } from 'vitest';
import { written } from '../../audio/written';
import type { DuelBoard } from './types';
import piece, { type Scene } from './music';

const notes = (scene: Scene, bars = 260) => written(piece, 1, bars, () => scene).flat();

it('it follows the match: the sun goes down when they have the upper hand, and you near the end is not them near the end', () => {
  const at = (you: number, foe: number, more: { you?: number; foe?: number } = {}): Scene =>
    piece.scene({ page: 'match', board: { you: { life: you, can_lose: more.you ?? 0 }, foe: { life: foe, can_lose: more.foe ?? 0 } } as unknown as DuelBoard });
  expect(piece.scene({ page: 'door' })).toBe('gate');
  expect([at(8000, 8000), at(8000, 6700), at(8000, 5000), at(5000, 5500), at(5000, 7000)]).toEqual(['whole', 'whole', 'costs', 'costs', 'dusk']);
  expect([at(1800, 6000), at(6000, 2000), at(1500, 1500)]).toEqual(['you', 'them', 'both']);
  expect([at(3000, 7000, { you: 3100 }), at(3000, 3000, { foe: 3000 })]).toEqual(['you', 'them']); // it stands on the table already
});

it('by day the third is high, at dusk it is low, and close to the end the drum is left alone and hurries', () => {
  const has = (scene: Scene, pitch: number) => notes(scene).filter((n) => n.pitch !== undefined && n.pitch % 12 === pitch).length;
  expect([has('whole', 7), has('dusk', 8)]).toEqual([0, 0]);
  expect(has('whole', 8)).toBeGreaterThan(50);
  expect(has('dusk', 7)).toBeGreaterThan(50);
  const drum = (scene: Scene) => notes(scene).filter((n) => ['dum', 'tek', 'ka', 'deep'].includes(n.on)).length;
  expect(notes('both').filter((n) => n.on === 'lute' || n.on === 'ney')).toEqual([]);
  expect(drum('costs')).toBeGreaterThan(1.3 * drum('whole'));
  expect(drum('both')).toBeGreaterThan(1.3 * drum('costs'));
});

it('a new match begins with nothing of the last one in it', () => {
  const bars = written(piece, 1, 30, (bar) => (bar < 20 ? 'you' : 'whole'));
  expect(bars.slice(12, 20).flat().every((n) => ['dum', 'tek', 'ka', 'low', 'pipes', 'ney', 'neyon'].includes(n.on))).toBe(true);
  expect(bars.slice(21).flat().filter((n) => n.pitch !== undefined && n.pitch % 12 === 7)).toEqual([]);
  expect(bars.slice(21, 25).flat().some((n) => n.on === 'lute')).toBe(true);
});
