// What a fight pays while somebody aboard keeps the smallest wreck of it (reported 2026-12-24: a prison ship that came alone paid nothing, twice, and the map still offered one of its parts).

import { describe, expect, test } from "vitest";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { nextWord } from "../client/way-words.ts";
import { book, run } from "../content/game.ts";
import type { SeenStop } from "../rules/observe.ts";
import type { CardInDeck, RunState, Stop } from "../rules/types.ts";
import type { State } from "../fight/types.ts";
import { type Board, board } from "./board.ts";

const WITH = "fatoumata";
const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${r.why}: ${run.legal(s).map((a) => a.key).join(" ")}`); return r.state; };
const aboard = (s: RunState, people: readonly string[]): RunState => ({ ...s, people: people.map((id) => ({ id, counts: {} })) });
/** A run whose chart has this group one step ahead. */
function before(group: string, people: readonly string[], more: Partial<RunState> = {}): RunState {
  const s = aboard(run.newRun({ seed: 3, difficulty: "hard" }), people), g = book.groups[group]!, next = s.chart.stops[0]!.lanes[0]!.to;
  return { ...s, act: g.act, ...more, chart: { stops: s.chart.stops.map((x): Stop => (x.id === next ? { ...x, kind: g.rank, group } : x)) } };
}
const ahead = (s: RunState): SeenStop => { const o = run.observe(s); return o.chart.stops.find((x) => x.open && x.group !== null && x.days > 0 && x.id === s.chart.stops[0]!.lanes[0]!.to)!; };
const kept = (group: string, people: readonly string[], more: Partial<RunState> = {}): unknown => ahead(before(group, people, more)).pays?.kept;
/** The run in a fight that stands so, one end of a turn before it is won. */
const fighting = (group: string, people: readonly string[], b: Board): RunState => { const s = before(group, people); return { ...s, place: { at: "fight", rank: book.groups[group]!.rank, group, then: [], fight: board({ ...b, people }) } }; };
const HERS = { kind: "wreck", n: 4, of: "seenAndNotHeard", in: "a0" } as const, LAST = { kind: "seenAndNotHeard", hull: 3, acts: [] } as const;

describe("on the map", () => {
  test("a prison ship that comes alone offers nothing with her aboard, and all of it without her", () => {
    expect(kept("seenAndNotHeard", [])).toBeNull();
    expect(kept("seenAndNotHeard", ["pim"])).toBeNull();
    expect(kept("seenAndNotHeard", [WITH])).toEqual({ by: WITH, all: true });
    // Whoever is locked up in it is still freed.
    expect(ahead(before("seenAndNotHeard", [WITH])).pays?.person).toEqual({ is: "person", id: "tam" });
  });
  test("of three ships all but the smallest wreck pay", () => {
    const three = Object.keys(book.groups).find((id) => book.groups[id]!.rank === "fight" && book.groups[id]!.act === 1 && book.groups[id]!.foes.length === 3)!;
    expect(kept(three, [WITH])).toEqual({ by: WITH, all: false });
  });
  test("a ship that calls others, or one that can leave two wrecks, is not said to pay nothing", () => {
    const card = (id: string, way: CardInDeck["way"] = null): Partial<RunState> => ({ deck: [...run.newRun({ seed: 3, difficulty: "hard" }).deck, { uid: "x1", id, level: way === null ? 0 : 1, way, from: "port" }] });
    expect(kept("usualChannels", [WITH])).toEqual({ by: WITH, all: false });
    expect(kept("seenAndNotHeard", [WITH, "wiebke"])).toEqual({ by: WITH, all: false });
    for (const [id, way] of [["tinOpener", null], ["fishSlice", null], ["neverLetGo", null], ["lap", "metal"]] as const) expect(kept("seenAndNotHeard", [WITH], card(id, way)), id).toEqual({ by: WITH, all: false });
    expect(kept("seenAndNotHeard", [WITH], card("lap"))).toEqual({ by: WITH, all: true });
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
  test("a prison ship alone pays nothing with her aboard, as the map said, and no page comes on which there is nothing to choose", () => {
    const won = (people: readonly string[]): RunState => press(fighting("seenAndNotHeard", people, { hand: ["palm"], foes: [LAST], on: { a0: "f1" } }), "f:end");
    expect(won([]).asks.map((a) => a.ask)).toEqual(["wrecks", "aboard"]);
    expect(won([WITH]).asks.map((a) => a.ask)).toEqual(["aboard"]);
  });
  test("of three wrecks two pay, and the smallest is on the page as hers, where it was", () => {
    const s = fighting("seenAndNotHeard", [WITH], { hand: ["palm", "palm", "palm"], foes: [LAST], on: { a0: "f1" }, cubicles: [0, 1, 2], things: [{ kind: "wreck", n: 7, of: "picket", in: "a1" }, { kind: "wreck", n: 3, of: "greaser", in: "a2" }] });
    const small = ((s.place as { fight: State }).fight.things.find((x) => x.of === "greaser")!).id, stowed = press(s, `f:stow:${small}:1`);
    for (const [now, at] of [[s, {}], [stowed, { at: 1 }]] as const) {
      const [ask] = press(now, "f:end").asks;
      if (ask?.ask !== "wrecks") throw new Error("no wrecks");
      expect(ask.wrecks.map((w) => w.foe).sort()).toEqual(["picket", "seenAndNotHeard"]);
      expect(ask.kept).toEqual([{ foe: "greaser", by: WITH, ...at }]);
    }
  });
  test("a wreck that is cut in half as the fight ends is two, and she has one of them", () => {
    const [ask] = press(fighting("seenAndNotHeard", [WITH], { hand: ["fishSlice", "palm:9"], foes: [LAST], on: { a0: "f1" } }), "f:end").asks;
    if (ask?.ask !== "wrecks") throw new Error("no wrecks");
    expect([ask.wrecks.map((w) => w.foe), ask.kept]).toEqual([["seenAndNotHeard"], [{ foe: "seenAndNotHeard", by: WITH }]]);
  });
  test("while the won fight still stands, the button names what comes next if nothing is left to take", () => {
    const said = (people: readonly string[], b: Partial<Board> = {}): string | null => {
      const page = run.observe(fighting("seenAndNotHeard", people, { hand: ["palm", "palm"], foes: [], things: [HERS], ...b })).page;
      if (!("at" in page) || page.at !== "fight" || page.next === undefined) throw new Error("not a won fight");
      return rules.takes(page.fight as Fight) ? null : nextWord(page.next, 1);
    };
    expect(said([])).toBeNull();
    expect(said([WITH])).toBe("Who comes aboard");
    expect(said([WITH], { things: [HERS, { kind: "wreck", n: 7, of: "picket", in: "a1" }] })).toBeNull();
    // No hand has a wreck.
    expect(said([], { things: [] })).toBe("Who comes aboard");
  });
  test("without her nothing is kept", () => {
    const [ask] = press(fighting("seenAndNotHeard", [], { hand: ["palm"], foes: [LAST], on: { a0: "f1" } }), "f:end").asks;
    expect(ask).not.toHaveProperty("kept");
  });
});
