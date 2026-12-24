import { expect, it } from 'vitest';
import { between, lays, withLaid } from './lay';
import type { MagicBoard } from './shape';

const board = (ask: object) => ({
  you: { creatures: ['hulk', 'mentor'] }, foe: { creatures: ['ogre'] }, ask: { kind: 'choice', prompt: 'Distribute four +1/+1 counters', least: 1, ...ask },
  cards: { hulk: { power: 4, toughness: 4, counters: { '+1/+1': 1 } }, mentor: { power: 2, toughness: 2 }, ogre: { power: 3, toughness: 3 } },
}) as unknown as MagicBoard;
const laid = (...of: [string, number][]) => new Map(of);
const size = (b: MagicBoard, id: string) => [b.cards[id].power, b.cards[id].toughness, b.cards[id].counters?.['+1/+1']];

// Verdurous Gearhulk asked four times where one counter goes (2026-12-24).
it('four counters are shared out in one question, and each creature stands there as large as it will be', () => {
  const asks = board({ lay: { of: 4, got: [], again: true, more: 1 } });
  expect(lays(asks, laid(['hulk', 3]))).toMatchObject({ due: 4, ready: false, word: '1 more', once: false });
  expect(lays(asks, laid(['hulk', 3], ['mentor', 1]))).toMatchObject({ ready: true, word: 'Put 4' });
  const then = withLaid(asks, laid(['hulk', 3], ['mentor', 1]));
  expect([size(then, 'hulk'), size(then, 'mentor')]).toEqual([[8, 8, 5], [4, 4, 2]]); // Conclave Mentor gives each one more
  // While they are made one after another the server has counted that one already.
  expect(size(withLaid(board({ lay: { of: 4, got: ['hulk'], again: true, more: 1 } }), laid(['hulk', 2])), 'hulk')).toEqual([6, 6, 3]);
});

it('of several different ones each is marked once, and "up to two" may be fewer', () => {
  expect(lays(board({ prompt: 'Discard', lay: { of: 2, got: [], again: false, more: 0 } }), laid(['a', 1]))).toMatchObject({ ready: false, word: '1 more', once: true, stop: undefined });
  const upTo = board({ prompt: '+1/+1 counter on up to two creatures', least: 0, lay: { of: 2, got: [], again: false, more: 1 } });
  expect([lays(upTo, laid())!.word, lays(upTo, laid(['ogre', 1]))]).toMatchObject(['None', { ready: true, word: 'Put 1', stop: '["pick",null]' }]);
  expect([size(withLaid(upTo, laid(['ogre', 1])), 'ogre'), size(withLaid(upTo, laid(['mentor', 1])), 'mentor')]).toEqual([[4, 4, 1], [4, 4, 2]]); // hers is no help to theirs
});

it('Undo goes back behind the first of its answers', () => {
  expect([between(board({ lay: { of: 2, got: ['a'], again: false, more: 0 } })), between(board({ lay: { of: 2, got: [], again: false, more: 0 } })), between(board({}))]).toEqual([true, false, false]);
});
