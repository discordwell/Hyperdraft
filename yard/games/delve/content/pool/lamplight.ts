// The pool's lamplight cards (A3 r1; part P-lamplight): the lamplight road (synthesis 8.4): Light the Room reads the
// lights lit, from the third, and is one of them (A4 r2, LN442). Each entry is a kind (mechanics/course/kinds.ts `Kind`) written in the
// course's ops at draft numbers, its identity (name, width, kind, rarity, archetype) the decided pool's
// (content/pool/skeleton.ts, which test/pool/contract.test.ts holds it to). The contract seat moved the kinds T3 and T5
// built here from kinds.ts (2026-12-12); P-lamplight wrote the rest of the archetype and Light the Room as B3.
//
// Every light here counts in the lights lit (family `counts`, S10: a thing whose ops hold `light`, on the course or
// beside it; A4 r2, LN444: the one count of light, which every lamplight card reads and the fight page shows). Lights that keep their block (Moonstone, Lamp Niche) and lights that go beside the
// course (the Lampstone, Glowworm Jar) are told apart on the face (T12; B5.29-look-alike).

import type { Kind } from "../../mechanics/course/kinds.ts";
import { LIFT, LIFT_NEXT, NEXT_LEVEL } from "../../mechanics/course/tiers.ts";

const s = (m: number, plus = 0) => ({ m, plus });

