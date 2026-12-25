// A course that is a block shorter: what closes up over a block a foe has taken (holds.ts), or one she has burnt (Burn That
// Bridge, 2026-12-24). It stands apart from holds.ts, which the Work (work.ts) cannot import: that one reads the cards' ops,
// and the ops read the Work.

import type { CourseState } from "../../types.ts";
import { gapsOf, mark } from "../ops/marks.ts";
import { LEAST } from "../row.ts";
import { stepAside } from "./steps.ts";

/** The course has closed up over the block `gone`: what lay there is gone with it, and what lay right of it has come along. */
export function closeOver(c: CourseState, gone: number): void {
  const now = (block: number): readonly number[] => (block === gone ? [] : [block > gone ? block - 1 : block]);
  for (const kind of ["sand", "stones", "marks", "holes"] as const) {
    const on = c[kind];
    if (on !== undefined) c[kind] = Object.fromEntries(Object.entries(on).flatMap(([block, n]) => now(Number(block)).map((b) => [String(b), n])));
  }
  if (c.rime.at !== undefined) {
    const at = c.rime.at.flatMap(now);
    c.rime = { ...c.rime, n: c.rime.n - (c.rime.at.length - at.length), at };
  }
  if (c.shines !== undefined) c.shines = c.shines.flatMap(now);
}

/**
 * The course is a block shorter: everything right of `at` moves one to the left, with what lies on the blocks and a foe's
 * gas. A foe that has marked a block keeps the place it marked, and what stands there now is under it. Of one that lies
 * along the course, the piece over the block goes into the next, or into the one before the last.
 */
export function closeUp(c: CourseState, at: number): void {
  c.len -= 1;
  for (const b of c.built) if (b.at > at) b.at -= 1;
  closeOver(c, at);
  for (const me of Object.values(c.foes ?? {})) {
    if (me.gas !== undefined) me.gas = me.gas.flatMap((b) => (b === at ? [] : [b > at ? b - 1 : b]));
    if (me.pieces !== undefined && at < me.pieces.length) {
      const [over] = me.pieces.slice(at, at + 1), left = me.pieces.filter((_, b) => b !== at), next = Math.min(at, left.length - 1);
      me.pieces = left.map((n, b) => (b === next ? n + over! : n));
    }
  }
  if (gapsOf(c).length > 0) mark(c, { gaps: gapsOf(c).map((g) => (g.block > at ? { ...g, block: g.block - 1 } : g)) });
  stepAside(c, at);
}

/** The blocks that have burnt this turn, each once, the last first. */
export const burning = (c: CourseState): readonly number[] => [...new Set(gapsOf(c).flatMap((g) => (g.block < 0 ? [] : [g.block])))].sort((a, b) => b - a);

/**
 * What burnt in her turn is gone as her next one starts, before anything else in it (Burn That Bridge, 2026-12-24): the
 * course closes up over each block. Until then the gap is there, so the foes run into it, and every block keeps the number
 * her Work and the foes knew it by. Returns the blocks gone, each with the card that burnt it.
 */
export function closeGaps(c: CourseState): readonly { readonly card: number; readonly block: number }[] {
  const gone = burning(c).slice(0, Math.max(0, c.len - LEAST)).map((block) => ({ card: gapsOf(c).find((g) => g.block === block)!.card, block }));
  for (const { block } of gone) closeUp(c, block);
  if (gone.length > 0) {
    c.burntBlocks = (c.burntBlocks ?? 0) + gone.length;
    mark(c, { gaps: [] });
  }
  return gone;
}

/** The course as it will be once what has burnt is gone: `c` itself where nothing has. */
export function closedUp(c: CourseState): CourseState {
  if (gapsOf(c).length === 0) return c;
  const next = structuredClone(c);
  closeGaps(next);
  return next;
}
