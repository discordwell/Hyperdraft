// A fight saved by an earlier build and opened by this one. Regression (2026-12-23, found by the pages' builder): what a
// fight had come to keep since the save was missing in it, so the next END TURN made every card read "Deal NaN damage".

import { describe, expect, it } from "vitest";
import { createLog, newRun, observe, seed, startEncounter, step, legalActions } from "../../../../packages/core/src/index.ts";
import type { GameState, Json } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { engine } from "../engine.tsx";

const CASE = Object.keys(game.content.cases).find((id) => game.content.cases[id as never]!.act === 1)!;

function fight(): GameState {
  const state = newRun(game, { seed: seed(7), difficulty: "hard" });
  startEncounter({ game, state, log: createLog(false) } as never, { caseId: CASE as never, soured: false, street: null });
  return state;
}
const kept = (s: GameState): Record<string, Json> => {
  if (s.screen.screen !== "encounter") throw new Error("not in a fight");
  return s.screen.enc.mech![MOULT] as Record<string, Json>;
};
/** Where a number of the state is none. */
const nones = (v: unknown, at = ""): string[] =>
  typeof v === "number" ? (Number.isNaN(v) ? [at] : []) : typeof v === "object" && v !== null ? Object.entries(v).flatMap(([k, x]) => nones(x, `${at}.${k}`)) : [];
/** The fight as an earlier build left it, without these of what it keeps today, and a turn on. */
function turnOn(without: readonly string[]): { readonly state: GameState; readonly text: string } {
  const old = { ...structuredClone(fight()), contentHash: "an-earlier-build" } as GameState;
  for (const k of without) delete kept(old)[k];
  const opened = engine.migrateSave!(old, "an-earlier-build", "this-build") as GameState | null;
  if (opened === null) throw new Error("the save is refused");
  const end = legalActions(game, opened).find((l) => String(l.key).startsWith("endTurn"))!;
  const r = step(game, opened, end.action);
  if (!r.ok) throw new Error("END TURN is refused");
  return { state: r.state, text: JSON.stringify(observe(game, r.state)) };
}

describe("a fight an earlier build saved", () => {
  it.each(Object.keys(kept(fight())))("goes on with every number where it did not keep %s yet", (k) => {
    const { state, text } = turnOn([k]);
    expect(nones(state)).toEqual([]);
    expect(text).not.toContain("NaN");
  });

  it("goes on as it stood where nothing was missing", () => {
    const at = fight();
    const opened = engine.migrateSave!({ ...structuredClone(at), contentHash: "an-earlier-build" } as GameState, "an-earlier-build", "this-build") as GameState;
    expect(opened.screen).toEqual(at.screen);
  });
});
