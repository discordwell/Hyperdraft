// Whether the graphics card is free. Whoever asks it anything, a new canvas or whether a shader is ready, waits until it has done all that it was told before, and the page
// stands still for as long: on a slow machine that was eight seconds behind her first picture (2026-12-23, measured). So a worker asks first, and the page only when the
// answer is there.
import { breath } from './slices.ts';
import { answered } from './waits.ts';

/** A worker that has said nothing for so long is given up, and the page asks by itself. Its first answer alone took five seconds on a slow machine; her picture stands meanwhile. */
const MOST = 15_000, SOON = 8000;
/** It holds on to a canvas of its own, so it goes when nobody has asked for this long. */
const LEAVES = 20_000;
let asks: Worker | null | undefined, waiting: (() => void)[] = [], leaves: ReturnType<typeof setTimeout> | undefined;
/** `null`: there is none and none is to be made again. */
const gone = (then: null | undefined): void => { asks?.terminate(); asks = then; for (const go of waiting.splice(0)) go(); };
export async function cardFree(): Promise<void> {
  if (asks === undefined) try {
    asks = new Worker(new URL('./card-worker.ts', import.meta.url), { type: 'module' });
    asks.onmessage = () => waiting.shift()?.(); asks.onerror = () => gone(null);
  } catch { asks = null; }
  const it = asks;
  if (it === null) return breath();
  clearTimeout(leaves); leaves = setTimeout(() => gone(undefined), LEAVES);
  if (!(await answered((done) => { waiting.push(done); it.postMessage(0); }, MOST, SOON))) gone(null);
}
