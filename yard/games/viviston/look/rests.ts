// Her hands where nobody fights: at a dock, over a wreck field, where somebody calls, and as she crosses. They are where they are in a fight that have nothing to do, under her or folded over her back (`stand.ts`); where a page leaves no room under her they lie over her back. Every page has them from here by one line (`atRest`), and draws none itself (asked for so, 2026-12-23).
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { her } from '../client/her-layer.tsx';
import { FLANK } from './flank.ts';
import { craneAt, GIVES, palmOf, restOf } from './stand.ts';

/** In lengths of hers: from one lying hand to the next, half a palm, how far behind its hand an arm grows out of her, and how far the middle one is from her middle. */
const APART = 0.1418, BACK = 0.1245, ASIDE = 0.0125;
export const PALM = palmOf(1);
/** The first of them lies no nearer to her stern than this from her middle, and the last no nearer to her brow. */
const FIRST = -0.271, LAST = 0.335;
/** So much room there has to be under her for hands that hang there, in lengths of hers. */
const ROOM = 0.115;
/** Whether she is one whose arms come up from behind the line of her back. */
export const ROOTED = FLANK.bays !== undefined;
/** So many of her hands are seen where it does not matter how many she has. */
export const SEEN = ROOTED ? 5 : 7;

/** Her row of hands on a page: how many, and her middle and her length in the window. `high`: how much of their height there is room for over her back, 1 all of it. `cranes`: each of them stands up there on its post (asked for so, 2026-12-23). */
export type Row = { readonly many: number; readonly mid: number; readonly long: number; readonly high?: number; readonly cranes?: true; /** They stand over her back, whatever room is under her. */ readonly over?: true };
/** A hand at rest, where its arm grows out of her, and which way out of her that is. */
export type Rest = { readonly palm: Spot; readonly root: Spot; readonly out: Spot; readonly slack: number };

/** Hand `i` of them, the first by her stern. Null where she is not seen. */
export function restsAt(i: number, { many, mid, long, high = 1, cranes, over: up }: Row): Rest | null {
  if (long === 0) return null;
  if (ROOTED) {
    const over = her()?.place(`arm:${i}/${many}`) ?? null; if (over === null) return null;
    // All of them hang, or none: under her tail there is room on every page, and one hung there alone.
    const below = cranes !== true && up !== true ? Array.from({ length: many }, (_, n) => her()?.place(`under:${n}/${many}`) ?? null) : [], low = below.length > 0 && below.every((at) => at !== null && innerHeight - at.y > ROOM * long), root = low ? below[i]! : over, at = cranes === true ? craneAt(i, many) : restOf(low ? 'under' : 'back', many, innerHeight < 500); return { palm: { x: root.x + at.x * long, y: root.y + at.y * long }, root: { x: root.x, y: root.y }, out: { x: 0, y: low ? 1 : -1 }, slack: GIVES[i % GIVES.length]! };
  }
  const step = Math.min(APART, (LAST - FIRST) / Math.max(1, many - 1)), first = Math.max(FIRST, ASIDE - ((many - 1) / 2) * step), x = mid + (first + i * step) * long;
  const on = her()?.under(x), root = her()?.under(x - BACK * long); if (on == null || root == null) return null;
  return { palm: { x, y: on.y - 0.1 * PALM * long }, root: { x: root.x, y: root.y }, out: { x: root.nx, y: root.ny }, slack: 0 };
}
/** The same as it is drawn, breathing; `t`: ms, null where nothing is to move. What it does goes over from this. */
export function atRest(id: string, i: number, row: Row, t: number | null): { readonly rest: Rest; readonly lies: Reach } | null {
  const rest = restsAt(i, row); if (rest === null) return null;
  // One over her back comes up out of its post as the doors beside it stand.
  const up = t === null || rest.out.y > 0 ? 1 : (her()?.grown(rest.root.x) ?? 1), deep = rest.root.y + PALM * row.long; if (up <= 0) return null;
  return { rest, lies: { id, looks: 'palm', metal: false, root: rest.root, out: rest.out, tone: 0, palm: { x: rest.root.x + (rest.palm.x - rest.root.x) * up, y: deep + (rest.palm.y - deep) * up + (t === null ? 0 : 0.0011 * row.long * Math.sin(t / 900 + i * 1.7)) }, on: null, size: PALM * row.long, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, close: rest.slack } };
}
