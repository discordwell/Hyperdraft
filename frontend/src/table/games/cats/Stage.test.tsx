import { act, render, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { CROWD, layoutOf, type Area } from './layout';
import { frameOf } from './paint/cat';
import { friendComes, overHedge } from './scene';
import { Stander, useSpots, Z } from './Stage';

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

it('whoever is at a bowl is in the window from its ears to its tail, with its head at the bowl', () => {
  const all = ['kevin', 'tabitha', 'phantom', 'bun', 'brigadier', 'cinnamon', 'knives'], wrong: string[] = [];
  for (const key of all) cats[key] ??= { key, name: key, number: 3 };
  for (const sick of [false, true]) for (const who of ['you', 'foe'] as const) for (const [w, h] of [[1728, 934], [1728, 894], [1440, 860], [390, 844], [390, 700], [360, 596]]) for (let n = 1; n <= all.length; n++) for (let from = 0; from < all.length; from++) {
    here[`${who}.bowl`] = all.map((_, i) => all[(from + i) % all.length]).slice(0, n);
    side.sick = sick;
    const page = layoutOf(w, h), [left, right] = who === 'you' ? [0, page.W] : [page.win.x, page.win.x + page.win.w];
    for (const s of renderHook(() => useSpots(page, null, false)).result.current.filter((one) => one.place === 'bowl' && one.who === who && !one.cell)) {
      const { box: [bx, , wide], head: [hx], size } = frameOf(s.card!.key, s.pose), z = s.u * page.s * size, x0 = s.x + (s.flip ? -bx - wide : bx) * z, off = (s.flip ? -hx : hx) * z, way = page[who].bowl.x - s.x;
      if (x0 < left - 1 || x0 + wide * z > right + 1) wrong.push(`${w}x${h} ${who} ${s.id} ${s.pose}, one of ${n}: ${Math.round(x0)} to ${Math.round(x0 + wide * z)}`);
      if (!sick && s.pose !== 'eatfront' && off * way < 0) wrong.push(`${w}x${h} ${who} ${s.id} ${s.pose}: its back is to the bowl`);
    }
    here[`${who}.bowl`] = [];
  }
  side.sick = false;
  expect(wrong).toEqual([]);
});

// On the phone seven cats round a bowl lay over each other, and a finger held on The Brigadier opened Cinnamon Bun's card (critic-14, 2026-12-24).
it('on a phone every cat of a crowd round a bowl has a place of its own, with its face in it, off the number of the bowl; on the desk they lie as before', () => {
  const all = ['kevin', 'tabitha', 'phantom', 'bun', 'brigadier', 'cinnamon', 'knives', 'pomf', 'biscuit', 'olive', 'fig', 'plum'], wrong: string[] = [];
  for (const key of all) cats[key] ??= { key, name: key, number: 3 };
  for (const sick of [false, true]) for (const who of ['you', 'foe'] as const) for (const [w, h] of [[1728, 934], [430, 932], [412, 915], [390, 844], [390, 700], [375, 667], [360, 640], [360, 596]]) for (let n = CROWD; n <= all.length; n++) {
    here[`${who}.bowl`] = all.slice(0, n);
    side.sick = sick;
    const page = layoutOf(w, h), { signs, sign } = page[who], number: Area = { x: signs.bowl.x - sign / 2, y: signs.bowl.y - sign / 2, w: sign, h: sign };
    const round = renderHook(() => useSpots(page, null, false)).result.current.filter((one) => one.place === 'bowl' && one.who === who), say = (what: string) => wrong.push(`${w}x${h} ${who}, ${n} cats: ${what}`);
    const both = (a: Area, b: Area) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    expect([round.length, round.some((s) => s.cell)]).toEqual([n, w < 1000]);
    if (w < 1000) round.forEach(({ box, cell, ...s }, i) => {
      if (box !== cell) say(`${s.id} is touched elsewhere than at its place`);
      if (box.x < 0 || box.x + box.w > page.W || box.y + box.h > page.lap.y) say(`${s.id} is out of the window`);
      if (both({ x: box.x + box.w * 0.2, y: box.y + box.h * 0.2, w: box.w * 0.6, h: box.h * 0.6 }, number) > 0) say(`the number is on the face of ${s.id}`);
      const { head: [hx, hy], size } = frameOf(s.card!.key, s.pose), z = s.u * page.s * size, [x, y] = [s.x + hx * z, s.y + hy * z];
      if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) say(`the face of ${s.id} is not in its place`);
      const { bowl } = page[who], k = bowl.w / 150, inFront = s.z > (who === 'you' ? Z.you + 7 : Z.foe + 1);
      if (!inFront && Math.abs(x - bowl.x) < 40 * k && y > bowl.y - 95 * k) say(`the food is before the face of ${s.id}`);
      for (const other of round.slice(i + 1)) if (both(box, other.box) > 0.5) say(`${s.id} and ${other.id} have one place`);
    });
    here[`${who}.bowl`] = [];
  }
  side.sick = false;
  expect(wrong).toEqual([]);
});
