// No wait on the way to her stands alone. Whoever is waited for may never answer: a hidden page gets no frames, a laptop sleeps, a file hangs on a dead line, a worker dies
// without a word. Regression (2026-12-23): a fight stood for five minutes without her, and nothing had failed. So every wait has a second end by the clock, and a third when
// the page is seen or pressed again.

/** Silence for so long is an answer: nobody comes. */
const MOST = 8000;
/** Whoever has been silent for so long is not waited for any longer once the page is seen or pressed again. */
const SOON = 3000;

const waits = new Set<() => void>();
/** The page is seen or pressed again. */
export const seenAgain = (): void => { for (const w of [...waits]) w(); };
if (typeof document !== 'undefined' && typeof addEventListener === 'function') {
  for (const e of ['pointerdown', 'keydown', 'focus', 'pageshow', 'online']) addEventListener(e, seenAgain, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) seenAgain(); });
}

export type Watch = { /** There was a sign of life: from here it is counted anew, to `most` or to so many ms. */ heard(ms?: number): void; over(): void };
/** Calls `end`, once, when nothing was heard for `most` ms, or for `soon` ms and the page is seen or pressed again. */
export function watch(end: () => void, most = MOST, soon = SOON): Watch {
  let from = performance.now(), late = setTimeout(() => done(), most);
  const over = (): void => { clearTimeout(late); waits.delete(again); }, done = (): void => { over(); end(); };
  const again = (): void => { if (performance.now() - from >= soon) done(); };
  waits.add(again);
  return { over, heard: (ms = most) => { from = performance.now(); clearTimeout(late); late = setTimeout(done, ms); } };
}
/** Waits until `ask` calls back: true. Or not that long (`watch`): false. */
export const answered = (ask: (done: () => void) => void, most?: number, soon?: number): Promise<boolean> => new Promise((end) => {
  const w = watch(() => end(false), most, soon);
  ask(() => { w.over(); end(true); });
});
/** The browser's next picture. A page that is not seen has none, and goes on without. */
export const nextFrame = async (): Promise<void> => { await answered((done) => requestAnimationFrame(() => done()), 400, 0); };

/** A file, asked for a second time when it fails or stops coming. A slow one that still comes is waited for. */
export async function file(url: string | URL): Promise<Blob> {
  try { return await once(url); } catch { return await once(url); }
}
async function once(url: string | URL): Promise<Blob> {
  const stop = new AbortController(), w = watch(() => stop.abort());
  try {
    const r = await fetch(url, { signal: stop.signal });
    if (!r.ok || r.body === null) throw new Error(`${r.status} ${String(url)}`);
    const parts: BlobPart[] = [], from = r.body.getReader();
    for (;;) { const { done, value } = await from.read(); if (done) return new Blob(parts, { type: r.headers.get('content-type') ?? '' }); parts.push(value); w.heard(); }
  } finally { w.over(); }
}
