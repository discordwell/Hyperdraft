// Whoever is aboard, seen at home in the drift (asked for so, 2026-12-23): who of them it is, and where on the page the picture of it is. No word is said of it.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Observation } from '../rules/observe.ts';
import { type Shot, atHome } from './people.ts';
import type { Sized } from './row.ts';
import { CARDS } from './scenes.ts';
import { ownKey } from '../client/keys.ts';

/** The cards, as if they were somebody. */
export const TABLE = 'cards';
export type Seen = { readonly people: readonly string[]; /** It is late in the run. */ readonly late: boolean; /** What the run has dealt for this stop. */ readonly deals: string; /** Who it was at the stop before. */ readonly before: string | null };
const cast = (of: string): number => { let n = 0x811c9dc5; for (let i = 0; i < of.length; i++) n = Math.imul(n ^ of.charCodeAt(i), 0x01000193); n ^= n >>> 15; return (Math.imul(n, 0x2c1b3c6d) >>> 0) / 2 ** 32; };
/** Who is seen: the cards when it is late and one of those who play is aboard, else one of them all as the run has it. Never the same twice running while there is another. */
export function whoIsHome({ people, late, deals, before }: Seen): string | null {
  const table = late && people.some((id) => (CARDS.who as readonly string[]).includes(id)), all = people.filter((id) => atHome(id) !== null), others = all.filter((id) => id !== before);
  if (table && (before !== TABLE || others.length === 0)) return TABLE; const from = others.length > 0 ? others : all; return from[Math.floor(cast(deals) * from.length)] ?? null;
}
export const shotAtHome = (who: string | null): Shot | null => (who === null ? null : who === TABLE ? CARDS.shot : atHome(who));

/** The third act, and the second half of the one before it: of its way, not of its stops. */
const isLate = ({ act, chart }: Observation): boolean => act >= 3 || (act === 2 && (chart.stops.find((s) => s.id === chart.at)?.x ?? 0) >= 0.5);
const KEY = ownKey('home');
type Kept = { readonly at: string; readonly who: string | null; readonly before: string | null };
const kept = (): Kept | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Kept | null; } catch { return null; } };
/** At this stop, whenever its page is opened. What the stop before had is kept in this browser; where it is not, only the same one may come twice. */
export function homeAt(obs: Observation): Shot | null {
  // The chart is dealt by the run's own dice, and no other run has a stop there.
  const { act, chart } = obs, stop = chart.stops.find((s) => s.id === chart.at), at = `${act} ${chart.at} ${stop?.x} ${stop?.y}`, was = kept(), before = was === null ? null : was.at === at ? was.before : was.who;
  const who = whoIsHome({ people: obs.people.map((p) => p.id), late: isLate(obs), deals: at, before });
  if (was?.at !== at || was.who !== who) try { localStorage.setItem(KEY, JSON.stringify({ at, who, before } satisfies Kept)); } catch { /* It may be the same one again. */ }
  return shotAtHome(who);
}

/** So wide is what is left for her and her hands, at the least, and so wide it has to be for them to be as large as on a page of their own. */
const LEAST = { desk: 660, phone: 420 } as const, FULL = { desk: 980, phone: 640 } as const, /* and no smaller than so much of that */ SMALL = 0.7;
/** The picture, whole, at the right edge of the page and as large as it can be there; and what she has beside it: a page of its own, so far down on this one. */
export function besideHome({ size: { w, h }, form }: Pick<DesignBox, 'size' | 'form'>, { size: [sw, sh] }: Shot, bar: number): { readonly picture: Sized; readonly page: Pick<DesignBox, 'size' | 'form'>; readonly down: number } {
  const at = form === 'phone' ? 'phone' : 'desk', wide = Math.min((h - bar) * (sw / sh), w - LEAST[at]), high = (wide * sh) / sw, free = w - wide, tall = h * Math.max(SMALL, Math.min(1, free / FULL[at]));
  return { picture: { x: w - wide / 2, y: (bar + h) / 2, w: wide, h: high }, page: { size: { w: free, h: tall }, ...(form === undefined ? {} : { form }) }, down: h - tall };
}
