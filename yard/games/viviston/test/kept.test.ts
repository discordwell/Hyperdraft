// What a fight pays while somebody aboard keeps the smallest wreck of it (reported 2026-12-24: a prison ship that came alone paid nothing, twice, and the map still offered one of its parts).

import { describe, expect, test } from "vitest";
import { book, run } from "../content/game.ts";
import type { SeenStop } from "../rules/observe.ts";
import type { RunState, Stop } from "../rules/types.ts";
import { type Board, board } from "./board.ts";

const WITH = "fatoumata";
const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${r.why}: ${run.legal(s).map((a) => a.key).join(" ")}`); return r.state; };
const aboard = (s: RunState, people: readonly string[]): RunState => ({ ...s, people: people.map((id) => ({ id, counts: {} })) });
/** A run whose chart has this group one step ahead. */
function before(group: string, people: readonly string[], more: Partial<RunState> = {}): RunState {
  const s = aboard(run.newRun({ seed: 3, difficulty: "hard" }), people), g = book.groups[group]!, next = s.chart.stops[0]!.lanes[0]!.to;
  return { ...s, act: g.act, ...more, chart: { stops: s.chart.stops.map((x): Stop => (x.id === next ? { ...x, kind: g.rank, group } : x)) } };
}
const ahead = (s: RunState): SeenStop => { const o = run.observe(s); return o.chart.stops.find((x) => x.open && x.days > 0 && x.id === s.chart.stops[0]!.lanes[0]!.to)!; };
const kept = (group: string, people: readonly string[], more: Partial<RunState> = {}): unknown => ahead(before(group, people, more)).pays?.kept;
/** The run in a fight that stands so, one end of a turn before it is won. */
const fighting = (group: string, people: readonly string[], b: Board): RunState => { const s = before(group, people); return { ...s, place: { at: "fight", rank: book.groups[group]!.rank, group, then: [], fight: board({ ...b, people }) } }; };
const LAST = { kind: "seenAndNotHeard", hull: 3, acts: [] } as const;

describe("on the map", () => {
  test("a prison ship that comes alone offers nothing with her aboard, and all of it without her", () => {
    expect(kept("seenAndNotHeard", [])).toBeNull();
    expect(kept("seenAndNotHeard", ["pim"])).toBeNull();
    expect(kept("seenAndNotHeard", [WITH])).toEqual({ by: WITH, all: true });
    // Whoever is locked up in it is still freed.
    expect(ahead(before("seenAndNotHeard", [WITH])).pays?.person).toEqual({ is: "stranger" });
  });
  test("where more than one wreck can be left it is not said to pay nothing", () => {
    for (const [group, people] of [["usualChannels", [WITH]], ["seenAndNotHeard", [WITH, "wiebke"]]] as const) expect(kept(group, people), group).toEqual({ by: WITH, all: false });
  });
});

describe("how many parts a wreck shows", () => {
  // The map said 3 for each wreck at the way out, and a ship that the great one had called showed 2 (found 2026-12-24).
  test.each([["usualChannels", "clerk"], ["properDistance", "porter"], ["capstan", null]] as const)("at %s the map gives the numbers that its wrecks show", (great, called) => {
    const [ask] = press(fighting(great, [], { hand: ["palm", "palm"], foes: [], things: [{ kind: "wreck", n: 9, of: great, in: "a0" }, ...(called === null ? [] : [{ kind: "wreck", n: 4, of: called, in: "a1" } as const])] }), "f:end").asks;
    if (ask?.ask !== "wrecks") throw new Error("no wrecks");
    expect(ahead(before(great, [])).pays?.shows).toEqual(ask.wrecks.map((w) => w.parts.length).sort((a, b) => a - b));
  });
});

describe("after the fight", () => {
  // Reported 2026-12-28: the fight ended without a page and without a word why. Now the page comes, says who keeps the wreck, and one goes on.
  test("a prison ship alone pays nothing with her aboard, as the map said, and the page says who keeps its wreck", () => {
    const won = (people: readonly string[]): RunState => press(fighting("seenAndNotHeard", people, { hand: ["palm"], foes: [LAST], on: { a0: "f1" } }), "f:end");
    expect(won([]).asks.map((a) => a.ask)).toEqual(["wrecks", "aboard"]);
    const [ask] = won([WITH]).asks; expect(ask).toMatchObject({ ask: "wrecks", wrecks: [], kept: [{ foe: "seenAndNotHeard", by: WITH }] });
    expect(run.legal(won([WITH])).map((a) => a.key)).toEqual(["on"]); expect(press(won([WITH]), "on").asks.map((a) => a.ask)).toEqual(["aboard"]);
  });
  // Reported 2026-12-24: which wreck was not paid was not to be seen.
  test("of two wrecks the larger pays, and the page is told of the smaller, and whose it is", () => {
    const [ask] = press(fighting("seenAndNotHeard", [WITH], { hand: ["palm", "palm"], foes: [LAST], on: { a0: "f1" }, things: [{ kind: "wreck", n: 3, of: "greaser", in: "a1" }] }), "f:end").asks;
    expect(ask).toMatchObject({ ask: "wrecks", wrecks: [{ foe: "seenAndNotHeard" }], kept: [{ foe: "greaser", by: WITH }] });
  });
});
