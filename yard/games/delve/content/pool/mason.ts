// The pool's mason cards (A3 r1; part P-mason): the mason road (synthesis 8.2): Ring Wall reads the walls
// standing, from the second. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops at
// draft numbers, its identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts,
// which test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5 built here from kinds.ts
// unchanged (2026-12-12); P-mason wrote the rest (2026-12-12), each at the synthesis's draft numbers, sized by M so a
// raise at the forge lifts it. The walls' ops are family `walls` (mechanics/course/ops/walls.ts); a wall's own fields
// (S16: `fall`, `bites`, `guards`) are read where a wall fires and where a foe's hit meets it (work.ts, index.ts).

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT } from "../../mechanics/course/tiers.ts";

const s = (m: number, plus = 0) => ({ m, plus });
/** The small numbers, D: 2 at stone. */
const d = (n: number) => ({ m: 0, plus: 0, d: n });

export const MASON_KINDS = {
  // The mason's road's scaler: it counts the other walls standing, from the second, and grows by nothing. 2026-12-22: a
  // course of walls with nothing laid hits for nothing, and the price of the walls' blows is the blocks kept free between
  // them. 2026-12-23: a card mends the wall to its right or has the one to its left hit, and only between two walls both.
  fold: {
    name: "Ring Wall", width: 1, type: "skill", rarity: "rare",
    course: { kind: "spike", arch: "mason", ops: [{ op: "foldMend", who: "front", count: "wall", from: 2 }], wall: { health: s(2), mend: s(1) }, spike: { grows: 0, ring: "ring" } },
  },
  // The road's payoff with no Fold (2026-12-22: each wall thrown hits for the health of them all,
  // where one hit dealt their sum): three walls of 15 are three hits of 45, and nothing stands after it. A raise has the
  // last wall hit once more. Its own M first, so it is a card with no wall to throw.
  topple: { name: "Topple", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "mason", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "topple", who: "front", again: LIFT }] } },
  // A low wall that is never lost: at no health it lies flat on its block and stands again when it next fires (S16).
  // 2026-12-22: and the wall a strike is laid beside, for its health: of 44 runs of wall decks none of the 20 with no Fold
  // won, since a deck's strikes knew nothing of its walls. It gives back at most two for each health it gains, so what
  // makes it hit hard is the health heaped on it (Wall on Wall, Raise a Course), and it stands lower for the foes.
  turf: {
    name: "Turf Wall", width: 1, type: "skill", rarity: "common",
    course: { kind: "stands", arch: "mason", feeds: "wall", ops: [{ op: "strikeOff" }], wall: { health: s(1), mend: s(1), fall: "flat" } },
  },
  // The wall that answers a foe that hits hard: each foe whose hit it takes is Blinded 1 (S16 `bites`). It strikes as the
  // Turf Wall does (2026-12-22), so a strike between the two takes from both.
  hurdle: {
    name: "Swinging Gate", width: 1, type: "skill", rarity: "uncommon",
    course: { kind: "stands", arch: "mason", feeds: "wall", ops: [{ op: "strikeOff" }], wall: { health: s(1, 2), mend: s(1), bites: { status: "blinded", stacks: s(0, 1) } } },
  },
  // The big wall: Wren gains Guard equal to each health it gains, so a card laid to its left under the Fold guards as it mends
  // (S16 `guards`; LN141 asks it measured as carefully as a scaler). 2026-12-23, by what an act costs: one act went on for
  // the fight in any deck, a wall that grew and as much Guard. The Guard comes only with another wall next to it, so it is for a
  // deck of walls, which pays with the place; it grows by itself, since with that lost too, whole runs that ended with it won
  // 4 of 15, and 13 of 16 before.
  rampart: {
    name: "Rampart", width: 1, type: "skill", rarity: "rare",
    course: { kind: "stands", arch: "mason", feeds: "wall", ops: [], wall: { health: s(3), mend: s(1), guards: true, byWall: true } },
  },
  // Not a wall: each hit a wall to its right takes hits that foe back (2026-12-22; it gave those walls health), so a deck
  // of walls hurts what strikes it, with no Fold.
  buttress: { name: "Bounce Back", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "mason", ops: [{ op: "hitBack", at: "right", size: s(2) }] } },
  // Not a wall: the answer to a foe that batters or reaches (S19). Its walls take a battering hit as a plain one and meet
  // a hit that reaches past walls, and gain a little at every Work, so it does something where no foe does either.
  gatepost: { name: "Gatepost", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "mason", ops: [{ op: "mendWalls", at: "right", size: d(1) }, { op: "unbatter", at: "right" }] } },
  // Not a wall: while it stands a wall or a Cairn that falls comes back to the hand, higher for the fight (2026-12-22; it
  // was a move that stood one wall again), so Topple and Landslide are thrown to be thrown again.
  rebuild: { name: "Rebuild", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "mason", ops: [{ op: "rebuild", n: [1, 1, 2, 3, 4] }] } },
  // Every wall standing gains 2M at the card's own tier (S17). The decided draft read each wall's own mend ("own", M at
  // stone); a size at its own tier says one number on the face and rises at the forge, and it is doubled
  // for the block it takes from a wall (results/A3/r1/p1/author-5-p-mason.md, decisions). A common since 2026-12-22: it is
  // what a Turf Wall's hits are paid from, and 6 of 39 wall decks with no Fold held it or Wall on Wall.
  raisecourse: { name: "Build Higher", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "mason", ops: [{ op: "mendWalls", at: "all", size: s(2) }] } },
  // The mason's blow at common (S18; 2026-12-22: it was Behind the Wall and gave Guard for the wall's health): the walls
  // that would have held, for a hit now. One wall is worth a little more than a strike in its place; each wall more,
  // and a Raise a Course or Wall on Wall before it, and it climbs.
  behindwall: { name: "Rob the Walls", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "mason", ops: [{ op: "robWalls", who: "front", size: s(1) }] } },
  // 2026-12-24: it asks which blow to take on the walls.
  isthatall: { name: "Is That All?", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "mason", ops: [{ op: "packWalls", n: [1, 1, 2, 3, 4] }] } },
  // Each wall after the first gains the health of the one before it, left to right (2026-12-22; it fired the walls to its
  // right again): the order the walls stand in is the sum.
  staggered: { name: "Wall on Wall", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "mason", ops: [{ op: "stagger", size: s(1) }] } },
  // Blinded 1 on every foe for each wall standing (S2, family `status`).
  penin: { name: "Pen Them In", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "mason", ops: [{ op: "statusPer", who: "every", status: "blinded", count: "wall", per: s(0, 1) }, { op: "status", who: "every", status: "blinded", stacks: [0, 0, 1, 2, 3] }] } },
} as const satisfies Record<string, Kind>;
