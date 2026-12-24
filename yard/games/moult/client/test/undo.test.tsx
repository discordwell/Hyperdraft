// What showed her nothing she can take back. UNDO was grey after Something to Chew: the foe that stops to eat was taken for
// one that showed a new move (a player, 2026-12-23).

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";

/** A fight on her first turn, with a hand of nothing but this card. */
function holding(fight: string, card: string): GameState {
  const state = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as CaseId, soured: false, street: null });
  return state;
}
function undoable(state: GameState, does: string): boolean {
  const key = engine.legal(engine.observe(state)).find((l) => l.key.startsWith(does))?.key;
  const r = key === undefined ? null : engine.step(state, key);
  if (r === null || !r.ok) throw new Error(`no ${does}`);
  return engine.undoable(r.action, r.log, state);
}

describe("undo", () => {
  it.each(["a1_watchman", "a1_trapjaw", "a2_men"])("a foe stops to eat: %s", (fight) => expect(undoable(holding(fight, "chew"), "play:")).toBe(true));
  it("not once a card was drawn", () => expect(undoable(holding("a1_watchman", "comeon"), "play:")).toBe(false));
});
