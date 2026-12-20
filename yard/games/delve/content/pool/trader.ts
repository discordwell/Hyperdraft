// Tansy's own cards (ADDENDUM-12 part 2, 2026-12-19; LN538, LN541, LN546): the trader's second shelf, sold at the door
// and nowhere else (core content `fenceOnly`: never a fight's reward, an event's or a start deck's). They play the part
// Spire's colourless cards play in its shop: any deck can use them, at a fifth over a card's price (content/index.ts
// `fence.secondShelf`). Each joins two of the six roads that no card of the pool joined (docs/yard/research/card-craft.md
// R1: one bridge to a pair, naming neither; LN546: "things that enable multi-strat"), out of the course's own ops, so the
// pool grows by no mechanic. The starter lays an edge, a wall and a light, so each does something in a deck that has
// taken nothing of either road yet. Each is a kind (mechanics/course/kinds.ts `Kind`) at draft numbers sized by M or D,
// so the forge raises every one; content/pool/skeleton.ts holds its identity and test/pool/trader.test.ts its words.
//
//   cairn and mason      Through-Stone     a Cairn that mends the walls to its right
//   cairn and edge       Cairn Hammer      an edge that hits harder for each Cairn standing
//   cairn and lode       Claim Cairn       a Cairn that puts ore in the seam at every Work
//   mason and edge       Walling Hammer    an edge that mends every wall
//   mason and quarry     Shale Wall        a wall that cracks the foe whose hit it takes
//   edge and lamplight   Burnished Mallet  an edge that blinds the lit foes
//   lamplight and lode   Prospector's Lamp a light that puts ore in the seam as it is set
//   lamplight and quarry Look for Flaws    the lit foes gain Cracks

import type { Kind } from "../../mechanics/course/kinds.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const TRADER_KINDS = {
  throughstone: {
    name: "Through-Stone", width: 1, type: "skill", rarity: "uncommon", fenceOnly: true,
    course: { kind: "stands", feeds: "cairn", ops: [{ op: "mendWalls", at: "right", size: s(1) }] },
  },
  cairnhammer: {
    name: "Cairn Hammer", width: 1, type: "attack", rarity: "uncommon", fenceOnly: true,
    course: { kind: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "hitPer", who: "front", count: "cairn", per: s(1) }] },
  },
  claimcairn: {
    name: "Claim Cairn", width: 1, type: "skill", rarity: "uncommon", fenceOnly: true,
    course: { kind: "stands", feeds: "cairn", ops: [{ op: "seamAdd", d: 1 }] },
  },
  walling: {
    name: "Walling Hammer", width: 1, type: "attack", rarity: "uncommon", fenceOnly: true,
    course: { kind: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "mendWalls", at: "all", size: s(1) }] },
  },
  // Gate Hurdle's way (S16 `bites`) with Cracks in place of Blinded: like the hurdle, not the same card (LN546).
  shalewall: {
    name: "Shale Wall", width: 1, type: "skill", rarity: "rare", fenceOnly: true,
    course: { kind: "stands", feeds: "wall", ops: [], wall: { health: s(1, 2), mend: s(1), bites: { status: "cracks", stacks: s(1) } } },
  },
  mallet: {
    name: "Burnished Mallet", width: 1, type: "attack", rarity: "uncommon", fenceOnly: true,
    course: { kind: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "status", who: "lit", status: "blinded", stacks: s(0, 1) }] },
  },
  // The Glowworm Jar's way (a light beside the course, with a thing it does once as it is set), the seam's ore in place
  // of the draw.
  prospector: {
    name: "Prospector's Lamp", width: 1, type: "skill", rarity: "uncommon", fenceOnly: true,
    course: { kind: "stands", beside: true, ops: [{ op: "light" }], onBuild: [{ op: "seamAdd", d: 1 }] },
  },
  flaws: {
    name: "Look for Flaws", width: 1, type: "skill", rarity: "rare", fenceOnly: true,
    course: { kind: "move", ops: [{ op: "status", who: "lit", status: "cracks", stacks: s(1) }] },
  },
} as const satisfies Record<string, Kind>;
