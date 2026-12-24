// The one door by which every picture of this look comes: each address is asked for once and held from then on, so that the browser does not let go of it, and asked for again where the line fails.
// The shell hears of each that somebody waits for: nothing of a page further on is fetched beside it (asked for so, 2026-12-24: the ships of other fights had the line before those of this one).
import { askFor, hasLanded } from '../../../packages/shell/src/art/coming.ts';

/** After so many ms one that did not come is asked for again; after the last, only when somebody wants it anew. */
const AGAIN = [700, 2500, 6000] as const;
const held = new Map<string, Promise<HTMLImageElement>>(), here = new Map<string, HTMLImageElement>();
async function comes(src: string, first: boolean): Promise<HTMLImageElement> {
  const over = askFor(src);
  try {
    for (const wait of [...AGAIN, null]) {
      const im = new Image(); if (first) im.fetchPriority = 'high'; im.src = src;
      try { await im.decode(); here.set(src, im); hasLanded(src); return im; } catch (e) { if (wait === null) throw e; await new Promise((done) => setTimeout(done, wait)); }
    }
    throw new Error(`no picture at ${src}`);
  } finally { over(); }
}
/** The picture at this address, unpacked. `first`: before all others that are on their way with it. */
export function fetched(src: string, first = false): Promise<HTMLImageElement> { let it = held.get(src); if (it === undefined) { held.set(src, (it = comes(src, first))); it.catch(() => held.delete(src)); } return it; }
/** It, if it is here already. */
export const isHere = (src: string): HTMLImageElement | null => here.get(src) ?? null;
