// Long work a little at a time (2026-12-23: what draws her held the first page up for seconds, and a press waited as long). A generator yields wherever the page may
// have a turn; between two pieces everything that waits is heard.

import { answered } from './waits.ts';

/** Lets the page have its turn: what was pressed is heard, and a picture is drawn. */
export const breath = async (): Promise<void> => { await answered((done) => { if (globalThis.requestIdleCallback === undefined) setTimeout(done, 16); else requestIdleCallback(done, { timeout: 40 }); }, 400, 0); };

/** Does all of it now: for whoever cannot wait. */
export function whole<T>(work: Generator<void, T>): T { for (;;) { const s = work.next(); if (s.done === true) return s.value; } }

/** Does it in pieces of `most` milliseconds, or of one step where that is longer. */
export async function inSlices(work: Generator<void, unknown>, most = 24): Promise<void> {
  for (;;) {
    await breath();
    const t0 = performance.now();
    do if (work.next().done === true) return; while (performance.now() - t0 < most);
  }
}
