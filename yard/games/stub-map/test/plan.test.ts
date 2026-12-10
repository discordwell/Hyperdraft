// A settled plan of an act's map, whole (content/plan.ts): every part of it declared as data and made on every seed;
// a scene that plays as the run comes to a row whatever stop it takes, said once by the text game, passed by the
// players, and shown again on a save taken on it; a prize with no fight, taken or left; only a hard fight walked past
// sets a flag, and the last fight holds an enemy by it. The map's other users are as they were.

import { describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, legalActions, mapFaults, migrateSave, newRun, observe, rowOf, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, renderObservation } from "../../../packages/protocol/src/index.ts";
import { SKILLS, makeBot, newStats, parseFlags, playMeasuredRun, splitFlags } from "../../../packages/sim/src/index.ts";
import { applyBatch } from "../../../packages/players/src/session.ts";
import { stateHash } from "../../../packages/players/src/hash.ts";
import { game as board } from "../../../harness/scaffold/content/index.ts";
import { game as plain } from "../content/index.ts";
import { HARD, LOOSE, PLAN, SCENES, game } from "../content/plan.ts";

/** A seeded choice: a card when one can be played, else any listed action. */
function chooser(n: number, prefer: (l: LegalAction) => boolean = () => false): (legal: readonly LegalAction[]) => LegalAction {
  let a = n >>> 0;
  return (legal) => {
    a = (Math.imul(a, 1103515245) + 12345) >>> 0;
    const wanted = legal.filter(prefer);
    if (wanted.length > 0) return wanted[0]!;
    const plays = legal.filter((l) => l.action.t === "play");
    const from = plays.length > 0 ? plays : legal;
    return from[a % from.length]!;
  };
}

type Seen = { readonly state: GameState; readonly key: string | null; readonly events: readonly unknown[] };

/** Plays a run to its end; every state it stands in with the key taken there and the events of the step that led to it. */
function play(g: Game, runSeed: number, prefer?: (l: LegalAction) => boolean): Seen[] {
  const pick = chooser(runSeed, prefer);
  let state = newRun(g, { seed: seed(runSeed), difficulty: "regular" });
  let events: readonly unknown[] = [];
  const out: Seen[] = [];
  for (let i = 0; state.screen.screen !== "over"; i++) {
    if (i > 20_000) throw new Error(`seed ${runSeed}: no end`);
    const l = pick(legalActions(g, state));
    out.push({ state, key: l.key, events });
    const r = step(g, state, l.action);
    if (!r.ok) throw new Error(`seed ${runSeed}: ${l.key} refused`);
    events = r.events;
    state = r.state;
  }
  out.push({ state, key: null, events });
  return out;
}

const flat = (xs: readonly unknown[]): { e?: string; scenes?: { scene: string }[] }[] => xs.flatMap((x) => ((x as { children?: unknown[] }).children !== undefined ? flat((x as { children: unknown[] }).children) : [x as { e?: string }]));

describe("the settled plan is declared as data and made on every seed", () => {
  it("one stop on the cold open's, the midpoint's and the late scene's rows, a row of rests, then the last fight; no fault", () => {
    for (let s = 1; s <= 300; s++) {
      const map = newRun(game, { seed: seed(s), difficulty: s % 2 === 0 ? "hard" : "regular" }).run.map!;
      expect(mapFaults(game, map), `seed ${s}`).toEqual([]);
      expect(rowOf(map, 0).map((x) => x.kind)).toEqual(["open"]);
      expect(rowOf(map, 5).map((x) => x.kind)).toEqual(["mid"]);
      expect(rowOf(map, 9).map((x) => x.kind)).toEqual(["late"]);
      expect(new Set(rowOf(map, 10).map((x) => x.kind))).toEqual(new Set(["rest"]));
      expect(rowOf(map, 11).map((x) => [x.id, x.kind])).toEqual([["12a", LAST_STOP]]);
      for (const r of [1, 2]) for (const x of rowOf(map, r)) expect(["hard", "rest", "shop"], `seed ${s} ${x.id}`).not.toContain(x.kind);
    }
  });

  it("shows every kind by its word from the act's start, the Unknown counted and saying nothing of what is behind it", () => {
    const words = new Set<string>();
    for (let s = 1; s <= 60; s++) {
      const obs = observe(game, newRun(game, { seed: seed(s), difficulty: "regular" }));
      const m = obs.run.map!;
      for (const x of m.stops) words.add(m.kinds[x.kind]!);
      for (const x of m.stops.filter((y) => y.kind === UNKNOWN_STOP && y.been === undefined)) expect(x.says).toBe("");
      expect(m.hidden).toBe(m.stops.filter((y) => y.kind === UNKNOWN_STOP).length);
    }
    expect([...words].sort()).toEqual(["Boss", "Fight", "Hard fight", "Rest", "Shop", "Stores", "Unknown"]);
  });
});

