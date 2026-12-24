// The pool's neutral cards (A3 r1; part P-neutral): the neutral cards (synthesis 8.7): the row, the run and the
// answers. Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the course's ops at draft numbers, its
// identity (name, width, kind, rarity, archetype) the decided pool's (content/pool/skeleton.ts, which
// test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5 built here from kinds.ts
// unchanged (2026-12-12); P-neutral wrote the rest of the archetype's skeleton entries here (2026-12-12).
//
// Every number is the synthesis's draft, sized by M where a peer scales (cap 6); Undermined's stacks count turns, so
// Collapse's and Undermine's stay flat (the referee's finding 1, the contract's decision). A3 r2 (the critics B1 and R8,
// LN359): Hunker Down, Drop Your Guard and Break Guard come in as decided, on core's keepsBlock and loseBlock. Hook stays out:
// core's moveEnemy moved a foe with no event, so a step's events did not add up to its state (ask A3-move-foe-event).
// Core says `moved` since 2026-12-22 (the Standing Stones), so nothing holds Hook but the choice. Its op is built and tested.

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT, LIFT_NEXT } from "../../mechanics/course/tiers.ts";

const s = (m: number, plus = 0) => ({ m, plus });
/** `d` times D, the smaller ladder: a number a large count multiplies. */
const dig = (d: number) => ({ m: 0, plus: 0, d });

