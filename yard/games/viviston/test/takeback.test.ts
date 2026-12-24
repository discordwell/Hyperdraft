// One hand's act taken back by itself (asked for so, 2026-12-24): the others stay as they are, and what rested on it goes too.

import { expect, test } from "vitest";
import { run } from "../content/game.ts";
import { door } from "../fight/door.ts";
import { step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import type { Since } from "../rules/fight-door.ts";
import type { RunState } from "../rules/types.ts";
import { BOOK, K, board, end, press } from "./board.ts";

const DOOR = door(BOOK);
/** Her acts one after another, kept as a run keeps them. */
function turn(from: State, ...keys: readonly string[]): { readonly now: State; readonly since: Since<State> } {
  let now = from, since: Since<State> | undefined;
  for (const key of keys) { since = DOOR.noted(now, DOOR.read(now, key)!, since); now = press(now, key); }
  return { now, since: since! };
}
const back = (from: State, keys: readonly string[], hand: string) => DOOR.without(turn(from, ...keys).since, hand)!;
const wreck = (s: State): string => s.things.find((x) => x.kind === "wreck")!.id;

test("of two hands on two ships the first is taken back, and the fight is the one in which only the second acted", () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ hull: 40 }, { hull: 40 }] }), r = back(s, ["grab:a0:f1", "grab:a1:f2"], "a0");
  expect(r.state).toEqual(press(s, "grab:a1:f2"));
  expect(r.goes).toEqual([]);
  expect(r.since).toEqual({ from: s, acts: ["grab:a1:f2"] });
});

test("a hand that took over what the first one had taken goes back with it, and so does whoever stands where the first one took something away", () => {
  const s = board({ hand: ["palm", "palm", "palm"], foes: [{ hull: 40 }], crates: 1, cubicles: [0], things: [{ kind: "wreck", in: "a2" }], on: {} }), k = wreck(s);
  const over = back(s, ["grab:a0:c0", "pass:a1:c0:a0"], "a0");
  expect([over.state, over.goes]).toEqual([s, ["pass:a1:c0:a0"]]);
  const place = back(s, ["grab:a0:c0", `stow:${k}:0`, "grab:a1:f1"], "a0");
  expect([place.state, place.goes]).toEqual([press(s, "grab:a1:f1"), [`stow:${k}:0:a2`]]);
});

test("the act of a hand that throws stays that hand's, also where the one taken back could throw as well", () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ hull: 40 }, { hull: 40 }], crates: 1, on: { a0: "c0", a1: "c0" } });
  const r = back(s, ["drop:a0", "throw:c0:f2"], "a0");
  expect(r.goes).toEqual([]);
  expect(r.state.arms.map((a) => [a.id, a.acted, a.threw])).toEqual([["a0", false, false], ["a1", true, true]]);
  // Named already, it is noted as it is.
  expect(turn(s, "throw:c0:f2:a1").since.acts).toEqual(["throw:c0:f2:a1"]);
});

test("what was made in the turn is found again by what it is, and not by the number it had", () => {
  const s = board({ hand: ["palm", "palm", "palm"], foes: [{ kind: "picket", hull: 5 }, { kind: "cutter", hull: 5 }, { hull: 60 }], crates: 2, on: { a0: "c0", a1: "c1" } });
  const { now } = turn(s, "throw:c0:f1", "throw:c1:f2"), of = (kind: string): string => now.things.find((x) => x.of === kind)!.id;
  // The second wreck has the first one's number when only its ship was broken; the first one's is nobody's then.
  const second = back(s, ["throw:c0:f1", "throw:c1:f2", `grab:a2:${of("cutter")}`], "a0"), held = second.state.arms.find((a) => a.id === "a2")!.on;
  expect([second.goes, second.state.things.find((x) => x.id === held)?.of]).toEqual([[], "cutter"]);
  expect(back(s, ["throw:c0:f1", "throw:c1:f2", `grab:a2:${of("picket")}`], "a0").goes).toEqual([`grab:a2:${of("picket")}`]);
});

test("a hand that is pulled on to another ship does the new act in place of the old one, in one step", () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", hull: 40 }, { kind: "picket", hull: 40 }] }), before = { ...run.newRun({ seed: 1, difficulty: "regular" }), asks: [], place: { at: "fight", rank: "small", group: "x", then: [], fight: s } } as unknown as RunState;
  const steps = (from: RunState, ...keys: readonly string[]): RunState => keys.reduce((r, key) => { const it = run.step(r, key); if (!it.ok) throw new Error(it.why); return it.state; }, from);
  const other = steps(before, "f:grab:a0:f1", "f:grab:a1:f2", "f:back:a0:grab:a0:f2");
  expect(other.place).toEqual(steps(before, "f:grab:a1:f2", "f:grab:a0:f2").place);
  // It can be drawn on again from there, and back.
  expect(steps(other, "f:back:a0:grab:a0:f1").place).toEqual(steps(before, "f:grab:a1:f2", "f:grab:a0:f1").place);
  expect([run.step(other, "f:back:a0:grab:a0:nowhere").ok, run.step(before, "f:back:a0").ok]).toEqual([false, false]);
});

test("the end of a turn, and whatever shows something hidden, leaves nothing to take back", () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ hull: 40, acts: [{ t: "shot", rib: null, n: 4 }] }, { hull: 40 }] });
  // A hand on a ship learns where its blow goes.
  expect([step(K, s, "grab:a0:f1").showed, step(K, s, "grab:a0:f2").showed]).toEqual([true, false]);
  expect(DOOR.without({ from: end(s), acts: [] }, "a0")).toBeNull();
});
