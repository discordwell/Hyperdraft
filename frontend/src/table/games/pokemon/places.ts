import { useEffect, useState } from 'react';

/** The paintings behind the last page, wide and for a phone held upright. One that is not there yet leaves the drawn hall. */
const PAINTED = import.meta.glob<string>('./end/*.webp', { eager: true, query: '?url', import: 'default' });
export type Mood = 'won' | 'lost' | 'none';
export const endPlace = (mood: Mood, tall: boolean): string | undefined => PAINTED[`./end/${mood === 'none' ? 'lost' : mood}-${tall ? 'tall' : 'wide'}.webp`];

/** A phone held upright, where the tall ones hang. */
export const onPhone = (): boolean => typeof matchMedia === 'function' && matchMedia('(max-width: 700px)').matches;

/** A phone held sideways: every band of the board has its use there (the plan in pokemon.css), and what a question says stands in the strip. */
export const onSide = (): boolean => typeof matchMedia === 'function' && matchMedia('(min-width: 701px) and (max-height: 500px)').matches;

/** Fetched while the last Prize cards are still to be taken: it stands there with the page. */
const asked = new Set<string>();
export function endPlacesAhead(): void {
  if (typeof Image === 'undefined' || typeof matchMedia !== 'function') return;
  const tall = onPhone();
  for (const mood of ['won', 'lost'] as const) {
    const at = endPlace(mood, tall);
    if (at && !asked.has(at)) { asked.add(at); new Image().src = at; }
  }
}

/** The painted ground of a Stadium, wide and for a phone held upright. */
const GROUNDS = import.meta.glob<string>('./ground/*.webp', { eager: true, query: '?url', import: 'default' });
const NAMES: Readonly<Record<string, string>> = { '': 'meadow', Artazon: 'village', 'Festival Grounds': 'festival', 'Battle Cage': 'hall' };
/** As narrow as the tall ones are; on a wider one they would leave the sides bare. */
const narrow = (): boolean => typeof matchMedia === 'function' && matchMedia('(max-width: 700px) and (max-aspect-ratio: 11/20)').matches;
export const groundOf = (stadium: string): { at: string; tall: boolean } | undefined => {
  const tall = narrow(), at = GROUNDS[`./ground/${NAMES[stadium]}-${tall ? 'tall' : 'wide'}.webp`];
  return at ? { at, tall } : undefined;
};
const here = new Map<string, Promise<void>>(), READY = new Set<string>();
export const isHere = (at: string): boolean => READY.has(at);
/** Resolves once it can be shown without a blink. */
export function fetched(at: string): Promise<void> {
  if (typeof Image === 'undefined') return new Promise(() => {});
  if (!here.has(at)) {
    const img = new Image();
    img.src = at;
    here.set(at, (typeof img.decode === 'function' ? img.decode() : new Promise<void>((ok) => { img.onload = () => ok(); })).then(() => { READY.add(at); }, () => { here.delete(at); }));
  }
  return here.get(at)!;
}
/** All three, while the first cards are looked at: any of them may come with the next card. */
export const groundsAhead = (): void => { for (const name of Object.keys(NAMES)) { const one = groundOf(name); if (one) void fetched(one.at); } };
{ const meadow = typeof matchMedia === 'function' ? groundOf('') : undefined; if (meadow) void fetched(meadow.at); } // the door and every match begin there

/** The painting of a place, once it is there; until then, and for a place that has none, the drawing. */
export function usePainted(name: string): ReturnType<typeof groundOf> {
  const [one] = useState(() => groundOf(name)), [, tick] = useState(0), there = !!one && isHere(one.at);
  useEffect(() => {
    if (!one || there) return undefined;
    let on = true;
    void fetched(one.at).then(() => { if (on) tick((n) => n + 1); });
    return () => { on = false; };
  }, [one, there]);
  return there ? one : undefined;
}
