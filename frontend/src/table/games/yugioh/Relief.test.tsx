/** The floor is this match's own: both leaders are in it, and what a life has lost stays in the stone. */
import { render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import type { Order } from './carve.worker';
import DOOR from './door.json';
import { courtOf } from './layout';
import { fiveOf } from './leaders';
import { Relief, scars } from './Relief';
import { Place3 } from './Slab';

const floor = (id: string, life = 8000) => {
  const play = { board: { you: { life }, foe: { life } }, table: { page: { decks: { you: { id }, foe: { id } } } } } as unknown as Play;
  return render(<Here.Provider value={play}><Place3.Provider value={courtOf(1728, 894)}><Relief side="you" /><Relief side="foe" /></Place3.Provider></Here.Provider>).container;
};

describe('whoever leads a deck', () => {
  const carved = vi.fn();
  beforeEach(() => {
    vi.stubGlobal('Image', class { src = ''; decode() { return Promise.resolve(); } });
    vi.stubGlobal('ImageData', class { constructor(readonly data: Uint8ClampedArray) {} });
    vi.stubGlobal('Worker', class {
      onmessage?: (e: { data: Uint8ClampedArray }) => void;
      postMessage(order: Order) { carved(order.painting); queueMicrotask(() => this.onmessage?.({ data: new Uint8ClampedArray(4) })); }
      terminate() {}
    });
    vi.stubGlobal('OffscreenCanvas', class {});
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it.each(Object.keys(DOOR))('%s: the floor is the floor until his relief is hewn, out of the painting the server has; the next match has it at once', async (id) => {
    carved.mockClear();
    const first = floor(id, 6500);
    expect(first.querySelector('.yg-relief')).toBeNull();
    expect(first.querySelectorAll('.yg-scars')).toHaveLength(2); // a blow does not wait for him
    await waitFor(() => expect(first.querySelectorAll('.yg-relief')).toHaveLength(2));
    expect(floor(id).querySelectorAll('.yg-relief:not([data-late])')).toHaveLength(2);
    expect(carved.mock.calls).toEqual([[`/api/pic/ygo/${fiveOf(id)[0][1]}.jpg?w=640`]]);
  });
});

it.each([['at a desk', 1728, 894], ['on a phone', 390, 804], ['on a phone on its side', 844, 350]])('each blow opens the stone further, and life that is gained closes it, %s', (_where, w, h) => {
  const court = courtOf(w, h), at = (life: number) => scars(court, 'you', life).reduce((sum, s) => sum + s.open, 0);
  expect(at(8000)).toBe(0);
  const lives = [7500, 6900, 5000, 3100, 900], opens = lives.map(at);
  expect(opens).toEqual([...opens].sort((a, b) => a - b));
  expect(new Set(opens).size).toBe(lives.length);
  expect(at(9200)).toBe(0);
  const water = court.project(0, 0, 0)[1];
  for (const side of ['you', 'foe'] as const) for (const { d } of scars(court, side, 100)) for (const [, y] of d.matchAll(/[ML][\d.-]+ ([\d.-]+)/g)) expect(side === 'you' ? +y > water : +y < water).toBe(true);
});
