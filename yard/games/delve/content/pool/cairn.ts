// The pool's cairn cards (A3 r1; part P-cairn): the cairn road (synthesis 8.1): Drive Home reads the Cairns standing.
// Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops at draft numbers, its identity
// (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts, which test/pool/contract.test.ts
// holds it to). The contract seat moved the kinds T3 and T5 built here from kinds.ts unchanged (2026-12-12).
//
// P-cairn (2026-12-12) wrote the rest of the road from the synthesis's 8.1 at its draft numbers (M the card's magnitude,
// rise(n) n(n+1)/2), so the road holds more than one thing to decide, late in a run too (LN136, LN137, LN143, LN144,
// LN150; synthesis 10.2): which Cairn where (Guide Stone before the payload, Waymark in the dark, Standing Stone when
// the hits come, Heaped Cairn's two counts on one block, Rocking Stone early, for the block it brings), which payload
// (Drive Home, Landslide on a full room, Stand Behind the Stones when the intents are large), when to spend the count
// and build again (Landslide frees the blocks), and Capstone's block against one more Cairn. Every card that is a
// Cairn feeds `cairn`, so Drive Home, Landslide and every lifter read one count (ops/counts.ts `countOf`).

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT_NEXT } from "../../mechanics/course/tiers.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const CAIRN_KINDS = {
  // T3 round 5 (LN44, LN71; synthesis 2.4, 6.1, promise 25): its count is the Cairns standing on the course, 1 + c(c+1)/2
  // sizes; it is a move, not an edge, so Temper does not raise it. The cairn road's scaler.
  drive: {
    name: "Drive Home", width: 1, type: "attack", rarity: "uncommon",
    course: { kind: "move", arch: "cairn", ops: [{ op: "hitStanding", who: "front", size: s(1), count: "cairn", base: 1 }] },
  },
  // 2026-12-22, the rule for the forge: a raise gives the next card tiers more (tiers.ts `LIFT`), here and on every card
  // that changes the cards after it.
  cairn: { name: "Cairn", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "cairn", feeds: "cairn", ops: [{ op: "tier", at: "right", n: 1 }, LIFT_NEXT] } },
  // A Cairn that is a light: every foe is lit while it stands, and the light count (S10) reads it beside the Cairns, so
  // it bridges to the lamplight road; the dark's answer for a cairn deck.
  waymark: { name: "Waymark", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "cairn", feeds: "cairn", feedsAs: [1, 1, 2, 2, 3], ops: [{ op: "light", n: [1, 1, 1, 2, 2] }] } },
  // The road's guard: a Cairn that gives Guard M at every Work, the only Cairn that defends, and half of what Guard Wren
  // holds stays to her next turn, for the cards that spend or double it (2026-12-22).
  standing: { name: "Standing Stone", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "cairn", feeds: "cairn", ops: [{ op: "guard", size: s(1) }, { op: "halfGuard" }] } },
  // A4 r3 (2026-12-19; LN467, LN479: one to three cards made to join two roads): a bridge of the Cairns and the Cracks.
  // Standing Stone's shape with Cracks in place of Guard: at every Work it stands the front foe gains M Cracks, and it
  // counts as a Cairn, so a cairn deck starts Cracks for the quarry's readers and a quarry deck feeds Drive Home.
  wedgecairn: { name: "Wedge Cairn", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "cairn", feeds: "cairn", ops: [{ op: "status", who: "front", status: "cracks", stacks: s(1) }] } },
  // Two Cairns on one block (S10 `feedsAs`); it lifts only the next card, where the Cairn lifts every card to its right.
  heaped: { name: "Heaped Cairn", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "cairn", feeds: "cairn", feedsAs: 2, ops: [{ op: "tier", at: "next", n: [1, 1, 2, 3, 4] }] } },
  // A Cairn that makes the next card fire twice at every Work: the block before the payload.
  guide: { name: "Guide Stone", width: 1, type: "skill", rarity: "rare", course: { kind: "stands", arch: "cairn", feeds: "cairn", ops: [{ op: "twice", at: "next" }, LIFT_NEXT] } },
  // 2026-12-22: the road's common that hits, and it takes no block. A cairn deck met the Great Tor with four blocks, and each
  // Cairn kept one from a card that hits (27 dealt a turn; 12 of 34 forced decks ended there). A Cairn that hit but kept its
  // block did no better there, and neither did one that only brought a block; this does both. It was Set the Foot, a footing
  // for one Work that no deck laid, and keeps that card's id, so a run saved with one goes on.
  foot: { name: "Rocking Stone", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "cairn", feeds: "cairn", onBuild: [{ op: "widen", n: 1 }], ops: [{ op: "hitPer", who: "front", count: "cairn", per: s(1) }] } },
  // Not a Cairn: every card to its right fires a tier higher for each Cairn standing (S11), so it weighs its block
  // against one more Cairn.
  capstone: { name: "Capstone", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "cairn", ops: [{ op: "tierPer", at: "right", count: "cairn", per: 1 }, LIFT_NEXT] } },
  // The cash-in (S23, ops/stones.ts): every Cairn thrown down, rise(c) hits of 2M on every foe, the blocks free.
  landslide: { name: "Landslide", width: 1, type: "attack", rarity: "rare", course: { kind: "move", arch: "cairn", ops: [{ op: "cairnfall", who: "every", size: s(2) }] } },
  // The payload when the intents are large: Guard M x (1 + rise(c)) (S13).
  behindstones: { name: "Stand Behind the Stones", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "cairn", ops: [{ op: "guardRise", count: "cairn", size: s(1), base: 1 }] } },
  // A Cairn that counts the cards laid to its right, from Work to Work, and fires every fourth of them more (2026-12-22; it
  // was a move that drew a card for each Cairn): the row is laid so that the fourth is the card worth it.
  counting: { name: "Counting Stones", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "cairn", feeds: "cairn", ops: [{ op: "countLaid", every: 4, times: [2, 2, 3, 4, 5] }] } },
  // The next card fires a tier higher for each Cairn standing (S11): Capstone's lift for one card, with no block kept.
  // A6 r1 builder (2026-12-21; LN749, census.no-dud): every card to its right also gains a tier this Work, so it does a
  // block's work before the road has a Cairn. Taking no card, the reference with it added fought 1.07 more fights a run,
  // against 0.27 fewer as it was (dev[0..120)).
  readstones: { name: "Read the Stones", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "cairn", ops: [{ op: "tier", at: "right", n: 1 }, { op: "tierPer", at: "next", count: "cairn", per: 1 }, LIFT_NEXT] } },
} as const satisfies Record<string, Kind>;