export const LAMPLIGHT_KINDS = {
  // 2026-12-22: and M for each Blinded a foe holds, so what blinds feeds it (Moonstone, Pen Them In, Swinging Gate, a raised
  // Lampstone, the Shiny Mallet).
  dazzle: { name: "Dazzle", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lamplight", ops: [{ op: "hit", who: "lit", size: s(1, 1), perStatus: { status: "blinded", per: s(1) } }] } },
  // Cap 6 (synthesis 2; the skeleton): sized by M, 2M (10 at stone, as the flat 10 it was), so it keeps up a tier up.
  pail: { name: "False Dawn", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lamplight", usedUp: true, ops: [{ op: "stone", who: "night", size: s(2) }] } },
  // LN92 (1) (2026-12-11, the maintainer; LN78, LN80): Light the Room is offered as a reward, rare.
  // B3 (2026-12-12, LN167 R2; synthesis 3, 8.4): it is the lamplight road's scaler. It lifts every card to its right
  // rise(L - 1) tiers, L the other lights set this fight (0 with one other light, 1 with two, 3, 6, 10 with five); it
  // grows by nothing and rings at every Work. LN78, LN82, LN87, LN91: as T5 r8 left it (a hit that grew a turn) it was a
  // card no deck wanted; only a deck of lights wants this one.
  // LN167 R2's measure (2026-12-12, A3 r1 P-lamplight; the report's section 3): the lamplight best deck won 36 of 100
  // whole Hard runs with Light the Room on its block, the cairn best deck 100 of 100, so it takes the referee's other way:
  // after its Work it stands beside the course, as the Lampstone does, and from there lifts every card laid, a count
  // that needs no block. On the same seeds that won 49 (24 runs gained, 11 lost); with the leaf's lamplight term the
  // report asks for, 59 on its block and 72 beside it (18 gained, 5 lost).
  // A3 r1 fixer (2026-12-12; bold.spike-proved): it is no light, so it counts only the lights the deck sets beside it,
  // from the second. As a light it counted itself and its own copies: three copies with the starter's Lampstone lifted a
  // stone Pick to tier 10 and read self-starting (alone 25.18 against the line's 2.50, run/lab/routes.md), its copies its
  // only partners. Now each copy counts one light there and lifts nothing; the lights (the Lampstone, Glowworm Jar,
  // Moonstone, Lamp Niche, Lamp Cairn) are its partners. The count's numbers are as decided: rise(L - 1), L the lights.
  // A4 r2 (2026-12-18, LN442, the owner: "it should, itself, count as a light source ... I think it should create a
  // persistent light if it's going to 'move to the side'"; LN459): it is a light again (the `light` op), lit on its block
  // in its Work and still lit beside the course for the rest of the fight, so it counts in the lights lit as every light
  // does, its copies too (the owner: "Maybe it's something that's absurdly powerful if you go through the effort to set
  // up properly, which is fine"). Its steps stay rise(L - 1) from the second light, L the lights lit with itself.
  // 2026-12-22: from the third. The starter's Lampstone is the second, so on the first morning it lifted every card with
  // nothing done for it: a fresh player on Hard hit for 48 with Lamp in the Eyes in his second fight and lost 11 health in
  // all of Act 1. Each light from the third on adds the tiers it did, and no other card that reads lights is changed.
  // 2026-12-23, by what an act costs: it gave its block back, so it cost nothing and lifted every card after it, and most
  // decks held it whatever else they did. It takes two blocks in the Work it is laid, which a deck of lights has back by the
  // next, and one with no other light never does.
  // 2026-12-24, by a count of first fights on Hard (24 starts): a run that took it lost 16 to 20 health in its first fight,
  // whatever came with it but Moonstone, and a deck with two plain cards in place of the pair lost 8. It took two of five
  // blocks and gave nothing before the third light. So the next card gains a level from the first Work on.
  lightroom: {
    name: "Light the Room",
    width: 2,
    type: "skill",
    rarity: "rare",
    course: { kind: "spike", arch: "lamplight", beside: true, ops: [{ op: "light" }, NEXT_LEVEL, { op: "tierPer", at: "right", count: "light", per: "rise", from: 3 }], spike: { grows: 0, ring: "ring" } },
  },
  // A Lampstone that draws: it goes beside the course after its Work, still shining, and its draw comes as it is built.
  // 2026-12-22: one light more for each foe that has fallen, so it starts as one and grows by winning. A light for each foe
  // standing brought the whole light road by itself (the critic: 108 a Pick in Act 1). Its lift comes as it is laid too:
  // beside the course "next" is block 1, and a lift there at every Work was more than its face says.
  glowworm: { name: "Glowworm Jar", width: 1, type: "skill", rarity: "common", course: { kind: "stands", arch: "lamplight", beside: true, ops: [{ op: "light", fallen: true }], onBuild: [{ op: "drawNext", n: 1 }, LIFT_NEXT] } },
  // A light that keeps its block, and blinds the front foe at every Work. Blinded counts the foe's turns, so a flat stack
  // fired at every Work keeps the front foe blinded while it stands (types.ts PoolOp: Undermined and Blinded may be flat).
  // A3 r2 (bold R10; LN85, LN88, content.dud-census: -2.90 fights a run, a block held where a hit would stand): it
  // counts as two lights, as Heaped Cairn counts as two Cairns, so it pays for its block in a deck of lights.
  moonstone: { name: "Moonstone", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "lamplight", ops: [{ op: "light", n: [2, 2, 3, 3, 4] }, { op: "status", who: "front", status: "blinded", stacks: [1, 1, 1, 2, 2] }] } },
  // A4 r3 (2026-12-19; LN468, the owner's example, built as given: "lamp niche makes it that adjacent walls gain a
  // persistent light (instead of staying)"; LN467, LN479: a card made to join two roads, the lights and the walls): it
  // keeps no block and is no light itself; the walls beside it hold a light for as long as they stand (ops/lights.ts
  // `lampWalls`), and it still lifts the card after it a tier. It was a light that kept its block and lifted the next card.
  // A6 r1 builder (2026-12-21; LN749, census.no-dud): the card after it gains two tiers, not one; LN468's lit walls stand
  // as the owner gave them. Taking no card, the reference with it added fought 1.78 more fights a run than with it as it
  // was [+1.22, +2.35] (dev[0..120)); as it was it read at a never-played card's level, and a draw added read no better.
  niche: { name: "Lamp Niche", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lamplight", ops: [{ op: "lampWalls", size: s(1) }] } },
  // Every light counts twice while it stands; it is no light itself. A second Mirror Stone doubles again (R3: copies add;
  // the referee's finding 9): family `counts` builds the doubling.
  mirror: { name: "Mirror Stone", width: 1, type: "skill", rarity: "uncommon", course: { kind: "stands", arch: "lamplight", ops: [{ op: "countDouble", count: "light" }, LIFT_NEXT] } },
  // B5: one hit of M on the front foe for each light lit.
  ineyes: { name: "Lamp in the Eyes", width: 1, type: "attack", rarity: "common", course: { kind: "move", arch: "lamplight", ops: [{ op: "hitPer", who: "front", count: "light", per: s(1) }] } },
  // 2026-12-22: the deck of lights and of tools too wide to lay beside them.
  noon: { name: "Bright as Day", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lamplight", ops: [{ op: "fireHand", up: LIFT }] } },
  // S35: whatever the next card does to a foe, it does to every foe (a payload's partner: Lamp in the Eyes, Drive Home).
  cast: { name: "Cast the Light", width: 1, type: "skill", rarity: "uncommon", course: { kind: "move", arch: "lamplight", ops: [{ op: "spread", at: "next" }, LIFT_NEXT] } },
  // S39: every foe's next move shows for the rest of the fight, even in the dark (mechanics/course/ops/lights.ts says why
  // not "this turn"): the dark's answer for a deck with no light. 2026-12-22: and a lift that counts the foes in the dark,
  // for a deck that sets no light, against a crowd; against one foe Step Up lifts more.
  eyes: { name: "Night Eyes", width: 1, type: "skill", rarity: "common", course: { kind: "move", arch: "lamplight", ops: [{ op: "reveal" }, { op: "tier", at: "next", n: 1 }, { op: "tierPer", at: "next", count: "dark", per: LIFT }] } },
} as const satisfies Record<string, Kind>;
