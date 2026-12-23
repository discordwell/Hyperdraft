// The press on a stop, before anything there begins (`Mechanic.run.setsOut`): a relic opens the whole next row, and a
// module takes 3 health for a stop that no road from the last one leads to. A game whose modules name none is as before.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json, RelicDef } from "../../src/index.ts";
import { legalActions, newRun, relicId, seed, step } from "../../src/index.ts";
import { stubMap } from "./between.ts";

const CLIMB = 3;
const rope: RelicDef = { id: relicId("rope"), name: "Rope", rarity: "boss", passives: { triggers: [], statics: [{ mod: "economy", field: "anyStop", set: 1 }] } };
const plain: Game = { ...stubMap, content: { ...stubMap.content, relics: { ...stubMap.content.relics, [rope.id]: rope } } };
const m = plain.rules.mechanics;
const climbing: Game = {
  ...plain,
  rules: { ...plain.rules, mechanics: { ...m, defining: { ...m.defining, run: {
    init: () => 0,
    close: (_es, _s, r) => r,
    setsOut: (sim, r, to) => {
      const map = sim.state.run.map!;
      expect(map.taken.at(-1)).toBe(to.id);
      expect(sim.state.screen.screen).toBe("board");
      const from = map.stops.find((s) => s.id === map.taken.at(-2));
      if (from === undefined || from.to.includes(to.id)) return r;
      sim.state.run.hp -= CLIMB;
      return (r as number) + 1;
    },
  } } } },
};

/** Every stop open from the first act's stop `at`, with the health and the module's own count a press on it leaves. */
function pressed(g: Game, at: number): { readonly road: boolean; readonly hp: number; readonly climbs: Json | undefined }[] {
  const s = structuredClone(newRun(g, { seed: seed(3), difficulty: "regular" }));
  s.run.relics.push(rope.id);
  const map = s.run.map!;
  const here = map.stops.filter((x) => x.row === 0)[at]!;
  map.at = here.id;
  map.taken.push(here.id);
  return legalActions(g, s).flatMap(({ action: a }) => {
    if (a.t !== "travel") return [];
    const r = step(g, s, a);
    if (!r.ok) throw new Error(`no way to ${a.stop}`);
    return [{ road: here.to.some((x) => x === a.stop), hp: s.run.hp - r.state.run.hp, climbs: r.state.run.mech?.[m.defining.id] }];
  });
}

describe("a module told that she has set out", () => {
  it("takes its price where no road leads, and keeps its own count of it", () => {
    const all = pressed(climbing, 0);
    expect(new Set(all.map((x) => x.road))).toEqual(new Set([true, false]));
    for (const x of all) expect(x).toEqual({ road: x.road, hp: x.road ? 0 : CLIMB, climbs: x.road ? 0 : 1 });
  });

  it("is asked nothing in a game that names none", () => {
    for (const x of pressed(plain, 0)) expect(x.hp).toBe(0);
  });
});