describe("a scene plays as the run comes to its row, whatever stop it takes", () => {
  it("once a run for each scene, on the screen after the step that played it, gone after the next action", () => {
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const seen = play(game, s);
      const played: string[] = [];
      for (let i = 0; i < seen.length; i++) {
        const { state, events } = seen[i]!;
        const now = (state.run.map?.scenes ?? []).slice();
        const days = flat(events).filter((e) => e.e === "day");
        const fromDay = days.flatMap((d) => (d.scenes ?? []).map((x) => x.scene));
        // The first state is the new run's, whose day was not stepped: its scenes are the new run's own.
        if (i > 0) expect(now, `seed ${s} step ${i}`).toEqual(fromDay);
        played.push(...now);
        const text = renderObservation(observe(game, state));
        for (const id of now) expect(text).toContain(SCENES.find((x) => x.id === id)!.panels[0]![0]!.says !== null ? (SCENES.find((x) => x.id === id)!.panels[0]![0]!.says as { says: string }).says : "");
      }
      const reached = new Set(seen.map((x) => x.state.run.day));
      expect(played, `seed ${s}`).toEqual(SCENES.filter((x) => reached.has(x.row + 1)).map((x) => x.id));
    }
  });

  it("is said by the text game once: on the screen after it plays, never in the step's own lines", () => {
    const seen = play(game, 3);
    const i = seen.findIndex((x, k) => k > 0 && (x.state.run.map?.scenes ?? []).length > 0 && x.state.screen.screen === "board");
    expect(i).toBeGreaterThan(0);
    const scene = SCENES.find((x) => x.id === seen[i]!.state.run.map!.scenes![0])!;
    const line = (scene.panels[0]![0]!.says as { says: string }).says;
    const text = renderObservation(observe(game, seen[i]!.state));
    expect(text.split(line).length - 1).toBe(1);
    // A save taken on it resumes on it: the same screen, the scene on it, and the same run from there.
    const saved = migrateSave(JSON.parse(JSON.stringify(seen[i]!.state)));
    expect(renderObservation(observe(game, saved))).toBe(text);
    const keys = seen.slice(i).flatMap((x) => (x.key === null ? [] : [x.key]));
    const end = keys.reduce((st, k) => {
      const l = legalActions(game, st).find((x) => x.key === k)!;
      const r = step(game, st, l.action);
      if (!r.ok) throw new Error("refused");
      return r.state;
    }, saved);
    expect(stateHash(end)).toBe(stateHash(seen[seen.length - 1]!.state));
  });

  it("plays before a row of one stop, which the run then goes straight on to; the new run shows its first row's", () => {
    const start = newRun(game, { seed: seed(5), difficulty: "regular" });
    expect(start.screen.screen).toBe("encounter");
    expect(start.run.map!.scenes).toEqual([SCENES[0]!.id]);
    expect(renderObservation(observe(game, start))).toContain("Everybody back in.");
  });

  it("stops a model player's batch, so the scene is read before the next command", () => {
    const seen = play(game, 2);
    const i = seen.findIndex((x) => x.state.screen.screen === "reward" && x.state.run.day === 1);
    const before = seen[i]!.state;
    const names = actionNames(observe(game, before)).map((n) => n.name);
    const r = applyBatch(game, before, [names[0]!, "1b", "1a"], 1);
    expect(r.stop).toMatchObject({ stop: "interrupted", reason: "a scene played" });
    expect(r.state.run.map!.scenes).toEqual([SCENES[1]!.id]);
  });

  it("is passed by every shipped player, which finishes runs of the plan", () => {
    for (const [name, flags] of [...Object.entries(SKILLS).map(([k, v]) => [k, v.flags] as const), ["random", "--bot random"] as const]) {
      const b = makeBot(game, parseFlags(splitFlags(flags)).spec);
      for (const s of [1, 2]) expect(playMeasuredRun(game, s, b, newStats()).result, `${name} seed ${s}`).not.toBe("capped");
    }
  });
});

