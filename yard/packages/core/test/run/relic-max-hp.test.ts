// A relic that adds max HP (RelicDef `maxHp`; pelagic's Mussel Shell, "+6 most health", the T4 fixer, 2026-12-19): no
// rule of core raised a run's max HP, so the keepsake was worded and priced and did nothing. Given, it adds its max HP
// and heals the same, so the HP missing stays as it was. A relic without it changes neither, as every game played before.

import { describe, expect, it } from "vitest";
import type { Game, GameState, RelicId } from "../../src/index.ts";
import { cloneState, newRun, seed, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const game = noir as unknown as Game;
const [plainId, otherId] = Object.keys(game.content.relics) as RelicId[];
const MORE = 6;
/** Noir with its first relic adding max HP. */
const shelled: Game = { ...game, content: { ...game.content, relics: { ...game.content.relics, [plainId!]: { ...game.content.relics[plainId!]!, maxHp: MORE } } } };

/** A run 10 HP down, standing on a reward page offering the two relics. */
function offered(g: Game): GameState {
  const s = cloneState(newRun(g, { seed: seed(3), difficulty: "regular" }));
  s.run.hp = s.run.maxHp - 10;
  return { ...s, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options: [plainId!, otherId!] }], later: [], followUps: [], bossClosed: false } };
}

describe("a relic that adds max HP", () => {
  it("adds it as it is taken, and heals the same", () => {
    const s = offered(shelled);
    const r = step(shelled, s, { t: "takeRelic", relic: plainId! });
    if (!r.ok) throw new Error(r.rejected.reason);
    expect(r.state.run.relics).toContain(plainId);
    expect(r.state.run.maxHp).toBe(s.run.maxHp + MORE);
    expect(r.state.run.hp).toBe(s.run.hp + MORE);
  });

  it("a relic without it changes neither, as before", () => {
    for (const g of [game, shelled]) {
      const s = offered(g);
      const r = step(g, s, { t: "takeRelic", relic: otherId! });
      if (!r.ok) throw new Error(r.rejected.reason);
      expect([r.state.run.maxHp, r.state.run.hp]).toEqual([s.run.maxHp, s.run.hp]);
    }
  });
});
