// An event stop (core run/map.ts eventAt; ask T3-ways in its smallest form; LN2066 (4)): a prize stop that pays nothing
// does nothing of the chassis's own, and its ways are the modules' forced acts. The board waits on the stop's own day
// while a way is listed, offering only the ways; the day ends once none is listed, as a prize that pays nothing ended it.
// The next day's board may go straight on to its one way (days.ts startDay), so a day ended reads as a later day.

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState } from "../../src/index.ts";
import { eventAt, legalActions, mapView, observe, step } from "../../src/index.ts";
import { ADD, EVENT, basics, held, set, stubMap, walk, ways, withEvent, withSettings } from "./between.ts";

const evented = withEvent(stubMap);
const withWays = withSettings(evented, basics, ways);
const ID = withWays.rules.mechanics.defining.id;
const PURSE = `mech:${ID}:purse`;
const WALK = `mech:${ID}:walk`;

/** Travels to an event stop where one is next on the map. */
const toEvent = (g: Game) => (a: Action, s: GameState) => a.t === "travel" && s.run.map?.stops.find((x) => x.id === a.stop)?.kind === EVENT;

/** A run standing on an event stop's board, by the first seed from 1 that reaches one. */
function atEvent(g: Game): { readonly before: GameState; readonly at: GameState } {
  for (let n = 1; n <= 40; n++) {
    const before = walk(n, (s) => s.screen.screen === "board" && legalActions(g, s).some((l) => toEvent(g)(l.action, s)), g, toEvent(g));
    if (before === null) continue;
    const go = legalActions(g, before).find((l) => toEvent(g)(l.action, before))!;
    const r = step(g, before, go.action);
    if (!r.ok) throw new Error("refused");
    return { before, at: r.state };
  }
  throw new Error("no seed reaches an event stop");
}

describe("an event stop", () => {
  const { before, at } = atEvent(withWays);
  const stop = at.run.map!.stops.find((x) => x.id === at.run.map!.at)!;

  it("waits on its own day while its ways are listed, offering only them", () => {
    expect(stop.kind).toBe(EVENT);
    expect(at.screen.screen).toBe("board");
    expect(at.run.day).toBe(before.run.day);
    expect(at.run.day).toBe(stop.row + 1);
    expect(eventAt(withWays, at.run)?.stop.id).toBe(stop.id);
    expect(legalActions(withWays, at).map((l) => l.key)).toEqual([PURSE, WALK]);
    expect(mapView(withWays, at.run)?.next).toEqual([]);
    const v = observe(withWays, at).screen;
    if (v.view !== "board") throw new Error(v.view);
    expect(v.hub?.map((h) => h.name)).toEqual(["Take the purse", "Walk on"]);
  });

  it("ends its day once a way is taken, with what the way did", () => {
    for (const [key, gold] of [[PURSE, 10], [WALK, 0]] as const) {
      const after = set(at, key, withWays);
      expect(after.run.gold).toBe(at.run.gold + gold);
      expect(after.run.day).toBeGreaterThan(stop.row + 1);
      expect(eventAt(withWays, after.run)).toBeNull();
      expect(legalActions(withWays, after).length).toBeGreaterThan(0);
      expect(legalActions(withWays, after).some((l) => l.key === PURSE || l.key === WALK)).toBe(false);
    }
  });

  it("with no way listed ends at once, as a prize that pays nothing did", () => {
    const plain = withSettings(evented, basics);
    const go = legalActions(plain, before).find((l) => toEvent(plain)(l.action, before))!;
    const r = step(plain, before, go.action);
    if (!r.ok) throw new Error("refused");
    expect(r.state.run.map!.taken).toContain(stop.id);
    expect(r.state.run.day).toBeGreaterThan(stop.row + 1);
    expect(legalActions(plain, r.state).length).toBeGreaterThan(0);
  });

  it("ends its day when a setting takes its ways away, so no board is left with nothing to do", () => {
    const whileNone = { ...ways, menu: (g: Game, run: GameState["run"], r: Parameters<typeof ways.menu>[2], x: Parameters<typeof ways.menu>[3]) => (held({ run }) === 0 ? ways.menu(g, run, r, x) : []) };
    const g = withSettings(evented, basics, whileNone);
    const s = { ...at, run: { ...at.run } };
    expect(legalActions(g, s).map((l) => l.key)).toEqual([PURSE, WALK]);
    const after = set(s, ADD, g);
    expect(held(after)).toBe(1);
    expect(after.run.day).toBeGreaterThan(stop.row + 1);
    expect(legalActions(g, after).length).toBeGreaterThan(0);
  });
});
