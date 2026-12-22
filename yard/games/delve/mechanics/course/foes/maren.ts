// The Mason (2026-12-22): before his blow he pushes what stands on block 1 one block right, and all it touches with it,
// to the first empty block; then he sets a step, a stone, on block 1.

import type { Built } from "../../types.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What he can push: a thing of hers on the course, standing or flat, or a stone (no `thing`). */
type Piece = { readonly at: number; readonly width: number; readonly thing?: Built };

/** The pieces from block 1 on that touch, left to right, and whether an empty block is left to their right. */
function touching(x: FoeCtx): { readonly run: readonly Piece[]; readonly room: boolean } {
  const pieces: Piece[] = [
    ...x.c.built.filter((b) => b.at >= 0).map((b) => ({ at: b.at, width: b.width, thing: b })),
    ...Object.keys(x.c.stones ?? {}).map((block) => ({ at: Number(block), width: 1 })),
  ].sort((a, b) => a.at - b.at);
  const run: Piece[] = [];
  let end = 0;
  for (const p of pieces) {
    if (p.at !== end) break;
    run.push(p);
    end += p.width;
  }
  return { run, room: end < x.c.len };
}

function push(x: FoeCtx): void {
  const { run, room } = touching(x);
  // Right to left, so a thing moves into the block the one before it has left.
  for (const [i, { at, thing }] of [...run.entries()].reverse()) {
    const off = !room && i === run.length - 1;
    const on = thing === undefined ? { block: at } : { card: thing.uid };
    const foe = thing === undefined ? x.c.stones![at]! : null;
    if (foe !== null) delete x.c.stones![at];
    if (off) {
      if (thing === undefined) x.sign("throws", on);
      else x.throwDown(thing.uid);
      continue;
    }
    x.sign("pushes", on);
    if (thing !== undefined) thing.at++;
    else x.c.stones![at + 1] = foe!;
  }
}

export const maren: Foe = {
  says: () => "Each turn he sets a step on block 1 and pushes what stands there one block right.",
  more: [
    "Before his blow, what stands on block 1 moves one block right and pushes what touches it, and so on to the first empty block. With no empty block, the thing at the right end is thrown down, even one that lies flat.",
    "Then he sets his step, a stone, on block 1. A step still there on his next turn is pushed like the rest, and one pushed off the end is gone.",
    "A wide thing moves whole and a wall keeps its health. Things beside the course do not move. When he loses his move he pushes nothing.",
    "A card that digs, laid on block 1, breaks the step and stops the next push.",
  ],
  acts: (x) => {
    push(x);
    x.stone(0);
  },
};
