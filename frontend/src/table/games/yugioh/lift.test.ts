import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { leaves } from './beat';
import { liftsOf, reachedAt } from './lift';
import type { DuelBoard } from './types';

type M = { atk: number; by?: string[]; stands?: 'atk' | 'def'; hidden?: boolean };

/** The board with these monsters on your side (or theirs) and these spells that raise others. */
const board = (monsters: Record<string, M>, backs: string[] = [], side: 'you' | 'foe' = 'you') => {
  const empty = { monsters: [], backs: [], hand: [], grave: [], banished: [], extra: [], field: null, life: 8000 };
  const cards = Object.fromEntries([...Object.entries(monsters).map(([id, m]) => [id, { name: id, stands: m.stands ?? 'atk', atk: m.atk, hidden: m.hidden, raised_by: m.by }]),
    ...backs.map((id) => [id, { name: id, kind: 'spell' }])]);
  return { active: side, you: empty, foe: empty, [side]: { ...empty, monsters: Object.keys(monsters), backs }, cards, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
};
const forces = ['forces'];

/** 2026-12-24: The A. Forces came, four Warriors went from 1500 to 2300, and only numbers changed. */
it('goes from the card that raises a row to each of the row in turn, in under a second', () => {
  const [lift, ...rest] = liftsOf(board({ a: { atk: 1500 }, b: { atk: 1400 }, c: { atk: 1200 }, d: { atk: 1500 } }), board({ a: { atk: 2300, by: forces }, b: { atk: 2200, by: forces }, c: { atk: 2000, by: forces }, d: { atk: 2300, by: forces } }, forces));
  expect(rest).toEqual([]);
  expect(lift).toEqual({ side: 'you', up: true, by: forces, ids: ['a', 'b', 'c', 'd'], first: true });
  for (const first of [true, false]) {
    const at = reachedAt({ first }, 5);
    expect(at.every((ms, i) => ms > (at[i - 1] ?? 0))).toBe(true);
    expect(at[4]).toBeLessThan(750);  // and 200 ms more until the number stands
  }
});

it('sinks the same way when that card goes, and is quicker when one more of the row comes', () => {
  const three = { a: { atk: 2300, by: forces }, b: { atk: 2200, by: forces } };
  expect(liftsOf(board(three, forces), board({ a: { atk: 1500 }, b: { atk: 1400 } }))).toEqual([{ side: 'you', up: false, by: forces, ids: ['a', 'b'], first: true }]);
  const more = { a: { atk: 2500, by: forces }, b: { atk: 2400, by: forces }, c: { atk: 1800, by: forces } };
  expect(liftsOf(board(three, forces), board(more, forces))).toEqual([{ side: 'you', up: true, by: forces, ids: ['a', 'b'], first: false }]);
});

it('counts those that stand in attack, and is no row when one alone changes by itself', () => {
  expect(liftsOf(board({ a: { atk: 1500 }, b: { atk: 1400, stands: 'def' } }), board({ a: { atk: 1900 }, b: { atk: 1800, stands: 'def' } }))).toEqual([]);
  expect(liftsOf(board({ a: { atk: 1500 } }), board({ a: { atk: 1500 } }))).toEqual([]);
});

it('lets you see theirs before they go on, by less than half a second, and waits for nothing of yours', () => {
  const was = board({ a: { atk: 1500 }, b: { atk: 1400 } }, [], 'foe'), now = board({ a: { atk: 1900, by: forces }, b: { atk: 1800, by: forces } }, forces, 'foe');
  const step = (by: string) => ({ n: 1, by, kind: 'play', source: 'forces', targets: [], beats: [], board: now }) as unknown as Step<DuelBoard>;
  const next = { ...step('foe'), kind: 'attack' } as Step<DuelBoard>;
  expect(leaves(step('foe'), was, next)).toBeGreaterThan(0.3);
  expect(1300 * leaves(step('foe'), was, next)!).toBeLessThan(500);
  expect(leaves(step('you'), was, next) ?? 0).toBe(0);
});
