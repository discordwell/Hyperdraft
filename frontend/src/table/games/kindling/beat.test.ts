/** How long what happens in a match has to be seen, late in a long turn of theirs, when all goes faster. */
import { expect, it } from 'vitest';
import { tellingOf } from '../../pace';
import type { Beat, Step } from '../../types';
import { beat } from './beat';
import type { Card, KinBoard } from './types';

const LATE = 9; // so many parts of the pace have gone by since the person did anything
const card = { name: 'Coinfang', form: 'coinfang', kind: 'creature', size: 'big', art: '', text: '', health: 7, attacks: [{ name: 'Bite', n: 3 }] } as unknown as Card;
const side = (front: string | null, candles: number) => ({ candles, front, bench: [], ghosts: [], hand_size: 3, deck: 9, used: [] });
const board = (mine: string | null, candles: number, health = 7) => ({
  turn: 8, whose: 'foe', deciding: 'main', no_attack_yet: false, you: side(mine, candles), foe: side('b1', 4), cards: { a1: { ...card, health }, b1: card },
}) as unknown as KinBoard;

function blowOf(before: KinBoard, after: KinBoard, beats: Beat[]): number {
  const step = (n: number, more: Partial<Step<KinBoard>>) => ({ n, by: null, kind: '', label: '', source: null, targets: [], placement: null, beats: [], undoes: null, board: before, ...more }) as Step<KinBoard>;
  const steps = [step(0, {}), step(1, {}), step(2, { by: 'foe', kind: 'attack', source: 'b1', beats, board: after })];
  return tellingOf(steps, 2, { beat }, { others: (s) => s?.by === 'foe', read: () => true, waited: LATE }).beats[0];
}

it('winds up for a candle of yours as long as for a creature of yours', () => {
  const creature = blowOf(board('a1', 3), board('a1', 3, 4), [{ kind: 'attack', id: 'b1', on: 'a1', n: 0 }, { kind: 'hurt', id: 'a1', n: 3 }]);
  const candle = blowOf(board(null, 3), board(null, 2), [{ kind: 'attack', id: 'b1', on: null, n: 0 }, { kind: 'candles', who: 'you', n: 1, left: 2 }]);
  expect(candle).toBeCloseTo(creature);
});
