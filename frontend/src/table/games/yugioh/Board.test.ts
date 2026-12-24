import { expect, it } from 'vitest';
import type { Table } from '../../useTable';
import { isDull } from './Board';
import { thrown } from './thrown';
import type { DuelBoard } from './types';

/** 2026-12-23: a monster you put down vanished, was held up at the right, and flew back to where you had let it go. */
it('does not hold up a card you put down yourself', () => {
  const holds = (by: 'you' | 'foe', kind: string, more: { hidden?: true; fresh?: boolean; watch?: boolean } = {}) => isDull({
    shows: { id: 'a', fresh: !!more.fresh }, page: { watch: more.watch }, coming: { by, kind, source: 'a', board: { active: by, cards: { a: { hidden: more.hidden } } } },
  } as unknown as Table<DuelBoard>);
  expect([holds('you', 'summon'), holds('you', 'set')]).toEqual([true, true]);
  expect([holds('you', 'play'), holds('you', 'use')]).toEqual([true, true]); // 2026-12-24: a spell let go on the court flew to the top right, was read there for half a second, and flew back
  expect([holds('foe', 'play'), holds('foe', 'summon'), holds('you', 'summon', { watch: true })]).toEqual([false, false, false]); // a match you only watch shows both sides alike
  expect([holds('foe', 'set', { hidden: true }), holds('foe', 'set', { hidden: true, fresh: true })]).toEqual([true, true]); // 2026-12-23: a back was held up for two seconds
});

/** 2026-12-23: on a phone a spell you let go covered the whole screen for a quarter of a second: where it was to lie was not seen yet, and had no width. */
it('throws a card you play only to a place that is seen', () => {
  const held = { left: 100, top: 300, width: 92, height: 60 };
  expect(thrown(held, { left: 0, top: 0, width: 0, height: 0 })).toBeNull();
  expect(thrown(null, held)).toBeNull();
  expect(thrown(held, { left: 264, top: 200, width: 116, height: 170 })!.k).toBeLessThan(1);
});