export const NEUTRAL_KINDS = {
  swing: { name: "Once More", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "twice", at: "next" }, LIFT_NEXT] } },
  grain: { name: "Staircase", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "climb", at: "right", last: LIFT }] } },
  // The referee's finding 10 (2026-12-12, P-neutral): its ring (`noise(1)`, the skeleton's `may`) is left off until it
  // is measured with the course's top removed (cap 1), as the bold critic's 4.2 asked: it read -1.9 with nothing arranged
  // before the ring was added.
  prop: { name: "Set a Prop", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", usedUp: true, ops: [{ op: "widen", n: 1 }, { op: "guard", size: s(1) }] } },
  shim: { name: "Step Up", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "tier", at: "next", n: [2, 2, 3, 4, 5] }] } },
  // 2026-12-12, P-neutral (LN79, LN85, LN86): one ring, not the synthesis's three. Three rings cost more than doubling
  // the cards to its right gains, so the searching player laid it in 7% of the turns it held it with the starter and in
  // 2% with a Cairn and Staircase added, winning 10 and 19 of 24 fights, a Brace's 10 and 20; at one ring 34% and
  // 16%, winning 12 and 21, Once More's 13 and 21 (fights 1, 3, 5, 8, 10, 11, 15, 17 on Hard, seeds 1000001 to
  // 1000003; the part's report). The ring stays its own bill (P1).
  doubleshift: { name: "Double Shift", width: 2, type: "skill", rarity: "rare", course: { kind: "move", ops: [{ op: "twice", at: "right" }, LIFT_NEXT, { op: "noise", n: 1 }] } },
  // A3 r2 (bold R11; B13, B1.4-risk-relics): not used up, two rings a play: once a fight was the last spelling of a cap
  // the pool removed, and the late choice it leaves (fire the board twice, or lay another card in its block) is LN137's.
  longshift: { name: "Long Shift", width: 1, type: "skill", rarity: "rare", course: { kind: "move", ops: [{ op: "again", up: [0, 0, 0, 1, 1] }, { op: "noise", n: [2, 2, 1, 1, 0] }] } },
  gap: { name: "Leave a Gap", width: 1, type: "skill", rarity: "rare", course: { kind: "move", ops: [{ op: "acrossGap", up: LIFT }] } },
  // L28: a tier for each kind laid or standing this Work, of five; a bounded count, a limit that stays (the referee's 2.2).
  // 2026-12-12, P-neutral (B5.24-routes, LN70): counted from the third kind. The starter alone lays or keeps three of the
  // five (an edge, its Drystone Wall, its Lampstone), so counted from the first it lifted every card to its right three
  // tiers with nothing arranged: the searching player won 22 of 24 fights with it in the starter, Staircase 14 and a
  // Brace 10. From the third: 11 alone, and 23 with a Cairn and a Wedge added, where Staircase wins 19 and a Brace 16
  // (the part's report). The Cairn and the Cracks card are what the player arranges.
  kit: { name: "Bit of Everything", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "tierPer", at: "right", count: "kinds", per: 1, from: 3 }, LIFT_NEXT] } },
  // A6 r1 builder (2026-12-21; LN749, census.no-dud): Wheelbarrow also guards for M + 1, so the Work it carries a card
  // back from is defended. Taking no card, the reference with it added fought 0.61 more fights a run than with it as it
  // was [+0.13, +1.09] (dev[0..120)); as it was it read under a never-played card.
  barrow: { name: "Wheelbarrow", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "returnNext", at: "next" }, { op: "guard", size: s(1, 1) }] } },
  aside: { name: "Set Aside", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "keep", n: [1, 2, 3, 4, 5] }] } },
  wind: { name: "Second Wind", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "guard", size: s(1) }, { op: "drawNext", n: [2, 2, 3, 3, 4] }] } },
  // LN139 and the referee's finding 13: a power-up that keeps no place, at the draft's size; `bold.far-stronger` reads it
  // in the starter as dealt and in random drafts before its number moves.
  spit: { name: "Spit on Your Hands", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "status", who: "self", status: "rise", stacks: s(1) }] } },
  // A3 r2 (the sameness judge's M3: two hits on the front foe was Hammer's act as a move): two hits on every foe, an
  // act of its own, each lifted by Rise.
  hail: { name: "Hail of Stones", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", ops: [{ op: "hits", who: "every", size: s(1), times: 2 }] } },
  getbehind: { name: "Get Behind the Wall", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "guard", size: s(1) }, { op: "reachToWalls" }] } },
  salt: { name: "Salt the Ice", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "thaw" }, { op: "sand", n: [2, 2, 3, 4, 5] }] } },
  // 2026-12-22: what it takes, Wren has, so it answers a foe that has climbed and starts her own; and it hits when none has.
  peg: { name: "Take Down a Peg", width: 1, type: "attack", rarity: "common", course: { kind: "move", ops: [{ op: "strip", who: "front", what: "rise", gain: true }, { op: "hit", who: "front", size: s(1) }] } },
  // 2026-12-22: the one card that reads how much a foe is Undermined, which Undercut, Undermine and the Loose Floorboard add to.
  sap: { name: "Collapse", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", ops: [{ op: "status", who: "front", status: "undermined", stacks: s(0, 2) }, { op: "hitStatus", who: "front", status: "undermined", per: s(1), clear: false }] } },
  findgrain: { name: "Undermine", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "status", who: "every", status: "undermined", stacks: [1, 1, 2, 3, 4] }] } },
  // L28: a hit for each different status on the front foe; bounded by the statuses there are, a limit that stays.
  weakspot: { name: "Every Weak Spot", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", ops: [{ op: "hitPerStatuses", who: "front", size: s(2) }] } },
  door: { name: "Brace the Door", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "braceDoor", size: s(1) }] } },
  cavein: { name: "Cave-In", width: 3, type: "attack", rarity: "rare", course: { kind: "move", usedUp: true, ops: [{ op: "hit", who: "every", size: s(5) }, { op: "stone", who: "every", size: s(0) }, { op: "noise", n: 3 }] } },
  // Its fell is read off the hits family row makes (`hits`, once): a plain `hit` notes no fell for `oreOnFall`
  // (mechanics/course/ops/row.ts; the part's report asks the skeleton's shape to read `hits`).
  luckyfind: { name: "Lucky Find", width: 1, type: "attack", rarity: "common", course: { kind: "move", ops: [{ op: "hits", who: "front", size: s(1), times: 1 }, { op: "oreOnFall", n: 1 }] } },
  commission: { name: "Keld's Favour", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", usedUp: true, ops: [{ op: "guard", size: s(1) }, { op: "forgeFree" }] } },
  // 2026-12-22: it mends before it hits, since a fight its hit ends takes no op after it.
  crust: { name: "Crust of Bread", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", usedUp: true, ops: [{ op: "mend", size: s(2) }, { op: "hitPer", who: "front", count: "lost", per: 1 }] } },
  clear: { name: "Clear the Rubble", width: 1, type: "attack", rarity: "common", course: { kind: "move", ops: [{ op: "hitPer", who: "every", count: "hand", per: dig(1) }, { op: "exhaustJunk" }] } },
  // A3 r2 (the critics B1 and R8; LN141): Guard doubled and Guard spent (2026-12-22). Hunker Down doubles what Wren holds;
  // Drop Your Guard spends it on a hit, so defence pays once, not twice. Break Guard answers a foe's Guard.
  digin: { name: "Hunker Down", width: 1, type: "skill", rarity: "common", course: { kind: "move", ops: [{ op: "guard", size: { m: 0, plus: 0, d: 1 } }, { op: "doubleGuard" }] } },
  counterweight: { name: "Drop Your Guard", width: 1, type: "attack", rarity: "uncommon", course: { kind: "move", ops: [{ op: "guard", size: s(1) }, { op: "hitGuard", who: "front" }] } },
  // 2026-12-24: it is read from the hand as a card digs (ops/dig.ts `hitsWithDig`).
  grease: { name: "Elbow Grease", width: 1, type: "skill", rarity: "common", course: { kind: "move", unlaid: true, ops: [{ op: "digHits", n: [1, 1, 2, 3, 4] }] } },
  // 2026-12-24: it takes no block of its own, and frees the one it is laid on.
  lastjob: { name: "One Last Job", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", on: "standing", ops: [{ op: "lastJob", n: [3, 3, 4, 5, 7] }] } },
  // 2026-12-24: it asks for two copies in one row.
  bothhands: { name: "Both Hands", width: 1, type: "attack", rarity: "common", course: { kind: "move", ops: [{ op: "hit", who: "front", size: s(1) }, { op: "pair", n: [1, 1, 2, 3, 4] }] } },
  // 2026-12-24: ore tonight or Guard now. Once a fight: with an Ore Cart and a Muffle it gave Guard and ore every turn, silently and for ever.
  putback: { name: "Put It Back", width: 1, type: "skill", rarity: "common", course: { kind: "move", usedUp: true, ops: [{ op: "putBack", size: s(1) }] } },
  // 2026-12-24: which turn, and which block, is worth a block for the rest of the fight.
  bridge: { name: "Burn That Bridge", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", ops: [{ op: "burnBlock", size: s(2) }] } },
  // 2026-12-24: where it is laid is how long she waits, and what stands to its right it jumps.
  runaway: { name: "Runaway Cart", width: 1, type: "attack", rarity: "uncommon", course: { kind: "stands", ops: [{ op: "roll", per: s(2) }] } },
  // 2026-12-24: whether to wake it on purpose. Once a fight: what it wakes stays turned for the rest of it.
  bone: { name: "Throw It a Bone", width: 1, type: "skill", rarity: "rare", course: { kind: "move", usedUp: true, ops: [{ op: "bone", times: [1, 1, 2, 3, 4] }] } },
  // 2026-12-24: a room that is too much at once, parted in two; whoever drops is met again in the next fight, and in a boss's room there is no way down.
  downstairs: { name: "See You Downstairs", width: 2, type: "skill", rarity: "rare", course: { kind: "move", usedUp: true, ops: [{ op: "drop", parts: [1, 1, 2, 3, 4] }] } },
  breakguard: { name: "Break Guard", width: 1, type: "attack", rarity: "common", course: { kind: "move", ops: [{ op: "strip", who: "front", what: "guard" }, { op: "hit", who: "front", size: s(1) }] } },
} as const satisfies Record<string, Kind>;
