import { expect, it } from 'vitest';
import { played } from '../../beats';
import type { Step } from '../../types';
import { beat } from './words';
import type { Scp } from './types';

const side = (side: string, hand: string[]) => ({ side, hand, hand_size: hand.length, library: 20, money: 5 });
const board = (hand: string[]) => ({ cards: { k1: { name: 'A lie' } }, you: side('thieves', hand), foe: side('guards', []), cells: [{ heat: 2 }], office: {}, run: null }) as unknown as Scp;

// A lie burns before The Red-String Office draws. The count went 4, 6, 3: as if the two drawn cards had saved the hand (2026-12-22).
it('takes the cards a lie burns out of the hand before the cards drawn for it come in', () => {
  const before = board(['a', 'b', 'c', 'd']), after = board(['d', 'x', 'y']);
  const beats = [{ what: 'open', place: 'cell/1', card: 'k1' }, { what: 'lie', card: 'k1', n: 3 }, { what: 'burn', cards: ['a', 'b', 'c'], n: 3, why: 'lie' }, { what: 'draw', side: 'you' }, { what: 'draw', side: 'you' }];
  const step = { n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats, board: after } as unknown as Step<Scp>;
  expect(played(step, before, beat).map((p) => p.board.you.hand_size)).toEqual([1, 3]);
});
