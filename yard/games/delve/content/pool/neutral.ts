// The pool's neutral cards (A3 r1; part P-neutral): the neutral cards (synthesis 8.7): the row, the run and the
// answers. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops at draft numbers, its
// identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts, which
// test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5 built here from kinds.ts
// unchanged (2026-12-12); P-neutral wrote the rest of the archetype's skeleton entries here (2026-12-12).
//
// Every number is the synthesis's draft, sized by M where a peer scales (cap 6); Undermined's stacks count turns, so
// Sap's and Find the Grain's stay flat (the referee's finding 1, the contract's decision). Four skeleton cards are not
// written, each waiting on a harness ask, so no card of the pack holds an op the chassis cannot do yet: Counterweight and
// Break Guard (A3-block-strip: no verb takes Guard off a unit), Hook (A3-move-foe: no verb moves a foe), and Dig In
// (A3-guard-stays: the chassis drops Wren's Guard as her turn starts before any module is asked). Their ops are built
// and tested in mechanics/course/ops/row.ts and test/pool/neutral.test.ts; each comes in here once its ask lands.

import type { Kind } from "../../mechanics/course/kinds.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const NEUTRAL_KINDS = {
  swing: { name: "Swing Through", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "twice", at: "next" }] } },
  grain: { name: "Read the Grain", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "tier", at: "right", n: 1 }] } },
  // The referee's finding 10 (2026-12-12, P-neutral): its ring (`noise(1)`, the skeleton's `may`) is left off until it
  // is measured with the course's top removed (cap 1), as the bold critic's 4.2 asked: it read -1.9 with nothing arranged
  // before the ring was added.
  prop: { name: "Set a Prop", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", usedUp: true, ops: [{ op: "widen", n: 1 }] } },
  shim: { name: "Shim", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "tier", at: "next", n: 2 }] } },
  // 2026-12-12, P-neutral (LN79, LN85, LN86): one ring, not the synthesis's three. Three rings cost more than doubling
  // the cards to its right gains, so the searching player laid it in 7% of the turns it held it with the starter and in
  // 2% with a Cairn and Read the Grain added, winning 10 and 19 of 24 fights, a Brace's 10 and 20; at one ring 34% and
  // 16%, winning 12 and 21, Swing Through's 13 and 21 (fights 1, 3, 5, 8, 10, 11, 15, 17 on Hard, seeds 1000001 to
  // 1000003; the part's report). The ring stays its own bill (P1).
  doubleshift: { name: "Double Shift", width: 2, type: "skill", rarity: "rare", course: { kind: "move", ops: [{ op: "twice", at: "right" }, { op: "noise", n: 1 }] } },
  longshift: { name: "Long Shift", width: 1, type: "skill", rarity: "rare", course: { kind: "move", usedUp: true, ops: [{ op: "again" }] } },
  gap: { name: "Leave a Gap", width: 2, type: "skill", rarity: "rare", course: { kind: "move", ops: [{ op: "acrossGap" }] } },
  // L28: a tier for each kind laid or standing this Work, of five; a bounded count, a limit that stays (the referee's 2.2).
  // 2026-12-12, P-neutral (B5.24-routes, LN70): counted from the third kind. The starter alone lays or keeps three of the
  // five (an edge, its Drystone Wall, its Lampstone), so counted from the first it lifted every card to its right three
  // tiers with nothing arranged: the searching player won 22 of 24 fights with it in the starter, Read the Grain 14 and a
  // Brace 10. From the third: 11 alone, and 23 with a Cairn and a Wedge added, where Read the Grain wins 19 and a Brace 16
  // (the part's report). The Cairn and the Cracks card are what the player arranges.
  kit: { name: "Tinker's Kit", width: 1, type: "skill", rarity: "rare", course: { kind: "move", ops: [{ op: "tierPer", at: "right", count: "kinds", per: 1, from: 3 }] } },
  barrow: { name: "Wheelbarrow", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "returnNext", at: "next" }] } },
  aside: { name: "Set Aside", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "keep", n: 2 }] } },
  wind: { name: "Second Wind", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "drawNext", n: 2 }] } },
  // LN139 and the referee's finding 13: a power-up that keeps no place, at the draft's size; `bold.far-stronger` reads it
  // in the starter as dealt and in random drafts before its number moves.
  spit: { name: "Spit on Your Hands", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "status", who: "self", status: "rise", stacks: s(1) }] } },
  hail: { name: "Hail of Stones", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", ops: [{ op: "hits", who: "front", size: s(1), times: 2 }] } },
  getbehind: { name: "Get Behind the Wall", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "reachToWalls" }] } },
  salt: { name: "Salt the Blocks", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "thaw" }] } },
  peg: { name: "Take Down a Peg", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "strip", who: "front", what: "rise" }] } },
  sap: { name: "Sap", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "status", who: "front", status: "undermined", stacks: s(0, 3) }] } },
  findgrain: { name: "Find the Grain", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "status", who: "every", status: "undermined", stacks: s(0, 1) }] } },
  // L28: a hit for each different status on the front foe; bounded by the statuses there are, a limit that stays.
  weakspot: { name: "Every Weak Spot", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", ops: [{ op: "hitPerStatuses", who: "front", size: s(2) }] } },
  door: { name: "Brace the Door", width: 2, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "guardPer", count: "foes", size: s(1) }] } },
  cavein: { name: "Cave-In", width: 3, type: "attack", rarity: "rare", course: { kind: "move", usedUp: true, ops: [{ op: "hit", who: "every", size: s(5) }, { op: "stone", who: "every", size: s(0) }, { op: "noise", n: 3 }] } },
  // Its fell is read off the hits family row makes (`hits`, once): a plain `hit` notes no fell for `oreOnFall`
  // (mechanics/course/ops/row.ts; the part's report asks the skeleton's shape to read `hits`).
  luckyfind: { name: "Lucky Find", width: 1, type: "attack", rarity: "common", course: { kind: "move", ops: [{ op: "hits", who: "front", size: s(1), times: 1 }, { op: "oreOnFall", n: 1 }] } },
  commission: { name: "Keld's Commission", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", usedUp: true, ops: [{ op: "forgeFree", n: 1 }] } },
  crust: { name: "Crust of Bread", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", usedUp: true, ops: [{ op: "mend", size: s(2) }] } },
  clear: { name: "Clear the Rubble", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "exhaustJunk" }] } },
} as const satisfies Record<string, Kind>;
