// Her hands where nobody fights: at a dock, over a wreck field, where somebody calls, and as she crosses. On a body with uprights they stand on those as in the fight, dark cranes with a pale hand hanging from each, quiet, no two alike; on one without they lie folded along her back. Every page has them from here by one line (`atRest`), and draws none itself (asked for so, 2026-12-23).
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { her } from '../client/her-layer.tsx';
import { FLANK } from './flank.ts';

/** In lengths of hers: from one lying hand to the next, half a palm, how far behind its hand an arm grows out of her, and how far the middle one is from her middle. */
const APART = 0.1418, BACK = 0.1245, ASIDE = 0.0125;
export const PALM = 0.0217;
/** The first of them lies no nearer to her stern than this from her middle, and the last no nearer to her brow. */
const FIRST = -0.271, LAST = 0.335;
/** How a crane stands: how far its hand hangs beside its upright and how high over that, in lengths of hers, and how far the hand hangs down from its wrist, 0 to 1. `folded`: its forearm lies on its upper arm. */
type Stands = { readonly aside: number; readonly high: number; readonly slack: number; readonly folded?: true };
const CRANES: readonly Stands[] = [
  { aside: 0.094, high: 0.058, slack: 0.35 }, { aside: 0.07, high: 0.03, slack: 0.6, folded: true }, { aside: 0.108, high: 0.096, slack: 0 },
  { aside: 0.084, high: 0.036, slack: 0.85 }, { aside: 0.1, high: 0.08, slack: 0.15 }, { aside: 0.07, high: 0.03, slack: 0.6, folded: true },
];
/** The uprights her arms stand on, where she has them. */
const UPRIGHTS = FLANK.bays?.roots.above.length ?? null;
/** So many of her hands are seen where it does not matter how many she has: one for each upright. */
export const SEEN = UPRIGHTS ?? 7;

/** Her row of hands on a page: how many, and her middle and her length in the window. `high`: how much of their height there is room for over her back, 1 all of it. */
export type Row = { readonly many: number; readonly mid: number; readonly long: number; readonly high?: number };
/** A hand at rest, where its arm grows out of her, and which way out of her that is. */
export type Rest = { readonly palm: Spot; readonly root: Spot; readonly out: Spot; readonly slack: number; readonly folded: boolean };

/** Hand `i` of them, the first by her stern. Null where she is not seen. */
export function restsAt(i: number, { many, mid, long, high = 1 }: Row): Rest | null {
  if (long === 0) return null;
  if (UPRIGHTS !== null) {
    const root = her()?.place(`arm:${i}/${many}`) ?? null; if (root === null) return null;
    // With more of them than uprights the second on one hangs beside the first.
    const { aside, high: up, slack, folded = false } = CRANES[(i + Math.max(0, Math.floor((UPRIGHTS - many) / 2))) % CRANES.length]!; return { palm: { x: root.x + aside * long, y: root.y - up * high * long }, root: { x: root.x, y: root.y }, out: { x: 0, y: -1 }, slack, folded };
  }
  const step = Math.min(APART, (LAST - FIRST) / Math.max(1, many - 1)), first = Math.max(FIRST, ASIDE - ((many - 1) / 2) * step), x = mid + (first + i * step) * long;
  const on = her()?.under(x), root = her()?.under(x - BACK * long); if (on == null || root == null) return null;
  return { palm: { x, y: on.y - 0.1 * PALM * long }, root: { x: root.x, y: root.y }, out: { x: root.nx, y: root.ny }, slack: 0, folded: false };
}
/** How much an arm is the wrong one to be sent for being folded: one that stands goes first. In lengths of hers. */
export const unfolds = (rest: Rest | null): number => (rest?.folded === true ? 0.2 : 0);
/** The same as it is drawn, breathing; `t`: ms, null where nothing is to move. What it does goes over from this. */
export function atRest(id: string, i: number, row: Row, t: number | null): { readonly rest: Rest; readonly lies: Reach } | null {
  const rest = restsAt(i, row); if (rest === null) return null;
  return { rest, lies: { id, looks: 'palm', metal: false, root: rest.root, out: rest.out, tone: 0, palm: { x: rest.palm.x, y: rest.palm.y + (t === null ? 0 : 0.0011 * row.long * Math.sin(t / 900 + i * 1.7)) }, on: null, size: PALM * row.long, shut: 0, tremble: 0, tired: 0, limp: rest.folded ? 1 : 0, lit: 0, close: rest.slack } };
}
/** An arm on an upright stands where it is, whatever its hand reaches for; one of a body without them moves along her back. */
export const ROOTED = UPRIGHTS !== null;
