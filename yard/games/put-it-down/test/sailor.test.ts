// The sailor: an end he has tied moves neither up nor down for a turn, and one sees a turn ahead which it will be.

import { expect, test } from "vitest";
import { heldBy } from "../fight/beam.ts";
import { door, whyNot } from "../fight/door.ts";
import { GROUPS, KINDS } from "../fight/foes.ts";
import { act, landing } from "./landing.ts";

const ON = [["sailor", -1, 90, 0], ["widow", 4, 100]] as const;

test("he ties the end he stands at as it hangs when all else is over, and goes to the other one", () => {
  const f = landing([5, 5], ON);
  f.hold = [0, -2];
  expect([f.tied, door.forecast(f).tied, door.forecast(f).h]).toEqual([null, 0, [5, 3]]);
  const g = act(f, "end");
  expect([g.tied, g.who[0]!.side]).toEqual([0, 1]);
  const next = act({ ...g, hold: [9, 9] }, "end");
  expect([next.tied, next.who[0]!.side]).toEqual([1, 0]);
});

test("a tied end is moved by no hand and by no key, and what nobody holds on it breaks no rung", () => {
  const f = landing([5, 5], [...ON, ["crate", 0], ["crate", 1]], ["heave", "three", "seesaw", "hoist"]);
  f.tied = 0;
  f.arms = [9, 9];
  expect(door.legal(f).filter((a) => a.key.startsWith("lift:0"))).toEqual([]);
  expect([whyNot(f, "c1"), whyNot(f, "c3"), whyNot(f, "c4")]).toEqual(["That end is tied.", "An end is tied.", null]);
  expect(act(f, "play:c2").h).toEqual([5, 8]);
  f.arms = [0, 9];
  expect(heldBy(f, 0)).toBe(0);
  const g = act(f, "end");
  expect([g.h[0], g.reach[0], g.tied]).toEqual([5, 8, 0]);
});

test("left alone he gets on, and his last knot comes off when the turn is over", () => {
  const f = landing([5, 5], [["sailor", -1, 90, 0]]);
  f.tied = 1;
  expect(f.who[0]!.plan).toEqual({ do: "on", end: 0 });
  const g = act({ ...f, hold: [9, 9] }, "end");
  expect([g.tied, g.who[0]!.place]).toEqual([null, 0]);
});

test("he is in no group with the caretaker, and in every one of his somebody gets on to be thrown", () => {
  for (const { foes } of Object.values(GROUPS)) if (foes.includes("sailor")) expect(foes.some((id) => !["tie", "tug", "put"].includes(KINDS[id]!.way)) && !foes.includes("keeper")).toBe(true);
});
