import { expect, it } from 'vitest';
import type { Table } from '../../useTable';
import { isDull } from './Board';
import type { DuelBoard } from './types';

/** 2026-12-23: a monster you put down vanished, was held up at the right, and flew back to where you had let it go. */
it('does not hold up a card you put down yourself', () => {
  const holds = (by: 'you' | 'foe', kind: string, more: { hidden?: true; fresh?: boolean; watch?: boolean } = {}) => isDull({
    shows: { id: 'a', fresh: !!more.fresh }, page: { watch: more.watch }, coming: { by, kind, board: { cards: { a: { hidden: more.hidden } } } },
  } as unknown as Table<DuelBoard>);
  expect([holds('you', 'summon'), holds('you', 'set')]).toEqual([true, true]);
  expect([holds('you', 'play'), holds('foe', 'summon'), holds('you', 'summon', { watch: true })]).toEqual([false, false, false]); // a match you only watch shows both sides alike
  expect([holds('foe', 'set', { hidden: true }), holds('foe', 'set', { hidden: true, fresh: true })]).toEqual([true, false]);
});
