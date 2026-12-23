// Family `edges` (A3 r1; part P-edge): the smith's ops (synthesis 12.2 S15) and the one read the Work makes of the edges
// Temper counts. Temper's own op (`edgeTier`) and its switches stay in work.ts, standing.ts and tuning.ts, P-roads's (B1;
// LN167 R1). `forgeStep` (types.ts `CourseCardData`) is read at the forge.
//
// A4 r2 (2026-12-18; LN445, LN449, LN450, LN451, LN456): no card marks an edge any more. The smith's cards count and lift
// what stands on the row, each in a way the forecast shows, since the forecast is the Work itself (forecast.ts):
//   - Temper, Drill the Line and Bellows Chain count the edges laid (`countedEdges`: as `temperBar` decides);
//   - the Anvil lifts the edges to its right for as long as it stands (`liftEdges`);
//   - Hone and Keld's Heirloom give tiers kept for the rest of the fight (`tierKeep`), Keld's Mark every edge's (`edgesKeep`).
// 2026-12-22: Draw the Edge makes the next card an edge for one Work, read from the row as laid (`edgesOn`), so nothing
// lasts that the screen does not show (LN456). `edgesOn` is the one answer to "is it an edge, and how many?": the Work asks
// it once as it starts (`WorkCtx.edges`), and every reader reads that.

// This file imports nothing that reads the pack (data.ts, words.ts, scales.ts, ops/index.ts): work.ts imports it first,
// and a cycle through the registry would read this family before it is defined.

import type { CourseCardData, CourseTuning, Tier, Where } from "../../types.ts";
import { FROM_HAND, TIER_NAMES } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import { stepsAt } from "../tiers.ts";
import { counted } from "../standing.ts";
import { leftInHand } from "./counts.ts";
import { REACHED, is } from "./family.ts";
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

/** The blocks an op's word reaches at the leaf. */
const atLeaf = (where: Where, thing: { readonly at: number; readonly width: number }, len: number): number => (where === "next" ? nextAtLeaf : rightAtLeaf)(thing.at, thing.width, len);

/** A card on the course as the count of edges reads it: laid or standing, by its first block. */
export type EdgeSlot = { readonly tier: Tier; readonly width: number; readonly data: CourseCardData; readonly under?: boolean };

/**
 * How many edges the card in each block is this Work, 0 for a card that is none: an edge is one, or as many as its face
 * says (Sledge two); and the card just after a Draw the Edge is an edge whatever it is, and counts as many more as that
 * says at its own metal. It is read from the row as laid, so Temper counts an edge drawn to its right though it fires
 * first. A Draw the Edge that fires twice gives its tiers twice and counts once. A card under a foe's shield is none and
 * draws none (2026-12-22).
 */
export function edgesOn(slots: readonly (EdgeSlot | null | undefined)[]): number[] {
  const out = Array.from(slots, (s) => (s?.data.kind === "edge" && s.under !== true ? (s.data.edgesAs ?? 1) : 0));
  slots.forEach((s, b) => {
    if (s === null || s === undefined || s.under === true) return;
    const next = b + s.width;
    for (const op of s.data.ops) {
      if (op.op !== "asEdge") continue;
      for (let at = next; at < (op.at === "next" ? next + 1 : slots.length); at++) {
        if ((slots[at] ?? null) === null || slots[at]!.under === true) continue;
        out[at] = Math.max(1, out[at]!) + stepsAt(op.n, s.tier);
      }
    }
  });
  return out;
}

/** The cards of a row by their first block, on a course of `len` blocks: what the counts below read outside a Work. */
export function onBlocks<S extends EdgeSlot & { readonly at: number }>(len: number, cards: readonly S[]): (S | null)[] {
  const out = new Array<S | null>(len).fill(null);
  for (const l of cards) if (l.at >= 0) out[l.at] = l;
  return out;
}

/**
 * Whether a card is an edge Temper counts, outside a Work (the first hand's deal, the leaf, the page): standing.ts
 * `counted` at its instance tier.
 */
export function countedCard(cd: CourseCardData, tier: Tier, t: CourseTuning, starterTier: Tier, seamMetal: Tier): boolean {
  return counted({ kind: cd.kind, tier }, t, starterTier, seamMetal);
}

/** The edges on the blocks past `after`, or in the next one alone, that Temper counts (`temperBar`'s bar read at each card's own metal), each as many as it counts as. */
export function countEdges(slots: readonly (EdgeSlot | null | undefined)[], after: number, t: CourseTuning, starterTier: Tier, seamMetal: Tier, at: Where = "right"): number {
  return edgesOn(slots).reduce((n, edges, b) => ((at === "next" ? b === after + 1 : b > after) && edges > 0 && counted({ kind: "edge", tier: slots[b]!.tier }, t, starterTier, seamMetal) ? n + edges : n), 0);
}

