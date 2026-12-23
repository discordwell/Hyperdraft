// Long work a little at a time (2026-12-23: what draws her held the first page up for seconds, and a press waited as long). A generator yields wherever the page may
// have a turn; between two pieces everything that waits is heard.

/** Lets the page have its turn: what was pressed is heard, and a picture is drawn. */
export const breath = (): Promise<void> => new Promise((r) => (globalThis.requestIdleCallback === undefined ? setTimeout(r, 16) : requestIdleCallback(() => r(), { timeout: 40 })));

/** Does all of it now: for whoever cannot wait. */
export function whole<T>(work: Generator<void, T>): T { for (;;) { const s = work.next(); if (s.done === true) return s.value; } }

/** Does it in pieces of `most` milliseconds, or of one step where that is longer. `on` says whether it is still wanted. */
export async function inSlices(work: Generator<void, unknown>, on: () => boolean = () => true, most = 24): Promise<void> {
  for (;;) {
    await breath();
    if (!on()) return;
    const t0 = performance.now();
    do if (work.next().done === true) return; while (performance.now() - t0 < most);
  }
}
