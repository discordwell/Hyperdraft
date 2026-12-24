// A fight saved by an earlier build and opened by this one. Regression (2026-12-23, found by the pages' builder): what a
// fight had come to keep since the save was missing in it, so the next END TURN made every card read "Deal NaN damage".

import { describe, expect, it } from "vitest";
import { createLog, newRun, observe, openFence, seed, startEncounter, step, legalActions } from "../../../../packages/core/src/index.ts";
import type { GameState, Json } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import { engine } from "../engine.tsx";
import { marksOf } from "../pages/waiting.tsx";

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

// A run saved before the promise of a cast had its name of today opened as a blank page (found on a run of the bench, 2026-12-23).
it("a run an earlier build saved still says what an event had promised it", () => {
  const at = newRun(game, { seed: seed(7), difficulty: "hard" });
  const owed = [{ what: "cast", n: 25, lasts: 3, from: "A Penny to Guess the Weight" }, { what: "holds", n: 9, lasts: "run", from: "The Lick" }];
  const old = { ...at, contentHash: "an-earlier-build", run: { ...at.run, mech: { ...at.run.mech, [MOULT]: { ...(at.run.mech?.[MOULT] as object | undefined), owed } } } } as unknown as GameState;
  const opened = engine.migrateSave!(old, "an-earlier-build", "this-build") as GameState;
  const { owed: now } = opened.run.mech![MOULT] as unknown as { readonly owed: Parameters<typeof marksOf>[0] };
  expect(marksOf(now).map((m) => m.line)).toEqual(["In every fight your shell holds 9 more.", "An old shell in front of you takes the first 25 damage in each of your next 3 fights."]);
});

describe("a run begun while she paid with gold", () => {
  /** As it was saved then: no mark, and five of gold for every pearl. */
  const inGold = (at: GameState, gold: number): GameState => {
    const { pearls: _, ...mine } = at.run.mech![MOULT] as { readonly pearls?: true };
    const five = <T extends { readonly price: number; readonly full?: number }>(x: T): T => ({ ...x, price: x.price * 5, ...(x.full === undefined ? {} : { full: x.full * 5 }) });
    const { screen } = at;
    return {
      ...structuredClone(at), contentHash: "an-earlier-build", run: { ...at.run, gold, mech: { ...at.run.mech, [MOULT]: mine } },
      screen: screen.screen !== "fence" ? screen : { ...screen, stock: { ...screen.stock, cards: screen.stock.cards.map(five), relics: screen.stock.relics.map(five), removalPrice: screen.stock.removalPrice * 5 } },
    } as unknown as GameState;
  };
  const open = (s: GameState): GameState => engine.migrateSave!(s, "an-earlier-build", "this-build") as GameState;

  it.each([[75, 15], [76, 16], [0, 0]])("with %i gold it opens with %i pearls, and once only", (gold, pearls) => {
    const at = newRun(game, { seed: seed(7), difficulty: "hard" }), opened = open(inGold(at, gold));
    expect(opened.run.gold).toBe(pearls);
    expect(open({ ...opened, contentHash: "another-build" } as GameState).run.gold).toBe(pearls);
  });

  it("at a peddler's counter the wares cost what they cost today", () => {
    const at = newRun(game, { seed: seed(7), difficulty: "hard" });
    openFence({ game, state: at, log: createLog(false) } as never);
    expect(open(inGold(at, 500)).screen).toEqual(at.screen);
  });
});
