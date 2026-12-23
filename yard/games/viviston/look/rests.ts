// Her hands where nobody fights: at a dock, over a wreck field, where somebody calls, and as she crosses. On a body with open bays they stand on her ribs as in the fight, dark cranes, and from each a pale hand hangs straight down over the bay beside its rib, no two as high; on one without they lie folded along her back. Every page has them from here by one line (`atRest`), and draws none itself (asked for so, 2026-12-23).
import type { Reach, Spot } from '../client/fight/arms-types.ts';
import { her } from '../client/her-layer.tsx';
import { FLANK } from './flank.ts';

/** In lengths of hers: from one lying hand to the next, half a palm, how far behind its hand an arm grows out of her, and how far the middle one is from her middle. */
const APART = 0.1418, BACK = 0.1245, ASIDE = 0.0125;
export const PALM = 0.0217;
/** The first of them lies no nearer to her stern than this from her middle, and the last no nearer to her brow. */
const FIRST = -0.271, LAST = 0.335;
/** How high over the line of her back each hand hangs, in lengths of hers, and how much it leans on from straight down, 0 to 1. */
const CRANES = [{ high: 0.058, slack: 0.5 }, { high: 0.038, slack: 1 }, { high: 0.082, slack: 0 }, { high: 0.046, slack: 0.8 }, { high: 0.068, slack: 0.25 }] as const;
/** And so far over her lower rim the palm of one that reaches up from there. */
const UP = 0.003;
/** So many ribs her arms stand on, where she has them. */
const RIBS = FLANK.bays?.roots.above.length ?? null;
/** So many of her hands are seen where it does not matter how many she has: one for each rib. */
export const SEEN = RIBS ?? 7;

/** Her row of hands on a page: how many, and her middle and her length in the window. `high`: how much of their height there is room for over her back, 1 all of it. */
export type Row = { readonly many: number; readonly mid: number; readonly long: number; readonly high?: number };
/** A hand at rest, where its arm grows out of her, and which way out of her that is. */
export type Rest = { readonly palm: Spot; readonly root: Spot; readonly out: Spot; readonly slack: number };

/** Hand `i` of them, the first by her stern. Null where she is not seen. */
export function restsAt(i: number, { many, mid, long, high = 1 }: Row): Rest | null {
  if (long === 0) return null;
  if (RIBS !== null) {
    const root = her()?.place(`arm:${i}/${many}`) ?? null, over = her()?.place(`hand:${i}/${many}`) ?? null, back = her()?.under(mid) ?? null; if (root === null || over === null || back === null) return null;
    const { high: up, slack } = CRANES[(i + Math.max(0, Math.floor((RIBS - many) / 2))) % CRANES.length]!, below = i >= RIBS && root.y > back.y + 0.05 * long; return { palm: { x: over.x, y: over.y - (below ? UP : up * high) * long }, root: { x: root.x, y: root.y }, out: { x: 0, y: below ? 1 : -1 }, slack };
  }
  const step = Math.min(APART, (LAST - FIRST) / Math.max(1, many - 1)), first = Math.max(FIRST, ASIDE - ((many - 1) / 2) * step), x = mid + (first + i * step) * long;
  const on = her()?.under(x), root = her()?.under(x - BACK * long); if (on == null || root == null) return null;
  return { palm: { x, y: on.y - 0.1 * PALM * long }, root: { x: root.x, y: root.y }, out: { x: root.nx, y: root.ny }, slack: 0 };
}
/** The same as it is drawn, breathing; `t`: ms, null where nothing is to move. What it does goes over from this. */
export function atRest(id: string, i: number, row: Row, t: number | null): { readonly rest: Rest; readonly lies: Reach } | null {
  const rest = restsAt(i, row); if (rest === null) return null;
  return { rest, lies: { id, looks: 'palm', metal: false, root: rest.root, out: rest.out, tone: 0, palm: { x: rest.palm.x, y: rest.palm.y + (t === null ? 0 : 0.0011 * row.long * Math.sin(t / 900 + i * 1.7)) }, on: null, size: PALM * row.long, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0, close: rest.slack } };
}
/** An arm on a rib stands where it is, whatever its hand reaches for; one of a body without them moves along her back. */
export const ROOTED = RIBS !== null;
