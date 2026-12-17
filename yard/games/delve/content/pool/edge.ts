// The pool's edge cards (A3 r1; part P-edge): the smith's road (synthesis 8.3): Temper reads the worked edges to its
// right. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops at draft numbers, its
// identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts, which
// test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5 built here from kinds.ts
// unchanged (2026-12-12); P-edge wrote the rest of the archetype (2026-12-12). Every number errs high, on the ladder
// (M and D by tier), so tuning comes down from strong.
//
// The road (synthesis 10.1, 10.2): Temper lifts the edges to its right by the worked edges there; an edge is worked by
// its metal (the forge), by its card (Keld's Heirloom), by the Work (Keld's Mark) or by a tier kept for the fight (Hone).
// Edge on Edge and Draw the Edge pay for the same count. The edges themselves (Adze, Hatchet, Hammer, Crowbar, Sledge)
// are what a worked row is made of, each with its own act: a status, the farthest foe, two hits, a hit that carries on,
// every foe.

import type { Kind } from "../../mechanics/course/kinds.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const EDGE_KINDS = {
  sledge: { name: "Sledge", width: 3, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "every", size: s(2, 2) }] } },
  // A3 r1 (S15, cap 7; synthesis 8.3): a move whose tier the next card keeps for the fight, where it was a thing that
  // stood and lifted the next card for one Work. The tier it gives is worked (`tierKeep`), so a Hone makes a stone edge
  // count for Temper from that Work on.
  hone: { name: "Hone", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "edge", ops: [{ op: "tierKeep", at: "next", n: 1 }] } },
  // T3 round 5 (LN71): it counts the worked edges laid in a Work and grows by nothing. A3 r1 (B1; LN138, LN147, LN167 R1):
  // it keeps its block for the fight, its price beside a Cairn's, and lifts the edges to its right; what it lifts in the
  // Work it is set (`temperSet`), its step (`temperPer`) and whether two add (`temperCopies`) are the tuning's, P-roads's.
  // The smith's road's scaler.
  temper: { name: "Temper", width: 1, type: "skill", rarity: "rare", course: { kind: "spike", arch: "edge", ops: [{ op: "edgeTier", count: "worked" }], spike: { grows: 0, ring: "ring" } } },
  // A3 r2 (bold R2, which named it Grindstone; Temper's picture is a grindstone, so it is the Anvil here; LN190: the edge
  // road is short of the cards that make its count): a maker that stands. Every edge
  // laid to its right is worked while it stands, so the smith's late decision is the Cairn's: Anvil, Temper and the
  // edges, in that order, for the fight. Its price is its block, as a Cairn's is (LN147).
  anvil: { name: "Anvil", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "edge", ops: [{ op: "worked", at: "right" }] } },
  // Every edge laid in its Work is worked, whatever its metal: the whole row counts for a Temper at once. Two rings.
  mark: { name: "Keld's Mark", width: 1, type: "skill", rarity: "rare", course: { kind: "move", arch: "edge", ops: [{ op: "worked", at: "laid" }, { op: "noise", n: 2 }] } },
  // The next card gains a tier, and fires twice if it is a worked edge (the tier it gives does not work it).
  drawedge: { name: "Draw the Edge", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "edge", ops: [{ op: "tier", at: "next", n: 1 }, { op: "twiceIf", at: "next", if: "worked" }] } },
  // The smith's bridge to the quarry: a hit, and the front foe Undermined for a turn (a status that counts turns, so its
  // stack stays flat; the referee's finding 1). Digs as a Pick does.
  adze: { name: "Adze", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", digs: 1, ops: [{ op: "hit", who: "front", size: s(1) }, { op: "status", who: "front", status: "undermined", stacks: s(0, 1) }] } },
  // Twice a Pick's hit, on the farthest foe.
  hatchet: { name: "Hatchet", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "farthest", size: s(2) }] } },
  // Two hits, each lifted by Rise.
  hammer: { name: "Hammer", width: 1, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "hit", who: "front", size: s(1) }] } },
  // General removal at two blocks: what fells the front foe goes on to the next (S38, P-roads builds `overflow`).
  crowbar: { name: "Crowbar", width: 2, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "front", size: s(3), overflow: true }] } },
  // The next edge fires once more for each worked edge laid in its Work, the next one too.
  edgeonedge: { name: "Edge on Edge", width: 1, type: "skill", rarity: "rare", course: { kind: "move", arch: "edge", ops: [{ op: "timesPer", at: "next", count: "worked" }] } },
  // Its own act (the referee's finding 2): worked at any tier, so it counts for Temper from stone, and the forge raises
  // it two tiers a raise (`forgeStep`, P-rules's forge). Digs as a Pick does.
  heirloom: { name: "Keld's Heirloom", width: 1, type: "attack", rarity: "rare", course: { kind: "edge", arch: "edge", digs: 1, worked: true, forgeStep: 2, ops: [{ op: "hit", who: "front", size: s(1) }] } },
} as const satisfies Record<string, Kind>;
