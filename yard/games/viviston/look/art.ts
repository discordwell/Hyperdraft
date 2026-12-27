// The pictures of the new look, each fetched once. The small ones are files as well: written into the script as text, 71 of them were a fifth of what comes before the title answers (measured 2026-12-24).
import { inked, styleA } from './dress.ts';
import { type Painting, painting } from './softly.ts';

const ART = import.meta.glob<string>('./art/*.webp', { query: '?url&no-inline', import: 'default', eager: true });
/** What there is, by name. */
export const NAMES: readonly string[] = Object.keys(ART).map((at) => at.slice('./art/'.length, -'.webp'.length)).filter((name) => !name.endsWith('.a'));
/** Its sister in the hand that is on trial (`dress.ts`). */
const sister = (name: string): string | undefined => (styleA ? ART[`./art/${name}.a.webp`] : undefined);
export const has = (name: string): boolean => ART[`./art/${name}.webp`] !== undefined || (inked && ART[`./art/${name}.ink.webp`] !== undefined);
const NAMED = new Map(Object.entries(ART).map(([at, src]) => [src, at.slice('./art/'.length, -'.webp'.length).replace(/\.a$/, '')]));
/** The name of the picture at this address. */
export const nameOf = (src: string): string | null => NAMED.get(src) ?? null;
/** In the ink dress NAME.ink.webp, if there is one, stands for NAME.webp wherever that is asked for: it has the same places, and may be finer. */
/** Whether there is a picture of this name. */
export const isThere = (name: string): boolean => ART[`./art/${name}.webp`] !== undefined;
export const url = (name: string): string => { const at = sister(name) ?? (inked ? ART[`./art/${name}.ink.webp`] : undefined) ?? ART[`./art/${name}.webp`]; if (at === undefined) throw new Error(`no picture of ${name}`); return at; };
export type { Painting };
/** It as soon as it can be shown: on a page that went up before it was here its small copy, into which it is painted then (`softly.ts`). */
export const picture = (name: string): Promise<Painting> => painting(url(name));
/** Before all others that are on their way with it. */
export const pictureFirst = (name: string): Promise<Painting> => painting(url(name), 'first');
export function layer(host: HTMLElement, first = false): readonly [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas'); c.className = 'hff-look'; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; if (first) host.prepend(c); else host.append(c); return [c, c.getContext('2d')!];
}
export const hash = (s: string): number => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
/** The line of her back on the page: how far down it is at this `x`, or null where she is not. She says so herself (her.ts). */
export type HerBack = { at(x: number): number | null; /** The line of her belly. */ belly(x: number): number | null; /** All of her as she lies now, her doors as they stand, without what one sees through between her flukes: a way to be filled "evenodd", in a measure of her own, `k` of the page, from `x`, `y` on. */ outline(): { readonly path: Path2D; readonly x: number; readonly y: number; readonly k: number } | null; /** Nearer to her stern than this no arm leaves her: there are her engines. */ from(): number; /** Her arms stand on uprights: none of them slides along her back. */ stands?: true; /** The arm that leaves her here stands on a bare post between two of her open bays, between the hinges of their leaves: it is no broader there (asked for so, 2026-12-23). */ post(x: number): boolean; /** Where along the page her posts are while her back is open, or opens: every arm over it stands on one, and none slides along behind her, for there is nothing there to hide it (asked for so, 2026-12-23). None where she is shut. `part`: from -0.5 to 0.5, so far aside of the middle of a post stands one of those that share it. */ posts(part: number): readonly number[]; /** The root nearest to this place, and which way an arm leaves her there. */ root(x: number, y: number): Root | null };
const nowhere = (): HerBack => ({ at: () => null, belly: () => null, outline: () => null, from: () => -Infinity, post: () => false, posts: () => [], root: () => null });
/** Of her as she stands on the pages of the run, the title and a fight. */
export const herBack: HerBack = nowhere();
/** What lies open over a page has one of her of its own (`client/opened.tsx`), in another place and of another size, and so a line of its own: with one for both, the arms of a fight came out under her as soon as "Your parts" had been opened once (reported 2026-12-26). */
const over = new WeakMap<Element, HerBack>();
/** The line of her that lies behind what is drawn in here. */
export function backOf(here: Element): HerBack { const on = here.closest('.hf-opened'); if (on === null) return herBack; let it = over.get(on); if (it === undefined) over.set(on, (it = nowhere())); return it; }
/** Where an arm of hers grows on the page: the middle of its foot, how broad that may be, the way out of her, and which of her roots it is. */
export type Root = { readonly x: number; readonly y: number; readonly wide: number; readonly out: { readonly x: number; readonly y: number }; readonly id: string };
export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
