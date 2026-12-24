/**
 * Where the page stands while the wiki lies over it: a step back between the frame's rail and its line, or small in the rail,
 * where a press leads back to it. The frame has two forms, for a window and for a phone held sideways. A phone held upright
 * is ours (`dress.css`, `data-tall`): its rail lies along the foot, so that two cards stand beside each other.
 */
import { ROOM, holeOf, stoodBack } from '../../../yard/packages/shell/src/wiki/room';

export interface Room {
  w: number;
  h: number;
  form: 'desk' | 'phone';
  tall: boolean;
}

/** How high the rail is along the foot of an upright phone, and how wide the page stands in it. `dress.css` has the first as `--rail`. */
export const FOOT = { h: 66, w: 27, x: 9, y: 4 } as const;

export function roomNow(w = window.innerWidth, h = window.innerHeight): Room {
  const form = w < 760 || h < 480 ? 'phone' : 'desk';
  return { w, h, form, tall: form === 'phone' && h > w };
}

/** The page's place, and how large it is drawn (`k`). */
export function stands(how: 'table' | 'rail', room: Room): { x: number; y: number; k: number } {
  const { w, h, form, tall } = room;
  if (!tall) return stoodBack(how, { w, h }, form);
  if (how === 'rail') return { x: FOOT.x, y: h - FOOT.h + FOOT.y, k: FOOT.w / w };
  const { line, pad } = ROOM.phone, high = h - line - FOOT.h, k = Math.min((w - 2 * pad) / w, (high - pad) / h);
  return { x: (w - w * k) / 2, y: line, k };
}

/** How high the hole is that the page stands in on the rail. */
export const hole = ({ w, h, form, tall }: Room): number => (tall ? Math.round((FOOT.w * h) / w) : holeOf({ w, h }, form));
