/** The parts of the board that are the same in every match, for the size of this window. The door makes them ahead, so that a match
 *  opens on a finished board. */
import { bake, type Job } from './bake';
import { beds, layout, openings, type Layout } from './layout';
import { jobOf } from './Pane';
import kilnOf from './room/kiln.webp';
import tableOf from './room/table.webp';
import wallOf from './room/wall.webp';
import { sceneOf } from './scenes';

type Who = 'you' | 'foe';
const BEDS = 9; // stones a hearth holds, as the rules have it

/** Pixels of the screen in a unit. */
/** A phone on its side: the board of the desk, a third as large. */
export const aside = (l: Layout): boolean => !l.phone && l.u < 0.5;
export const scaleOf = (l: Layout): number => Math.round(l.u * (typeof devicePixelRatio === 'number' ? Math.min(2, devicePixelRatio) : 1) * 100) / 100;

/** What the room is made of, here and at the door. */
export const PAINTED = { wall: wallOf, boards: tableOf };
export const room = (l: Layout): Job =>
  ({ what: 'room', w: l.W, h: l.H, k: l.phone ? Math.min(2, l.u * 1.6) : Math.min(1.25, l.u), openings: openings(l), table: l.table, phone: l.phone, ...PAINTED });
/** `hero`: his painting, for the country behind the lattice. */
export const field = (l: Layout, whose: Who, k: number, hero: string | null | undefined): Job =>
  ({ what: 'field', whose, w: l.half[whose].w, h: l.half[whose].h, k, rise: whose === 'foe' ? l.window.rise : 0, quarry: l.quarry, scene: sceneOf(hero) });
export const trough = (l: Layout, whose: Who, k: number, count = BEDS): Job =>
  ({ what: 'trough', whose, w: l.trough[whose].w, h: l.trough[whose].h, k, beds: beds(l.trough[whose], count), bed: l.trough[whose].bed });
export const kiln = (l: Layout, k: number): Job => ({ what: 'kiln', w: l.kiln.w, h: l.kiln.h, k, art: kilnOf });
export const disc = (l: Layout, k: number): Job => ({ what: 'disc', w: Math.round((l.phone ? 96 : 164) * k) });

/** All that stands there before the first card does. `heroes`: the paintings of the two. */
export function standing(l: Layout, heroes: Readonly<Record<Who, string | null | undefined>>): Job[] {
  const k = scaleOf(l);
  return [
    room(l), field(l, 'you', k, heroes.you), field(l, 'foe', k, heroes.foe), trough(l, 'you', k), trough(l, 'foe', k), kiln(l, k), disc(l, k),
    ...(['you', 'foe'] as const).flatMap((who) => heroes[who] ? [jobOf(heroes[who]!, 'hero', who === 'you' ? 'warm' : 'cool', k, [l.hero[who].w, l.hero[who].h])] : []),
  ];
}
/** `strip` is the height of the bar over the board. */
export function makeAhead(strip: number, heroes: Parameters<typeof standing>[1]): void {
  for (const job of standing(layout(innerWidth, innerHeight - strip), heroes)) void bake(job, true);
}
