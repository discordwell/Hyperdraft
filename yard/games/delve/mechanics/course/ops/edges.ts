// Family `edges` (A3 r1; part P-edge): the smith's ops (synthesis 12.2 S15) and the one read the Work makes of the edges
// Temper counts. Temper's own op (`edgeTier`) and its switches stay in work.ts, standing.ts and tuning.ts, P-roads's (B1;
// LN167 R1). `forgeStep` (types.ts `CourseCardData`) is read at the forge.
//
// A4 r2 (2026-12-18; LN445, LN449, LN450, LN451, LN456): no card marks an edge any more. The smith's cards count and lift
// what stands on the row, each in a way the forecast shows, since the forecast is the Work itself (forecast.ts):
//   - Temper, Edge on Edge and Bellows Chain count the edges laid (`countedEdge`: every edge, as `temperBar` decides);
//   - Draw the Edge doubles the next card when it is an edge (`twiceIf`);
//   - the Anvil lifts the edges to its right for as long as it stands (`liftEdges`);
//   - Hone, Keld's Mark and Keld's Heirloom give tiers kept for the rest of the fight (`tierKeep`: the next card, every
//     edge to the Mark's right, the Heirloom itself after each fire).

// This file imports nothing that reads the pack (data.ts, words.ts, scales.ts, ops/index.ts): work.ts imports it first,
// and a cycle through the registry would read this family before it is defined.

