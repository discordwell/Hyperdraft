// mechanic.contract's probe plays the risk module's cards (asks beast T4-probe-dares and T4-probe-held): its walks started
// from the starter, which held no card of the risk module, so a throw planted in the third game's dare card passed the
// gate (read on its pack: the planted throw now fails, it passed before; the unit's notes). The probe's risk walks start
// from `riskDeck`: every card the risk module reads, by its data or by its operation in a face, added to the starter.
// Held on the contract's fixture, its risk module given a pool card that calls it.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardId, Game } from "../../packages/core/src/index.ts";
import { riskCardsOf, riskDeck } from "../checks/mechanic/contract.check.ts";
import { fixture } from "../../packages/sim/test/contract/fixture.ts";

/** The fixture with a card off the starter whose face calls the risk module, and one that carries its data. */
function withRiskCards(): Game {
  const risk = fixture.rules.mechanics.risk!;
  const guard = Object.values(fixture.content.cards).find((c) => c.type === "skill") as ActionCardDef;
  const call = [{ op: "mech", id: risk.id, ev: "call", n: 1 }] as unknown as ActionCardDef["base"]["effect"];
  const calling = { ...guard, id: "fixture_echo_call" as CardId, name: "Echo Call", base: { ...guard.base, effect: [...guard.base.effect, ...call] } };
  const carrying = { ...guard, id: "fixture_echo_data" as CardId, name: "Echo Data", mech: { [risk.id]: { loud: 2 } } };
  return { ...fixture, content: { ...fixture.content, cards: { ...fixture.content.cards, [calling.id]: calling, [carrying.id]: carrying } } };
}

describe("the contract's probe and the risk module's cards", () => {
  it("starts its risk walks with every card the risk module reads, by its operation in a face or by its data", () => {
    const g = withRiskCards();
    expect(riskCardsOf(g)).toEqual(["fixture_echo_call", "fixture_echo_data"]);
    const deck = riskDeck(g).content.starterDeck;
    expect(deck).toEqual([...g.content.starterDeck, "fixture_echo_call", "fixture_echo_data"]);
  });

  it("adds nothing for a game whose risk module reads no card", () => {
    expect(riskCardsOf(fixture)).toEqual([]);
    expect(riskDeck(fixture)).toBe(fixture);
  });
});
