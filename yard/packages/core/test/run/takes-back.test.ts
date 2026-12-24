// What undo may take back at a stop (takes-back.ts; the owner, 2026-12-24: "It should also let you undo shopping
// decisions and choices when you haven't moved on yet"). Until then no game took back anything outside a fight.

import { expect, it } from "vitest";
import type { Action } from "../../src/index.ts";
import { cloneState, legalActions, newRun, seed, step, takesBack } from "../../src/index.ts";
import { game } from "../../../../games/stub-map/content/index.ts";

/** Runs of the map's fixture, each stop's first choice made: which kinds of choice undo takes back, always, at times or never. */
function walked(): Record<string, Set<boolean>> {
  const seen: Record<string, Set<boolean>> = {};
  for (let n = 1; n <= 6; n++) {
    let s = newRun(game, { seed: seed(n), difficulty: "regular" });
    for (let i = 0; i < 1500 && s.screen.screen !== "over"; i++) {
      // Nobody in the way of a player who plays whatever comes: this is about the ground between the fights.
      if (s.screen.screen === "encounter") {
        s = cloneState(s);
        if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) e.hp = 1;
        s.run.hp = s.run.maxHp;
      }
      const legal = legalActions(game, s), at = s.screen.screen;
      const of = (t: Action["t"]) => legal.find((x) => x.action.t === t);
      const { action } = (at === "fence" && i % 3 > 0 ? (of("buyCard") ?? of("removeCard")) : undefined) ?? (at === "fence" ? of("leaveFence") : undefined) ?? legal[(n + i) % legal.length]!;
      const r = step(game, s, action);
      if (!r.ok) throw new Error(JSON.stringify(r.rejected));
      // A last stop of an act, and one with a single way on, lead straight into something new.
      const stays = r.state.run.act === s.run.act && [at, "board"].includes(r.state.screen.screen);
      if (at !== "encounter" && (stays || action.t === "travel")) (seen[action.t] ??= new Set()).add(takesBack(game, s, action, r.events));
      s = r.state;
    }
  }
  return seen;
}

it("takes back what was chosen at a stop, and never setting out for the next one", () => {
  const { travel, ...chosen } = walked();
  expect([...travel!]).toEqual([false]);
  expect(Object.keys(chosen)).toEqual(expect.arrayContaining(["takeCard", "buyCard", "leaveFence", "upgrade"]));
  for (const [t, back] of Object.entries(chosen)) expect([...back], t).toEqual([true]);
});
