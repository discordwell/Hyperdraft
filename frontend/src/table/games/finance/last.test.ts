/** "Out of Capital. Vulture Fund uses Magpie 2 on Magpie": it was the Hyena that took the last of it (2026-12-24). Every end here is the rules' own (`python -m tests.table.finance_scenes`). */
import { expect, it } from 'vitest';
import recorded from '../../recorded/finance-scenes.json';
import type { Step } from '../../types';
import { lastBlow } from './last';
import type { FinanceBoard } from './types';

const ends = recorded.ends as unknown as Record<string, { won: boolean; before: FinanceBoard; after: FinanceBoard; beats: unknown[] }>;
const steps = ({ before, after, beats }: (typeof ends)[string]) => [{ n: 0, by: 'you', undoes: null, board: before, beats: [] }, { n: 1, by: 'foe', undoes: null, board: after, beats }, { n: 2, by: null, undoes: null, board: after, beats: [] }] as unknown as Step<FinanceBoard>[];

it.each([
  ['Hyena', 'Hyena takes your last 3 Capital.', 'hyena'], // two of them, 2 each
  ['won by Hyena', 'Hyena takes their last 3 Capital.', 'hyena'],
  ['Stag', 'Stag takes your last 3 Capital.', 'stag'], // the Hare had 2 before
  ['bill', 'Your bill takes your last 4 Capital.', undefined],
  ['debt', 'The Debt of 2 dead Traders takes your last 6 Capital.', 'unicorn'],
  ['Default', 'Default takes your last 4 Capital.', 'default'],
  ['Grizzly and Debt', 'Grizzly and the Debt of Fox take your last 4 Capital.', 'grizzly'], // 1 and 3
  ['attack and Debt', 'Stag and the Debt of Unicorn take your last 9 Capital.', 'stag'], // one came through, and who blocked the other owed
  ['dry', 'Drawing from an empty library takes your last 1 Capital.', undefined],
])('names what took the last Capital: %s', (name, says, draw) => {
  const last = lastBlow(steps(ends[name]), ends[name].won);
  expect([last?.says, last?.card?.draw]).toEqual([says, draw]);
});

it('says nothing of a match that was given up', () => {
  const { before } = ends.Hyena;
  expect(lastBlow([{ n: 0, by: null, undoes: null, board: before, beats: [] }, { n: 1, by: 'you', undoes: null, board: before, beats: [] }] as unknown as Step<FinanceBoard>[], false)).toBeNull();
});
