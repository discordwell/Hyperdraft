// Room for One More (content/one-more.ts; 2026-12-22): three are in the cage as he walks in, with just the bars that hold
// them. Walking on is free, each one more pays, and a burst pays nothing and lets all of them hit him.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { CASES, ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const ROOMS = ONE_HAND.flat().filter((c) => oneHandOf(game, c)!.inside !== undefined);

function enter(id: CaseId, n = 1): GameState {
  const state = cloneState(newRun(game, { seed: seed(n), difficulty: "hard" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASES[0]!.id);
  state.run.act = game.content.cases[id]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: { act: state.run.act, day: 1 } });
  return state;
}
const cageOf = (s: GameState): CageView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("the room is over");
  return o.screen.mech![CAGE] as unknown as CageView;
};
const stateOf = (s: GameState): CageState => encSim({ game, state: s, log: createLog(false) }).enc.mech![CAGE] as unknown as CageState;
const end = (s: GameState, payload: "press" | "hold" = "press"): GameState => {
  const r = step(game, s, { t: "endTurn", payload });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
/** The room with so many of those outside in the cage too, each with its nerve gone, front first. */
function oneMore(id: CaseId, n: number, bars = 0): GameState {
  const s = enter(id);
  const { enemies } = encSim({ game, state: s, log: createLog(false) }).enc;
  const cage = stateOf(s);
  for (const e of enemies.filter((x) => !cage.inCage.includes(x.uid)).slice(0, n)) {
    e.hp = 0;
    cage.inCage.push(e.uid);
  }
  cage.bars += bars;
  return s;
}
const trophiesOffered = (s: GameState): number => {
  const { screen } = s;
  const rewards = screen.screen === "reward" ? [...screen.queue, ...(screen.later ?? [])] : [];
  return rewards.reduce((n, c) => n + (c.choice === "eliteRelic" && "options" in c ? c.options.length : c.choice === "relicOf" ? c.relics.length : 0), 0);
};

describe.each(ROOMS)("%s: room for one more", (id) => {
  it("opens on three in the cage with just the bars that hold them, two asleep outside, and nothing won yet", () => {
    const { door, bars, push, oneHand, things } = cageOf(enter(id));
    expect(things.map((t) => t.inCage)).toEqual([true, true, true, false, false]);
    expect([door.press, bars]).toEqual(["shut", push]);
    expect([oneHand!.asleep.length, oneHand!.rungs.map((r) => r.now)]).toEqual([2, [undefined, undefined]]);
  });

  it("costs nothing and pays nothing to walk past", () => {
    const s = enter(id);
    const after = end(s);
    expect([after.run.hp, after.run.gold, trophiesOffered(after)]).toEqual([s.run.hp, s.run.gold, 0]);
    expect(after.screen.screen).not.toBe("over");
  });

  it("says before he lets a card go what the next one in there would win him and what its door would cost", () => {
    for (const n of [0, 1]) {
      const s = oneMore(id, n);
      for (const { uid, wins, doors } of cageOf(s).oneHand!.more) {
        const then = cloneState(s);
        stateOf(then).inCage.push(uid);
        const { door, oneHand } = cageOf(then);
        expect(oneHand!.rungs.flatMap((r, i) => (r.now === "held" ? [i] : []))).toEqual([...Array(n).keys(), ...wins]);
        expect(wins).toEqual([n]);
        expect([door.press, door.hold]).toEqual(["burst", doors[0]!.costs]);
      }
    }
  });

  it("pays a little for the first more and a choice of two trophies for the second, if the door shuts on them", () => {
    const got = [1, 2].map((n) => {
      const s = oneMore(id, n, 99);
      const after = end(s);
      return [after.run.gold - s.run.gold, trophiesOffered(after), after.run.hp - s.run.hp];
    });
    expect(got).toEqual([[10, 0, 0], [10, 2, 0]]);
  });

  it("pays nothing when one more bursts it, and everything in there hits him", () => {
    const s = oneMore(id, 1);
    const { door } = cageOf(s);
    const after = end(s);
    expect([door.press, after.run.gold - s.run.gold, trophiesOffered(after)]).toEqual(["burst", 0, 0]);
    expect(s.run.hp - after.run.hp).toBeGreaterThanOrEqual(10);
  });
});
