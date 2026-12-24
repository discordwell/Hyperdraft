import { act, render, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { layoutOf } from './layout';
import { friendComes, overHedge } from './scene';
import { Stander, useSpots } from './Stage';

const here: Record<string, string[]> = { 'you.hand': ['phantom', 'kevin'], 'foe.couch': ['tabitha'] };
const cats: Record<string, object> = Object.fromEntries(['phantom', 'kevin', 'tabitha', 'bun'].map((key) => [key, { key, name: key, number: 3 }]));
const side = { sick: false, hand_size: 2 };
const trick = { by: 'foe', lead: 'tabitha', answer: 'phantom' as string | null, winner: 'foe' as string | null, number: 9, answer_number: 3 };
vi.mock('./scene', async (real) => ({ ...(await real<typeof import('./scene')>()), overHedge: vi.fn(() => null), friendComes: vi.fn(() => null) }));
let beat: object | null = null;
vi.mock('../../kit', () => ({
  Thing: () => null,
  usePlay: () => ({
    board: { phase: 'lead', marks: {}, you: side, foe: side, trick },
    zone: (path: string) => (here[path] ?? []).map((id) => ({ id, ghost: false })),
    card: (id: string) => cats[id],
    el: () => document.body, table: { lookingBack: false, beatMs: 1000, beat }, hold: null, raised: null,
  }),
}));
const at = layoutOf(1728, 894);

it('a cat that came back to the hand after its trick is in one place', () => {
  const { result } = renderHook(() => useSpots(at, null, false));
  expect(result.current.map((s) => [s.id, s.where])).toEqual([['kevin', 'hand'], ['phantom', 'hand'], ['tabitha', 'house']]);
});

it('a cat that sat under a blanket is uncovered where it sits; only one that was not there comes over the hedge', async () => {
  here['foe.couch'] = [];
  Object.assign(trick, { answer: null, winner: null });
  const spot = renderHook(() => useSpots(at, null, false)).result.current.find((s) => s.where === 'sill')!;
  const comes = async (veiled: boolean) => {
    vi.mocked(overHedge).mockClear();
    render(<Stander spot={spot} at={at} bout={null} order={0} waits={false} stands veiled={veiled} />);
    await act(async () => {});
    return vi.mocked(overHedge).mock.calls.length;
  };
  expect([await comes(true), await comes(false)]).toEqual([0, 1]);
});

it('a friend who is brought runs in, and nobody else who comes to lie there does', async () => {
  here['you.couch'] = ['bun'];
  const spot = renderHook(() => useSpots(at, null, false)).result.current.find((s) => s.place === 'couch')!;
  const runs = async (now: object | null) => {
    beat = now;
    vi.mocked(friendComes).mockClear();
    render(<Stander spot={spot} at={at} bout={null} order={0} waits={false} stands veiled={false} />);
    await act(async () => {});
    beat = null;
    return vi.mocked(friendComes).mock.calls.length;
  };
  expect([await runs({ kind: 'visits', cat: 'bun', side: 'you', place: 'couch' }), await runs({ kind: 'visits', cat: 'kevin', side: 'you', place: 'couch' }), await runs(null)]).toEqual([1, 0, 0]);
  here['you.couch'] = [];
});

it('nobody on a couch lies over its edge, where the house rule hangs and the points stand', () => {
  for (const where of ['you', 'foe'] as const) {
    here[`${where}.couch`] = ['kevin', 'tabitha', 'phantom', 'bun', 'pomf', 'knives', 'biscuit'];
    for (const [w, h] of [[1728, 894], [390, 800], [360, 596]]) {
      const page = layoutOf(w, h), { x, w: wide } = page[where].couch, sit = renderHook(() => useSpots(page, null, false)).result.current.filter((s) => s.place === 'couch' && s.who === where);
      expect(sit).toHaveLength(7);
      for (const { box } of sit) expect([box.x >= x - 0.5, box.x + box.w <= x + wide + 0.5]).toEqual([true, true]);
    }
    here[`${where}.couch`] = [];
  }
});

it('who eats in both houses has its shade at the other bowl, and is sick there with the rest', () => {
  Object.assign(cats, { dinners: { key: 'dinners', name: 'Two Dinners', number: 7, says: '{both}Eats at both houses.' } });
  Object.assign(here, { 'foe.bowl': ['dinners', 'tabitha'], 'you.bowl': ['kevin', 'bun'] });
  side.sick = true;
  const eats = renderHook(() => useSpots(at, null, false)).result.current.filter((s) => s.place === 'bowl');
  expect(eats.map((s) => [s.id, s.who, !!s.guest])).toEqual([['bun', 'you', false], ['dinners', 'foe', false], ['dinners', 'you', true], ['kevin', 'you', false], ['tabitha', 'foe', false]]);
  expect(new Set(eats.map((s) => `${s.x} ${s.y}`)).size).toBe(5);
  expect(eats.every((s) => s.mood === 'sick')).toBe(true);
  side.sick = false;
  Object.assign(here, { 'foe.bowl': [], 'you.bowl': [] });
});

it('nobody who eats lies half out of a phone', () => {
  here['you.bowl'] = ['kevin', 'tabitha', 'phantom', 'bun'];
  const phone = layoutOf(390, 800), eats = renderHook(() => useSpots(phone, null, false)).result.current.filter((s) => s.place === 'bowl');
  expect(eats.map(({ box }) => box.x >= 0 && box.x + box.w <= phone.W)).toEqual([true, true, true, true]);
});
