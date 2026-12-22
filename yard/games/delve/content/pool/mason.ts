// The pool's mason cards (A3 r1; part P-mason): the mason road (synthesis 8.2): Raise the Fold reads the walls
// standing, from the second. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops at
// draft numbers, its identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts,
// which test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5 built here from kinds.ts
// unchanged (2026-12-12); P-mason wrote the rest (2026-12-12), each at the synthesis's draft numbers, sized by M so a
// raise at the forge lifts it. The walls' ops are family `walls` (mechanics/course/ops/walls.ts); a wall's own fields
// (S16: `fall`, `bites`, `guards`) are read where a wall fires and where a foe's hit meets it (work.ts, index.ts).

import type { Kind } from "../../mechanics/course/kinds.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const MASON_KINDS = {
  // T3 rounds 5 and 6 (LN71): it counts the drystone walls standing, from the second, and grows by nothing. The mason's
  // road's scaler. Its numbers stay until its decks are measured (LN140).
  fold: {
    name: "Raise the Fold", width: 1, type: "skill", rarity: "rare",
    course: { kind: "spike", arch: "mason", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }], wall: { health: s(2), mend: s(1) }, spike: { grows: 0, ring: "ring" } },
  },
  topple: { name: "Topple", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "mason", ops: [{ op: "topple", who: "front", more: s(1) }] } },
  // A low wall that is never lost: at no health it lies flat on its block and stands again when it next fires (S16).
  turf: {
    name: "Turf Wall", width: 1, type: "skill", rarity: "common",
    course: { kind: "stands", arch: "mason", feeds: "wall", ops: [], wall: { health: s(1), mend: s(1), fall: "flat" } },
  },
  // The wall that answers a foe that hits hard: each foe whose hit it takes is Blinded 1 (S16 `bites`).
  hurdle: {
    name: "Gate Hurdle", width: 1, type: "skill", rarity: "uncommon",
    course: { kind: "stands", arch: "mason", feeds: "wall", ops: [], wall: { health: s(1, 2), mend: s(1), bites: { status: "blinded", stacks: s(0, 1) } } },
  },
  // The big wall: Wren gains Guard equal to each health it gains, so under the Fold it hits and guards for one mend
  // (S16 `guards`; LN141 asks it measured as carefully as a scaler).
  rampart: {
    name: "Rampart", width: 1, type: "skill", rarity: "rare",
    course: { kind: "stands", arch: "mason", feeds: "wall", ops: [], wall: { health: s(3), mend: s(1), guards: true } },
  },
  // Not a wall: it stands and, at every Work, each wall standing to its right gains 2M (S17). The draft's M is doubled
  // (P-mason, 2026-12-12): its block is one a wall could hold, and under the Fold a wall more lifts every wall by its
  // count, so Buttress starts strong and the census tunes it down (results/A3/r1/p1/author-5-p-mason.md, decisions).
  buttress: { name: "Buttress", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "mason", ops: [{ op: "mendWalls", at: "right", size: s(2) }] } },
  // Not a wall: the answer to a foe that batters (S19). A wall to its right takes a battering hit as a plain one.
  gatepost: { name: "Gatepost", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "mason", ops: [{ op: "unbatter", at: "right" }] } },
  // A wall from the discard pile stands on the next block, as if laid there (S20): a wall that broke, or one Topple
  // threw down, comes back.
  rebuild: { name: "Rebuild", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "mason", ops: [{ op: "rebuild", kind: "wall", at: "next" }] } },
  // Every wall standing gains 2M at the card's own tier (S17). The decided draft read each wall's own mend ("own", M at
  // stone); a size at its own tier says one number on the face and rises at the forge, and it is doubled as Buttress's
  // is, for the block it takes from a wall (results/A3/r1/p1/author-5-p-mason.md, decisions).
  raisecourse: { name: "Raise a Course", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "mason", ops: [{ op: "mendWalls", at: "all", size: s(2) }] } },
  // Guard equal to the health of the wall nearest the foes (S18; LN141), and M more (2026-12-22), so it guards with no wall.
  behindwall: { name: "Behind the Wall", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "mason", ops: [{ op: "guardFrom", what: "frontWall" }, { op: "guard", size: s(1) }] } },
  // Every wall to its right fires once more this Work (S21), at one noise (S42).
  staggered: { name: "Staggered Stones", width: 2, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "mason", ops: [{ op: "refire", at: "right", kind: "wall" }, { op: "noise", n: 1 }] } },
  // Blinded 1 on every foe for each wall standing (S2, family `status`).
  penin: { name: "Pen Them In", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "mason", ops: [{ op: "statusPer", who: "every", status: "blinded", count: "wall", per: s(0, 1) }, { op: "status", who: "every", status: "blinded", stacks: [0, 0, 1, 2, 3] }] } },
} as const satisfies Record<string, Kind>;
