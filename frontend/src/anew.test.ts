import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { anewIfOld, late } from './anew';

const built = (as: string) => `<!doctype html><html><head><script type="module" crossorigin src="/assets/${as}.js"></script></head></html>`;
const gone = () => Promise.reject(new TypeError('Failed to fetch dynamically imported module'));
let answers: (string | null)[]; // the build that is there; null: nobody answers. The last one stays
let reload: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.spyOn(document, 'querySelector').mockReturnValue(Object.assign(document.createElement('script'), { src: '/assets/old.js' }));
  reload = vi.fn();
  vi.stubGlobal('location', { reload });
  vi.stubGlobal('fetch', async () => {
    const now = answers.length > 1 ? answers.shift()! : answers[0];
    return now === null ? new Response('', { status: 502 }) : new Response(built(now));
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// After a deploy the parts of the page that load late were gone, and the page went blank for good (2026-12-22).
it('loads the page again when a part of it is gone because the site was put up anew', async () => {
  answers = ['new'];
  void late(gone)();
  await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
});

it('waits for the server and then loads the page again, when a part did not come because it was away', async () => {
  vi.useFakeTimers();
  answers = [null, null, 'old'];
  void late(gone)();
  await vi.advanceTimersByTimeAsync(1000);
  expect(reload).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(5000);
  expect(reload).toHaveBeenCalledTimes(1);
});

it('does not load the same build again and again: a part that is broken is broken', async () => {
  answers = ['old'];
  await expect(late(gone)()).rejects.toThrow('Failed to fetch');
  expect(await anewIfOld()).toBe(false);
  expect(reload).not.toHaveBeenCalled();
});
