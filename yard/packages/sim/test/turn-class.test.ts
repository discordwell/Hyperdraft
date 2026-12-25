// Turn classes count distinct plans up to symmetry (auto-balance rec 8). The
// first measurement classed 84% of turns close because plans that hit either
// of two equal enemies counted as two plans with one value. Plans now carry
// the outcomeKey of where they leave the encounter, so a plan that hits the
// other of two equal enemies is the same plan and cannot be the second best.

import { describe, expect, it } from "vitest";
import { caseId, cloneState } from "@yard/core";
import type { Action, GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { T2_DEFAULTS, determinize, encounterState, searchTurn, turnClass } from "../src/index.ts";

/** The wine cellar's opening turn with its rats alone, made equal in every way but their uids. */
function equalRats(seedValue: number): GameState {
  const setup = { caseId: caseId("wine_cellar"), difficulty: "regular" as const, soured: false, deck: noir.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 70 };
  const state = cloneState(determinize(noir, encounterState(noir, setup, seedValue), seedValue));
  if (state.screen.screen !== "encounter") throw new Error("no encounter");
  const { enc } = state.screen;
  enc.enemies = enc.enemies.filter((e) => e.enemy === enc.enemies[0]!.enemy);
  const [first, ...rest] = enc.enemies;
  for (const e of rest) {
    e.hp = first!.hp;
    e.block = first!.block;
    e.statuses = { ...first!.statuses };
    e.cursor = { ...first!.cursor };
    e.intent = first!.intent === null ? null : { ...first!.intent };
  }
  return state;
}

/** One play of the same card at another enemy: a pure relabeling when the enemies are equal. (With two plays, moving one hit is not.) */
const sameButTarget = (a: readonly Action[], b: readonly Action[]): boolean => {
  const [x] = a;
  const [y] = b;
  return a.length === 1 && b.length === 1 && x!.t === "play" && y!.t === "play" && x!.card === y!.card && x!.target !== y!.target;
};

describe("turn classes", () => {
  // Stays: 84 of 100 turns were told as close calls, 3 December 2026.
  it("count a plan that hits the other of two equal enemies as the same plan", () => {
    let mirrored = 0;
    for (let s = 1; s <= 6; s++) {
      const state = equalRats(9000 + s);
      if (state.screen.screen !== "encounter" || state.screen.enc.enemies.length < 2) continue;
      const r = searchTurn(noir, state, { ...T2_DEFAULTS, chanceSamples: 0 }, { steps: 0 });
      for (const a of r.plans) {
        for (const b of r.plans) {
          if (a === b || a.end === null || b.end === null || !sameButTarget(a.plays, b.plays)) continue;
          expect(b.kind).toBe(a.kind);
          mirrored++;
        }
      }
      const best = r.plans[0]!;
      if (r.second !== null) expect(r.plans.some((p) => p.kind !== best.kind && p.value === r.second)).toBe(true);
    }
    expect(mirrored).toBeGreaterThan(0);
  });

  it("class a turn with no distinct second plan as forced", () => {
    expect(turnClass(10, null, 10)).toBe("forced");
  });
});
