// The machines and the stone (forge.ts) are shaped beside the page while it has nothing to show of them (2026-12-24), as the
// creatures out of clay are (ahead.ts): each is most of a tenth of a second of work, once, and a room opened in that time stood
// still. One that is there before its numbers are is shaped on the spot.

import { type Forged, takesForged } from './forge.ts';

let asked = false;
/** Asks for all of them, once. Without a worker, as in a test, nothing is asked and nothing is missing. */
export function forgeAhead(): void {
  if (asked || typeof Worker === 'undefined' || typeof document === 'undefined') return;
  asked = true;
  // After the creatures, whom one meets sooner.
  setTimeout(() => {
    const worker = new Worker(new URL('./forge-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Forged | 'done'>) => { if (data === 'done') worker.terminate(); else takesForged(data); };
    // It could not be fetched: each is shaped where it is needed.
    worker.onerror = () => { worker.terminate(); };
  }, 4000);
}
