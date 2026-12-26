// A hand comes up only when its picture is there and can be drawn, and its number and all that is said of it come with it, never before it
// (asked for so, 2026-12-23: at the first dock of a run two collars stood empty over "4 Overdrive" and "3 Lure Magnet").
import type { RefObject } from 'react';
import { useEffect, useState } from 'react';
import { fetched, isHere } from './fetched.ts';
import type { InHand } from './hands.tsx';
import { holds, PLAIN } from './holds.ts';
import { type InPicture, slimOf, slims } from './slim.ts';

/** Those that did not come, however often they were asked for: nobody waits for them any more. */
const lost = new Set<string>();
/** Settles when a picture is here, or will not come. */
export const sentFor = (src: string): Promise<void> => fetched(src).then(() => void lost.delete(src), () => void lost.add(src));

/** A picture, or one of a hand of hers: that is there only when its forearm is slender (asked for so, 2026-12-23). */
export type Picture = string | InPicture;
const srcOf = (p: Picture): string => (typeof p === 'string' ? p : p.src), isThere = (p: Picture): boolean => (typeof p === 'string' ? isHere(p) !== null || lost.has(p) : slimOf(p) !== null);
export const brings = async (p: Picture): Promise<void> => { await sentFor(srcOf(p)); if (typeof p !== 'string') await slims(p, /* one that did not come is not slender either, and keeps nobody waiting */ isHere(p.src) ?? new Image()); };

/** Says of some of these pictures whether all of them are there, and draws the page again when one more is. */
export function useThere(all: readonly Picture[]): (some: readonly Picture[]) => boolean {
  const [, again] = useState(0), key = all.map(srcOf).join('|');
  useEffect(() => { let on = true; for (const p of new Map(all.map((q) => [srcOf(q), q])).values()) if (!isThere(p)) void brings(p).then(() => { if (on) again((n) => n + 1); }); return () => { on = false; }; }, [key]);
  return (some) => some.every(isThere);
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
