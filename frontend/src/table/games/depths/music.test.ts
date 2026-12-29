/** That its notes go together is asked of every game's music in `audio/pieces.test.ts`. */
import { expect, it } from 'vitest';
import { written } from '../../audio/written';
import type { DepthsBoard } from './board-state';
import piece, { type Scene } from './music';

it('it follows the match, and you near the end is not them near the end', () => {
  const side = (hull: number, lost = 0) => ({ hull, hull_max: 30, wreck: Array(lost).fill('boat') });
  const at = (you: object, foe: object): Scene => piece.scene({ page: 'match', board: { you, foe } as unknown as DepthsBoard });
  expect(piece.scene({ page: 'door' })).toBe('quay');
  expect([at(side(30), side(28, 1)), at(side(30), side(20)), at(side(30, 2), side(30, 1)), at(side(9), side(20)), at(side(20), side(9)), at(side(9), side(9))]).toEqual(['whole', 'costs', 'costs', 'you', 'them', 'both']);
  const strokes = (scene: Scene) => written(piece, 1, 180, () => scene).flat().filter((n) => n.on === 'engine').length;
  expect(strokes('quay')).toBe(0);
  expect(strokes('you')).toBe(0); // the hull is a heart then
  expect(strokes('costs')).toBeGreaterThan(1.8 * strokes('whole'));
  expect(strokes('them')).toBeGreaterThan(1.3 * strokes('costs'));
});
