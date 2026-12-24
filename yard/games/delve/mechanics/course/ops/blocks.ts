// Family `blocks` (2026-12-24): the cards that leave something on a block of the course for the fight, or have it fall there
// each turn, and what a block with it does to the card laid on it. What lies there is the course's (types.ts `CourseState`:
// `marks`, `holes`), it is kept by its block (../lies.ts), and the page has one place and one sign for all of it
// (client/on-block.tsx). A wide card over several counts the best of them once, as it does with sand.

import type { CourseState, FoeRef, WorkPort } from "../../types.ts";
import { sizeAt, stepsAt } from "../tiers.ts";
import { timesWord } from "./counts.ts";
import { is } from "./family.ts";
import type { Family } from "./family.ts";

/** The most `on` holds on any of these blocks. */
const most = (on: { readonly [block: string]: number } | undefined, at: number, width: number): number => (on === undefined || at < 0 ? 0 : Math.max(0, ...Array.from({ length: width }, (_, i) => on[String(at + i)] ?? 0)));

/** The levels the marks on these blocks give a tool laid there (Keld's Mark), for ops/edges.ts `keptTiers`. */
export const marksOn = (c: CourseState, at: number, width: number): number => most(c.marks, at, width);

/** What a hit struck from these blocks gives its foe beside its own, once it has landed, one made outside the Work too (a Bounce Back's): Drill the Line's Cracks. */
export function cracksFrom(c: CourseState, port: Pick<WorkPort, "foes" | "status" | "blockGives">, foe: FoeRef, from: { readonly card: number; readonly block: number; readonly width: number }): void {
  const n = most(c.holes, from.block, from.width);
  if (n <= 0 || !port.foes().includes(foe)) return;
  port.status(foe, "cracks", n, from.card);
  port.blockGives?.(from.card, foe, n);
}

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`), and the share of her blocks it reads as holding a tool (ops/edges.ts `EDGE_SHARE`). */
const FOE_HP = 0.6;
const TOOL_SHARE = 0.5;

export const BLOCK_OPS: Family<"drill" | "marks"> = {
  // Keld's Mark (2026-12-24; it gave every tool a level for each turn with a tool to its right): once the Work is done every
  // tool laid in it leaves its mark on each block it lay on, left and right of the card in the Work it is laid too. A tool
  // that counts as two leaves two.
  marks: {
    part: "P-quarry",
    fields: { n: is.whole },
    fire: (op, x) => {
      x.later(() => {
        const n = stepsAt(op.n, x.s.tier), marks: { [block: string]: number } = { ...x.c.marks };
        let made = 0;
        x.slots.forEach((s, b) => {
          const tools = s === null || s === undefined ? 0 : x.edges[b]!;
          for (let i = b; tools > 0 && i < b + s!.width; i++) marks[String(i)] = (marks[String(i)] ?? 0) + n * tools;
          made += tools;
        });
        if (made === 0) return;
        x.c.marks = marks;
        x.port.emit("toolsMarked", n * made, { card: x.s.uid });
      });
    },
    words: (op, s) => {
      const n = s.n(op.n);
      return `this fight, each tool you lay marks its block${n === 1 ? "" : ` ${timesWord(n)}`}. Tools there gain a level per mark`;
    },
    worth: (op, _n, thing, r) => FOE_HP * stepsAt(op.n, thing.tier) * r.b.step * TOOL_SHARE * r.c.len,
    scales: () => [],
  },
  // Drill the Line (2026-12-24; it gave every foe Cracks for each tool laid): it drills the block it lies on, and is off it
  // after the Work, so the block is hers to choose. A block drilled again gives what both give.
  drill: {
    part: "P-quarry",
    fields: { stacks: is.size },
    fire: (op, x) => {
      const n = sizeAt(x.r.t, op.stacks, x.tier), holes = (x.c.holes ??= {});
      for (let b = Math.max(0, x.b); b <= x.end; b++) holes[String(b)] = (holes[String(b)] ?? 0) + n;
      if (x.b >= 0) x.port.emit("drilled", n, { card: x.s.uid, block: x.b });
    },
    words: (op, s) => `this fight, each hit from this block also gives ${s.n(op.stacks)} Cracks`,
    // A move: what it leaves is priced on the block (value.ts `blocksWorth`).
    worth: () => 0,
    scales: () => [],
  },
};
