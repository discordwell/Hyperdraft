// A run travelled on a map of branching paths, whole, through the text game and the engine's own promises: every board
// page is the map with every stop's kind and path; a save on any stop resumes on it with the same map; the same seed
// and the same choices give the same run; no page offers one choice; a stop hidden on purpose says so and nothing more;
// a stop walked past sets its flag.

import { describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { SCHEMA, UNKNOWN_STOP, flagId, legalActions, migrateSave, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game as board } from "../../../harness/scaffold/content/index.ts";
import { MAP, game } from "../content/index.ts";

/** A seeded choice: a card when one can be played, else any listed action. */
function chooser(n: number): (legal: readonly LegalAction[]) => LegalAction {
  let a = n >>> 0;
  return (legal) => {
    a = (Math.imul(a, 1103515245) + 12345) >>> 0;
    const plays = legal.filter((l) => l.action.t === "play");
    const from = plays.length > 0 ? plays : legal;
    return from[a % from.length]!;
  };
}

/** Plays a run to its end, calling `each` on every state it stands in; the keys taken, in order. */
function play(runSeed: number, difficulty: "regular" | "hard", each: (s: GameState) => void = () => {}): { readonly end: GameState; readonly keys: readonly string[] } {
  const pick = chooser(runSeed);
  let state = newRun(game, { seed: seed(runSeed), difficulty });
  const keys: string[] = [];
  for (let i = 0; state.screen.screen !== "over"; i++) {
    if (i > 20_000) throw new Error(`seed ${runSeed}: no end`);
    each(state);
    const l = pick(legalActions(game, state));
    const r = step(game, state, l.action);
    if (!r.ok) throw new Error(`seed ${runSeed}: ${l.key} refused`);
    keys.push(l.key);
    state = r.state;
  }
  return { end: state, keys };
}

const replay = (from: GameState, keys: readonly string[]): GameState =>
  keys.reduce((s, k) => {
    const l = legalActions(game, s).find((x) => x.key === k);
    if (l === undefined) throw new Error(`${k} is not legal on resume`);
    const r = step(game, s, l.action);
    if (!r.ok) throw new Error(`${k} refused on resume`);
    return r.state;
  }, from);

describe("a whole run on the map", () => {
  it("is travelled to its end in the text game, every board page the map with a route to choose", () => {
    for (const s of [1, 2, 3, 4, 5, 6]) {
      for (const difficulty of ["regular", "hard"] as const) {
        let boards = 0;
        const { end } = play(s, difficulty, (state) => {
          if (state.screen.screen !== "board") return;
          boards++;
          const obs = observe(game, state);
          const text = renderObservation(obs);
          const map = obs.run.map!;
          // Every row and every stop with its kind, every path from it, where the player stands.
          for (const stop of map.stops) expect(text).toContain(`${stop.id} ${map.kinds[stop.kind]}`);
          for (const [a, b] of map.paths) expect(text).toMatch(new RegExp(`${a} [^|]*> [^|]*\\b${b}\\b`));
          expect(text).toContain(map.at === null ? "you stand before the first row" : `you stand on ${map.at}`);
          // WORDS.md rule 8: a board page is a choice; one way on goes straight on.
          const named = actionNames(obs);
          expect(named.length).toBeGreaterThanOrEqual(2);
          // Each way on is typed by its place too, as the map prints it.
          for (const id of map.next) expect(parseCommand(id, named, obs)).toMatchObject({ ok: true });
        });
        expect(end.screen.screen).toBe("over");
        expect(boards).toBeGreaterThan(0);
        expect(end.run.map!.taken.length).toBeGreaterThan(0);
      }
    }
  });

  it("goes on only along a path from the stop it stands on, one stop a row", () => {
    play(11, "regular", (state) => {
      const map = state.run.map!;
      const here = map.stops.find((x) => x.id === map.at);
      const travels = legalActions(game, state).flatMap((l) => (l.action.t === "travel" ? [l.action.stop] : []));
      if (travels.length > 0) expect(travels).toEqual(here === undefined ? map.stops.filter((x) => x.row === 0).map((x) => x.id) : here.to);
      expect(new Set(map.taken.map((id) => map.stops.find((x) => x.id === id)!.row)).size).toBe(map.taken.length);
    });
  });

  it("gives the whole map from the act's first moment: every stop's kind and every path", () => {
    const state = newRun(game, { seed: seed(9), difficulty: "regular" });
    const map = observe(game, state).run.map!;
    expect(map.at).toBeNull();
    expect(map.stops.map((x) => [x.id, x.kind])).toEqual(state.run.map!.stops.map((x) => [x.id, x.kind]));
    expect(map.paths).toEqual(state.run.map!.stops.flatMap((x) => x.to.map((t) => [x.id, t])));
    expect(map.hidden).toBe(0);
    // A harder fight says what it pays before it is chosen, and pays more than a plain one.
    const elite = map.stops.find((x) => x.kind === "elite");
    const plain = map.stops.find((x) => x.kind === "fight");
    if (elite !== undefined && plain !== undefined) expect(elite.pays!.gold).toBeGreaterThan(plain.pays!.gold);
  });
});

describe("the engine's promises on a map", () => {
  it("resumes a run saved on any stop on that stop, with the same map, to the same end", () => {
    for (const s of [21, 22, 23]) {
      const states: GameState[] = [];
      const { end, keys } = play(s, "regular", (state) => states.push(state));
      states.forEach((at, i) => {
        if (at.screen.screen !== "board") return;
        const saved = JSON.parse(JSON.stringify(at)) as unknown;
        const back = migrateSave(saved);
        expect(back.run.map).toEqual(at.run.map);
        expect(back.schema).toBe(SCHEMA);
        expect(JSON.stringify(replay(back, keys.slice(i)))).toBe(JSON.stringify(end));
      });
    }
  });

  it("plays the same seed and the same choices to the same states", () => {
    const a: string[] = [];
    const b: string[] = [];
    play(31, "hard", (s) => a.push(JSON.stringify(s)));
    play(31, "hard", (s) => b.push(JSON.stringify(s)));
    expect(a).toEqual(b);
  });

  it("leaves a save of the lead board as it was: no map, the same schema", () => {
    const s = newRun(board, { seed: seed(3), difficulty: "regular" });
    expect("map" in s.run).toBe(false);
    expect(JSON.stringify(observe(board, s).run)).not.toContain('"map"');
    expect(SCHEMA).toBe(13);
  });
});

describe("what a game may declare", () => {
  it("a kind hidden on purpose shows unknown until it is reached, and is counted", () => {
    const shop = MAP.kinds["shop"]!;
    const hidden: Game = { ...game, content: { ...game.content, map: { ...MAP, kinds: { ...MAP.kinds, shop: { ...shop, hidden: true } } } } };
    let shops = 0;
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const state = newRun(hidden, { seed: seed(s), difficulty: "regular" });
      const real = state.run.map!.stops.filter((x) => x.kind === "shop").length;
      shops += real;
      const map = observe(hidden, state).run.map!;
      expect(map.hidden).toBe(real);
      expect(map.stops.filter((x) => x.kind === UNKNOWN_STOP)).toHaveLength(real);
      expect(map.stops.some((x) => x.kind === "shop")).toBe(false);
      if (real > 0) expect(map.kinds[UNKNOWN_STOP]).toBe("Unknown");
    }
    expect(shops).toBeGreaterThan(0);
  });

  it("a stop walked past sets the flag its case names", () => {
    const flag = flagId("scaffold_brawl_loose");
    const passed = { ...game, content: { ...game.content, map: { ...MAP, passed: { [Object.keys(game.content.cases).find((c) => c.endsWith("brawl"))!]: flag } } } };
    let set = 0;
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
      let state = newRun(passed, { seed: seed(s), difficulty: "regular" });
      const first = state.run.map!.stops.filter((x) => x.row === 0);
      const brawl = first.find((x) => x.case?.endsWith("brawl") === true);
      const other = first.find((x) => x !== brawl);
      if (brawl === undefined || other === undefined) continue;
      const r = step(passed, state, { t: "travel", stop: other.id });
      if (!r.ok) throw new Error("refused");
      state = r.state;
      expect(state.run.flags).toContain(flag);
      expect(state.run.map!.passed).toContain(brawl.id);
      set++;
    }
    expect(set).toBeGreaterThan(0);
  });
});
