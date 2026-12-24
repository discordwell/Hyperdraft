// Cards no run is offered any more (Content.notOffered). They stay in the pack because a run saved while they were offered
// may hold one, and goes on only where the pack can still show and play it.

import type { CardDef, Count, Effect, Op } from "@yard/core";
import { cardId } from "@yard/core";
import { apply, damage, draw, face, gainEnergy } from "../dsl.ts";

/** Only as the first card of a turn. */
const opener = (...effect: Effect): Op => ({ op: "if", cond: { cond: "compare", of: { count: "playedThisTurn" }, atMost: 0 }, then: effect, else: [] });

const energy: Count = { count: "energy" };

export const laidAsideCards: readonly CardDef[] = [
  {
    id: cardId("kidney_punch"), name: "Kidney Punch", rarity: "common", archetype: "bruiser", type: "attack", symbols: ["boot", "lens"],
    base: face(1, [damage(6), opener(damage(6))]),
    upgraded: face(1, [damage(6), opener(damage(6), apply("exposed", 2))]),
  },
  {
    id: cardId("under_the_table"), name: "Under the Table", rarity: "uncommon", archetype: "fixer", type: "skill", symbols: ["lips"],
    // 2026-12-03 maintainer's ruling on loops: Exhaust, so it declares one fight turn. Repeated, two copies gave
    // 1 energy and 1 card a play and drew each other back for ever.
    base: face(1, [{ op: "spendLimit", delta: -1, lasts: "turn" }, gainEnergy(2), draw(2)], ["exhaust"]),
    upgraded: face(1, [gainEnergy(2), draw(2)], ["exhaust"]),
  },
  {
    // Form F0: every hit lands while an enemy stands. No energy back on either face (lint 12, beside Pick the Lock).
    id: cardId("spare_no_expense"), name: "Spare No Expense", rarity: "uncommon", archetype: "fixer", type: "attack", symbols: ["boot", "key"],
    base: face(0, [damage(3, { times: { base: 0, per: 1, of: energy } })]),
    upgraded: face(0, [damage(3, { times: { base: 1, per: 1, of: energy } })]),
  },
];
