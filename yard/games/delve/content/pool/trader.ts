// Tansy's own cards (ADDENDUM-12 part 2, 2026-12-19; LN538, LN541, LN546): the trader's second shelf, sold at the door
// and nowhere else (core content `fenceOnly`: never a fight's reward, an event's or a start deck's). They play the part
// Spire's colourless cards play in its shop: any deck can use them, at a fifth over a card's price (content/index.ts
// `fence.secondShelf`). Each joins two of the six roads that no card of the pool joined (docs/yard/research/card-craft.md
// R1: one bridge to a pair, naming neither; LN546: "things that enable multi-strat"), out of the course's own ops, so the
// pool grows by no mechanic. The starter lays an edge, a wall and a light, so each does something in a deck that has
// taken nothing of either road yet. Each is a kind (mechanics/course/kinds.ts `Kind`) at draft numbers sized by M or D,
// so the forge raises every one; content/pool/skeleton.ts holds its identity and test/pool/trader.test.ts its words.
//
//   cairn and mason      Cairn Wall        a wall that counts as a Cairn too
//   cairn and edge       Cairn Hammer      an edge that hits harder for each Cairn standing
//   cairn and lode       Digging Cairn     a Cairn that digs the seam at every Work
//   mason and edge       Walling Hammer    an edge that mends every wall
//   mason and quarry     Shale Wall        a wall that cracks the foe whose hit it takes
//   edge and lamplight   Shiny Mallet      an edge that blinds the lit foes
//   lamplight and lode   Prospector's Lamp a light by which every dig takes more
//   lamplight and quarry Look for Flaws    every foe gains Cracks for each light lit

import type { Kind } from "../../mechanics/course/kinds.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const TRADER_KINDS = {
  throughstone: {
    name: "Cairn Wall", width: 1, type: "skill", rarity: "uncommon", fenceOnly: true,
    course: { kind: "stands", feeds: "cairn", ops: [], wall: { health: s(2), mend: s(1) } },
  },
  cairnhammer: {
    name: "Cairn Hammer", width: 1, type: "attack", rarity: "uncommon", fenceOnly: true,
    course: { kind: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "hitPer", who: "front", count: "cairn", per: s(1) }] },
  },
  claimcairn: {
    name: "Digging Cairn", width: 1, type: "skill", rarity: "uncommon", fenceOnly: true,
    course: { kind: "stands", feeds: "cairn", ops: [{ op: "digSeam", d: 1 }] },
  },
  walling: {
    name: "Walling Hammer", width: 1, type: "attack", rarity: "uncommon", fenceOnly: true,
    course: { kind: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "mendWalls", at: "all", size: s(1) }] },
  },
  // Swinging Gate's way (S16 `bites`) with Cracks in place of Blinded: like the hurdle, not the same card (LN546).
  shalewall: {
    name: "Shale Wall", width: 1, type: "skill", rarity: "rare", fenceOnly: true,
    course: { kind: "stands", feeds: "wall", ops: [], wall: { health: s(1, 2), mend: s(1), bites: { status: "cracks", stacks: s(1) } } },
  },
  mallet: {
    name: "Shiny Mallet", width: 1, type: "attack", rarity: "uncommon", fenceOnly: true,
    course: { kind: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "status", who: "lit", status: "blinded", stacks: s(0, 1) }] },
  },
  // A light beside the course that helps every digger for the fight (2026-12-22; it put ore in the seam as it was set).
  prospector: {
    name: "Prospector's Lamp", width: 1, type: "skill", rarity: "uncommon", fenceOnly: true,
    course: { kind: "stands", beside: true, ops: [{ op: "light" }, { op: "digMore", d: 1 }] },
  },
  // 2026-12-24: the game picks the block and she lays the row for it, her hardest hit in the light. The light goes out with that
  // hit (one more a level from the second on), so it is a turn to wait for. It gave every foe Cracks for each light lit.
  flaws: {
    name: "Look for Flaws", width: 1, type: "skill", rarity: "rare", fenceOnly: true,
    course: { kind: "stands", beside: true, ops: [{ op: "shine", n: [1, 1, 2, 3, 4] }] },
  },
} as const satisfies Record<string, Kind>;
