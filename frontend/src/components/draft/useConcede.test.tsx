import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CONCEDED_CAUSE, useConcede } from './useConcede';

function deferred() {
  let resolve!: (v: unknown) => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<unknown>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useConcede', () => {
  it('gives the words every conceded end says', () => {
    expect(CONCEDED_CAUSE).toBe('You conceded');
  });

  it('is conceded once the server answers, and pending until then', async () => {
    const answer = deferred();
    const send = vi.fn(() => answer.promise);
    const { result } = renderHook(() => useConcede('m-1', send));
    expect(result.current).toMatchObject({ conceded: false, pending: false, error: null });

    let done!: Promise<void>;
    act(() => { done = result.current.concede(); });
    expect(result.current).toMatchObject({ conceded: false, pending: true });
    await act(async () => {
      answer.resolve({ status: 'conceded' });
      await done;
    });
    expect(result.current).toMatchObject({ conceded: true, pending: false, error: null });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('sends nothing for a second call, while the first runs or after it was taken', async () => {
    const answer = deferred();
    const send = vi.fn(() => answer.promise);
    const { result } = renderHook(() => useConcede('m-1', send));
    await act(async () => {
      const first = result.current.concede();
      await result.current.concede();
      answer.resolve({});
      await first;
    });
    await act(() => result.current.concede());
    expect(send).toHaveBeenCalledTimes(1);
    expect(result.current.conceded).toBe(true);
  });

  it('keeps a failure\'s message and leaves the match live, and a retry can succeed', async () => {
    const onError = vi.fn();
    const send = vi.fn<() => Promise<unknown>>()
      .mockRejectedValueOnce(new Error('Match not found'))
      .mockResolvedValueOnce({ status: 'conceded' });
    const { result } = renderHook(() => useConcede('m-1', send, onError));

    await act(() => result.current.concede());
    expect(result.current).toMatchObject({ conceded: false, pending: false, error: 'Match not found' });
    expect(onError).toHaveBeenCalledWith('Match not found');

    let retry!: Promise<void>;
    act(() => { retry = result.current.concede(); });
    expect(result.current.error).toBeNull();
    await act(() => retry);
    expect(result.current).toMatchObject({ conceded: true, error: null });
    expect(send).toHaveBeenCalledTimes(2);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('starts over on a new match id: a rematch opens on a live match', async () => {
    const send = vi.fn<() => Promise<unknown>>().mockResolvedValue({});
    const { result, rerender } = renderHook(({ id }) => useConcede(id, send), { initialProps: { id: 'm-1' } });
    await act(() => result.current.concede());
    expect(result.current.conceded).toBe(true);

    rerender({ id: 'm-2' });
    expect(result.current).toMatchObject({ conceded: false, pending: false, error: null });
    await act(() => result.current.concede());
    expect(send).toHaveBeenCalledTimes(2);
    expect(result.current.conceded).toBe(true);
  });

  it('clears a failure on a new match id', async () => {
    const send = vi.fn<() => Promise<unknown>>().mockRejectedValue(new Error('Network down'));
    const { result, rerender } = renderHook(({ id }) => useConcede(id, send), { initialProps: { id: 'm-1' } });
    await act(() => result.current.concede());
    expect(result.current.error).toBe('Network down');
    rerender({ id: 'm-2' });
    expect(result.current.error).toBeNull();
  });

  it('sends nothing without a match', async () => {
    const send = vi.fn(async () => ({}));
    const { result } = renderHook(() => useConcede(undefined, send));
    await act(() => result.current.concede());
    expect(send).not.toHaveBeenCalled();
    expect(result.current.conceded).toBe(false);
  });
});
