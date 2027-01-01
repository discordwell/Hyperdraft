// A copy of the line (core `Mechanic.copy`) says the same as the line and shares nothing with it that changes. Whoever looks
// ahead plays every card on one, so a list shared by the two would change the real fight (2026-12-23, as the copy was first
// made by name).

import { expect, it } from "vitest";
import type { GameState, Json } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { LINE } from "../mechanics/types.ts";

/** Held by both: only ever given anew, never changed in place, and typed so. What lies in the last four is such a record or a number. */
const SHARED = ["done", "playing", "turnTricks", "marks", "lost", "chips", "notches", "honed", "picked", "company", "record", "near", "watched", "firstWin", "gave", "spot.kinds", "seized.#", "aimers.#", "arrivals.#", "owes.#"];

const shared = (a: Json, b: Json, at = ""): string[] => {
  if (typeof a !== "object" || a === null || SHARED.includes(at)) return [];
  return [...(a === b ? [at] : []), ...Object.keys(a).flatMap((k) => shared((a as Record<string, Json>)[k]!, (b as Record<string, Json>)[k]!, [at, /^\d+$/.test(k) ? "#" : k].filter((x) => x !== "").join(".")))];
};

it("a copy of the line says the same and shares nothing that changes", () => {
  const { copy } = game.rules.mechanics.defining;
  const met = new Set<string>();
  for (let run = 0; run < 10; run++) {
    let state: GameState = newRun(game, { seed: seed(500 + run), difficulty: run % 2 === 0 ? "regular" : "hard" });
    for (let k = 0; k < 160 && state.screen.screen !== "over"; k++) {
      if (state.screen.screen === "encounter") {
        const line = state.screen.enc.mech![LINE]!, same = copy!(line);
        expect(JSON.stringify(same)).toBe(JSON.stringify(line));
        expect(shared(line, same)).toEqual([]);
        for (const [name, held] of Object.entries(line)) if (typeof held === "object" && held !== null && Object.keys(held).length > 0) met.add(name);
        // She lives through it, so the longer fights are met too.
        state.run.hp = Math.max(state.run.hp, 40);
      }
      const all = legalActions(game, state), went = step(game, state, all[(run * 7 + k * 13) % all.length]!.action, { events: false });
      if (!went.ok) throw new Error("refused");
      state = went.state;
    }
  }
  expect([...met]).toEqual(expect.arrayContaining(["cards", "bar", "spot", "biggestOn"]));
});
