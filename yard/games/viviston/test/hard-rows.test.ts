// On Hard other ships can stand in a fight, or come with other turns, asked for so on 2026-12-24: on Regular nothing of it is met or shown.

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { groupName } from "../client/engine.ts";
import { GROUPS, onHard } from "../content/groups.ts";
import { book, run } from "../content/index.ts";
import type { Door } from "../fight/door.ts";
import { RULES } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { groupOn, meetingOf } from "../rules/reckon.ts";
import type { Difficulty, Group, RunState } from "../rules/types.ts";
import { crewOf, groupsWith, hardCrewOf } from "../wiki/pages.ts";
import { end } from "./board.ts";

const ASKS = new Set(Object.values(GROUPS).flatMap((g) => g.asks ?? []));
const ALL = GROUPS as Record<string, Group>, ROW = "lanesTurnAbout", dealt = ALL[ROW]!;

describe("a fight with other ships on Hard", () => {
  beforeAll(() => { ALL[ROW] = onHard(dealt, ["picket", "greaser", "wrecker"], [2, 3]); });
  afterAll(() => { ALL[ROW] = dealt; });

  /** A run whose first stops are all that fight, and what it is once she has gone there. */
  const setOut = (difficulty: Difficulty): RunState => { const s = run.newRun({ seed: 1, difficulty }); return { ...s, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "fight" ? { ...x, group: ROW } : x)) } }; };
  const stop = (s: RunState) => run.observe(s).chart.stops.find((x) => x.kind === "fight" && x.open)!;
  const go = (s: RunState): RunState => { const r = run.step(s, `go:${stop(s).id}`); if (!r.ok) throw new Error(r.why); return r.state; };
  const fightOf = (s: RunState): State => { if (s.place.at !== "fight") throw new Error("no fight"); return s.place.fight as State; };
  const ships = (s: State) => [s.foes.map((f) => f.kind), s.comes ?? []];

  it("the chart shows them before she goes there, with the turn they come, and they are who she meets", () => {
    const s = setOut("hard");
    expect(stop(s).foes.map((f) => [f.id, f.comes])).toEqual([["picket", undefined], ["greaser", undefined], ["wrecker", 3]]);
    expect(stop(s).meets).toMatchObject({ foes: ["picket", "greaser", "wrecker"], arrives: [{ foe: 2, turn: 3 }] });
    expect(ships(fightOf(go(s)))).toEqual([["picket", "greaser"], [{ kind: "wrecker", in: 2, slot: 2 }]]);
  });

  it("on Regular it is the fight it was", () => {
    const s = setOut("regular");
    expect(stop(s).foes.map((f) => [f.id, f.comes])).toEqual([["picket", undefined], ["picket", undefined]]);
    expect(stop(s).meets?.arrives).toBeUndefined();
    expect(ships(fightOf(go(s)))).toEqual([["picket", "picket"], []]);
  });

  it("only what is written there holds: a ship that came later comes with the others where nothing is said of it", () => {
    ALL[ROW] = onHard({ ...dealt, arrives: [{ foe: 1, turn: 4 }] }, ["picket", "greaser"]);
    expect(meetingOf(book, setOut("hard"), "fight", ROW).arrives).toBeUndefined();
    expect(meetingOf(book, setOut("regular"), "fight", ROW).arrives).toEqual([{ foe: 1, turn: 4 }]);
    ALL[ROW] = onHard(dealt, ["picket", "greaser", "wrecker"], [2, 3]);
  });

  it("a fight that was saved before there were others goes on with its own", () => {
    ALL[ROW] = dealt;
    const saved = JSON.parse(JSON.stringify(go(setOut("hard")))) as RunState;
    ALL[ROW] = onHard(dealt, ["picket", "greaser", "wrecker"], [2, 3]);
    const next = run.step(saved, "f:end"); if (!next.ok) throw new Error(next.why);
    expect(ships(fightOf(next.state))).toEqual([["picket", "picket"], []]);
  });

  it("it is called by who is there, and the wiki says who stands there on Hard", () => {
    expect([groupName(ROW, "regular"), groupName(ROW, "hard")]).toEqual(["Two Raiders", "A Raider, a Slick and a Scavenger"]);
    expect([crewOf(ROW), hardCrewOf(ROW)]).toEqual([[{ foe: "picket", n: 2 }], ["picket", "greaser", "wrecker"].map((foe) => ({ foe, n: 1 }))]);
    expect([groupsWith("wrecker").includes(ROW), hardCrewOf("lanesStuck")]).toEqual([true, null]);
  });
});

it("wherever there is one it has room, comes in with some who are there from the start, and asks for what the chart deals it out by", () => {
  for (const [id, dealt] of Object.entries(GROUPS)) if (dealt.hard !== undefined) {
    const { foes, arrives = [], asks } = groupOn(dealt, "hard");
    expect(foes.length, id).toBeLessThanOrEqual(RULES.foes);
    expect(arrives.every((x) => x.foe in foes && x.turn > 1) && arrives.length < foes.length, id).toBe(true);
    for (const { foe, turn } of arrives.filter((x) => x.ready)) {
      let s = (book.door as Door).start({ ...meetingOf(book, { ...run.newRun({ seed: 1, difficulty: "hard" }), act: dealt.act }, dealt.rank, id), blood: 9999, bloodMax: 9999, seed: 1 });
      while (s.turn < turn) s = end(s);
      expect(s.foes.find((f) => f.kind === foes[foe] && f.slot === foe)?.acts.some((a) => a.t !== "load" && (a.n ?? 0) > 0 && (a.in ?? 0) === 0), `${id}: ${foes[foe]} has no blow ready`).toBe(true);
    }
    // The chart is drawn before anybody asks how hard the run is.
    expect(foes.find((f) => ASKS.has(f)), id).toBe(asks);
  }
});
