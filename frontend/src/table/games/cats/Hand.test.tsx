import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { layoutOf } from './layout';
import { Stander, useSpots } from './Stage';
import type { CatsBoard } from './types';

const said = vi.hoisted(() => [] as string[]);
vi.mock('../../audio', () => ({ say: (voice: string) => void said.push(voice), ahead: () => {} }));
vi.mock('./bake', async (real) => ({ ...(await real<typeof import('./bake')>()), bake: () => Promise.resolve() }));
vi.mock('./Drawn', async (real) => ({ ...(await real<typeof import('./Drawn')>()), Cat: () => null, Drawing: () => null }));
let board: CatsBoard;
vi.mock('../../kit', async () => ({
  Thing: ({ id, children }: { id: string; children: unknown }) => <div data-thing={id}>{children as never}</div>,
  usePlay: () => ({ board, zone: (path: string) => (path === 'you.hand' ? board.you.hand : []).map((id) => ({ id, ghost: false })), card: (id: string) => board.cards[id], el: () => null, table: { lookingBack: false, over: null, page: null, beat: null, beatMs: 1000, pace: 1300 }, hold: null, raised: null }),
}));
beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
afterEach(() => void vi.useRealTimers());

const at = layoutOf(1728, 894), house = { score: 8, couch: [], sunbeam: [], bowl: [], hand: ['bun'], hand_size: 1, counts: {}, points: {} };
const boardOf = (more: object) => ({ turn: 10, rounds: 10, trick: null, cards: { bun: { key: 'bun', name: 'Cinnamon Bun', number: 4, kind: 'cat' } }, you: house, foe: house, ...more }) as unknown as CatsBoard;

function Hand() {
  return <>{useSpots(at, null, false).map((spot, i) => <Stander key={spot.id} spot={spot} at={at} bout={null} order={i} waits={false} stands veiled={false} />)}</>;
}
it('gives no cat of the hand another number once the last trick has its answer', async () => {
  const number = (root: Element) => root.querySelector('.cats-tag svg')?.getAttribute('aria-label'), all = (n: number) => ({ marks: { bun: { couch: n, sunbeam: n, bowl: n } } });
  const trick = { by: 'foe', lead: 'x', answer: 'y', winner: 'you' };
  board = boardOf({ phase: 'lead', turn: 9, ...all(22) });
  const { container, rerender } = render(<Hand />);
  await act(async () => vi.advanceTimersByTime(900));
  expect(number(container)).toBe('22');
  for (const now of [{ phase: 'place', trick, ...all(24) }, { phase: 'over', ...all(28) }]) {
    said.length = 0;
    board = boardOf({ ...now, you: { ...house, couch_better: 4 } });
    rerender(<Hand />);
    await act(async () => vi.advanceTimersByTime(900));
    expect(number(container), now.phase).toBe('22');
    expect(said, now.phase).not.toContain('better');
  }
});

it('what is carried has the number of each place in it where they differ, and no other', async () => { // Marshmallow said "3+" over the bowl where she was 7 (critic-12a, 24 December 2026)
  const tags = (root: Element) => Object.fromEntries([...root.querySelectorAll('.cats-dangle .cats-tag')].map((t) => [t.getAttribute('data-at') ?? '', t.querySelector('svg')?.getAttribute('aria-label')]));
  board = boardOf({ phase: 'lead', marks: { bun: { couch: 3, sunbeam: 5, bowl: 7 } } });
  const { container, rerender } = render(<Hand />);
  await act(async () => vi.advanceTimersByTime(900));
  expect(tags(container)).toEqual({ '': '3+', couch: '3', sunbeam: '5', bowl: '7' });
  board = boardOf({ phase: 'lead', marks: { bun: { couch: 4, sunbeam: 4, bowl: 4 } } });
  rerender(<Hand />);
  await act(async () => vi.advanceTimersByTime(900));
  expect(tags(container)).toEqual({ '': '4' });
});