/** The edges in the unbroken row just past block `end`, and its last block: a card that is none, a thing that stands or an empty block ends it. A Sledge is two, as everywhere. */
function edgesTouching(x: WorkCtx, end: number): { readonly n: number; readonly last: number } {
  let n = 0, next = end + 1;
  for (; (x.edges[next] ?? 0) > 0; next += x.slots[next]!.width) n += x.edges[next]!;
  return { n, last: next - 1 };
}

/** `countEdges` of the course as this Work laid it (Temper's, Drill the Line's and Bellows Chain's count). */
export const countedEdges = (x: WorkCtx, after = -1, at: Where = "right"): number => countEdges(x.slots, after, x.r.t, x.r.starterTier, x.c.seam.metal, at);

/**
 * Whether the card firing in block `b` is an edge: on the course as this Work counts it (Draw the Edge makes one of any
 * card), from the hand by its own words, and never beside the course.
 */
export const edgeAt = (x: WorkCtx, s: { readonly data: CourseCardData }, b: number): boolean => (b === FROM_HAND ? s.data.kind === "edge" : (x.edges[b] ?? 0) > 0);

/**
 * The tiers the card in block `b` keeps for the fight, which the Work adds to the tier it fires at (work.ts), in every
 * Work it is laid or stands in, or fires from the hand (`FROM_HAND`): its own (`tierKeep`: Hone, Keld's Heirloom;
 * `CourseState.kept`), and every edge's (`edgesKeep`: Keld's Mark; `CourseState.edgeUp`).
 */
export function keptTiers(x: WorkCtx, s: { readonly uid: number; readonly data: CourseCardData }, b: number): number {
  return (x.c.kept?.[String(s.uid)] ?? 0) + (edgeAt(x, s, b) ? (x.c.edgeUp ?? 0) : 0);
}

/** The card keeps `n` tiers more for the rest of the fight. */
function keep(x: WorkCtx, uid: number, b: number, n: number): void {
  const kept = (x.c.kept ??= {});
  kept[String(uid)] = (kept[String(uid)] ?? 0) + n;
  x.port.emit("kept", n, b < 0 ? { card: uid } : { card: uid, block: b });
}

/**
 * After every fire of a card, a dig on the face and a fire from the hand among them: the tiers it gains each time it
 * fires, by its own words (Keld's Heirloom) and by what honed it (`CourseState.honed`), so its next fire is already higher.
 */
export function honeAfter(x: WorkCtx, s: { readonly uid: number; readonly tier: Tier; readonly data: CourseCardData }, b: number): void {
  const own = s.data.ops.reduce((n, op) => n + (op.op === "tierKeep" && op.at === "self" ? stepsAt(op.n, s.tier) : 0), 0);
  const n = own + (x.c.honed?.[String(s.uid)] ?? 0);
  if (n > 0) keep(x, s.uid, b, n);
}

/** The bar an edge's metal clears to count, as a card says it (standing.ts `counted` under `temperBar`); none under "every". */
const barWords = (t: CourseTuning, starter: Tier): string =>
  t.temperBar === "every" ? "" : t.temperBar === "place" ? "as hard as the seam here or harder" : `of ${TIER_NAMES[starter + 1] ?? "a metal past the starter's"} or better`;

/** The edges Temper counts as the measure reads them (scales.ts `SCALES.edges`; test/pool/edge.test.ts holds the two equal). */
const EDGES_SCALE: ScaleWord = "course:edges laid this Work";

/** What a count an op of this family reads grows with: the edges, the one count its cards read. */

const SMALL = ["no", "one", "two", "three", "four", "five", "six"] as const;
const numberWord = (n: number): string => SMALL[n] ?? String(n);
const tiersWord = (n: number): string => (n === 1 ? "a tier" : `${numberWord(n)} tiers`);

/**
 * What Temper counts, as the rules say it (rule course.temper-row, course/index.ts; the page's keyword for an edge):
 * every edge, or under another `temperBar` the edges of a metal that clears the bar. Null under "every", where the word
 * "edge" says it all.
 */
export function edgeBarWords(t: CourseTuning, starter: Tier): string | null {
  return t.temperBar === "every" ? null : `Temper counts only the edges ${barWords(t, starter)}`;
}

