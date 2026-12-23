/** The parts of the board that are the same in every match, for the size of this window. The door makes them ahead, so that a match
 *  opens on a finished board. */
import { bake, type Job } from './bake';
import { beds, layout, openings, type Layout } from './layout';
import { jobOf } from './Pane';

type Who = 'you' | 'foe';
const BEDS = 9; // stones a hearth holds, as the rules have it

/** Pixels of the screen in a unit. */
export const scaleOf = (l: Layout): number => Math.round(l.u * (typeof devicePixelRatio === 'number' ? Math.min(2, devicePixelRatio) : 1) * 100) / 100;

export const room = (l: Layout): Job =>
  ({ what: 'room', w: l.W, h: l.H, k: l.phone ? Math.min(2, l.u * 1.6) : Math.min(1.25, l.u), openings: openings(l), table: l.table, phone: l.phone });
export const field = (l: Layout, whose: Who, k: number): Job =>
  ({ what: 'field', whose, w: l.half[whose].w, h: l.half[whose].h, k, rise: whose === 'foe' ? l.window.rise : 0, quarry: l.quarry });
export const trough = (l: Layout, whose: Who, k: number, count = BEDS): Job =>
  ({ what: 'trough', whose, w: l.trough[whose].w, h: l.trough[whose].h, k, beds: beds(l.trough[whose], count), bed: l.trough[whose].bed });
export const kiln = (l: Layout, k: number): Job => ({ what: 'kiln', w: l.kiln.w, h: l.kiln.h, k });
export const disc = (l: Layout, k: number): Job => ({ what: 'disc', w: Math.round((l.phone ? 96 : 164) * k) });

/** `strip` is the height of the bar over the board; `heroes`: the paintings of the two who will stand in it. */
export function makeAhead(strip: number, heroes: Readonly<Record<Who, string | null | undefined>>): void {
  const l = layout(innerWidth, innerHeight - strip), k = scaleOf(l);
  for (const job of [room(l), field(l, 'you', k), field(l, 'foe', k), trough(l, 'you', k), trough(l, 'foe', k), kiln(l, k), disc(l, k)]) void bake(job, true);
  for (const who of ['you', 'foe'] as const) {
    const art = heroes[who];
    if (art) void bake(jobOf(art, 'hero', who === 'you' ? 'warm' : 'cool', k, [l.hero[who].w, l.hero[who].h]), true);
  }
}
