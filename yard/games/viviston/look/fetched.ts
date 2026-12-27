// The one door by which every picture of this look comes: each address is asked for once and held from then on, so that the browser does not let go of it, and asked for again where the line fails.
// The shell hears of each that somebody waits for: nothing of a page further on is fetched beside it (asked for so, 2026-12-24: the ships of other fights had the line before those of this one).
import { askFor, hasLanded } from '../../../packages/shell/src/art/coming.ts';

/** After so many ms one that did not come is asked for again; after the last, only when somebody wants it anew. */
const AGAIN = [700, 2500, 6000] as const;
const held = new Map<string, Promise<HTMLImageElement>>(), here = new Map<string, HTMLImageElement>(), waits = new Map<string, ((im: HTMLImageElement) => void)[]>();
/** While the line is kept clear only what a page waits for goes out; all else is asked for once it is free. */
let kept: Promise<unknown> | null = null;
const goes = new Map<string, () => void>();
export function keepsClear(until: Promise<unknown>): void { kept = until; const over = (): void => { if (kept === until) kept = null; }; until.then(over, over); }
async function comes(src: string, how: How): Promise<HTMLImageElement> {
  // No page is held up for it by the shell: what a page cannot be seen without is said by `needs.ts`, which has its small copy stand there in time.
  const over = askFor(src, false), first = how !== undefined;
  try {
    if (how !== 'now' && kept !== null) await Promise.race([kept.catch(() => undefined), new Promise<void>((go) => goes.set(src, go))]);
    for (const wait of [...AGAIN, null]) {
      const im = new Image(); if (first) im.fetchPriority = 'high'; im.src = src;
      try { await im.decode(); here.set(src, im); hasLanded(src); for (const f of waits.get(src) ?? []) f(im); waits.delete(src); return im; } catch (e) { if (wait === null) throw e; await new Promise((done) => setTimeout(done, wait)); }
    }
    throw new Error(`no picture at ${src}`);
  } finally { over(); }
}
/** `first`: before all others that are on their way with it; `now`: however clear the line is kept, for a page waits for it. */
type How = 'first' | 'now' | undefined;
/** The picture at this address, unpacked. */
export function fetched(src: string, how?: How): Promise<HTMLImageElement> {
  let it = held.get(src); if (it === undefined) { held.set(src, (it = comes(src, how))); it.catch(() => held.delete(src)); } else if (how === 'now') goes.get(src)?.();
  return it;
}
/** It, if it is here already. */
export const isHere = (src: string): HTMLImageElement | null => here.get(src) ?? null;
/** Calls back as it comes, however often it was asked for until then. */
export const onHere = (src: string, f: (im: HTMLImageElement) => void): void => { const im = isHere(src); if (im !== null) f(im); else waits.set(src, [...(waits.get(src) ?? []), f]); };
