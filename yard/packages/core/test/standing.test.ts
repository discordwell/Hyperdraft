// What a module says stands on its board (mechanic.ts `standing`; ask T5-chassis-text: delve's course keeps what stands
// on it in the exhausted pile, so a Cairn standing on the course read "Exhausted: 1"). The observation names those of the
// exhausted pile's cards a module says stand, in the pile's order; a game whose modules state none observes as before.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../src/index.ts";
import { caseId, cloneState, createLog, newRun, observe, seed, startEncounter } from "../src/index.ts";
import { cairn, fixture } from "../../sim/test/contract/fixture.ts";

/** The fixture's first fight, with the first two cards of the deck in the exhausted pile. */
function opened(game: Game): GameState {
  const s: GameState = { ...cloneState(newRun(game, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: caseId("scaffold_first"), soured: false, street: null });
  const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
  if (enc === null) throw new Error("no fight");
  const [a, b] = [...enc.piles.hand.map((h) => h.uid)];
  enc.piles.hand = enc.piles.hand.filter((h) => h.uid !== a && h.uid !== b);
  enc.piles.exhausted.push(a!, b!);
  return s;
}

const encounter = (game: Game, s: GameState) => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("not a fight");
  return o.screen;
};

describe("what stands on a module's board", () => {
  it("is absent where no module says what stands", () => {
    const v = encounter(fixture, opened(fixture));
    expect(v.exhausted).toHaveLength(2);
    expect("standing" in v).toBe(false);
  });

  it("names the exhausted pile's cards a module says stand, and no card outside the pile", () => {
    let said: readonly CardUid[] = [];
    const standing: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics!, defining: { ...cairn, standing: () => said } } } };
    const s = opened(standing);
    const [a, b] = encounter(standing, s).exhausted.map((c) => c.uid);
    said = [b!, 999 as CardUid];
    expect(encounter(standing, s).standing).toEqual([b]);
    said = [];
    expect(encounter(standing, s).standing).toEqual([]);
    expect(a).toBeDefined();
  });
});
