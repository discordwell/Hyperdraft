// On Hard other ships can stand in a fight, or come with other turns, asked for so on 2026-12-24: on Regular nothing of it is met or shown.

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GROUPS, onHard } from "../content/groups.ts";
import { run } from "../content/index.ts";
import type { State } from "../fight/types.ts";
import type { Difficulty, Group, RunState } from "../rules/types.ts";

const ALL = GROUPS as Record<string, Group>, ROW = "lanesTurnAbout", real = ALL[ROW]!, { hard: _, ...dealt } = real;

describe("a fight with other ships on Hard", () => {
  beforeAll(() => { ALL[ROW] = onHard(dealt, ["picket", "greaser", "wrecker"], [2, 3]); });
  afterAll(() => { ALL[ROW] = real; });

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

  it("a fight that was saved before there were others goes on with its own", () => {
    ALL[ROW] = dealt;
    const saved = JSON.parse(JSON.stringify(go(setOut("hard")))) as RunState;
    ALL[ROW] = onHard(dealt, ["picket", "greaser", "wrecker"], [2, 3]);
    const next = run.step(saved, "f:end"); if (!next.ok) throw new Error(next.why);
    expect(ships(fightOf(next.state))).toEqual([["picket", "picket"], []]);
  });

});

