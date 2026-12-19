// Family `edges` (A3 r1; part P-edge): the smith's new ops (synthesis 12.2 S15) and the two reads the Work makes of
// them for every card. Temper's own op (`edgeTier`) and its switches stay in work.ts, standing.ts and tuning.ts, P-roads's
// (B1; LN167 R1). Keld's Heirloom's `worked` and `forgeStep` (types.ts `CourseCardData`) are read here and at the forge.
//
// What makes an edge worked (Temper's count, Edge on Edge's, Draw the Edge's), in one place (`workedEdge`):
//   - its instance tier clears the bar (standing.ts `isWorked`: above the starter's tier, as decided);
//   - its card is worked at any tier (`worked`: Keld's Heirloom);
//   - a Keld's Mark is laid in the same Work (`worked`: every edge laid this Work is worked, to the Mark's left too);
//   - the tiers it keeps for the fight (`tierKeep`: Hone) lift it past the bar. A Hone laid in the same Work counts
//     before it fires, as a Keld's Mark does: a count reads the row as laid (a Temper to the Hone's left counts the edge
//     the Hone lifts), so the order of a Temper and a Hone to its right changes nothing.
// A tier gained only for the Work (Draw the Edge's, a Chisel's) never works an edge.

// This file imports nothing that reads the pack (data.ts, words.ts, scales.ts, ops/index.ts): work.ts imports it first,
// and a cycle through the registry would read this family before it is defined. The smith's kinds (content/pool/edge.ts)
// hold data alone.

import { EDGE_KINDS } from "../../../content/pool/edge.ts";
import type { Count, CourseCardData, CourseTuning, LaidCard, Tier } from "../../types.ts";
import { TIER_NAMES } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import { isWorked } from "../standing.ts";
import { countWords } from "./counts.ts";
import { is } from "./family.ts";
import type { Family, FireCtx, Slot, WorkCtx, WorkScratch } from "./family.ts";

/** The leaf's price of one point of a foe's health (value.ts `FOE_HP`, the chassis's `EVAL_WEIGHTS.enemyHp`). */
const FOE_HP = 0.6;

/** The Hones that have fired this Work, by the Work's scratch: one that has not fired yet still works the edge it reaches. */
const keepsFired = new WeakMap<WorkScratch, Set<number>>();

/** The blocks after a thing's last block that an op reaching "next" finds, at the leaf: one, or none on the last block. */
const nextAtLeaf = (at: number, width: number, len: number): number => (at < 0 ? 0 : Math.min(1, Math.max(0, len - (at + width))));

/** A laid card in block `b` as the row holds it, or null for an empty block or a thing that stood before this Work. */
function laidAt(x: WorkCtx, b: number): LaidCard | null {
  const s = x.slots[b];
  if (s === null || s === undefined || !s.laid) return null;
  return x.row.find((l) => l.uid === s.uid) ?? null;
}

/** The tiers the Hones laid this Work will give `l` once they fire, for those that have not fired yet. */
function keepsToCome(x: WorkCtx, l: LaidCard): number {
  const fired = keepsFired.get(x.w);
  let n = 0;
  for (const h of x.row) {
    if (h.uid === l.uid || fired?.has(h.uid) === true) continue;
    for (const op of h.data.ops) if (op.op === "tierKeep" && x.reach(op.at, h.at + h.width - 1).includes(l.at)) n += op.n;
  }
  return n;
}

/**
 * Whether a card is a worked edge outside a Work (the first hand's deal and the leaf read the deck this way): its instance
 * tier with the tiers it keeps clears the bar (standing.ts `isWorked`), or its card is worked at any tier (Keld's
 * Heirloom). course/index.ts and value.ts read the deck by `isWorked` alone; this is the read that also sees Heirloom.
 */
export function workedCard(cd: CourseCardData, tier: Tier, t: CourseTuning, starterTier: Tier, seamMetal: Tier, kept = 0): boolean {
  if (cd.kind !== "edge") return false;
  // Under "card" a tier kept for the fight (Hone) works the edge whatever its metal (A3 r2, bold R1).
  return cd.worked === true || (t.temperBar === "card" && kept > 0) || isWorked({ kind: cd.kind, tier: tier + kept }, t, starterTier, seamMetal);
}

