// Nothing hidden is told: not by a card's words, nor by anything else on the page.

import { expect, it } from "vitest";
import type { EnemyDef } from "@yard/core";
import { actionId, enemyId, observe } from "@yard/core";
import { caseOf, edit, enc, gameWith, noir, setHand, start, symbolsGoal } from "./verify/helpers.ts";

// Bug (seen in the played runs, 2026-12-25): with Smoked Glasses, which hide what everybody means to do, an upgraded
// Telegraphed said the coming blow in the hand ("Gain 14 Block").
it("whatever a man means to do, the page is the same while it is hidden, with every card of the game in the hand", () => {
  const [hits, waits] = [actionId("hits"), actionId("waits")], man = enemyId("t_man");
  const def: EnemyDef = { id: man, name: "Man", acts: [1], role: "test", hp: 90, pattern: { actions: [{ id: hits, name: "Hit", effect: [{ op: "attack", amount: 7, times: 2 }] }, { id: waits, name: "Wait", effect: [] }], opener: [], then: { kind: "cycle", order: [hits, waits] }, swaps: [] }, triggers: [] };
  const game = gameWith({ enemies: [def], cases: [caseOf("t_case", { enemies: [man], steps: [{ key: "a", goals: [symbolsGoal(9, "boot")] }] })] });
  const cards = Object.values(noir.content.cards).flatMap((c) => (c.type === "junk" ? [] : [{ card: c.id, upgraded: false }, { card: c.id, upgraded: true }]));
  const page = (relics: string[], action: typeof hits) => {
    const s = setHand(start(game, { case: "t_case", deck: cards, relics }), cards.map((_, i) => i + 1));
    return observe(game, edit(s, (c) => void (enc(c).enemies[0]!.intent!.action = action)));
  };
  expect(page(["smoked_glasses"], waits)).toEqual(page(["smoked_glasses"], hits));
  expect(page([], waits)).not.toEqual(page([], hits));
});
