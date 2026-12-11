// The card kinds of section 3 of docs/yard/delve/mechanic/synthesis.md (the twenty, and the Cairn and Drive Home T5 r2
// added), at draft numbers, written in the course's vocabulary (types.ts `CourseOp`), and the card definition
// each makes. The probe pack's cards are these; A3 writes the pool in the same words. Every number is the section's (M
// and D come from the card's tier, 2.7). Names are this world's (the story's section 12; T3 round 3): one card changed
// its name, Pail of Daylight to False Dawn; its key stays `pail`. The T4 architect wrote rounds 5 and 6's data here
// (round 4, 2026-12-10): the three roads' scalers, `feeds` and `beside`.
//
// A card's width is its face's cost, the same on both faces (section 11). Its face carries no operation: the course
// fires it (`course/work.ts`), and its words are the course's (`cardText`, X4b).

import type { ActionCardDef, CardFace, Rarity } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import type { CourseCardData } from "../types.ts";

const s = (m: number, plus = 0) => ({ m, plus });

/**
 * A card kind: its name, its width, how the chassis lists it, and its course data. Every kind has a rarity the rewards
 * offer: the starter's kinds were "starter", which no reward offers, so a run could take no second wall, Swing Through
 * or Read the Grain, and no Brace at all, and the plan's mason and edge decks could not be built (T5 r4 looker-rules R1).
 */
export type Kind = {
  readonly name: string;
  readonly width: 1 | 2 | 3;
  readonly type: "attack" | "skill";
  readonly rarity: Rarity;
  readonly course: CourseCardData;
};

export const KINDS = {
  pick: { name: "Pick", width: 1, type: "attack", rarity: "common", course: { kind: "edge", digs: 1, ops: [{ op: "hit", who: "front", size: s(1) }] } },
  mattock: { name: "Mattock", width: 2, type: "attack", rarity: "common", course: { kind: "edge", digs: 2, ops: [{ op: "hit", who: "front", size: s(2, 2) }] } },
  sledge: { name: "Sledge", width: 3, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "every", size: s(2, 2) }] } },
  chisel: { name: "Chisel", width: 1, type: "attack", rarity: "common", course: { kind: "edge", ops: [{ op: "hit", who: "farthest", size: s(1) }, { op: "tier", at: "next", n: 1 }] } },
  // T3 round 5 (LN44, LN71; synthesis 2.4, 6.1, promise 25): its count is the Cairns standing on the course, 1 + c(c+1)/2
  // sizes; it is a move, not an edge, so Temper does not raise it. The cairn road's scaler.
  drive: {
    name: "Drive Home", width: 1, type: "attack", rarity: "uncommon",
    course: { kind: "move", arch: "cairn", ops: [{ op: "hitStanding", who: "front", size: s(1), count: "cairn", base: 1 }] },
  },
  brace: { name: "Brace", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "guard", size: s(1, 1) }] } },
  swing: { name: "Swing Through", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "twice", at: "next" }] } },
  grain: { name: "Read the Grain", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "tier", at: "right", n: 1 }] } },
  prop: { name: "Set a Prop", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", usedUp: true, ops: [{ op: "widen", n: 1 }] } },
  wall: { name: "Drystone Wall", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "mason", feeds: "wall", ops: [], wall: { health: s(2), mend: s(1) } } },
  lamp: { name: "Lampstone", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "lamplight", beside: true, ops: [{ op: "light" }] } },
  cairn: { name: "Cairn", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "cairn", feeds: "cairn", ops: [{ op: "tier", at: "right", n: 1 }] } },
  hone: { name: "Hone", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "edge", ops: [{ op: "tier", at: "next", n: 1 }] } },
  topple: { name: "Topple", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "mason", ops: [{ op: "topple", who: "front" }] } },
  dazzle: { name: "Dazzle", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lamplight", ops: [{ op: "hit", who: "lit", size: s(1, 1) }] } },
  pail: { name: "False Dawn", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lamplight", usedUp: true, ops: [{ op: "stone", who: "night", size: s(0, 10) }] } },
  muffle: { name: "Muffle", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "muffle", at: "right" }] } },
  burst: { name: "Burst the Vein", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "hitPer", who: "every", count: "oreDug", per: 1 }] } },
  // T3 round 5 (LN71): set on its block, then beside the course, it counts the worked edges laid in a Work and grows by
  // nothing; what it lifts in the Work it is set is the tuning's `temperSet` (LN92 (4)). The smith's road's scaler.
  temper: { name: "Temper", width: 1, type: "skill", rarity: "rare", course: { kind: "spike", arch: "edge", beside: true, ops: [{ op: "edgeTier", count: "worked" }], spike: { grows: 0, ring: "ring" } } },
  // T3 rounds 5 and 6 (LN71): it counts the drystone walls standing, from the second, and grows by nothing. The mason's
  // road's scaler.
  fold: {
    name: "Raise the Fold", width: 1, type: "skill", rarity: "rare",
    course: { kind: "spike", arch: "mason", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }], wall: { health: s(2), mend: s(1) }, spike: { grows: 0, ring: "ring" } },
  },
  // LN92 (1) (2026-12-11, the maintainer; LN78, LN80): Light the Room and Struck Lode are offered as rewards (rare, as
  // round 5 built them). LN99 (2026-12-11, the maintainer) settled LN92 (2) on the starter of the time: it kept its block.
  // T5 r8's fixer retuned it from its tested cause (LN78, LN85, LN86, LN88, LN102) on LN109's starter, whole Hard runs of
  // the strong player, 200 dev seeds a road (the run's results/T5/r8/p1/fixer.md): keeping its block it lowered every
  // road (cairn 81.5% to 67.0%, mason 89.5% to 80.0%, smith 49.0% to 24.0%), a card waiting with no block free in 54% to
  // 81% of the Works after it was set. Its cost is the block every road wants for its own partners. So it holds its
  // block only for the Work it is set, then stands beside the course as Temper does: on the forks as written back,
  // -1.0, +3.0 and -2.5 points against no Light the Room, a card waiting for a block in 42% to 71% of Works. LN102's
  // Guard at every Work lifted every road (Guard 6: +3.5, +13.5, +5.0) and carried the starter with nothing arranged
  // (bold.far-stronger: +23.6, 2.1 times the Cairn; Guard 3 1.8 times), so it is not taken (LN44, LN70).
  lightroom: { name: "Light the Room", width: 1, type: "skill", rarity: "rare", course: { kind: "spike", arch: "lamplight", beside: true, ops: [{ op: "light" }, { op: "hitPer", who: "every", count: "own", per: 5 }], spike: { grows: 1, ring: "ring" } } },
  lode: {
    name: "Struck Lode", width: 1, type: "skill", rarity: "rare",
    course: { kind: "spike", arch: "lode", ops: [{ op: "hitPer", who: "every", count: "own", per: 3 }, { op: "loose", n: 1 }, { op: "oreHits", who: "every", per: 3 }], spike: { grows: 1, ring: "ore" } },
  },
} as const satisfies Record<string, Kind>;

