// A stranger paid for "Upgrade Plate and Cut", owned four of each, got one of each, and was put back on the map with
// nothing shown (2026-12-23). What a choice says before it is pressed, and what the run says it did after, are held here
// to what it did to the deck, for every event.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { deckCards, legalAction, legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { cameAt, eventAt } from "../mechanics/road.ts";

/** A run standing at a stop where nobody fights: the first of its map is made one. */
function standing(id: string, act: number): GameState {
  const state = newRun(game, { seed: seed(5), difficulty: "hard" });
  const first = legalActions(game, state).find((l) => l.action.t === "travel")!;
  const stop = state.run.map!.stops.find((s) => first.key === `travel:${s.id}`)!;
  Object.assign(stop, { kind: "event", case: null });
  const went = step(game, state, first.action);
  if (!went.ok) throw new Error(went.rejected.reason);
  Object.assign(went.state.run, { act, gold: 500, hp: 30 });
  (went.state.run.mech!["moult"] as { met: unknown }).met = EVENTS.filter((e) => e.id !== id).map((e) => ({ act: 0, stop: "", event: e.id, choice: "leave" }));
  return went.state;
}
const names = (s: GameState): string[] => deckCards(s.run).map((c) => `${game.content.cards[c.card]!.name}${"+".repeat(c.tier)}`).sort();

describe("a choice at an event", () => {
  it.each(EVENTS.map((e) => [e.id, e.act] as const))("%s says what it does to the deck, and shows it after", (id, act) => {
    const state = standing(id, act), here = eventAt(game, state)!;
    expect(here.id).toBe(id);
    for (const c of here.choices) {
      const went = step(game, state, legalAction(game, state, c.key as never)!.action);
      if (!went.ok) throw new Error(went.rejected.reason);
      const came = cameAt(game, went.state)!, before = names(state), after = names(went.state);
      expect(came.label).toBe(c.label);
      expect([...came.pays, ...came.gets].map((x) => x.text)).toEqual([...c.pays, ...c.gets].map((x) => x.text));
      const up = came.gets.flatMap((x) => x.cards ?? []);
      expect(after.filter((n) => n.endsWith("+")).length - before.filter((n) => n.endsWith("+")).length).toBe(up.length);
      for (const x of up) {
        const { name } = game.content.cards[x.id]!, owned = before.filter((n) => n.startsWith(name)).length;
        const said = c.gets.map((g) => g.text).join(" ");
        if (owned > 1) expect(said).toMatch(new RegExp(`(an?|one|\\d of your) ${name}`));
      }
    }
    // Walking on changes nothing, and shows nothing.
    const left = step(game, state, legalAction(game, state, here.leave.key as never)!.action);
    expect(left.ok && cameAt(game, left.state)).toBe(null);
  });
});
