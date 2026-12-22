// A module's acts that are among the choices of the stop the run stands on (core `HubOffer.instead`; delve's bunk,
// 2026-12-22): the board lists them beside the stop's rest, one taken ends the stop's day, and every player weighs them
// against the rest where an act beside the day is simply taken.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json, MapRules, MapState, Mechanic, RunState, Sim } from "@yard/core";
import { LAST_STOP, choosingAt, legalAction, newRun, observe, seed, step } from "@yard/core";
import { renderObservation } from "@yard/protocol";
import { HABITS, makeBot, parseFlags, publicModel, splitFlags, stopActs } from "../src/index.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";

/** The fixture, its Rest a choice of the heal or one of a module's two acts; the module sells one more act beside it, for gold. */
const night = {
  id: "night",
  role: "risk",
  secondWay: false,
  writes: ["night"],
  tuning: {},
  rules: [{ id: "night.work", text: "At a Rest, work the night for gold in place of the heal." }],
  check: () => [],
  init: () => null,
  hooks: {},
  hub: {
    menu: (g: Game, run: RunState) => [
      ...(choosingAt(g, run) === null ? [] : [{ payload: "ten", name: "Work the night for 10", price: "nothing", instead: true }, { payload: "five", name: "Work the night for 5", price: "nothing", instead: true }]),
      ...(run.gold >= 100 ? [{ payload: "beside", name: "Pay beside the day", price: "100 gold" }] : []),
    ],
    apply: (sim: Sim, _r: Json | null, payload: string) => {
      sim.state.run.gold += payload === "ten" ? 10 : payload === "five" ? 5 : -100;
      return null as unknown as Json;
    },
  },
} as unknown as Mechanic;
const map = stubMap.content.map!;
const rules: MapRules = { ...map, kinds: { ...map.kinds, rest: { ...map.kinds["rest"]!, does: { does: "either", of: ["rest"], acts: "work the night" } } } };
const game: Game = { ...stubMap, content: { ...stubMap.content, map: rules }, rules: { ...stubMap.rules, mechanics: { ...stubMap.rules.mechanics, risk: night } } } as Game;
/** The fixture with other acts between fights in the module's place. */
const withHub = (hub: object): Game => ({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: { ...night, hub } as unknown as Mechanic } } });

/** A run standing at its Rest with the choice to make, a share of its health left. */
function atRest(share: number, gold = 0): GameState {
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const fight = Object.values(game.content.cases).find((c) => c.tier === "normal")!.id;
  const m: MapState = {
    act: 1,
    stops: [
      { id: "1a", row: 0, col: 0, kind: "rest", case: null, to: ["2a", "2b"] },
      { id: "2a", row: 1, col: 0, kind: "fight", case: fight, to: ["3a"] },
      { id: "2b", row: 1, col: 1, kind: "rest", case: null, to: ["3a"] },
      { id: "3a", row: 2, col: 0, kind: LAST_STOP, case: null, to: [] },
    ],
    at: "1a",
    taken: ["1a"],
    passed: [],
  };
  return { ...base, screen: { screen: "board" }, run: { ...base.run, day: 1, gold, hp: Math.floor(share * base.run.maxHp), map: m } };
}

const take = (s: GameState, key: string): GameState => {
  const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};

describe("a module's acts among a stop's choices", () => {
  it("are listed with the rest and no way on, said on the map with it, and one taken ends the day where an act beside it does not", () => {
    const s = atRest(0.5, 100);
    const o = observe(game, s);
    expect(o.legal.map((l) => l.key)).toEqual(expect.arrayContaining(["offDuty:rest", "mech:night:ten", "mech:night:five", "mech:night:beside"]));
    expect(o.legal.some((l) => l.action.t === "travel")).toBe(false);
    expect(o.run.map!.stops.find((x) => x.id === "2b")!.says).toMatch(/^heal \d+ at most, or work the night$/);
    expect(stopActs(o).map((l) => l.key)).toEqual(["mech:night:ten", "mech:night:five"]);
    const beside = take(s, "mech:night:beside");
    expect([beside.run.day, beside.run.gold]).toEqual([1, 0]);
    expect(stopActs(observe(game, beside))).toHaveLength(2);
    const spent = take(s, "mech:night:ten");
    expect([spent.run.day, spent.run.gold, spent.run.hp]).toEqual([2, 110, s.run.hp]);
    expect(stopActs(observe(game, spent))).toEqual([]);
    expect(observe(game, spent).legal.filter((l) => l.action.t === "travel")).toHaveLength(2);
  });

  // A test player of Mothlight's read "Before the next stop you can also: A warm bed" as a bed beside the rest (2026-12-22).
  it("are said in the text game as choices beside the rest, and only the act that leaves the day as it was as one more thing", () => {
    const text = renderObservation(observe(game, atRest(0.5, 100)));
    expect(text).toContain("You choose one thing here: rest, or one of these:\n  Work the night for 10 (nothing)\n  Work the night for 5 (nothing)\nBefore the next stop you can also:\n  Pay beside the day (100 gold)\n");
  });

  it("the plain players rest when badly hurt and take an act when a rest would mend nothing; the bold one takes the act while it stands", () => {
    const pick = (share: number, flags: string): string => {
      const s = atRest(share);
      return makeBot(game, parseFlags(splitFlags(flags)).spec).decide(observe(game, s), publicModel(game, s)).key;
    };
    for (const p of ["--bot greedy", "--bot t2"]) {
      expect([p, pick(0.2, p), pick(1, p)]).toEqual([p, "offDuty:rest", "mech:night:ten"]);
      expect([p, pick(HABITS.bold.rest + 0.02, `${p} --habits bold`), pick(HABITS.bold.rest - 0.02, `${p} --habits bold`)]).toEqual([p, "mech:night:ten", "offDuty:rest"]);
    }
    const p4 = "--bot p4 --la-samples 1 --la-horizon 0 --la-boss 0";
    expect(pick(1, `${p4} --habits bold`)).toMatch(/^mech:night:(ten|five)$/);
    expect(["offDuty:rest", "mech:night:ten", "mech:night:five"]).toContain(pick(0.5, p4));
  });

  it("one that heals is weighed as the rest it stands beside: a hurt player pays for the bed, and one that cannot pay or is not hurt does not", () => {
    // 2026-12-22, mothlight's warm bed: weighed as a Study, it lost to every rest worth taking, and no run slept in one.
    const inn: Game = withHub({
      menu: (g: Game, run: RunState) =>
        choosingAt(g, run) === null || run.gold < 70 || run.hp >= run.maxHp ? [] : [{ payload: "bed", name: "A warm bed", price: "70 gold", gives: `heals ${run.maxHp - run.hp}`, instead: true, heals: { hp: run.maxHp - run.hp, gold: 70 } }],
      apply: (sim: Sim) => {
        sim.state.run.gold -= 70;
        sim.state.run.hp = sim.state.run.maxHp;
        return null as unknown as Json;
      },
    });
    const pick = (share: number, gold: number, flags: string): string => {
      const s = atRest(share, gold);
      return makeBot(inn, parseFlags(splitFlags(flags)).spec).decide(observe(inn, s), publicModel(inn, s)).key;
    };
    for (const p of ["--bot greedy", "--bot t2", "--bot t2 --habits bold"]) expect([p, pick(0.2, 100, p), pick(0.2, 60, p), pick(1, 100, p)]).toEqual([p, "mech:night:bed", "offDuty:rest", "offDuty:rest"]);
  });
});