describe("a prize with no fight", () => {
  /** A run that goes to a Stores stop whenever one is a way on. */
  const toStores = (s: number) => play(game, s, (l) => l.action.t === "travel" && (game.content.map!.kinds[stopKind(l.action.stop, s)]?.word ?? "") === "Stores");
  const kinds = new Map<string, string>();
  const stopKind = (stop: string, s: number): string => {
    const k = `${s}:${stop}`;
    if (!kinds.has(k)) for (const x of newRun(game, { seed: seed(s), difficulty: "regular" }).run.map!.stops) kinds.set(`${s}:${x.id}`, x.kind);
    return kinds.get(k) ?? "";
  };

  it("says what it gives on the map, and gives a relic taken or left, no fight and no HP", () => {
    let met = 0;
    for (let s = 1; s <= 12 && met < 3; s++) {
      const seen = toStores(s);
      const at = seen.findIndex((x) => x.state.screen.screen === "reward" && x.state.run.map!.stops.find((y) => y.id === x.state.run.map!.at)?.kind === "stores");
      if (at < 0) continue;
      met++;
      const st = seen[at]!.state;
      const before = seen[at - 1]!.state;
      expect(st.run.hp).toBe(before.run.hp);
      const obs = observe(game, st);
      expect(obs.screen.view === "reward" && obs.screen.choice.choice).toBe("prizeRelic");
      const text = renderObservation(obs);
      expect(text).toContain("Take a relic, or leave them:");
      expect(actionNames(obs).map((n) => n.name)).toContain("leave them");
      const leave = step(game, st, { t: "leaveRelic" });
      const take = step(game, st, { t: "takeRelic", relic: (st.screen.screen === "reward" && st.screen.queue[0]!.choice === "prizeRelic" ? st.screen.queue[0]!.options[0] : undefined)! });
      if (!leave.ok || !take.ok) throw new Error("refused");
      expect(leave.state.run.relics.length).toBe(st.run.relics.length);
      expect(take.state.run.relics.length).toBe(st.run.relics.length + 1);
      // The day ends, and the run goes on to the next row.
      for (const r of [leave.state, take.state]) expect([r.screen.screen, r.run.day]).toEqual([r.screen.screen === "board" ? "board" : "encounter", st.run.day + 1]);
      const said = observe(game, before).run.map!.stops.find((y) => y.id === st.run.map!.at)!;
      expect(said.says).toBe("a relic");
      expect(said.pays).toEqual({ gold: 0, relic: true, card: false, takes: [] });
    }
    expect(met).toBeGreaterThan(0);
  });
});

