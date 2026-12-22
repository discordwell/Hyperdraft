// The one tuning's dial (the owner, 2026-12-08, BRIEF 5.19: "use the extra overtuned as a base and then dial it slightly
// down"): extra loose, folded into the content, with four changes, each the least move that fixes the fault the design
// names (yard/notes/one-tuning-design.md 4.1). Each check here fails on extra loose's number. The elite's one choice of
// five (item 4) is played in sim/test/elite-take.test.ts and read on the board in board-data.test.ts.

import { describe, expect, it } from "vitest";
import type { CardDef, Op } from "@yard/core";
import { cardDef, cardId, cardText, opsIn, upgradeText } from "@yard/core";
import { noir } from "../src/index.ts";

const tc = { game: noir, combat: null };
const def = (id: string) => cardDef(noir.content, cardId(id)) as Exclude<CardDef, { type: "junk" }>;
const faces = (id: string) => [cardText(tc, def(id), false), upgradeText(tc, def(id))];

describe("the dial", () => {
  // The owner: "Making the starting card upgrades double their effects is only adding fuel to that fire."
  it("1. no starter's upgrade doubles its base (a 1 steps to 2, the only whole number between)", () => {
    expect(faces("jab")).toEqual(["Deal 6 damage.", "Deal 6 damage. This goes back to your hand."]);
    expect(faces("duck")).toEqual(["Gain 5 Block.", "Gain 5 Block. Next turn, gain 1 energy."]);
    expect(faces("gumshoe")).toEqual(["Deal 4 damage. Gain 4 Block.", "Deal 7 damage. Gain Block equal to the damage dealt."]);
    expect(faces("snoop")).toEqual(["Scry 3. Draw 1 card.", "Scry 3. Draw 1 card that costs nothing and stays in your hand until you use it."]);
    expect(faces("sweet_talk")).toEqual(["Apply 2 Shaken.", "Apply 2 Shaken."]);
    expect(faces("rough_up")).toEqual(["Deal 9 damage. Apply 1 Exposed.", "Deal 9 damage to all enemies. Apply 1 Exposed to all enemies."]);
    expect(faces("case_file")).toEqual(["Draw 2 cards.", "Costs 0. Draw 3 cards."]);
    const amounts = (ops: readonly Op[]): number[] => ops.flatMap((op) => [op.op === "damage" || op.op === "block" ? op.amount : op.op === "draw" || op.op === "scry" ? op.n : op.op === "applyStatus" ? op.stacks : null].filter((n): n is number => typeof n === "number"));
    for (const id of new Set(noir.content.starterDeck)) {
      const d = def(id);
      const [base, up] = [amounts(opsIn(d.base.effect)), amounts(opsIn(d.upgraded.effect))];
      // An amount that became a count of something else has no number to hold against the base.
      base.forEach((b, i) => expect(up[i] === undefined || up[i] < 2 * b || b === 1, `${d.name}: ${b} to ${up[i]}`).toBe(true));
    }
  });

  // The owner: "Feels like scaling grit is very very strong ... the double grit card."
  it("2. Dutch Courage costs 1 on both faces and gains 1 before it doubles", () => {
    expect([def("dutch_courage").base.cost, def("dutch_courage").upgraded.cost]).toEqual([1, 1]);
    expect(faces("dutch_courage")).toEqual([
      "Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Exhaust.",
      "Gain 1 Grit, plus 1 for each Drunk you have. Double your Grit. Gain 1 energy. Exhaust.",
    ]);
  });

  // The owner: "find the cards that are over-tuned by themselves and make them a little bit less so."
  it("3. Jimmy hits 3 a time (4 upgraded)", () => {
    expect(faces("jimmy")).toEqual(["Deal 3 damage twice, and again for each Paired card in your hand.", "Deal 3 damage twice, and twice more for each Paired card in your hand."]);
  });

  // The owner: "consistent double card rewards for elites ... having two makes elites really good."
  it("4. every elite case's take offers a power first, and its own card reward joins it (core closeCase)", () => {
    const elites = Object.values(noir.content.cases).filter((c) => c.tier === "elite");
    expect(elites.length).toBeGreaterThanOrEqual(9);
    for (const c of elites) expect(c.onClose.filter((op) => op.op === "reward" && op.grant.grant === "card").map((op) => op.op === "reward" && op.grant.grant === "card" && op.grant.tier), c.id).toEqual(["power"]);
  });
});
