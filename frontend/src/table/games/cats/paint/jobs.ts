/** Every picture the board asks for, by what it is. */
import type { Layout } from '../layout';
import { paintCat, paintFace, type Face, type Mood } from './cat';
import type { PoseName } from './poses';
import { paintMark } from './marks';
import { paintCurtain, paintHedge, paintLap, paintRoom } from './room';
import { paintBowl, paintSign, type Sign } from './signs';
import type { Sheet } from './tools';

export type Job =
  | { what: 'cat'; key: string; pose: PoseName; mood: Mood; px: number }
  | { what: 'face'; key: string; pose: PoseName; face: Face; px: number }
  | { what: 'room' | 'hedge' | 'lap'; at: Layout; px: number }
  | { what: 'curtain'; w: number; h: number; px: number; flip: boolean }
  | { what: 'bowl'; fill: number; sick: boolean; px: number }
  | { what: 'sign'; name: Sign; px: number; n?: number }
  | { what: 'mark'; of: string; px: number };

/** The sheets of a picture; all but a cat have only `body`. */
export type Sheets<T = Sheet> = Record<string, T>;

export function paint(job: Job): Sheets {
  switch (job.what) {
    case 'cat': {
      const { tail, body, open, shut } = paintCat(job.key, job.pose, job.px, job.mood);
      return { tail, body, open, ...(shut === open ? {} : { shut }) };
    }
    case 'face': return { body: paintFace(job.key, job.pose, job.px, job.face) };
    case 'room': return { body: paintRoom(job.at, job.px) };
    case 'hedge': return { body: paintHedge(job.at, job.px) };
    case 'lap': return { body: paintLap(job.at, job.px) };
    case 'curtain': return { body: paintCurtain(job.w, job.h, job.px, job.flip) };
    case 'bowl': return { body: paintBowl(job.px, job.fill, job.sick) };
    case 'sign': return { body: paintSign(job.name, job.px, job.n) };
    case 'mark': return { body: paintMark(job.of, job.px) };
  }
}
