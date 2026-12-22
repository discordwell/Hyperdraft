// The route planner at the last stop of a side road that holds a relic by name (core `Detour.holds`): what the relic is
// worth counts there, on top of what the stop itself is, while it can still be won. On the stub map with the yard's stops.

import { describe, expect, it } from "vitest";
import type { Game, MapRules, MapView, RelicDef, RelicId } from "@yard/core";
import { observe } from "@yard/core";
import type { RunPolicy } from "../src/index.ts";
import { RUN_POLICY, boardInput, dot, relicFeatures, routeFeatures } from "../src/index.ts";
import { STOP_ACT } from "../src/policy.ts";
import { STOP_RULES, boardBefore, stopsGame } from "../../core/test/run/stops.ts";

const EITHER = "bunk";
/** The yard's rules with a stop that rests or does a module's act, whose features are one constant for every such stop. */
const rules: MapRules = { ...STOP_RULES, kinds: { ...STOP_RULES.kinds, [EITHER]: { ...STOP_RULES.kinds["fight"]!, does: { does: "either", of: ["rest"], acts: "offer" } } } };
const yard = stopsGame({ rules });
const relic = "lamp" as RelicId;
const lamp: RelicDef = { id: relic, name: "Lamp", rarity: "common", passives: { statics: [], triggers: [] } };
/** The yard with one relic, whose module says what it is worth a fight. */
const game: Game = { ...yard, content: { ...yard.content, relics: { ...yard.content.relics, [relic]: lamp } }, rules: { ...yard.rules, mechanics: { ...yard.rules.mechanics, defining: { ...yard.rules.mechanics.defining, relicWorth: (_g, id) => (id === relic ? 3 : 0) } } } };
const seen = observe(game, boardBefore(game, 1, "fight")!);
/** The first game's policy weighs no module's worth (`misc` 0); a game's fitted one does, as this one. */
const policy: RunPolicy = { ...RUN_POLICY, weights: { ...RUN_POLICY.weights, misc: 1 } };

/** A fork whose right-hand stop is `kind`, with what it holds, as the planner scores the way through it. */
function through(kind: string, more: Partial<MapView["stops"][number]> = {}, held: readonly string[] = []): number {
  const map: MapView = {
    stops: [
      { id: "1a", kind: "fight", row: 0, col: 0, says: "" },
      { id: "2a", kind: "fight", row: 1, col: 0, says: "" },
      { id: "2b", kind, row: 1, col: 1, says: "", ...more },
      { id: "3a", kind: "last", row: 2, col: 0, says: "" },
    ],
    paths: [["1a", "2a"], ["1a", "2b"], ["2a", "3a"], ["2b", "3a"]],
    kinds: { fight: "Fight", [kind]: kind, last: "Boss" },
    at: "1a",
    next: ["2a", "2b"],
    rows: 2,
    hidden: 0,
  };
  const b = { ...boardInput(seen), map, act: 1, hp: 45, relics: held };
  return dot(policy.weights, routeFeatures(game, b, map, "2b", policy));
}

describe("the route planner at a side road that holds a relic", () => {
  const worth = dot(policy.weights, relicFeatures(game.content.relics[relic]!, seen.run.deck.length, policy.rates, 0, game));

  it("counts the relic's worth on top of the stop's own", () => {
    expect(worth).toBeGreaterThan(0);
    expect(through("fight", { holds: relic }) - through("fight")).toBeCloseTo(worth, 9);
  });

  it("counts nothing for one the run has already", () => {
    expect(through("fight", { holds: relic }, [relic])).toBe(through("fight", {}, [relic]));
  });

  it("leaves what every such stop is worth as it was", () => {
    const before = through(EITHER);
    const held = through(EITHER, { holds: relic });
    expect(through(EITHER, { holds: relic })).toBe(held);
    expect(through(EITHER)).toBe(before);
    expect(STOP_ACT).toEqual({ restBase: 1, study: 1 });
  });
});
