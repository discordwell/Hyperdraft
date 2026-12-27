// Whoever is aboard, seen at home in the drift (asked for so, 2026-12-23): who of them it is, and where on the page the picture of it is. No word is said of it.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Observation } from '../rules/observe.ts';
import { type Shot, atHome } from './people.ts';
import type { Sized } from './row.ts';
import { CARDS } from './scenes.ts';
import { freshest } from '../rules/fresh.ts';
import { ownKey } from '../client/keys.ts';

const cast = (of: string): number => { let n = 0x811c9dc5; for (let i = 0; i < of.length; i++) n = Math.imul(n ^ of.charCodeAt(i), 0x01000193); n ^= n >>> 15; return (Math.imul(n, 0x2c1b3c6d) >>> 0) / 2 ** 32; };
/** Every picture that may be seen now: those of whoever is aboard, and the cards, when it is late and one of those who play is there. */
function mayBe(people: readonly string[], late: boolean): readonly Shot[] {
  const own = people.flatMap((id) => atHome(id));
  return late && people.some((id) => (CARDS.who as readonly string[]).includes(id)) ? [...own, CARDS.shot] : own;
}

/** The third act, and the second half of the one before it: of its way, not of its stops. */
const isLate = ({ act, chart }: Observation): boolean => act >= 3 || (act === 2 && (chart.stops.find((s) => s.id === chart.at)?.x ?? 0) >= 0.5);
const KEY = ownKey('home');
/** The stop where the last one was seen, and every picture that this browser has shown, in all runs, the newest last (the owner, 2026-12-27: "I've seen the poker scene and the shower scene a lot"). A build before that day kept only the last one, by who it was of. */
type Kept = { readonly at: string; readonly seen: readonly string[] };
const kept = (): Kept => { try { const was = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Kept> | null; return { at: was?.seen === undefined ? '' : (was.at ?? ''), seen: was?.seen ?? [] }; } catch { return { at: '', seen: [] }; } };
/** At this stop, whenever its page is opened: one that was never seen, or the one that was the longest ago. Where the browser keeps nothing the dice alone choose. */
export function homeAt(obs: Observation): Shot | null {
  // The chart is dealt by the run's own dice, and no other run has a stop there.
  const { act, chart } = obs, stop = chart.stops.find((s) => s.id === chart.at), at = `${act} ${chart.at} ${stop?.x} ${stop?.y}`, was = kept(), all = mayBe(obs.people.map((p) => p.id), isLate(obs));
  const here = was.at === at ? all.find((x) => x.file === was.seen.at(-1)) : undefined; if (here !== undefined) return here;
  const from = freshest(all, was.seen, (x) => x.file), one = from[Math.floor(cast(at) * from.length)] ?? null;
  if (one !== null) try { localStorage.setItem(KEY, JSON.stringify({ at, seen: [...was.seen.filter((file) => file !== one.file), one.file] } satisfies Kept)); } catch { /* It may be the same one again. */ }
  return one;
}

/** So wide is what is left for her and her hands, at the least, and so wide it has to be for them to be as large as on a page of their own. */
const LEAST = { desk: 660, phone: 420 } as const, FULL = { desk: 980, phone: 640 } as const, /* and no smaller than so much of that */ SMALL = 0.7;
/** The picture, whole, at the right edge of the page and as large as it can be there; and what she has beside it: a page of its own, so far down on this one. */
export function besideHome({ size: { w, h }, form }: Pick<DesignBox, 'size' | 'form'>, { size: [sw, sh] }: Shot, bar: number): { readonly picture: Sized; readonly page: Pick<DesignBox, 'size' | 'form'>; readonly down: number } {
  const at = form === 'phone' ? 'phone' : 'desk', wide = Math.min((h - bar) * (sw / sh), w - LEAST[at]), high = (wide * sh) / sw, free = w - wide, tall = h * Math.max(SMALL, Math.min(1, free / FULL[at]));
  return { picture: { x: w - wide / 2, y: (bar + h) / 2, w: wide, h: high }, page: { size: { w: free, h: tall }, ...(form === undefined ? {} : { form }) }, down: h - tall };
}
