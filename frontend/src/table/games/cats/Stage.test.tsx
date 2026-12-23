import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { layoutOf } from './layout';
import { useSpots } from './Stage';

const here: Record<string, string[]> = { 'you.hand': ['phantom', 'kevin'], 'foe.couch': ['tabitha'] };
const cats: Record<string, object> = Object.fromEntries(['phantom', 'kevin', 'tabitha'].map((key) => [key, { key, name: key, number: 3 }]));
const side = { sick: false, hand_size: 2 };
vi.mock('../../kit', () => ({
  Thing: () => null,
  usePlay: () => ({
    board: { phase: 'lead', marks: {}, you: side, foe: side, trick: { by: 'foe', lead: 'tabitha', answer: 'phantom', winner: 'foe', number: 9, answer_number: 3 } },
    zone: (path: string) => (here[path] ?? []).map((id) => ({ id, ghost: false })),
    card: (id: string) => cats[id],
  }),
}));

it('a cat that came back to the hand after its trick is in one place', () => {
  const { result } = renderHook(() => useSpots(layoutOf(1728, 894), null, false));
  expect(result.current.map((s) => [s.id, s.where])).toEqual([['kevin', 'hand'], ['phantom', 'hand'], ['tabitha', 'house']]);
});
