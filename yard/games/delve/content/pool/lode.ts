// The pool's lode cards (A3 r1; part P-lode, 2026-12-12): the lode road (synthesis 8.5, 10.1). Its scaler, Burst the
// Vein, reads the ore dug beyond the seam's own (LN167 R5), so the starter's Picks on the face feed none of it: the
// player arranges the count with loose ore (Struck Lode, Shake Loose), Dowsing's ore dug once the seam's own is out, and
// Mother Lode's second count on every seam ore, dug on the face, by Follow the Vein, by an Auger at any metal or by
// Hammer and Gad all at once. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops, its
// identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts, which
// test/pool/contract.test.ts holds it to). Muffle, Burst the Vein and Struck Lode came here from kinds.ts unchanged (the
// contract seat); every number is the synthesis's draft, sized by M where its peers scale (cap 6, bold B9).

import type { Kind } from "../../mechanics/course/kinds.ts";

/** M at the card's tier, `m` times. */
const M = (m = 1) => ({ m, plus: 0 }) as const;

export const LODE_KINDS = {
  muffle: { name: "Muffle", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "muffle", at: "right" }] } },
  // LN167 R5 (2026-12-12): one hit on every foe of M for each ore dug beyond the seam's own this fight (cap 6: per M).
  burst: { name: "Burst the Vein", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "hitPer", who: "every", count: "oreBeyond", per: M() }] } },
  // LN80 (the owner, 2026-12-11): Struck Lode stays as it is, weak in a fight and sound as a source of ore.
  lode: {
    name: "Struck Lode", width: 1, type: "skill", rarity: "rare",
    course: { kind: "spike", arch: "lode", ops: [{ op: "hitPer", who: "every", count: "own", per: 3 }, { op: "loose", n: 1 }, { op: "oreHits", who: "every", per: 3 }], spike: { grows: 1, ring: "ore" } },
  },
  auger: { name: "Auger", width: 1, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "lode", digs: 2, deep: true, ops: [{ op: "hit", who: "front", size: M() }] } },
  follow: { name: "Follow the Vein", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "faceAt", at: "next" }] } },
  gad: { name: "Hammer and Gad", width: 2, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lode", ops: [{ op: "digAll" }] } },
  dowsing: { name: "Dowsing", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "seamAdd", d: 1 }] } },
  cart: { name: "Ore Cart", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "lode", ops: [{ op: "oreExtra", n: 1 }] } },
  motherlode: { name: "Mother Lode", width: 1, type: "skill", rarity: "rare", course: { kind: "stands", arch: "lode", ops: [{ op: "oreTwice" }] } },
  // A wall of M health for each ore dug this fight as it is built, with no mend; it feeds no road's count (S16 healthPer).
  tailings: {
    name: "Tailings Heap", width: 1, type: "skill", rarity: "common",
    course: { kind: "stands", arch: "lode", ops: [], wall: { health: M(0), mend: M(0), healthPer: { count: "oreDug", per: M() } } },
  },
  echo: { name: "Deep Echo", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lode", ops: [{ op: "repeat", at: "next", count: "marks" }] } },
  ambush: { name: "Ambush", width: 1, type: "attack", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "hit", who: "arrived", size: M(3) }] } },
  hush: { name: "Hush", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "hush", n: 3 }] } },
  paydirt: { name: "Pay Dirt", width: 1, type: "skill", rarity: "rare", course: { kind: "move", arch: "lode", ops: [{ op: "spendOre", n: 2, then: [{ op: "hit", who: "every", size: M(5) }] }] } },
  shake: { name: "Shake Loose", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lode", ops: [{ op: "loose", n: 2 }] } },
} as const satisfies Record<string, Kind>;