import type { Count, CourseCardData, CourseTuning, LaidCard, Tier } from "../../types.ts";
import { TIER_NAMES } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import { stepsAt } from "../tiers.ts";
import { counted } from "../standing.ts";
import { countWords } from "./counts.ts";
import { is } from "./family.ts";
import type { Family, WorkCtx } from "./family.ts";

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`, the chassis's `EVAL_WEIGHTS.enemyHp`). */
const FOE_HP = 0.6;

/**
 * The share of the blocks to a thing's right that the leaf prices as holding an edge: the starter is five edges of ten
 * cards (kinds.ts `STARTER`), so half.
 */
const EDGE_SHARE = 0.5;

/** The blocks after a thing's last block that an op reaching "next" finds, at the leaf: one, or none on the last block. */
const nextAtLeaf = (at: number, width: number, len: number): number => (at < 0 ? 0 : Math.min(1, Math.max(0, len - (at + width))));

/** The blocks to a thing's right at the leaf (value.ts `reached` "right"); none beside the course. */
const rightAtLeaf = (at: number, width: number, len: number): number => (at < 0 ? 0 : Math.max(0, len - (at + width)));

/** Whether the card in block `b` is an edge laid or standing there this Work. */
const edgeAt = (x: WorkCtx, b: number): boolean => x.slots[b]?.data.kind === "edge";

/**
 * Whether a card is an edge Temper counts, outside a Work (the first hand's deal, the leaf, the page): standing.ts
 * `counted` at its instance tier.
 */
export function countedCard(cd: CourseCardData, tier: Tier, t: CourseTuning, starterTier: Tier, seamMetal: Tier): boolean {
  return counted({ kind: cd.kind, tier }, t, starterTier, seamMetal);
}

/** Whether a laid card is an edge Temper counts in this Work (Temper's, Edge on Edge's and Bellows Chain's count). */
export function countedEdge(x: WorkCtx, l: LaidCard): boolean {
  return counted({ kind: l.data.kind, tier: l.tier }, x.r.t, x.r.starterTier, x.c.seam.metal);
}

/**
 * The tiers a card keeps for the fight (`tierKeep`: Hone, Keld's Mark, Keld's Heirloom; `CourseState.kept`), which the
 * Work adds to the tier it fires at (work.ts), in every Work of the fight it is laid or stands in.
 */
export function keptTiers(x: WorkCtx, s: { readonly uid: number }): number {
  return x.c.kept?.[String(s.uid)] ?? 0;
}

/** The bar an edge's metal clears to count, as a card says it (standing.ts `counted` under `temperBar`); none under "every". */
const barWords = (t: CourseTuning, starter: Tier): string =>
  t.temperBar === "every" ? "" : t.temperBar === "place" ? "as hard as the seam here or harder" : `of ${TIER_NAMES[starter + 1] ?? "a metal past the starter's"} or better`;

/** The edges Temper counts as the measure reads them (scales.ts `SCALES.edges`; test/pool/edge.test.ts holds the two equal). */
const EDGES_SCALE: ScaleWord = "course:edges laid this Work";

/** What a count an op of this family reads grows with: the edges, the one count its cards read. */
const scaleOf = (count: Count): readonly ScaleWord[] => (count === "edges" ? [EDGES_SCALE] : []);

/** The words of the count an op reads after "for each": the edges as this family says them, the rest as counts.ts says them. */
const perWords = (count: Parameters<typeof countWords>[0]): string => (count === "edges" ? "edge you lay this Work" : countWords(count));

const SMALL = ["no", "one", "two", "three", "four", "five", "six"] as const;
const tiersWord = (n: number): string => (n === 1 ? "a tier" : `${SMALL[n] ?? String(n)} tiers`);

/**
 * What Temper counts, as the rules say it (rule course.temper-row, course/index.ts; the page's keyword for an edge):
 * every edge, or under another `temperBar` the edges of a metal that clears the bar. Null under "every", where the word
 * "edge" says it all.
 */
export function edgeBarWords(t: CourseTuning, starter: Tier): string | null {
  return t.temperBar === "every" ? null : `Temper counts only the edges ${barWords(t, starter)}`;
}

export const EDGE_OPS: Family<"liftEdges" | "tierKeep" | "timesPer" | "twiceIf"> = {
  // The Anvil (A4 r2, LN456: a plain act in place of working an edge): while it stands, every edge to its right fires
  // `n` tiers higher. A stone lifts every card; the Anvil lifts only edges, and more.
  liftEdges: {
    part: "P-edge",
    fields: { at: is.word("right"), n: is.whole },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) if (edgeAt(x, b)) x.w.gain[b]! += stepsAt(op.n, x.s.tier);
    },
    words: (op, s) => `every edge to its right fires ${tiersWord(s.n(op.n))} higher`,
    worth: (op, _n, thing, r) => FOE_HP * stepsAt(op.n, thing.tier) * r.b.step * EDGE_SHARE * rightAtLeaf(thing.at, thing.width, r.c.len),
    scales: () => [],
  },
  // Hone (S15, cap 7): the next card fires `n` tiers higher for the rest of the fight. A4 r2 (LN456): Keld's Mark gives
  // every edge to its right the same (`at` "right", `edges`), and Keld's Heirloom gives itself one after each fire
  // (`at` "self"). Its tiers add each time it fires, with no top.
  tierKeep: {
    part: "P-edge",
    fields: { at: is.oneOf(["next", "right", "self"]), n: is.whole, edges: is.opt((v) => v === true) },
    fire: (op, x) => {
      const n = stepsAt(op.n, x.s.tier);
      const kept = (x.c.kept ??= {});
      const keep = (uid: number, b: number): void => {
        kept[String(uid)] = (kept[String(uid)] ?? 0) + n;
        x.port.emit("kept", n, { card: uid, block: b });
      };
      if (op.at === "self") return keep(x.s.uid, x.b);
      for (const b of x.reach(op.at, x.end)) {
        const s = x.slots[b];
        if (s === null || s === undefined || (op.edges === true && s.data.kind !== "edge")) continue;
        keep(s.uid, b);
      }
    },
    words: (op, s) =>
      op.at === "self"
        ? `each time it fires, it fires ${tiersWord(s.n(op.n))} higher for the rest of the fight`
        : `${op.at === "next" ? "the next card" : op.edges === true ? "every edge to its right" : "every card to its right"} fires ${tiersWord(s.n(op.n))} higher for the rest of the fight`,
    // As `tier` is priced at the leaf (value.ts `opYield`): its tiers on the blocks it reaches, at one Work; on itself,
    // one tier at the next fire.
    worth: (op, _n, thing, r) =>
 FOE_HP * stepsAt(op.n, thing.tier) * r.b.step * (op.at === "self" ? 1 : op.at === "next" ? nextAtLeaf(thing.at, thing.width, r.c.len) : (op.edges === true ? EDGE_SHARE : 1) * rightAtLeaf(thing.at, thing.width, r.c.len)),
    scales: () => [],
  },
  // Edge on Edge (S15): the next card, if an edge, fires once more for each of `count` laid this Work (the edges).
  timesPer: {
    part: "P-edge",
    fields: { at: is.word("next"), count: is.counted },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) {
        if (!edgeAt(x, b)) continue;
        x.w.extra[b]! += x.count(op.count, { built: x.self, end: x.end });
      }
    },
    words: (op) => `the next card, if it is an edge, fires once more for each ${perWords(op.count)}`,
    // One more fire of the block it reaches, as `twice` is priced at the leaf.
    worth: (_op, _n, thing, r) => FOE_HP * r.b.m * nextAtLeaf(thing.at, thing.width, r.c.len),
    scales: (op) => scaleOf(op.count),
  },
  // Draw the Edge (S15): the next card fires twice when it is an edge. A4 r2 (LN456): it reads the edge itself, not a mark.
  twiceIf: {
    part: "P-edge",
    fields: { at: is.word("next"), if: is.word("edge") },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) if (edgeAt(x, b)) x.w.extra[b]! += 1;
    },
    words: () => "if the next card is an edge, it fires twice",
    worth: (_op, _n, thing, r) => FOE_HP * r.b.m * EDGE_SHARE * nextAtLeaf(thing.at, thing.width, r.c.len),
    scales: () => [],
  },
};