/**
 * Whether a laid card is worked this Work beyond its tier (work.ts `worked` adds it to standing.ts `isWorked`): every
 * edge laid in a Work with a Keld's Mark (`WorkScratch.markWorked`, or a Mark laid and not yet fired), an edge whose
 * card is worked at any tier (Keld's Heirloom), and an edge the tiers it keeps for the fight lift past the bar (Hone),
 * a Hone laid this Work to its left counted before it fires.
 */
export function workedNow(x: WorkCtx, l: LaidCard): boolean {
  if (l.data.kind !== "edge") return false;
  if (l.data.worked === true) return true;
  if (x.w.markWorked || x.row.some((m) => m.data.ops.some((op) => op.op === "worked" && op.at === "laid"))) return true;
  // A3 r2 (bold R2): an Anvil standing on the course to its left works it.
  if (x.c.built.some((b) => b.at >= 0 && !b.flat && b.at + b.width <= l.at && x.r.data(b.card).ops.some((op) => op.op === "worked" && op.at === "right"))) return true;
  const kept = (x.c.kept?.[String(l.uid)] ?? 0) + keepsToCome(x, l);
  // Under `temperBar` "card" (A3 r2, bold R1) a kept tier works the edge whatever its metal: the card did it.
  return kept > 0 && (x.r.t.temperBar === "card" || isWorked({ kind: l.data.kind, tier: l.tier + kept }, x.r.t, x.r.starterTier, x.c.seam.metal));
}

/** Whether a laid card is a worked edge in this Work, by every way there is (Temper's, Edge on Edge's and Draw the Edge's count). */
export function workedEdge(x: WorkCtx, l: LaidCard): boolean {
  return isWorked({ kind: l.data.kind, tier: l.tier }, x.r.t, x.r.starterTier, x.c.seam.metal) || workedNow(x, l);
}

/**
 * The tiers a card keeps for the fight (Hone's `tierKeep`, `CourseState.kept`), which the Work adds to the tier it fires
 * at (work.ts), in every Work of the fight it is laid or stands in.
 */
export function keptTiers(x: WorkCtx, s: Slot): number {
  return x.c.kept?.[String(s.uid)] ?? 0;
}

/** The bar an edge's tier clears to be worked, as a card says it (standing.ts `isWorked` under `temperBar`). */
const barWords = (t: CourseTuning, starter: Tier): string => (t.temperBar === "place" ? "to the seam's metal or harder" : t.temperBar === "card" ? "" : `past ${TIER_NAMES[starter] ?? "the starter's metal"}`);

/** The worked edges as the measure reads them (scales.ts `SCALES.worked`; test/pool/edge.test.ts holds the two equal). */
const WORKED_SCALE: ScaleWord = "course:worked edges laid this Work";

/** What a count an op of this family reads grows with: the worked edges, the one count its cards read. */
const scaleOf = (count: Count): readonly ScaleWord[] => (count === "worked" ? [WORKED_SCALE] : []);

/** The words of the count an op reads after "for each": the worked edges as this family says them, the rest as counts.ts says them. */
// A3 r2 (the true-text C12): "this one too" read as Edge on Edge itself, which is no edge.
const perWords = (count: Parameters<typeof countWords>[0]): string => (count === "worked" ? "worked edge you lay this Work, itself included" : countWords(count));

const SMALL = ["no", "one", "two", "three", "four", "five", "six"] as const;

/**
 * What a card's own edge fields add to its words, after its ops (words.ts `courseText` joins them, as it joins a dig's
 * sentence): Keld's Heirloom is worked whatever its metal, and the forge raises it `forgeStep` tiers a raise. Short, so
 * the Heirloom's face holds its dig's sentence too within `cards.words` (40 words with both). Empty for a card with neither.
 */
export function edgeFieldWords(d: CourseCardData): string[] {
  const out: string[] = [];
  if (d.worked === true) out.push("Always a worked edge");
  if (d.forgeStep !== undefined) out.push(`The forge raises it ${SMALL[d.forgeStep] ?? String(d.forgeStep)} tiers`);
  return out;
}

/**
 * What a worked edge is, as the rules say it (rule course.temper-row, course/index.ts): every way `workedEdge` reads, in
 * one sentence, from the tuning's bar and the starter's tier.
 */
