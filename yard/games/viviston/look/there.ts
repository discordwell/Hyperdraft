// A hand comes up only when its picture is there and can be drawn, and its number and all that is said of it come with it, never before it
// (asked for so, 2026-12-23: at the first dock of a run two collars stood empty over "4 Overdrive" and "3 Lure Magnet").
import type { RefObject } from 'react';
import { useEffect, useState } from 'react';
import type { InHand } from './hands.tsx';
import { holds, PLAIN } from './holds.ts';
import { type InPicture, slimOf, slims } from './slim.ts';

/** Held, so that the browser does not let go of them. */
const kept = new Map<string, HTMLImageElement>(), here = new Set<string>(), coming = new Map<string, Promise<void>>();
/** After so many ms it is asked for again, and after the last nobody waits for it any more. */
const AGAIN = [700, 2500, 6000] as const;
async function comes(src: string, low: boolean): Promise<void> {
  for (const wait of [...AGAIN, null]) {
    const im = Object.assign(new Image(), { fetchPriority: low ? 'low' : 'auto', src }); kept.set(src, im);
    if (await im.decode().then(() => true, () => false)) break; if (wait !== null) await new Promise((done) => setTimeout(done, wait));
  }
  here.add(src);
}
/** Sends for a picture once. `low`: behind all that a page is waiting for. */
export function sentFor(src: string, low = false): Promise<void> { let it = coming.get(src); if (it === undefined) coming.set(src, (it = comes(src, low))); return it; }

/** The picture itself, once it was sent for. */
export const imageOf = (src: string): HTMLImageElement | null => (here.has(src) ? (kept.get(src) ?? null) : null);

/** A picture, or one of a hand of hers: that is there only when its forearm is slender (asked for so, 2026-12-23). */
export type Picture = string | InPicture;
const srcOf = (p: Picture): string => (typeof p === 'string' ? p : p.src), isHere = (p: Picture): boolean => (typeof p === 'string' ? here.has(p) : slimOf(p) !== null);
export const brings = async (p: Picture): Promise<void> => { await sentFor(srcOf(p)); if (typeof p !== 'string') await slims(p, imageOf(p.src)!); };

/** Says of some of these pictures whether all of them are there, and draws the page again when one more is. */
export function useThere(all: readonly Picture[]): (some: readonly Picture[]) => boolean {
  const [, again] = useState(0), key = all.map(srcOf).join('|');
  useEffect(() => { let on = true; for (const p of new Map(all.map((q) => [srcOf(q), q])).values()) if (!isHere(p)) void brings(p).then(() => { if (on) again((n) => n + 1); }); return () => { on = false; }; }, [key]);
  return (some) => some.every(isHere);
}
/** So long the words of a page wait for its hands, and no longer, in ms (asked for so, 2026-12-23). */
const TOGETHER = 500;
/** Whether hands and words can come: all of these pictures are there, or the words have waited long enough. Once they have come they stay. */
export function useTogether(all: readonly Picture[]): boolean {
  const there = useThere(all)(all), [come, comes] = useState(there);
  useEffect(() => { if (come) return; if (there) return comes(true); const late = setTimeout(() => comes(true), TOGETHER); return () => clearTimeout(late); }, [there, come]);
  return come || there;
}
/** The pictures of a hand of hers with what is in it. */
export const picturesOf = ({ whole, src }: { readonly whole: InHand['whole']; readonly src?: string | null }): readonly Picture[] => (whole !== null ? [whole] : [PLAIN, holds(true), ...(src == null ? [] : [src])]);

/** One that has no address yet is still being made (`skins.tsx`); one that did not come at all keeps nobody waiting. */
const drawn = (im: HTMLImageElement): boolean => im.getAttribute('src') !== null && im.complete;
/** Whether every picture that is drawn in this element is there: from then on it stays so. */
export function useDrawn(host: RefObject<HTMLElement | null>): boolean {
  const [is, set] = useState(false);
  useEffect(() => {
    const el = host.current; if (is || el === null) return; let on = true;
    const all = (): readonly HTMLImageElement[] => [...el.querySelectorAll('img')];
    const look = (): void => { const ims = all(); if (ims.every(drawn)) void Promise.allSettled(ims.map((im) => im.decode())).then(() => { if (on && all().every(drawn)) set(true); }); };
    look(); el.addEventListener('load', look, true); el.addEventListener('error', look, true);
    return () => { on = false; el.removeEventListener('load', look, true); el.removeEventListener('error', look, true); };
  }, [is, host]);
  return is;
}
