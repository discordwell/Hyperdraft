// One hand's act taken back by itself (asked for so, 2026-12-24): the others stay as they are, and what rested on it goes too.

import { expect, test } from "vitest";
import { door } from "../fight/door.ts";
import { step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import type { Since } from "../rules/fight-door.ts";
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

test("what was made in the turn is found again by what it is, and not by the number it had", () => {
  const s = board({ hand: ["palm", "palm", "palm"], foes: [{ kind: "picket", hull: 5 }, { kind: "cutter", hull: 5 }, { hull: 60 }], crates: 2, on: { a0: "c0", a1: "c1" } }), both = ["throw:c0:f1", "throw:c1:f2"];
  const its = turn(s, ...both).now.things.find((x) => x.of === "cutter")!.id, r = back(s, [...both, `grab:a2:${its}`], "a0");
  expect([r.goes, r.state.things.find((x) => x.id === r.state.arms.find((a) => a.id === "a2")!.on)?.of]).toEqual([[], "cutter"]);
});

test("the end of a turn, and whatever shows something hidden, leaves nothing to take back", () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ hull: 40, acts: [{ t: "shot", rib: null, n: 4 }] }, { hull: 40 }] });
  // A hand on a ship learns where its blow goes.
  expect([step(K, s, "grab:a0:f1").showed, step(K, s, "grab:a0:f2").showed]).toEqual([true, false]);
  expect(DOOR.without({ from: end(s), acts: [] }, "a0")).toBeNull();
});
