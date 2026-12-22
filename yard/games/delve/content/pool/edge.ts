// The pool's edge cards (A3 r1; part P-edge): the smith's road (synthesis 8.3). Each entry is a kind
// (mechanics/course/kinds.ts `Kind`) written in the course's ops at draft numbers, its identity (name, width, kind,
// rarity, archetype) the decided pool's (content/pool/skeleton.ts, which test/pool/contract.test.ts holds it to). The
// contract seat moved the kinds T3 and T5 built here from kinds.ts unchanged (2026-12-12); P-edge wrote the rest of the
// archetype (2026-12-12). Every number errs high, on the ladder (M and D by tier), so tuning comes down from strong.
//
// The road: Temper lifts the edges to its right by the edges there. A4 r2 (2026-12-18; LN445, LN449, LN450, LN451,
// LN456): no card marks an edge any more ("worked" is gone), so each of the smith's cards does something the forecast
// shows: Temper, Edge on Edge and Bellows Chain count the edges laid, Draw the Edge doubles an edge, the Anvil lifts the
// edges to its right, and Hone, Keld's Mark and Keld's Heirloom give tiers kept for the fight. The edges themselves
// (Adze, Hatchet, Hammer, Crowbar, Sledge) are what the row is made of, each with its own act: a status, the farthest
// foe, two hits, a hit that carries on, every foe.

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT_NEXT } from "../../mechanics/course/tiers.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const EDGE_KINDS = {
  sledge: { name: "Sledge", width: 3, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "every", size: s(2, 2) }] } },
  // A3 r1 (S15, cap 7; synthesis 8.3): a move whose tier the next card keeps for the fight, where it was a thing that
  // stood and lifted the next card for one Work.
  hone: { name: "Hone", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "edge", ops: [{ op: "tierKeep", at: "next", n: 1 }] } },
  // T3 round 5 (LN71): it counts the edges laid in a Work and grows by nothing. A3 r1 (B1; LN138, LN147, LN167 R1): it
  // keeps its block for the fight, its price beside a Cairn's, and lifts the edges to its right; what it lifts in the
  // Work it is set (`temperSet`), its step (`temperPer`, `temperShape`), what it counts (`temperBar`) and whether two
  // add (`temperCopies`) are the tuning's. The smith's road's scaler.
  temper: { name: "Temper", width: 1, type: "skill", rarity: "rare", course: { kind: "spike", arch: "edge", ops: [{ op: "edgeTier", count: "edges" }], spike: { grows: 0, ring: "ring" } } },
  // A3 r2 (bold R2; LN190: the edge road is short of the cards that make its count): a thing that stands, its price its
  // block, as a Cairn's is (LN147). A4 r2 (LN456: a plain act in place of working an edge): every edge to its right fires
  // two tiers higher while it stands. A Cairn lifts every card a tier; the Anvil lifts only edges, and more.
  anvil: { name: "Anvil", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "edge", ops: [{ op: "liftEdges", at: "right", n: 2 }, LIFT_NEXT] } },
  // A4 r2 (LN456): every edge to its right fires a tier higher for the rest of the fight, a Hone for each of them, where
  // it made every edge of its Work worked. Two rings.
  mark: { name: "Keld's Mark", width: 1, type: "skill", rarity: "rare", course: { kind: "move", arch: "edge", ops: [{ op: "tierKeep", at: "right", n: 1, edges: true }, { op: "noise", n: 2 }] } },
  // A4 r2 (LN456): the next card fires twice if it is an edge. It read a worked edge and gave the next card a tier too;
  // with every edge read, the tier goes, so a common does not do more than Swing Through, the uncommon that doubles any
  // card.
  drawedge: { name: "Draw the Edge", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "edge", ops: [{ op: "twiceIf", at: "next", if: "edge" }] } },
  // The smith's bridge to the quarry: a hit, and the front foe Undermined for a turn (a status that counts turns, so its
  // stack stays flat; the referee's finding 1). Digs as a Pick does.
  adze: { name: "Adze", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", digs: 1, ops: [{ op: "hit", who: "front", size: s(1) }, { op: "status", who: "front", status: "undermined", stacks: s(0, 1) }] } },
  // Twice a Pick's hit, on the farthest foe.
  hatchet: { name: "Hatchet", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "farthest", size: s(2) }] } },
  // Two hits, each lifted by Rise.
  hammer: { name: "Hammer", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "hit", who: "front", size: s(1) }] } },
  // General removal at two blocks: what fells the front foe goes on to the next (S38, P-roads builds `overflow`).
  crowbar: { name: "Crowbar", width: 2, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "front", size: s(3), overflow: true }] } },
  // The next edge fires once more for each edge laid in its Work.
  edgeonedge: { name: "Edge on Edge", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "edge", ops: [{ op: "timesPer", at: "next", count: "edges" }, LIFT_NEXT] } },
  // Its own act (the referee's finding 2), and the forge raises it two tiers a raise (`forgeStep`). Digs as a Pick does.
  // A4 r2 (LN456: it needs a new reason to be a rare, since no edge is worked any more): each time it fires it fires a
  // tier higher for the rest of the fight, so it grows in every Work it is laid, and in each of its fires.
  heirloom: { name: "Keld's Heirloom", width: 1, type: "attack", rarity: "rare", course: { kind: "edge", arch: "edge", digs: 1, forgeStep: 2, ops: [{ op: "hit", who: "front", size: s(1) }, { op: "tierKeep", at: "self", n: 1 }] } },
} as const satisfies Record<string, Kind>;
