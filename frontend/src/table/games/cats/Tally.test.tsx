import { act, render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Table } from '../../useTable';
import { endsMs } from './last-count';
import { layoutOf } from './layout';
import { Tally, useEnd } from './Tally';
import type { CatsBoard } from './types';

const said = vi.hoisted(() => [] as string[]);
vi.mock('../../audio', () => ({ say: (voice: string) => void said.push(voice), ahead: () => {} }));
vi.mock('./bake', async (real) => ({ ...(await real<typeof import('./bake')>()), bake: () => Promise.resolve() }));
vi.mock('./Drawn', async (real) => ({ ...(await real<typeof import('./Drawn')>()), Cat: () => null, Drawing: () => null }));
beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] }));
afterEach(() => void vi.useRealTimers());

const at = layoutOf(1728, 894), house = (score: number) => ({ score, head: { key: 'tabitha' }, couch: [], sunbeam: [], bowl: [], counts: {}, points: {} });
const boardOf = (you: number, foe: number, more: object = {}) => ({ phase: 'over', turn: 10, rounds: 10, trick: null, you: house(you), foe: house(foe), ...more }) as unknown as CatsBoard;

function Room({ now, won }: { now: CatsBoard; won: boolean | null | undefined }) {
  const fx = useRef<HTMLDivElement>(null), ends = won === undefined ? null : { won, cause: '', turns: 10, broke: false };
  const how = useEnd(at, now, { over: ends } as unknown as Table<CatsBoard>, fx, () => {});
  return <div className="cats"><div ref={fx} className="cats-fx" />{ends && <i data-light={how} />}{ends && now.phase === 'over' && <Tally at={at} board={now} act={how} won={ends.won} />}</div>;
}
const plates = (root: Element) => ['you', 'foe'].map((who) => Number(root.querySelector(`[data-who=${who}] svg`)!.getAttribute('aria-label')));

it('counts both houses up at one pace, never back, and stands at what they have before the last page comes', async () => {
  for (const [you, foe, won] of [[19, 18, true], [8, 29, false], [19, 19, null], [-3, 15, false]] as const) {
    const now = boardOf(you, foe), { container, rerender, unmount } = render(<Room now={now} won={undefined} />), lasts = endsMs([{ board: now }] as never), seen: number[][] = [];
    rerender(<Room now={now} won={won} />);
    expect(plates(container)).toEqual([you, foe]); // as they hung on their shelves
    let light = '';
    for (let ms = 0; ms < lasts; ms += 16) {
      await act(async () => vi.advanceTimersByTime(16));
      light = container.querySelector('[data-light]')!.getAttribute('data-light')!;
      if (light !== 'comes') seen.push(plates(container));
    }
    expect(light).toBe('falls');
    const most = Math.max(you, foe), least = Math.min(you, foe), who = `${you} to ${foe}`;
    expect(seen.every((n, i) => !i || (n[0] >= seen[i - 1][0] && n[1] >= seen[i - 1][1])), who).toBe(true);
    expect(seen.every(([a, b]) => a === b || Math.min(a, b) === least), who).toBe(true); // they are level until one of them has all it gets
    expect(seen[seen.length - 1], who).toEqual([you, foe]);
    expect(seen.filter((n) => Math.max(...n) === most).length * 16, `${who}: it is looked at`).toBeGreaterThan(600);
    unmount();
  }
});

it('counts nothing where somebody gave up, and turns the light off at once', async () => {
  const now = boardOf(12, 9, { phase: 'answer' }), { container, rerender } = render(<Room now={now} won={undefined} />);
  said.length = 0;
  rerender(<Room now={now} won={false} />);
  expect(container.querySelector('[data-light]')!.getAttribute('data-light')).toBe('told');
  await act(async () => vi.advanceTimersByTime(endsMs([{ board: now }] as never)));
  expect(container.querySelector('.cats-tally')).toBeNull();
  expect(said).toContain('dark');
  expect(said).not.toContain('count');
});