export type KindKey = keyof typeof KINDS;

/** A kind's content id: `delve_<key>`. */
export const kindId = (key: KindKey) => cardId(`delve_${key}`);

/**
 * The starter: plain hits and guards, at stone. LN109 (2026-12-11, the maintainer; LN44, LN70, LN77): three Picks, a
 * Mattock, a Chisel, three Braces, a Drystone Wall and a Lampstone. Drive Home, the Cairn, Read the Grain and Swing
 * Through left it for the rewards and the first morning's choice (content/seeds.ts), since the starter's own Cairn and
 * movers made Drive Home carry every deck (`bold.far-stronger`: 55% of the starter's damage for 30% of the effort) and
 * left no reward worth taking. T5 r2 (LN27) had put the Cairn and Drive Home in the starter for the meadow's first
 * minute; T5 r8's fixer read that line again on this starter (the run's results/T5/r8/p1/fixer.md).
 */
export const STARTER: readonly KindKey[] = ["pick", "pick", "pick", "mattock", "chisel", "brace", "brace", "brace", "wall", "lamp"];

/** The card definition a kind makes: both faces cost its width and carry no operation; `mech.course` is its data. */
export function cardDefOf(key: KindKey): ActionCardDef {
  const k: Kind = KINDS[key];
  const face: CardFace = { cost: k.width, keywords: [], effect: [] };
  return {
    id: kindId(key),
    name: k.name,
    rarity: k.rarity,
    archetype: STARTER.includes(key) ? "starter" : "neutral",
    type: k.type,
    symbols: [],
    base: face,
    upgraded: face,
    mech: { course: k.course },
  };
}
