import { expect, it } from 'vitest';
import { played } from '../../beats';
import type { Step } from '../../types';
import { beat, type Shown } from './words';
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

// The Helpful Knife burns two cards of whoever steals it. The great picture said "Stolen +1" and no more, and two cards were gone (2026-12-22).
it.each([
  ['stolen', [{ what: 'open', place: 'cell/1', card: 'k1' }, { what: 'steal', card: 'k1', worth: 1 }]],
  ['locked', [{ what: 'lock', place: 'cell/1', card: 'k1', worth: 1 }]],
])('says with a monster that is %s how many cards it burns', (outcome, first) => {
  const before = board(['a', 'b', 'c', 'd']), beats = [...first, { what: 'burn', cards: ['a', 'b'], n: 2, why: 'card' }];
  const step = { n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats, board: board(['c', 'd']) } as unknown as Step<Scp>;
  const shown = played(step, before, beat);
  expect(shown).toHaveLength(1);
  expect(shown[0].beat as Shown).toMatchObject({ outcome, n: 1, burns: 2, burned: ['a', 'b'] });
  expect(shown[0].board.you.hand_size).toBe(2);
});
