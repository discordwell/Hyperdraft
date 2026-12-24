// The pool's edge cards (A3 r1; part P-edge): the smith's road (synthesis 8.3). Each entry is a kind
// (mechanics/course/kinds.ts `Kind`) written in the course's ops at draft numbers, its identity (name, width, kind,
// rarity, archetype) the decided pool's (content/pool/skeleton.ts, which test/pool/contract.test.ts holds it to). The
// contract seat moved the kinds T3 and T5 built here from kinds.ts unchanged (2026-12-12); P-edge wrote the rest of the
// archetype (2026-12-12). Every number errs high, on the ladder (M and D by tier), so tuning comes down from strong.
//
// The road: Temper lifts the edges to its right by the edges there. A4 r2 (2026-12-18; LN445, LN449, LN450, LN451,
// LN456): no card marks an edge for longer than the player can see. 2026-12-22 (the cards round): what stands round Temper
// makes the count (Draw the Edge makes an edge of any card, Sledgehammer counts as two), climbs over a fight (Hone, Keld's Mark,
// Keld's Heirloom) or runs through a line of foes (Hatchet, Crowbar).

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT_NEXT } from "../../mechanics/course/tiers.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const EDGE_KINDS = {
  // 2026-12-22: it takes three blocks, so it counts as two of the edges they could have held.
  sledge: { name: "Sledgehammer", width: 3, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", edgesAs: 2, ops: [{ op: "hit", who: "every", size: s(3) }] } },
  // 2026-12-22: the next card climbs by itself for the fight, a tier after each fire, so it wants a card that stands or
  // fires twice. It gave one tier for the fight, which Step Up gives twice of at once.
  hone: { name: "Hone", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "edge", ops: [{ op: "tierKeep", at: "next", n: 1 }, LIFT_NEXT] } },
  // T3 round 5 (LN71): it counts the edges laid in a Work and grows by nothing. A3 r1 (B1; LN138, LN147, LN167 R1): it
  // keeps its block for the fight, its price beside a Cairn's, and lifts the edges to its right; what it lifts in the
  // Work it is set (`temperSet`), its step by its own metal (`temperPer`, `temperShape`, `temperGrows`), which edges it asks for
  // (`temperBar`) and whether two add (`temperCopies`) are the tuning's. The smith's road's scaler.
  temper: { name: "Temper", width: 1, type: "skill", rarity: "rare", course: { kind: "spike", arch: "edge", ops: [{ op: "edgeTier", count: "edges" }], spike: { grows: 0, ring: "ring" } } },
  // A3 r2 (bold R2; LN190: the edge road is short of the cards that make its count): a thing that stands, its price its
  // block, as a Cairn's is (LN147). A4 r2 (LN456: a plain act in place of working an edge): every edge to its right fires
  // two tiers higher while it stands. A Cairn lifts every card a tier; the Anvil lifts only edges, and more.
  anvil: { name: "Anvil", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "edge", ops: [{ op: "liftEdges", at: "right", n: 2 }, LIFT_NEXT] } },
  // 2026-12-22: it stands and pays after each Work, so it starts behind the Anvil and ends ahead, over every edge wherever it
  // is laid. It was a move that gave the edges to its right a tier each.
  // 2026-12-23, by what an act costs: it leaves its block after its Work, so it asks one act for the fight, and the block it
  // held is one more edge; and it is loud once, as it is laid. At every Work its noise cost an edge deck more than its tiers
  // gave (14 fights of Acts 2 and 3: 28 hits with it as it was, 19 so, 18 without it).
  mark: { name: "Keld's Mark", width: 1, type: "skill", rarity: "rare", course: { kind: "stands", arch: "edge", beside: true, ops: [{ op: "edgesKeep", at: "right", n: [1, 1, 2, 2, 3] }], onBuild: [{ op: "noise", n: [2, 2, 2, 1, 0] }] } },
  // 2026-12-22: the converter: Drive Home, Hail of Stones or a Mattock under whatever counts edges, for one Work, so nothing
  // lasts that the row does not show (LN456). It doubled an edge, as Once More doubles any card.
  drawedge: { name: "Sharpen", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "edge", ops: [{ op: "asEdge", at: "next", n: [1, 1, 2, 3, 4] }] } },
  // The smith's bridge to the quarry: a hit, and the front foe Undermined for a turn (a status that counts turns, so its
  // stack stays flat; the referee's finding 1). Digs as a Pick does.
  adze: { name: "Undercut", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", digs: 1, ops: [{ op: "hit", who: "front", size: s(1) }, { op: "status", who: "front", status: "undermined", stacks: s(0, 1) }] } },
  // Twice a Pick's hit, on the farthest foe, and again for each foe it fells (2026-12-22).
  hatchet: { name: "Hatchet", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "farthest", size: s(2), refires: true }] } },
  // Two hits, each lifted by Rise.
  hammer: { name: "Hammer", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "hit", who: "front", size: s(1) }] } },
  // It breaks a weak front foe into the big one behind it: what is past the first hits the next twice as hard (S38;
  // 2026-12-22, it went on at its own size).
  crowbar: { name: "Crowbar", width: 2, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "edge", ops: [{ op: "hit", who: "front", size: s(3), overflow: 2 }] } },
  // 2026-12-22: a common, and it fires the hand's edges for those laid side by side (ops/edges.ts `edgesFromHand`): a deck
  // of edges won 8 of 44 runs on Hard with ten cards a turn left unlaid.
  edgeonedge: { name: "Tool on Tool", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "edge", ops: [{ op: "edgesFromHand" }, LIFT_NEXT] } },
  // Its own act (the referee's finding 2), and the forge raises it two tiers a raise (`forgeStep`). Digs as a Pick does.
  // A4 r2 (LN456: it needs a new reason to be a rare, since no edge is worked any more): each time it fires it fires a
  // tier higher for the rest of the fight, so it grows in every Work it is laid, and in each of its fires. 2026-12-22: and it
  // is laid in every Work, since it comes back.
  heirloom: { name: "Keld's Heirloom", width: 1, type: "attack", rarity: "rare", course: { kind: "edge", arch: "edge", digs: 1, forgeStep: 2, comesBack: true, ops: [{ op: "hit", who: "front", size: s(1) }, { op: "tierKeep", at: "self", n: 1 }] } },
} as const satisfies Record<string, Kind>;
