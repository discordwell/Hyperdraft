// Family `blocks` (2026-12-24): the cards that leave something on a block of the course for the fight, or have it fall there
// each turn, and what a block with it does to the card laid on it. What lies there is the course's (types.ts `CourseState`:
// `marks`, `holes`, `shines`), it is kept by its block (../lies.ts), and the page has one place and one sign for all of it
// (client/on-block.tsx). A wide card over several counts the best of them once, as it does with sand.

import type { Built, CourseCardData, CourseState, CourseTuning, FoeRef, WorkPort } from "../../types.ts";
import { sizeAt, stepsAt } from "../tiers.ts";
import { timesWord, works } from "./counts.ts";
import { is } from "./family.ts";
import type { Family } from "./family.ts";

/** The most `on` holds on any of these blocks. */
const most = (on: { readonly [block: string]: number } | undefined, at: number, width: number): number => (on === undefined || at < 0 ? 0 : Math.max(0, ...Array.from({ length: width }, (_, i) => on[String(at + i)] ?? 0)));

/** The levels the marks on these blocks give a tool laid there (Smith's Mark), for ops/edges.ts `keptTiers`. */
export const marksOn = (c: CourseState, at: number, width: number): number => most(c.marks, at, width);

/** The hits a Look for Flaws standing has flaws left for: its level's number, less those it has given for (`Built.n`). */
const hitsLeft = (b: Built, data: (card: string) => CourseCardData): number => data(b.card).ops.reduce((n, op) => n + (op.op === "shine" ? Math.max(0, stepsAt(op.n, b.tier) - b.n) : 0), 0);

/** Each Look for Flaws standing that has flaws left. Each shows one block's (../lies.ts `flawsShow`), and the first of them pays for the next hit from any. */
export const flawsLeft = (c: CourseState, data: (card: string) => CourseCardData): readonly { readonly thing: Built; readonly hits: number }[] =>
  c.built.filter(works).flatMap((thing) => ((hits) => (hits > 0 ? [{ thing, hits }] : []))(hitsLeft(thing, data)));

/**
 * What a hit struck from these blocks gives its foe beside its own, once it has landed, one made outside the Work too (a
 * Bounce Back's): Drill the Line's Cracks, and from the flaw of Look for Flaws as many as the health it took (`lost`), as
 * Starter Crack counts them. With the last hit it is there for, the flaw is gone and the card goes to the discard pile.
 */
export function cracksFrom(c: CourseState, data: (card: string) => CourseCardData, port: Pick<WorkPort, "foes" | "status" | "blockGives" | "toppled" | "emit">, foe: FoeRef, from: { readonly card: number; readonly block: number; readonly width: number }, lost: number): void {
  if (!port.foes().includes(foe)) return;
  const at = c.shines?.find((b) => from.block <= b && b < from.block + from.width), flaw = at === undefined || lost <= 0 ? undefined : flawsLeft(c, data)[0];
  const n = most(c.holes, from.block, from.width) + (flaw === undefined ? 0 : lost);
  if (n <= 0) return;
  port.status(foe, "cracks", n, from.card);
  port.blockGives?.(from.card, foe, n);
  if (flaw === undefined) return;
  flaw.thing.n += 1;
  if (flaw.hits > 1) return;
  c.shines = c.shines!.filter((b) => b !== at);
  c.built.splice(c.built.indexOf(flaw.thing), 1);
  port.toppled(flaw.thing.uid);
  port.emit("wentOut", 1, { card: flaw.thing.uid, block: at! });
}

/** The Cracks each frozen block gives every foe as it thaws, for all that stands (Freeze and Thaw). */
export const thawGives = (c: CourseState, data: (card: string) => CourseCardData, t: CourseTuning): number => c.built.filter(works).reduce((n, b) => n + data(b.card).ops.reduce((m, op) => m + (op.op === "freeze" ? sizeAt(t, op.stacks, b.tier) : 0), 0), 0);

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`), and the share of her blocks it reads as holding a tool (ops/edges.ts `EDGE_SHARE`). */
const FOE_HP = 0.6;
const TOOL_SHARE = 0.5;
/** The turns a Crack is priced over at the leaf (status.ts `CRACK_TICKS`, written out: its import closes a cycle). */
const CRACK_TICKS = 3;

export const BLOCK_OPS: Family<"drill" | "marks" | "shine" | "freeze"> = {
  // Smith's Mark (2026-12-24; it gave every tool a level for each turn with a tool to its right): once the Work is done every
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
  // Look for Flaws (2026-12-24; it gave every foe Cracks for each light): while it stands, another block shows a flaw as
  // each of her turns starts (../lies.ts). The game picks the block and she lays the row for it, so it is seen from the
  // start of the turn and never before. It goes with the hit it was laid for: Cracks never fall, and a flaw for the whole
  // fight gave a hard hit's worth again each turn. These words as asked, 2026-12-24; a flaw and no light, which is a word
  // of its own here.
  shine: {
    part: "P-quarry",
    fields: { n: is.whole },
    fire: () => undefined,
    words: (op, s) => {
      const n = s.n(op.n);
      return `each turn another block shows a flaw. The first ${n === 1 ? "hit from there gives" : `${n} hits from there give`} as many Cracks`;
    },
    worth: (_op, _n, thing, r) => FOE_HP * hitsLeft(thing, r.data) * r.b.m * CRACK_TICKS * 0.5,
    scales: () => [],
    holds: true,
  },
  // Freeze and Thaw (2026-12-24; it gave every foe Cracks each turn): what she leaves empty pays, a turn late, and is shut in
  // between. The ice of a foe thaws the same way and gives the same. A block just thawed freezes no more in that Work, so
  // no block is shut two turns running, and two of these freeze it once and both give.
  freeze: {
    part: "P-quarry",
    fields: { stacks: is.size },
    fire: (op, x) => {
      const ice = x.c.rime, n = sizeAt(x.r.t, op.stacks, x.tier);
      x.later(() => {
        if (ice.n > 0) {
          if (x.c.rime.until === ice.until) x.c.rime = { n: 0, until: 0 };
          x.port.emit("thawed", ice.n, { card: x.s.uid });
          for (const foe of x.foes("every")) x.port.status(foe, "cracks", n * ice.n, x.s.uid);
        }
        const laid = new Set(x.slots.flatMap((s, b) => (s === null || s === undefined ? [] : Array.from({ length: s.width }, (_, i) => b + i))));
        x.port.freeze?.(Array.from({ length: x.c.len }, (_, b) => b).filter((b) => !laid.has(b) && ice.at?.includes(b) !== true), x.s.uid);
      });
    },
    words: (op, s) => `this fight, blocks you leave empty freeze. As they thaw next turn, each gives every foe ${s.n(op.stacks)} Cracks`,
    // A block left empty in each Work.
    worth: (op, _n, thing, r) => FOE_HP * sizeAt(r.t, op.stacks, thing.tier) * CRACK_TICKS * r.b.foes,
    scales: () => [],
  },
};
