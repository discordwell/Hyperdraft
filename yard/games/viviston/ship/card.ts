// Whether the graphics card is free. Whoever asks it anything, a new canvas or whether a shader is ready, waits until it has done all that it was told before, and the page
// stands still for as long: on a slow machine that was eight seconds behind her first picture (2026-12-23, measured). So a worker asks first, and the page only when the
// answer is there.

/** Longer than this nobody waits: then the page asks itself, as it did. */
const MOST = 4000;
let asks: Worker | null | undefined, waiting: (() => void)[] = [], leaves: ReturnType<typeof setTimeout> | undefined;
const all = (): void => { const w = waiting; waiting = []; for (const r of w) r(); };
export function cardFree(): Promise<void> {
  if (asks === undefined) try {
    asks = new Worker(new URL('./card-worker.ts', import.meta.url), { type: 'module' });
    asks.onmessage = all; asks.onerror = () => { asks = null; all(); };
  } catch { asks = null; }
  // It holds on to a canvas of its own, so it goes when nobody has asked for a while.
  clearTimeout(leaves); leaves = setTimeout(() => { asks?.terminate(); asks = undefined; all(); }, 20_000);
  return new Promise((r) => { if (asks == null) return void setTimeout(r); waiting.push(r); setTimeout(r, MOST); asks.postMessage(0); });
}
