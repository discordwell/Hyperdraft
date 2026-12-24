// What an event stop that waits (content `StopDoes`, `waits`) lets a module do there: show a scene as the run comes to
// it, start a fight whose rewards end the day, say on the map what the run owes, and pay a debt out of what it earns.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState, HubActs } from "../../src/index.ts";
import { eventAt, legalActions, mapView, step } from "../../src/index.ts";
import { gainGold } from "../../src/run/rewards.ts";
import { EVENT, basics, set, stubMap, walk, withSettings } from "./between.ts";

type R = { done: string[]; fights: string | null; owes: number };
const kept = (r: unknown): R => (r as R | null) ?? { done: [], fights: null, owes: 0 };
const foe = Object.values(stubMap.content.cases).find((c) => c.tier === "normal")!.id;

const ways: HubActs = {
  menu: (g, run, r) => {
    const e = eventAt(g, run);
    if (e === null || kept(r).done.includes(e.stop.id)) return [];
    return [{ payload: "fight", name: "Fight", price: "free", forced: true }, { payload: "borrow", name: "Borrow", price: "free", forced: true }];
  },
  apply: (sim, r, payload) => {
    const done = [...kept(r).done, eventAt(sim.game, sim.state.run)!.stop.id];
    return payload === "fight" ? { done, fights: foe, owes: kept(r).owes } : { done, fights: null, owes: 30 };
  },
  scenes: () => ["met"],
  starts: (_g, _run, r) => kept(r).fights as never,
  owes: (_g, _run, r) => (kept(r).owes > 0 ? [`You owe ${kept(r).owes}.`] : []),
};

function made(): Game {
  const g = withSettings(stubMap, basics, ways);
  const map = g.content.map!;
  const defining = {
    ...g.rules.mechanics.defining,
    earned: (sim: Parameters<typeof gainGold>[0], r: unknown, n: number) => {
      const pays = Math.min(n, kept(r).owes);
      sim.state.run.gold -= pays;
      return { ...kept(r), owes: kept(r).owes - pays };
    },
  };
  return {
    ...g,
    rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: defining as typeof g.rules.mechanics.defining } },
    content: { ...g.content, map: { ...map, stopScenes: { met: [[{ when: [], panel: "met", says: null }]] }, kinds: { ...map.kinds, [EVENT]: { does: { does: "event", says: "", waits: true }, word: "Unknown", weight: 8 } } } },
  };
}

const g = made();
const ID = g.rules.mechanics.defining.id;
const toEvent = (a: Action, s: GameState) => a.t === "travel" && s.run.map?.stops.find((x) => x.id === a.stop)?.kind === EVENT;

function there(): GameState {
  for (let n = 1; n <= 40; n++) {
    const s = walk(n, (x) => eventAt(g, x.run) !== null && legalActions(g, x).some((l) => l.key === `mech:${ID}:fight`), g, toEvent);
    if (s !== null) return s;
  }
  throw new Error("no seed reaches the stop");
}

describe("an event stop that waits", () => {
  const at = there();

  it("shows the module's scene and offers only its ways", () => {
    expect(mapView(g, at.run)!.scenes?.map((x) => x.id)).toEqual(["met"]);
    expect(legalActions(g, at).map((l) => l.key)).toEqual([`mech:${ID}:fight`, `mech:${ID}:borrow`]);
  });

  it("starts the fight a way names, and its rewards end the day", () => {
    let s = set(at, `mech:${ID}:fight`, g);
    expect(s.screen.screen === "encounter" && s.screen.enc.caseId).toBe(foe);
    expect(s.run.day).toBe(at.run.day);
    for (let i = 0; i < 600 && (s.screen.screen !== "board" || s.run.day === at.run.day) && s.screen.screen !== "over"; i++) {
      const r = step(g, s, legalActions(g, s)[0]!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    if (s.screen.screen !== "over") expect(s.run.day).toBeGreaterThan(at.run.day);
  });

  it("says what the run owes, which its next money pays first", () => {
    const owing = set(at, `mech:${ID}:borrow`, g);
    expect(mapView(g, owing.run)!.owes).toEqual(["You owe 30."]);
    const state = structuredClone(owing);
    const gold = state.run.gold;
    gainGold({ game: g, state, log: { enabled: false, emit() {}, open() {}, close() {}, take: () => [] } } as never, 40);
    expect(state.run.gold).toBe(gold + 10);
    expect(mapView(g, state.run)!.owes).toBeUndefined();
  });
});
