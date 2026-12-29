/** That its notes go together is asked of every game's music in `audio/pieces.test.ts`. */
import { expect, it } from 'vitest';
import type { Note } from '../../audio';
import { written } from '../../audio/written';
import type { MagicBoard } from '../../magic';
import piece, { type Scene } from './music';

const bars = (scene: Scene, seed = 1): Note[] => written(piece, seed, 192, () => scene).flat();
const many = (scene: Scene, ...on: string[]) => bars(scene).filter((note) => on.includes(note.on)).length;

it('it follows the draft and the match, and you near the end is not them near the end', () => {
  const side = (life: number, graveyard: string[] = []) => ({ life, graveyard });
  const at = (you: object, foe: object): Scene => piece.scene({ page: 'match', board: { you, foe, cards: { a: { types: ['Creature'] }, b: { types: ['Creature'] }, c: { types: ['Creature'] }, i: { types: ['Instant'] } } } as unknown as MagicBoard });
  expect([piece.scene({ page: 'door' }), piece.scene({ page: 'run' })]).toEqual(['door', 'cards']);
  expect([at(side(20), side(16, ['a', 'i', 'i'])), at(side(20), side(13)), at(side(20, ['a']), side(20, ['b', 'c'])), at(side(5), side(20)), at(side(20), side(2)), at(side(3), side(3))]).toEqual(['whole', 'costs', 'costs', 'you', 'them', 'both']);
});

it('one hears where one is: the bass rests at the door, walks when it costs, and goes under the bow in the tunnel, where nobody has a brush', () => {
  const plucked = (scene: Scene) => many(scene, 'bass');
  expect(plucked('door')).toBe(0);
  expect(plucked('whole')).toBeGreaterThan(1.2 * plucked('cards'));
  expect(plucked('costs')).toBeGreaterThan(1.3 * plucked('whole'));
  expect(plucked('you')).toBe(0);
  expect(many('you', 'bow')).toBeGreaterThan(50);
  expect(many('you', 'stir', 'tap')).toBe(0);
  expect(many('them', 'wheel')).toBeGreaterThan(1.8 * many('whole', 'wheel'));
});

it('nothing in it is one of the signals: your turn is D5 and then A5, theirs is a G alone', () => {
  for (const scene of piece.scenes) {
    const struck = bars(scene).filter((note) => note.pitch !== undefined && note.on !== 'accordion');
    expect(Math.max(...struck.map((note) => note.pitch!)), scene).toBeLessThan(81);
  }
});
