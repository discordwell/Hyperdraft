import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Beat } from '../../types';
import { timing } from './blow';
import { useStruck } from './Life';
import type { FinanceBoard } from './types';

beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] }); });
afterEach(() => { vi.useRealTimers(); });

const at = (capital: number) => ({ you: { capital }, foe: { capital: 20 }, cards: {} }) as unknown as FinanceBoard;
const blow = (dealt: number, ends = false) => ({ kind: 'blow', striker: 'fox', struck: 'you', dealt, ends }) as unknown as Beat;

it('takes nothing off before the blow has landed, and shows what is no blow at once', () => {
  const { result, rerender } = renderHook(({ board, beat, key }) => useStruck(board, beat, 550, key).you.capital, { initialProps: { board: at(20), beat: null as Beat | null, key: '1.0' } });
  rerender({ board: at(15), beat: blow(5), key: '1.1' });
  act(() => { vi.advanceTimersByTime(timing(1, 550).wound); });
  expect(result.current).toBe(20);
  act(() => { vi.advanceTimersByTime(timing(1, 550).lands); });
  expect(result.current).toBe(15);
  rerender({ board: at(12), beat: blow(3), key: '1.2' }); // the next one waits for its own contact
  expect(result.current).toBe(15);
  rerender({ board: at(11), beat: { kind: 'bill' } as unknown as Beat, key: '1.3' });
  expect(result.current).toBe(11);
});

it('leaves no part of a blow out at a fast pace', () => {
  for (const weight of [0, 1, 2, 3] as const) {
    const [quick, usual] = [timing(weight, 240), timing(weight, 550)];
    expect(quick.ms).toBeLessThan(usual.ms);
    expect(0 < quick.wound && quick.wound < quick.lands && quick.lands + 20 < quick.holds && quick.holds < quick.ms).toBe(true);
  }
});
