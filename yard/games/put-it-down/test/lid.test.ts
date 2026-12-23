// What people gave them to take up: it stands on the lid in every fight, and weighs on neither end.

import { describe, expect, test } from "vitest";
import { ARTIFACTS } from "../content/artifacts.ts";
import { book } from "../content/index.ts";
import { type Fight, OWN, loadOf } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { type One, act, landing, wants } from "./landing.ts";

const START = { seed: 1, act: 1, rank: "fight", group: "lunch", foes: [], deck: [], health: 16, healthMax: 16 } as const;

test("all of it stands on the lid, and the piano weighs on each end what it weighs without it", () => {
  const all = Object.keys(ARTIFACTS);
  const f = door.start({ ...START, artifacts: all.map((id) => ({ id, counts: {} })), rules: book.tongue.rules({ offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules }, all) });
  expect([f.lid, loadOf(f)]).toEqual([all, [OWN, OWN]]);
});

describe("the skateboard", () => {
  const with4 = (h: readonly [number, number], who: readonly One[]): Fight => {
    const f = landing(h, who);
    f.skate = 1;
    return { ...f, rules: { ...f.rules, skate: 4 } };
  };
  test("whoever stands on the last two places where it lies rides it to the other end, and that counts 4 places more", () => {
    const f = act(with4([5, 5], [["widow", 7, 100]]), "lift:0=2");
    expect([wants(f)["widow"], f.skate]).toEqual([100 - (8 + 4) * 3, 0]);
  });
  test("from anywhere else, and to the end where it lies, nobody rides", () => {
    const f = act(with4([5, 5], [["widow", 6, 100]]), "lift:0=2");
    expect([wants(f)["widow"], f.skate]).toEqual([100 - 7 * 3, 1]);
    const g = act(with4([5, 5], [["widow", 7, 100]]), "lift:1=2");
    expect([wants(g)["widow"], g.skate]).toEqual([100 - 2 * 3, 1]);
  });
});

test("the goldfish bowl: a turn that ends level leaves both 1 more strength in the next, and only in that", () => {
  const f = landing([5, 5], [["widow", 4, 100]]);
  f.who[0]!.plan = null;
  const calm = { ...f, rules: { ...f.rules, bowl: 1 } };
  expect(door.forecast(calm).owe).toEqual([-1, -1]);
  const next = act(calm, "end");
  expect(next.arms).toEqual([f.rules["his"]! + 1, f.rules["hers"]! + 1]);
  expect(act({ ...next, h: [5, 4], began: [5, 4], hold: [9, 9] }, "end").arms).toEqual([f.rules["his"], f.rules["hers"]]);
});

test("the cake bears a slope of 4, slides off at 5, and does so too where an end sinks when the turn is over", () => {
  const f = landing([8, 5], [["widow", 4, 100]]);
  f.lid = ["cake", "oil"];
  const with5 = { ...f, rules: { ...f.rules, cake: 5 } };
  expect(act(with5, "lift:1=4").lid).toEqual(["cake", "oil"]);
  const gone = act(with5, "lift:1=3");
  expect([gone.lid, door.result(gone).own]).toEqual([["oil"], { lid: ["oil"] }]);
  expect(door.forecast({ ...with5, h: [8, 4], hold: [9, -4] }).lid).toEqual(["oil"]);
});
