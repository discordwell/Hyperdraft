// The pool's quarry cards (A3 r1; part P-quarry): the quarry road (synthesis 8.6): Feather and Plug doubles the Cracks
// on every foe. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops at draft numbers,
// its identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts, which
// test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5 built here from kinds.ts
// unchanged (2026-12-12); P-quarry wrote the archetype's ten here (2026-12-12).
//
// The road (synthesis 10.1, 10.2): Cracks tick at each foe's turn start, past Guard, and never fall (L122). The appliers
// put them on; Feather and Plug doubles them; Split the Stone and Shatter cash them, Run the Crack and Fault Line spread
// them, Hold the Split turns them into Guard, and Quarryman's Bar (2026-12-22) adds them to every edge's hit. What the
// player decides, late too (LN137): when to double, when to cash, when to spread. A stack a card puts on is sized by M
// (bold B9; the referee's finding 1), or by D where a count or a second foe takes it as well (2026-12-22), so the forge
// raises each applier.

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT_NEXT } from "../../mechanics/course/tiers.ts";

const s = (m: number, plus = 0) => ({ m, plus });
/** D by the tier it fires at: 1, 2, 3, 4, 7. */
const D = { m: 0, plus: 0, d: 1 };

export const QUARRY_KINDS = {
  // The road's scaler: it reads the Cracks the appliers put on (`cracksFront` is its measure's word) and doubles them on
  // every foe. Its price is its width and three rings a doubling (synthesis 10.4 line 1: twice behind Swing Through is
  // six rings). 2026-12-22: it cracks every foe before it doubles, so the first one laid is a start and not a dead card.
  featherplug: {
    name: "Feather and Plug", width: 2, type: "skill", rarity: "rare",
    course: { kind: "move", arch: "quarry", ops: [{ op: "status", who: "every", status: "cracks", stacks: s(1) }, { op: "double", who: "every", status: "cracks" }, { op: "noise", n: 3 }] },
  },
  // 2026-12-22: and as many more for each hit of the next card, so it wants many small ones: a Drive Home between Cairns.
  wedge: { name: "Wedge", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "quarry", ops: [{ op: "status", who: "front", status: "cracks", stacks: s(1) }, { op: "statusByNext", at: "next", status: "cracks", stacks: s(1) }] } },
  // A digger that cracks the room as it digs (S31; T14: it says so on its own face). Off the face it is a plain hit. Its
  // Cracks are M, not D: the decided "Cracks D" is a flat ladder a Size cannot say, and B9 sizes every stack by M.
  drill: {
    name: "Plug Drill", width: 1, type: "attack", rarity: "common",
    course: { kind: "edge", arch: "quarry", digs: 1, ops: [{ op: "hit", who: "front", size: s(1) }], onFace: [{ op: "status", who: "every", status: "cracks", stacks: s(1) }] },
  },
  // 2026-12-22: it reads the Cracks on an edge's hits, where it gave them there beside Brittle Ground, which does on any: with
  // one before the other, each hit makes the next one bigger. And it cracks the front foe itself at each Work, a few (D), so it
  // pays from the first one with nothing before it: laid with no Cracks about it did nothing, and it was laid least.
  // From bluesilver up it counts each of the Cracks more than once (LN733: a raise changes what multiplies), so Cracks that
  // grow all fight and the edges in the row multiply each other: beside Drill the Line, the road that reaches Act 3 with no
  // Temper. Its price is a block for the fight, and it lifts nothing until something is cracked.
  bar: { name: "Quarryman's Bar", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "quarry", ops: [{ op: "status", who: "front", status: "cracks", stacks: D }, { op: "statusLifts", at: "right", status: "cracks", per: [1, 1, 2, 3, 4] }, LIFT_NEXT] } },
  // B6: the standing applier, on every hit laid to its right (Drive Home's separate hits each give Cracks), sized by M (the
  // referee's finding 1). A3 r2 (bold R5; B5.24-routes, LN297): only to a foe already cracked, at 2M, so the starter's own
  // hits feed it nothing until a Wedge, a Plug Drill or a keepsake has cracked the foe: a count the player arranges, the
  // height kept by doubling the stacks. Alone in the starter it cleared the growth line at 8.32
  // (run/results/A3/r2/p0/judge-bold.md section 4).
  brittle: { name: "Brittle Ground", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "quarry", ops: [{ op: "statusOnHits", at: "right", status: "cracks", stacks: s(2), from: 1 }] } },
  // A6 r1 builder (2026-12-21; LN749, census.no-dud, LN452): it cracks the front foe for M before every foe takes its
  // Cracks, so it starts the count it spends. Taking no card, the reference with it added fought 4.29 more fights a run
  // than with it as it was [+3.65, +4.94] (dev[0..120)); as it was it read at a never-played card's level. Cracks on every
  // foe first read 5.20 over nothing and made it Drill the Line with a tick: the front foe only.
  split: { name: "Split the Stone", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "quarry", ops: [{ op: "status", who: "front", status: "cracks", stacks: s(1) }, { op: "tick", who: "every", status: "cracks" }] } },
  shatter: { name: "Shatter", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", arch: "quarry", ops: [{ op: "hitStatus", who: "front", status: "cracks", per: [3, 3, 4, 5, 6], clear: true }] } },
  runcrack: { name: "Run the Crack", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "quarry", ops: [{ op: "status", who: "front", status: "cracks", stacks: D }, { op: "copyStatus", from: "front", to: "every", status: "cracks" }] } },
  // Guard 1 for each Crack on the front foe. Its count is already sized by M (each applier's M), so its size per Crack
  // stays 1: M a Crack would square the ladder (Guard 50 at stone behind ten Cracks); the referee's finding 9 lists it as
  // a number that stays, and why. What a raise gives is the M beside it (2026-12-22).
  holdsplit: { name: "Hold the Split", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "quarry", ops: [{ op: "guardPer", count: "cracksFront", size: s(0, 1) }, { op: "guard", size: s(1) }] } },
  // A6 r1 builder (2026-12-21; LN749, census.no-dud, LN452): as it is built every foe gains Cracks M, so the line it
  // carries starts with it. Taking no card, the reference with it added fought 1.09 more fights a run, against 1.93 fewer
  // as it was (dev[0..120)).
  // 2026-12-22: a common, and every fall passes them on (passon.ts): the foes of Act 2 come in twos and in a second wave,
  // and what was put on the first was lost with it.
  // It leaves its block after its Work, as the Lampstone does: standing on it, a deck did worse at Act 2's first fight
  // with it than without (28.3 health lost against 24.1; beside the course 24.4).
  faultline: { name: "Fault Line", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "quarry", beside: true, ops: [{ op: "carryStatus", status: "cracks", to: "front" }], onBuild: [{ op: "status", who: "every", status: "cracks", stacks: s(1) }] } },
  // A4 r2 (2026-12-18; the owner's LN452: "how do I give a foe cracks? not seeing a lot of cards that do it"; LN453,
  // LN460): three more cards that start Cracks on a foe that has none, one at each rarity, none on the front foe alone,
  // beside Wedge (the front foe) and Plug Drill (every foe, on the face). Brittle Ground keeps A3 r2's rule, Cracks only on
  // a foe already cracked: its reason holds (alone in the starter it fed on its own hits and read self-starting), and these
  // are the starters a player arranges for it.
  // Names and numbers on measurement: run/results/A4/r2/p0/author-act-one.md.
  // 2026-12-22: Scoring Iron is for one big hit, as Wedge is for many small ones, where it was a Spalling Hammer on the
  // farthest foe; and Drill the Line counts the edges of its Work, so it is the common that joins the two roads.
  scoring: { name: "Scoring Iron", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "quarry", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "statusByNext", at: "next", status: "cracks", stacks: "dealt" }] } },
  drillline: { name: "Drill the Line", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "quarry", ops: [{ op: "statusPer", who: "every", status: "cracks", count: "edges", per: D }] } },
  // 2026-12-23, by what an act costs: it leaves its block after its Work, so one act goes on for the fight. It adds only to
  // what is cracked, so a deck with no other Cracks has no use for it, and one with them cracks each new foe first.
  freezethaw: { name: "Freeze and Thaw", width: 1, type: "skill", rarity: "rare", course: { kind: "stands", arch: "quarry", beside: true, ops: [{ op: "status", who: "every", status: "cracks", stacks: s(1), from: 1 }] } },
  // A4 r3 (2026-12-19; the owner's LN465: "we need a common that does damage and cracks"; LN478): a common edge that hits
  // the front foe and cracks it, in one card, beside Wedge, Plug Drill and Scoring Iron, the commons that already start
  // Cracks. Numbers on measurement: run/results/A4/r3/p0/author-act-one.md.
  // 2026-12-22: its hit is the foe's Cracks, these with them, and they stay. The first is the 5 and 5 it was, and each after
  // is bigger: decks of Cracks won 4 of 44 runs on Hard for want of a blow, since Cracks bite once a turn and never the first.
  spalling: { name: "Spalling Hammer", width: 1, type: "attack", rarity: "common", course: { kind: "edge", arch: "quarry", ops: [{ op: "status", who: "front", status: "cracks", stacks: s(1) }, { op: "hitStatus", who: "front", status: "cracks", per: 1, clear: false }] } },
} as const satisfies Record<string, Kind>;
