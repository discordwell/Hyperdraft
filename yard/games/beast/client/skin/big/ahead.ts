// The creatures out of clay (hide.ts) are shaped beside the page while it has nothing to show of them (2026-12-24): each is a tenth of a second of
// work or more, once, and a room opened in that time stood still. Whoever is there before his numbers are is shaped on the spot, as before.

import { type Numbers, takes } from './hide.ts';

/** Asks for all of them, once. Without a worker, as in a test, nothing is asked and nothing is missing. */
let asked = false;
export function shapeAhead(): void {
  if (asked || typeof Worker === 'undefined' || typeof document === 'undefined') return;
  asked = true;
  // Once the page has got its own first second over.
  setTimeout(begins, 1000);
}
function begins(): void {
  const worker = new Worker(new URL('./ahead-worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }: MessageEvent<Numbers | 'done'>) => { if (data === 'done') worker.terminate(); else takes(data); };
  // It could not be fetched: each is shaped where it is needed.
  worker.onerror = () => { worker.terminate(); };
}