describe("only a hard fight walked past sets a flag, held by the last fight's slot", () => {
  it("sets the flag of each hard stop walked past and of nothing else, and the last fight meets one more enemy for each", () => {
    for (const s of [1, 2, 3, 4, 5, 6]) {
      const seen = play(game, s);
      const end = seen[seen.length - 1]!.state;
      const map = end.run.map!;
      const passedHard = map.passed.map((id) => map.stops.find((x) => x.id === id)!).filter((x) => x.kind === "hard").map((x) => LOOSE[x.case!]!);
      expect([...end.run.flags].sort()).toEqual([...new Set(passedHard)].sort());
      const gate = seen.find((x) => x.state.screen.screen === "encounter" && x.state.run.map!.at === "12a");
      if (gate === undefined) continue;
      const enc = gate.state.screen.screen === "encounter" ? gate.state.screen.enc : null;
      expect(enc!.enemies.length).toBe(3 + new Set(passedHard).size);
    }
    expect(Object.keys(LOOSE).sort()).toEqual([...HARD].sort());
    expect(PLAN.passed).toBe(LOOSE);
  });
});

describe("fights dealt as the player enters, a pool piece's own row, a follow-up after its first piece", () => {
  const laundry = "scaffold_pool_laundry";
  const mirror = "scaffold_odd_mirror";
  it("deals an entered fight no case until it is entered, then one of its pool, never below its row; the map says its tier's pay", () => {
    let drains = 0;
    for (const s of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
      const seen = play(game, s);
      const end = seen[seen.length - 1]!.state;
      const map = end.run.map!;
      for (const x of map.stops.filter((y) => y.kind === "fight" || y.kind === "odd")) expect(x.case, `seed ${s} ${x.id}`).toBeNull();
      for (const [stop, c] of Object.entries(map.dealt ?? {})) {
        const at = map.stops.find((y) => y.id === stop)!;
        expect(map.taken, `seed ${s}`).toContain(stop);
        expect(game.content.map!.kinds[at.kind]!.dealt).toBe("entered");
        if (c === laundry) expect(at.row).toBeGreaterThanOrEqual(3);
        if (c === mirror) expect(at.row).toBeGreaterThanOrEqual(4);
        // A follow-up only once its first piece has been closed this run, before it.
        if (c === "scaffold_pool_drains") {
          drains++;
          const before = seen.find((x) => x.state.run.map?.dealt?.[stop] === c)!;
          expect(Object.values(seen[seen.indexOf(before) - 1]!.state.run.map!.dealt ?? {})).toContain("scaffold_pool_rack");
        }
      }
      // What a fight not yet entered pays is its tier's.
      const first = observe(game, seen[0]!.state).run.map!;
      for (const x of first.stops.filter((y) => y.kind === "fight" && y.been === undefined)) expect(x.says).toBe("15 gold and a card");
    }
    expect(drains).toBeGreaterThan(0);
  });

  it("finds a case below its row, a follow-up dealt as the map is made, and an entered kind with nothing for a row", () => {
    const map = newRun(game, { seed: seed(3), difficulty: "regular" }).run.map!;
    const hard = map.stops.find((x) => x.kind === "hard")!;
    const low = { ...game, content: { ...game.content, map: { ...PLAN, caseRows: { ...PLAN.caseRows, [hard.case!]: 10 } } } };
    expect(mapFaults(low, map)).toContain(`${hard.id} holds ${hard.case} below its row 11`);
    const early = { ...game, content: { ...game.content, map: { ...PLAN, follows: { ...PLAN.follows, [hard.case!]: "scaffold_pool_rack" } } } };
    expect(mapFaults(early, map).some((f) => f.startsWith(`${hard.id} holds the follow-up ${hard.case}`))).toBe(true);
    const odd = map.stops.find((x) => x.kind === "odd")!;
    const high = { ...game, content: { ...game.content, map: { ...PLAN, caseRows: { scaffold_odd_tenant: 10, scaffold_odd_mirror: 10 } } } };
    expect(mapFaults(high, map)).toContain(`${odd.id} is a odd with no case of its pool that may stand on row ${odd.row + 1} on any route`);
  });
});

describe("the map's other users are as they were", () => {
  it("a run on the lead board and a map with no scenes carry no scene", () => {
    for (const g of [board, plain]) {
      for (const x of play(g, 4)) {
        expect(x.state.run.map?.scenes).toBeUndefined();
        for (const e of flat(x.events)) expect(e.scenes).toBeUndefined();
      }
    }
  });
});