export function workedRuleWords(t: CourseTuning, starter: Tier): string {
  const { heirloom, mark, hone, anvil } = EDGE_KINDS;
  // Under "card" no metal works an edge: only the cards do (A3 r2, bold R1 and R2; LN297).
  if (t.temperBar === "card") return `A worked edge is ${heirloom.name}, every edge laid in a Work with ${mark.name}, every edge laid to the right of an ${anvil.name}, or an edge ${hone.name} has lifted for the fight; no metal works an edge`;
  const metal = t.temperBar === "place" ? "as hard as the seam here or harder" : `${TIER_NAMES[starter + 1] ?? "harder than the starter's"} or better`;
  return `A worked edge is an edge ${metal}, ${heirloom.name} at any metal, every edge laid in a Work with ${mark.name}, or an edge ${hone.name} has lifted ${barWords(t, starter)} for the fight`;
}

export const EDGE_OPS: Family<"worked" | "tierKeep" | "timesPer" | "twiceIf"> = {
  // Keld's Mark (S15): every edge laid in its Work is worked, whatever its metal, to its left as well as its right.
  worked: {
    part: "P-edge",
    // A3 r2 (bold R2): "right", a thing that stands (the Anvil): every edge laid to its right is worked, at every
    // Work it stands (`workedNow` reads it); "laid", Keld's Mark: every edge laid in its Work.
    fields: { at: is.oneOf(["laid", "right"]) },
    fire: (op, x) => {
      if (op.at === "laid") x.w.markWorked = true;
    },
    words: (op) => (op.at === "right" ? "every edge you lay to its right is worked, whatever its metal" : "every edge you lay this Work is worked, whatever its metal"),
    worth: () => 0,
    scales: () => [],
  },
  // Hone (S15, cap 7): the next card fires `n` tiers higher for the rest of the fight; an edge so lifted past the bar is
  // worked (`workedNow`). Its tiers add each time it fires, with no top.
  tierKeep: {
    part: "P-edge",
    fields: { at: is.word("next"), n: is.count },
    fire: (op, x: FireCtx) => {
      const fired = keepsFired.get(x.w) ?? new Set<number>();
      keepsFired.set(x.w, fired);
      fired.add(x.s.uid);
      for (const b of x.reach(op.at, x.end)) {
        const s = x.slots[b];
        if (s === null || s === undefined) continue;
        const kept = (x.c.kept ??= {});
        kept[String(s.uid)] = (kept[String(s.uid)] ?? 0) + op.n;
        x.port.emit("kept", op.n, { card: s.uid, block: b });
      }
    },
    words: (op, s) => `the next card fires ${op.n === 1 ? "a tier" : `${op.n} tiers`} higher for the rest of the fight. An edge it lifts ${s.t.temperBar === "card" ? "" : `${barWords(s.t, s.starter)} `}is worked`,
    // As `tier` is priced at the leaf (value.ts `opYield`): its tiers on the block it reaches, at one Work.
    worth: (op, _n, thing, r) => FOE_HP * op.n * r.b.step * nextAtLeaf(thing.at, thing.width, r.c.len),
    scales: () => [],
  },
  // Edge on Edge (S15): the next card, if an edge, fires once more for each of `count` laid this Work (the worked edges,
  // itself among them).
  timesPer: {
    part: "P-edge",
    fields: { at: is.word("next"), count: is.counted },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) {
        const s = x.slots[b];
        if (s === null || s === undefined || s.data.kind !== "edge") continue;
        x.w.extra[b]! += x.count(op.count, { built: x.self, end: x.end });
      }
    },
    words: (op) => `the next card, if it is an edge, fires once more for each ${perWords(op.count)}`,
    // One more fire of the block it reaches, as `twice` is priced at the leaf.
    worth: (_op, _n, thing, r) => FOE_HP * r.b.m * nextAtLeaf(thing.at, thing.width, r.c.len),
    scales: (op) => scaleOf(op.count),
  },
  // Draw the Edge (S15): the next card fires twice when it is a worked edge.
  twiceIf: {
    part: "P-edge",
    fields: { at: is.word("next"), if: is.word("worked") },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) {
        const l = laidAt(x, b);
        if (l !== null && workedEdge(x, l)) x.w.extra[b]! += 1;
      }
    },
    words: () => "if the next card is a worked edge, it fires twice",
    worth: (_op, _n, thing, r) => FOE_HP * r.b.m * nextAtLeaf(thing.at, thing.width, r.c.len),
    scales: () => [],
  },
};