export const EDGE_OPS: Family<"liftEdges" | "tierKeep" | "edgesKeep" | "edgesFromHand" | "asEdge"> = {
  // The Anvil (A4 r2, LN456: a plain act in place of working an edge): while it stands, every edge to its right fires
  // `n` tiers higher. A stone lifts every card; the Anvil lifts only edges, and more.
  liftEdges: {
    part: "P-edge",
    fields: { at: is.word("right"), n: is.whole },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) if (x.edges[b]! > 0 || x.w.picks().has(b)) x.w.gain[b]! += stepsAt(op.n, x.s.tier);
    },
    words: (op, s) => `${op.at === "next" ? "if the next card is an edge, it fires" : "every edge to its right fires"} ${tiersWord(s.n(op.n))} higher`,
    worth: (op, _n, thing, r) => FOE_HP * stepsAt(op.n, thing.tier) * r.b.step * EDGE_SHARE * atLeaf(op.at, thing, r.c.len),
    scales: () => [],
  },
  // Hone and Keld's Heirloom (S15, cap 7; 2026-12-22): a tier after each fire, for the rest of the fight, with no top. Hone
  // gives the next card that, so a card that stands, or fires twice, climbs by itself; a second Hone on it adds another.
  // The Heirloom is honed as it comes (`honeAfter`), so it climbs where it digs too: its fire in place of its hit gave it
  // nothing, and its words say "each time it fires" (2026-12-22).
  tierKeep: {
    part: "P-edge",
    fields: { at: is.oneOf(["next", "self"]), n: is.whole },
    fire: (op, x) => {
      if (op.at === "self") return;
      const n = stepsAt(op.n, x.s.tier);
      for (const b of x.reach(op.at, x.end)) {
        const s = x.slots[b];
        if (s === null || s === undefined) continue;
        const honed = (x.c.honed ??= {});
        honed[String(s.uid)] = (honed[String(s.uid)] ?? 0) + n;
        x.port.emit("honed", n, { card: s.uid, block: b });
      }
    },
    words: (op, s) => (op.at === "self" ? `each time it fires, it fires ${tiersWord(s.n(op.n))} higher for the rest of the fight` : `${REACHED[op.at]} gains ${tiersWord(s.n(op.n))} each time it fires, for the rest of the fight`),
    // As `tier` is priced at the leaf (value.ts `opYield`): one tier at the next fire of the card it is on.
    worth: (op, _n, thing, r) => FOE_HP * stepsAt(op.n, thing.tier) * r.b.step * (op.at === "self" ? 1 : atLeaf(op.at, thing, r.c.len)),
    scales: () => [],
  },
  // Keld's Mark (2026-12-22; it was a move that gave each edge to its right a kept tier): it stands, and after each Work in
  // which an edge to its right fired, every edge fires higher for the rest of the fight, as often as it fired. What it has
  // given is its number (`Built.n`), on the stone.
  edgesKeep: {
    part: "P-edge",
    fields: { at: is.word("right"), n: is.whole },
    fire: (op, x) => {
      const self = x.self;
      if (self === null) return;
      x.later(() => {
        if (!x.reach(op.at, x.end).some((b) => x.edges[b]! > 0 && x.w.firedAt[b] !== null)) return;
        const n = stepsAt(op.n, x.s.tier);
        x.c.edgeUp = (x.c.edgeUp ?? 0) + n;
        self.n += n;
        x.port.emit("edgesUp", n, { card: x.s.uid, block: x.b });
      });
    },
    words: (op, s) => `after each Work in which ${op.at === "next" ? "the next card fires as an edge" : "an edge to its right fires"}, your edges fire ${tiersWord(s.n(op.n))} higher for the rest of the fight`,
    // Its tiers on the edges a later Work lays anywhere, while a block is free to its right for the edge that earns them.
    worth: (op, _n, thing, r) => (rightAtLeaf(thing.at, thing.width, r.c.len) === 0 ? 0 : FOE_HP * stepsAt(op.n, thing.tier) * r.b.step * EDGE_SHARE * r.c.len),
    scales: () => [],
  },
  // Edge on Edge (2026-12-22, from the boards of forced edge decks: from turn three a row holds two things and two edges,
  // and ten cards go back unlaid). They lacked room, not force, so the edges laid side by side bring as many out of the
  // hand: each fires at its own tier, at the foe the last block of that row finds, and is not laid. It was the next
  // edge's fires, one more for each edge laid (S15).
  edgesFromHand: {
    part: "P-edge",
    fields: {},
    fire: (_op, x) => {
      const { n, last } = edgesTouching(x, x.end);
      x.later(() => {
        const held = leftInHand(x).filter((h) => !h.junk && x.r.data(h.card).kind === "edge");
        for (const h of held.sort((a, b) => b.width - a.width).slice(0, n)) {
          if (x.port.over()) return;
          x.fireFromHand(h, 0, last);
        }
      });
    },
    words: () => "after this Work, edges left in your hand fire, the widest first, one for each edge in an unbroken row just right of this card",
    worth: () => 0,
    scales: () => [EDGES_SCALE],
  },
  // Draw the Edge (2026-12-22; it doubled an edge): whatever the next card is, it is an edge this Work (`edgesOn`), so what
  // counts edges counts a Drive Home, and what lifts them lifts it.
  asEdge: {
    part: "P-edge",
    fields: { at: is.word("next"), n: is.whole },
    fire: (op, x) => {
      for (const b of x.reach(op.at, x.end)) x.w.gain[b]! += stepsAt(op.n, x.s.tier);
    },
    words: (op, s) => {
      const n = s.n(op.n);
      return `${REACHED[op.at]} is an edge this Work. ${op.at === "next" ? "It" : "Each"} counts as ${n === 1 ? "one edge" : `${numberWord(n)} edges`} more, and gains ${tiersWord(n)}`;
    },
    worth: () => 0,
    scales: () => [],
  },
};
