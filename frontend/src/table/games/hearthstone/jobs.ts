/** The paintings of the room itself, asked for by the board and, a little earlier, by the door. */
import { bake, type Job } from './bake';
import { layout, openings, type Layout } from './layout';

type Who = 'you' | 'foe';

/** Dots of the screen in a unit of the layout. */
export const dotsOf = (l: Layout) => Math.round(l.u * (typeof devicePixelRatio === 'number' ? Math.min(2, devicePixelRatio) : 1) * 100) / 100;

export const roomJob = (l: Layout): Job =>
  ({ what: 'room', w: l.W, h: l.H, k: l.phone ? Math.min(2, l.u * 1.6) : Math.min(1.25, l.u), openings: openings(l), table: l.table, phone: l.phone });
export const fieldJob = (l: Layout, whose: Who, k: number): Job =>
  ({ what: 'field', whose, w: l.half[whose].w, h: l.half[whose].h, k, rise: whose === 'foe' ? l.window.rise : 0, quarry: l.quarry });
export const kilnJob = (l: Layout, k: number): Job => ({ what: 'kiln', w: l.kiln.w, h: l.kiln.h, k });
export const discJob = (l: Layout, k: number): Job => ({ what: 'disc', w: Math.round((l.phone ? 96 : 164) * k) });

/** The room of a match in a window of this size, so that it stands when Play is pressed. */
export function warm(width: number, height: number) {
  const l = layout(width, height), k = dotsOf(l);
  for (const job of [roomJob(l), kilnJob(l, k), fieldJob(l, 'you', k), fieldJob(l, 'foe', k), discJob(l, k)]) void bake(job);
}
