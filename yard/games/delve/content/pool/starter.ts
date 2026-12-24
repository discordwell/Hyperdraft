// The pool's starter cards (A3 r1; part P-rules): the starter's six kinds (LN109; the synthesis 6), each written in the
// course's ops at draft numbers, its identity (name, width, kind, rarity, archetype) the decided pool's
// (content/pool/skeleton.ts, which test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5
// built here from kinds.ts unchanged (2026-12-12).
//
// 2026-12-12, LN77 (the owner's row: "the starter's cards are weak basic attacks and blocks that any deck could hold, so
// a card taken is better than the cards it sits among"): the six kinds are rarity "starter", so no reward offers one
// (core `rewardCards` offers common, uncommon and rare). A second Drystone Wall or Lampstone comes from Keld's bench
// (content/map.ts `BENCH`), which lists its cards by name; a Pick, Mattock, Chisel or Brace is never offered.

import type { Kind } from "../../mechanics/course/kinds.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const STARTER_KINDS = {
  pick: { name: "Pick", width: 1, type: "attack", rarity: "starter", course: { kind: "edge", digs: 1, ops: [{ op: "hit", who: "front", size: s(1) }] } },
  mattock: { name: "Mattock", width: 2, type: "attack", rarity: "starter", course: { kind: "edge", digs: 2, ops: [{ op: "hit", who: "front", size: s(2, 2) }] } },
  chisel: { name: "Chisel", width: 1, type: "attack", rarity: "starter", course: { kind: "edge", ops: [{ op: "hit", who: "farthest", size: s(1) }, { op: "tier", at: "next", n: 1 }] } },
  brace: { name: "Brace", width: 1, type: "skill", rarity: "starter", course: { kind: "move", ops: [{ op: "guard", size: s(1, 1) }, { op: "guardIfDigs", at: "next", size: s(1, 1) }] } },
  wall: { name: "Drystone Wall", width: 1, type: "skill", rarity: "starter", course: { kind: "stands", arch: "mason", feeds: "wall", ops: [], wall: { health: s(2), mend: s(1) } } },
  lamp: { name: "Lampstone", width: 1, type: "skill", rarity: "starter", course: { kind: "stands", arch: "lamplight", beside: true, ops: [{ op: "light" }], onBuild: [{ op: "status", who: "front", status: "blinded", stacks: [0, 0, 1, 2, 3] }] } },
} as const satisfies Record<string, Kind>;
