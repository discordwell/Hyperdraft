// The sailor: an end he has tied moves neither up nor down for a turn, and one sees a turn ahead which it will be.

import { expect, test } from "vitest";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";
import { act, landing } from "./landing.ts";

const ON = [["sailor", 1, 90], ["night", 4, 100]] as const;
const lifts = (f: Parameters<typeof door.legal>[0]): readonly string[] => door.legal(f).filter((a) => a.kind === "lift").map((a) => a.key);

test("on the lid as the turn ends, he ties the end he is nearer to; thrown off he ties nothing", () => {
  const f = { ...landing([5, 5], ON), hold: [9, 9] as [number, number] };
  expect([f.tied, door.forecast(f).tied, act(f, "end").tied]).toEqual([null, 0, 0]);
  const thrown = act(f, "lift:0=8");
  expect([door.forecast(thrown).tied, act(thrown, "end").tied]).toEqual([null, null]);
});

test("a tied end is moved by no hand, the other one moves by itself, and nobody has to carry it", () => {
  const f = { ...landing([5, 5], [["night", 4, 100], ["sitter", 0, 90], ["aunt", 1, 90]]), tied: 0 as const };
  expect(lifts(f).every((k) => k.startsWith("lift:1"))).toBe(true);
  expect(act(f, "lift:1=4").h).toEqual([5, 4]);
  expect(act(f, "lift:1=7").h).toEqual([5, 7]);
  expect(act(f, "end").reach[0]).toBe(8);
});

test("his last knot comes off when the turn is over", () => {
  const f = { ...landing([5, 5], [["night", 4, 90]]), tied: 1 as const };
  expect(act(f, "end").tied).toBeNull();
});

test("he is in no group with the caretaker, who would hang from what he ties", () => {
  for (const { foes } of Object.values(GROUPS)) if (foes.includes("sailor")) expect(foes).not.toContain("keeper");
});
