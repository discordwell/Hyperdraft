// A copy of a fight (core `Mechanic.copy`) says the same as the fight and shares nothing with it that changes. Whoever looks ahead
// plays every card on one, so a list shared by the two would be changed under the real fight's feet (2026-12-23, as the copy was
// first made by name).

import { expect, it } from "vitest";
import type { GameState, Json } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { MOULT } from "../mechanics/kinds.ts";

/** Held by both, for nobody ever changes them in place: they are typed so. */
const SHARED = ["road", "things.dealt", "things.free", "tally.blow", "tally.had", "tally.by", "slab.lies"];

const shared = (a: Json, b: Json, at = ""): string[] => {
  if (typeof a !== "object" || a === null || SHARED.includes(at)) return [];
  return [...(a === b ? [at] : []), ...Object.keys(a).flatMap((k) => shared((a as Record<string, Json>)[k]!, (b as Record<string, Json>)[k]!, at === "" ? k : `${at}.${k}`))];
};

it("a copy of a fight says the same and shares nothing that changes", () => {
  const { copy } = game.rules.mechanics.defining;
  const met = new Set<string>();
  for (let run = 0; run < 12; run++) {
    let state: GameState = newRun(game, { seed: seed(400 + run), difficulty: run % 2 === 0 ? "regular" : "hard" });
    for (let k = 0; k < 160 && state.screen.screen !== "over"; k++) {
      if (state.screen.screen === "encounter") {
        const fight = state.screen.enc.mech![MOULT]!, same = copy!(fight);
        expect(JSON.stringify(same)).toBe(JSON.stringify(fight));
        expect(shared(fight, same)).toEqual([]);
        // In the middle of a card, which may ask her something and be tried both ways, it knows what the card has struck each foe for.
        const mid = { ...(fight as object), tally: { ...(fight as { tally: object }).tally, strikes: { 1: 3 } } } as unknown as Json;
        expect(shared(mid, copy!(mid))).toEqual([]);
        for (const [name, held] of Object.entries(fight)) if (typeof held === "object" && held !== null) met.add(name);
        // She lives through it, so the longer fights are met too.
        state.run.hp = Math.max(state.run.hp, 40);
      }
      const all = legalActions(game, state), went = step(game, state, all[(run * 7 + k * 13) % all.length]!.action, { events: false });
      if (!went.ok) throw new Error("refused");
      state = went.state;
    }
  }
  expect(met.size).toBeGreaterThan(25);
});
