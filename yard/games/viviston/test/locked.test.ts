// The card of a prison ship, and of the ship at the way out, shows who is locked up there before she goes: whoever it shows asks to
// come aboard when the ship is beaten, and where it shows nobody, nobody does. (Asked for by the lead, 2026-12-23.)

import { describe, expect, test } from "vitest";
import { linesOf } from "../client/face.ts";
import { HEADS } from "../client/heads.ts";
import { book } from "../content/index.ts";
import type { Prisoner, RunState } from "../rules/types.ts";
import { find, press, quick, wander } from "./quick.ts";

const stops = Object.entries(book.groups).filter(([, g]) => g.rank === "hard" || (g.rank === "boss" && g.act < book.numbers.acts)).map(([group, g]) => ({ group, act: g.act, rank: g.rank }));
/** A run on the chart of an act with nothing left to pass on the way to one stop, where this group waits. */
function before(act: number, rank: string, group: string): { readonly s: RunState; readonly id: string } {
  const s = find((x) => x.act === act && x.place.at === "chart" && x.asks.length === 0), id = s.chart.stops.find((x) => x.kind === rank)?.id as string;
  return { id, s: { ...s, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.id === id ? { ...x, group } : x)) }, been: s.chart.stops.filter((x) => x.id !== id && x.kind !== "boss").map((x) => x.id) } };
}
/** Whom the stop's card shows. */
const shown = (s: RunState, id: string): Prisoner | null | undefined => quick.observe(s).chart.stops.find((x) => x.id === id)?.pays?.person;
const asks = (s: RunState): readonly string[] => { const [ask] = s.asks; return ask?.ask === "aboard" ? ask.who : []; };
const beaten = (s: RunState, id: string): RunState => press(s, `go:${id}`, "f:slip");

describe.each(stops)("$group, act $act, $rank", ({ group, act, rank }) => {
  const { s, id } = before(act, rank, group);
  const [who] = asks(beaten(s, id));

  test("the card shows whoever then asks to come aboard, and has their face and what they do", () => {
    expect(who).toBeDefined();
    expect(shown(s, id)).toEqual({ is: "person", id: who });
    expect(HEADS[who as string]).toBeDefined();
    expect(linesOf(who as string).gives).not.toBe("");
  });

  test("nobody is shown by name who is aboard already or was left behind", () => {
    const met = { ...s, shown: { ...s.shown, people: [...new Set([...s.shown.people, who as string])] } };
    expect(shown(met, id)).toEqual(rank === "hard" ? { is: "stranger" } : null);
    expect(asks(beaten(met, id))).toHaveLength(rank === "hard" ? 1 : 0);
  });

  test("with nobody left to meet, the card shows the containers that a prison ship then gives", () => {
    const all = { ...s, shown: { ...s.shown, people: Object.keys(book.people) } };
    const held = shown(all, id), after = beaten({ ...all, containers: 0, racks: 40 }, id);
    expect(held).toEqual(rank === "hard" ? { is: "containers", n: book.numbers.noPerson } : null);
    expect(asks(after)).toEqual([]);
    expect(after.containers).toBe(held?.is === "containers" ? held.n : 0);
  });
});

test("in whole runs, too, whatever has been met on the way", () => {
  let named = 0;
  for (let seed = 1; seed <= 30; seed++) {
    let told: ReadonlyMap<string, Prisoner | null> = new Map(), fights = false;
    wander(seed, (s) => {
      if (s.place.at === "chart" && s.asks.length === 0) told = new Map(quick.observe(s).chart.stops.flatMap((x) => (x.pays === null ? [] : [[x.id, x.pays.person]])));
      const over = fights && s.place.at !== "fight";
      fights = s.place.at === "fight";
      const says = told.get(s.at);
      if (!over || says === undefined) return;
      const who = s.asks.flatMap((a) => (a.ask === "aboard" ? a.who : []));
      expect(who).toHaveLength(says?.is === "person" || says?.is === "stranger" ? 1 : 0);
      if (says?.is !== "person") return;
      expect(who).toEqual([says.id]);
      named++;
    });
  }
  expect(named).toBeGreaterThan(30);
});
