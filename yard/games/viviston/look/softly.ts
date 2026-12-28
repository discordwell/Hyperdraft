// A page goes up five seconds after the press at the latest, and nothing is missing on it then: what is still on its way stands there as its own small copy (`client/small.ts`), soft, dot for dot in its place (asked for so, 2026-12-24: after five seconds a fight was an
// empty sky, and half of her). The large ones are painted into those as they come: all that belongs together at once, she and her hands first, and the page grows sharp in a third of a second and nothing on it moves. Whoever draws one draws it sharp from then on.
import { sizeOf, smallComes, smallOf } from '../../../packages/shell/src/art/small.ts';
import { comesStill } from '../client/settled.ts';
import { fetched, isHere, onHere } from './fetched.ts';

/** A picture as it is to be had now, always as large as it is painted. */
export type Painting = HTMLImageElement | HTMLCanvasElement;

/** Those that are shown softly, and who is told as each grows sharp; what stands for them, and whose it is; and who waits for one. */
const soft = new Map<string, Set<() => void>>(), stands = new Map<string, HTMLCanvasElement>(), whose = new WeakMap<Painting, string>(), wait = new Map<string, Set<(im: Painting) => void>>();
function drawnIn(src: string, wide: number, high: number): HTMLCanvasElement | null {
  const small = smallOf(src); if (small === null) return null; const c = Object.assign(document.createElement('canvas'), { width: wide, height: high }), g = c.getContext('2d', { willReadFrequently: true })!; /* its dots are read for what is made out of it: out of a graphics card that takes long */
  g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, wide, high); return c;
}
function stand(src: string): HTMLCanvasElement | null {
  const size = sizeOf(src), c = size === null ? null : drawnIn(src, size.w, size.h); if (c === null) return null;
  stands.set(src, c); whose.set(c, src); return c;
}
/** What there is of it: itself, or what stands for it; null while neither may be shown. */
export const seen = (src: string): Painting | null => stands.get(src) ?? isHere(src) ?? (soft.has(src) ? stand(src) : null);
/** Whether its small copy stands for it. */
export const isSoft = (src: string): boolean => soft.has(src);
const addresses = new Map<string, string>();
/** The address of its small copy, in the very shape of the large one. */
export function softAddress(src: string): string | null {
  const had = addresses.get(src), size = sizeOf(src); if (had !== undefined || size === null) return had ?? null;
  const k = Math.min(1, 200 / size.w), is = drawnIn(src, Math.round(size.w * k), Math.round(size.h * k))?.toDataURL() ?? null; if (is !== null) addresses.set(src, is); return is;
}
/** It, as soon as it can be shown. */
export function painting(src: string, how?: 'first'): Promise<Painting> {
  const now = seen(src); if (now !== null) return Promise.resolve(now);
  return new Promise((done, fails) => { const all = wait.get(src) ?? new Set(); wait.set(src, all.add(done)); fetched(src, how).then(done, fails).finally(() => all.delete(done)); });
}
/** Calls back once this address is shown sharply; never where it is not shown softly. */
export const onSharp = (src: string, f: () => void): (() => void) => { const all = soft.get(src); all?.add(f); return () => void all?.delete(f); };
/** The same for a picture in hand, for what is made out of its dots. */
export const whenSharp = (im: Painting, f: () => void): void => { const src = whose.get(im); if (src !== undefined) onSharp(src, f); };
/** Settles once all of these are sharp; null: none of them stands softly. */
export function sharpened(all: readonly Painting[]): Promise<unknown> | null { const of = all.flatMap((im) => { const src = whose.get(im); return src !== undefined && soft.has(src) ? [src] : []; }); return of.length === 0 ? null : Promise.all(of.map((src) => new Promise<void>((done) => void onSharp(src, done)))); }

/** These are to be seen now, in the order in which they are to grow sharp, all of a group at once: what is not here yet stands there softly. `before`: what has the line first. */
export function soften(groups: readonly (readonly string[])[], before: Promise<unknown> | null = null): void {
  const late = groups.map((all) => all.filter((src) => seen(src) === null)).filter((all) => all.length > 0);
  for (const src of late.flat()) { soft.set(src, new Set()); void smallComes(src).then((is) => { const its = wait.get(src); /* its canvas is made for whoever wants it now; the rest when it is drawn */ if (is === null || its === undefined || its.size === 0) return; const im = seen(src)!; for (const f of its) f(im); wait.delete(src); }); }
  void (async () => { if (before !== null && late.length > 0) await before; for (const all of late) { await Promise.allSettled(all.map((src) => fetched(src, 'now'))); sharpens(all.filter((src) => isHere(src) !== null)); for (const src of all) if (isHere(src) === null) onHere(src, () => sharpens([src])); } })();
}
/** What is here and is to grow sharp: all that has gathered does so together. */
let ready: string[] = [], runs = false;
function sharpens(all: readonly string[]): void {
  ready.push(...all); if (runs) return; runs = true;
  void (async () => { while (ready.length > 0) { await still(); const now = ready; ready = []; await focus(now); } runs = false; })();
}
/** In the dark nobody sees it change. Else the picture of the page that lies over it meanwhile stands still: nothing may move there, no page that is just coming and no ship on its way onto it (filmed 2026-12-24: the ships of a fight came seconds late; and the chart stood there twice, once as large as she comes to it and once as it is). */
const isDark = (): boolean => document.body.dataset['dark'] !== undefined;
async function still(): Promise<void> { const { dataset } = document.documentElement; while (!isDark() && ('turnTo' in dataset || 'goesTo' in dataset || 'travels' in document.body.dataset || comesStill())) await new Promise((done) => setTimeout(done, 50)); }
/** In so many ms the page grows sharp (asked for so, 2026-12-24). */
const FOCUS = 330;
function paint(all: readonly string[]): void {
  const told = all.map((src) => { const c = stands.get(src), of = soft.get(src); soft.delete(src); if (c !== undefined) { const g = c.getContext('2d')!; g.clearRect(0, 0, c.width, c.height); g.drawImage(isHere(src)!, 0, 0, c.width, c.height); } return of; });
  for (const of of told) for (const f of of ?? []) f();
}
/** Paints them, and has the page as it was lie over it meanwhile, which goes. A browser without such pictures has them sharp at once, as has a page that nobody sees. */
async function focus(all: readonly string[]): Promise<void> {
  if (all.length === 0) return; const root = document.documentElement;
  if (isDark() || typeof document.startViewTransition !== 'function' || document.visibilityState === 'hidden') return paint(all);
  root.style.setProperty('--turn-ms', `${FOCUS}ms`);
  const t = document.startViewTransition(() => { root.style.setProperty('view-transition-name', 'none'); paint(all); });
  t.ready.catch(() => undefined); await t.finished.catch(() => undefined); if (!('turnTo' in root.dataset || 'goesTo' in root.dataset)) for (const v of ['--turn-ms', 'view-transition-name']) root.style.removeProperty(v);
}
