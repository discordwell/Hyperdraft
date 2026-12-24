// A card lost for the run (LN360; last-train A1): core `loseForRun` in a fight and as the fight closes, `dropFromRun`
// between fights. A module's `run.close` runs after rule 97 has taken the fight's own cards out of the deck
// (engine/encounter.ts finishEncounter), so the fight's form there, which leaves the card to that sweep, left it in the
// deck for the rest of the run: last-train's hook kept a copy of its own to call there.

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameEvent, GameState, Json, LogEntry, Mechanic } from "../../src/index.ts";
import { cloneState, createLog, dropFromRun, legalActions, loseForRun, newRun, seed, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** The scaffold with a module that loses the deck's first card for the run as each fight closes. */
const losing: Game = (() => {
  const m: Mechanic = {
    ...scaffold.rules.mechanics.defining,
    run: {
      init: () => null,
      close: (es, _s, r) => {
        loseForRun(es, 1 as CardUid);
        return r as Json;
      },
    },
  };
  return { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: m } } } as Game;
})();

/** The run's first fight played to its end, its foes on 1 health: the last step's events and the state after. */
function closeFirstFight(game: Game): { readonly state: GameState; readonly events: GameEvent[] } {
  let s = cloneState(newRun(game, { seed: seed(3), difficulty: "regular" }));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of s.screen.enc.enemies) e.hp = 1;
  for (let i = 0; i < 40; i++) {
    const legal = legalActions(game, s);
    const a = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn") ?? legal[0]!;
    const r = step(game, s, a.action, { events: true });
    if (!r.ok) throw new Error("refused");
    if (r.state.screen.screen !== "encounter") return { state: r.state, events: flat(r.events) };
    s = r.state;
  }
  throw new Error("the fight did not end");
}

describe("a card a module loses for the run as the fight closes (its run.close)", () => {
  it("leaves the deck at once, logged as a removal, and is in no later fight", () => {
    const { state, events } = closeFirstFight(losing);
    expect(state.run.deck[1 as CardUid]).toBeUndefined();
    expect(events.filter((e) => e.e === "cardRemoved" && e.card === 1)).toHaveLength(1);
  });
});

describe("a card lost for the run between fights", () => {
  const between = (): { readonly state: GameState; readonly log: ReturnType<typeof createLog> } => {
    const state = cloneState(newRun(scaffold, { seed: seed(3), difficulty: "regular" }));
    const log = createLog(true);
    log.open("day", "test");
    return { state, log };
  };

  it("leaves the deck now, logged as a removal", () => {
    const { state, log } = between();
    dropFromRun({ game: scaffold, state, log }, 2 as CardUid);
    log.close();
    expect(state.run.deck[2 as CardUid]).toBeUndefined();
    expect(flat(log.take()).filter((e) => e.e === "cardRemoved").map((e) => (e as { card: number }).card)).toEqual([2]);
  });

  it("does nothing for a card the deck does not hold", () => {
    const { state, log } = between();
    dropFromRun({ game: scaffold, state, log }, 999 as CardUid);
    log.close();
    expect(flat(log.take()).some((e) => e.e === "cardRemoved")).toBe(false);
  });
});
