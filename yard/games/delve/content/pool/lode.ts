// The pool's lode cards (A3 r1; part P-lode, 2026-12-12): the lode road (synthesis 8.5, 10.1). Its scaler, Burst the
// Vein, reads each ore dug in its Work and, from before it, the ore dug beyond the seam's own (LN167 R5; 2026-12-22: it
// hits after the Work, so the digger on the face feeds it). The player arranges the count with loose ore (Struck Lode,
// Shake Loose) and Mother Lode's second count on every seam ore, dug on the face, by Follow the Vein, by a Deep Drill at any metal or by
// Strip the Seam all at once. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops, its
// identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts, which
// test/pool/contract.test.ts holds it to). Muffle, Burst the Vein and Struck Lode came here from kinds.ts unchanged (the
// contract seat); every number is the synthesis's draft, sized by M where its peers scale (cap 6, bold B9).

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT_NEXT } from "../../mechanics/course/tiers.ts";

/** M at the card's tier, `m` times. */
const M = (m = 1) => ({ m, plus: 0 }) as const;

export const LODE_KINDS = {
  // A6 r1 builder (2026-12-21; LN749, census.no-dud): the card it quiets also fires a tier up, so Muffle pays for its block.
  // Taking no card, the reference with Muffle added fought 1.28 more fights a run, against 0.60 as it was (dev[0..200)).
  muffle: { name: "Muffle", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "tier", at: "next", n: [1, 1, 2, 3, 4] }, { op: "muffle", at: "right" }] } },
  // 2026-12-22: after the Work, since the digger on the face fires last: as first built (LN167 R5) it counted before that
  // dig and hit for nothing. Each ore counts once; ore from before this Work only where it was beyond the seam's own.
  // 2026-12-22: it climbs, 2 for the first ore at stone and 2 more for each than for the one
  // before (6, 20, 42 and 110 for 2, 4, 6 and 10 ore; it was 5 an ore, the one road's count that only added), so digging
  // a seam out at once is a turn. Under one Pick's four ore it hits for less than it did.
  // 2026-12-22: half the ore of its Work goes up in the blast (`burns`), so each turn is the blast or ore for the forge. A
  // first step of 1 was tried with it: the first morning's five ore left the Stone Ring standing at 25, and a test player
  // who blasts all he can lost 7 of 20 Hard runs in Act 1, to 2 without it and 0 or 1 on Cracks, Cairns and Light. All of
  // the ore was tried too: a deck built round it won 6 of 44 Hard runs, and 18 on the same starts with none gone; an
  // ordinary fight of Act 3 took 31 health where it had taken 14.
  // 2026-12-22: and it shakes 1 ore loose each time, heard as every loose ore is. A meadow seam's four ore are gone after
  // two digs, and in forced Ore runs it came to the hand 2.9 times an Act 1 fight and was laid 0.65 times, with nothing
  // left to count. Laid alone three times it hits every foe for 2, 6 and 12. If it takes too much, its noise goes up.
  burst: { name: "Burst the Vein", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "loose", n: 1 }, { op: "hitPer", who: "every", count: "oreBeyond", per: { m: 0.4, plus: 0 }, after: true, climbs: true, burns: true }] } },
  // LN80 (the owner, 2026-12-11): Struck Lode stays as it is, weak in a fight and sound as a source of ore.
  lode: {
    name: "Struck Lode", width: 1, type: "skill", rarity: "rare",
    course: { kind: "spike", arch: "lode", ops: [{ op: "hitPer", who: "every", count: "own", per: 3 }, { op: "loose", n: 1 }, { op: "oreHits", who: "every", per: 3 }], spike: { grows: 1, ring: "ore" } },
  },
  auger: { name: "Deep Drill", width: 1, type: "attack", rarity: "uncommon", course: { kind: "edge", arch: "lode", digs: 2, deep: true, ops: [{ op: "hit", who: "front", size: M() }] } },
  follow: { name: "Follow the Vein", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "faceAt", at: "next" }, LIFT_NEXT] } },
  gad: { name: "Strip the Seam", width: 2, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lode", ops: [{ op: "digAll" }, LIFT_NEXT] } },
  // 2026-12-22: the seam unbroken is a shield, so to dig it or to stand behind it is the choice.
  dowsing: { name: "Behind the Ore", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "guardPer", count: "oreLeft", size: { m: 0, plus: 0, d: 1 } }] } },
  // A3 r2 (bold R9; LN85, LN88, content.dud-census: -1.45 fights a run, a block held for the fight for ore the run
  // spends later): it goes beside the course after its Work, as the Lampstone does, and rides every dig from there.
  cart: { name: "Ore Cart", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "lode", beside: true, ops: [{ op: "oreExtra", n: [1, 1, 2, 3, 4] }] } },
  // A3 r2 (bold R13, tried and taken back): adding D to the seam at every Work made a loop that grew without end. Deep
  // Echo repeats the next card once for each time the dark heard you; laid before Staircase it lifted Mother Lode and
  // the digger after it by that many tiers, the seam gained D at that tier, the dig was heard, and the marks doubled each
  // Work (the fire census's T2, Regular dev seed 1002544: 33, 92, 188, 381, 766, 1533, 3067 marks in one fight) until the
  // engine's events could not be read. It counts the seam's ore again, as built in r1.
  motherlode: { name: "Mother Lode", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "lode", ops: [{ op: "oreAgain", n: [1, 1, 2, 3, 4] }] } },
  // A wall of M health for each ore dug this fight, with no mend (S16 healthPer). 2026-12-22: it gains it after the Work,
  // since the digger on the face fires last, and with no ore dug it breaks.
  tailings: {
    name: "Dirt Heap", width: 1, type: "skill", rarity: "common",
    // A3 r2 (the true-text C6): it is a wall on its face, so it counts as one: Topple throws it down, and the Fold and
    // Pen Them In count it, where it fed no count and Topple left it standing.
    course: { kind: "stands", arch: "lode", feeds: "wall", ops: [], wall: { health: M(0), mend: M(0), healthPer: { count: "oreDug", per: M() } } },
  },
  // A3 r2 fixer (the referee's F4): each fire more needs one more mark than the last (ops/noise.ts `climbed`).
  echo: { name: "Deep Echo", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lode", ops: [{ op: "repeat", at: "next", count: "marks", climb: true }, LIFT_NEXT] } },
  ambush: { name: "Ambush", width: 1, type: "attack", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "hit", who: "arrived", size: M(3) }] } },
  // A6 r1 builder (2026-12-21; LN749, census.no-dud): Hush also guards for M + 1, so the Work it quiets is a Work defended.
  // Taking no card, the reference with Hush added fought 1.12 more fights a run, against 0.49 as it was (dev[0..200)).
  hush: { name: "Hush", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lode", ops: [{ op: "hush", n: 3 }, { op: "guard", size: { m: 1, plus: 1 } }] } },
  paydirt: { name: "Throw Ore", width: 1, type: "skill", rarity: "rare", course: { kind: "move", arch: "lode", ops: [{ op: "spendOre", n: 2, then: [{ op: "hit", who: "every", size: M(5) }] }] } },
  // A6 r1 builder (2026-12-21; LN749, census.no-dud): the stones it shakes loose fall on every foe for M, so Shake Loose
  // does a block's work in a deck that has no lode yet. Taking no card, the reference with it added fought 2.58 more fights
  // a run, against 1.91 fewer as it was (dev[0..200)).
  shake: { name: "Shake Loose", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lode", ops: [{ op: "loose", n: 2 }, { op: "hits", who: "every", size: M(1), times: 1 }] } },
} as const satisfies Record<string, Kind>;
