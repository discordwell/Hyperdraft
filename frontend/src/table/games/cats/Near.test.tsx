import { act, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { layoutOf } from './layout';
import { Stander, type Spot } from './Stage';

/** What holds something where it moved it to, until it is called off. */
const held = new Set<object>();
let flies: (() => void) | null = null;
const flight = { effect: { getKeyframes: () => [{}, {}, {}], getComputedTiming: () => ({ duration: 400 }) }, finished: new Promise<void>((down) => (flies = down)) };
Element.prototype.animate = function (this: Element, _frames: unknown, how: KeyframeAnimationOptions) {
  const one = { cancel: () => held.delete(one), ready: Promise.resolve(), finished: new Promise(() => {}), effect: null };
  if (how.fill === 'forwards' && this.classList.contains('cats-act')) held.add(one);
  return one as unknown as Animation;
} as Element['animate'];
Element.prototype.getAnimations = () => [flight as unknown as Animation];
afterEach(() => held.clear());

const board = { phase: 'answer', trick: { by: 'you', lead: 'twin', answer: null } as object | null, cards: {} };
vi.mock('./scene', async (real) => ({ ...(await real<typeof import('./scene')>()), waitScene: () => () => {}, downScene: () => {} }));
vi.mock('./bake', async (real) => ({ ...(await real<typeof import('./bake')>()), bake: () => Promise.resolve() }));
vi.mock('./Drawn', async (real) => ({ ...(await real<typeof import('./Drawn')>()), Cat: () => null, Drawing: () => null }));
vi.mock('../../kit', () => ({
  Thing: ({ id, children }: { id: string; children: unknown }) => <div data-thing={id}>{children as never}</div>,
  usePlay: () => ({ board, el: () => document.querySelector('[data-thing]'), table: { lookingBack: false, over: null, page: null, beat: null, beatMs: 1000, pace: 1300 }, hold: null, raised: null }),
}));

const at = layoutOf(1728, 894), card = { key: 'twin', name: 'The Penumbra Twin', number: 6 };
const spot = (where: 'hand' | 'sill' | 'house', more: object = {}) => ({ id: 'twin', ghost: false, card, where, who: 'you', x: at.stand.you.x, y: at.stand.you.y, u: 1, flip: false, pose: 'sit', mood: 'up', z: 1, box: { x: 0, y: 0, w: 90, h: 90 }, ...more }) as unknown as Spot;
const cat = (s: Spot) => <Stander spot={s} at={at} bout={null} order={0} waits={false} stands veiled={false} />;

it('a cat that stalked towards the middle is let go when its trick is over, also when the room was drawn between its landing and its flight', async () => {
  const { rerender } = render(cat(spot('hand')));
  await act(async () => {});
  rerender(cat(spot('sill')));
  rerender(cat(spot('sill'))); // before the frame has begun to fly it
  await act(async () => {});
  await act(async () => flies!()); // it is down
  expect(held.size).toBe(1);
  board.trick = null;
  rerender(cat(spot('house', { place: 'bowl', pose: 'eat' })));
  await act(async () => {});
  expect(held.size).toBe(0);
});
