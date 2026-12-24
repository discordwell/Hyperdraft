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
    const f = act({ ...with4([5, 5], [["sitter", 7, 100]]), hold: [9, 9] }, "lift:1=6");
    expect([wants(f)["sitter"], f.skate]).toEqual([100 - (8 + 4) * 2, 0]);
  });
  test("from anywhere else, and to the end where it lies, nobody rides", () => {
    const f = act({ ...with4([5, 5], [["sitter", 6, 100]]), hold: [9, 9] }, "lift:1=6");
    expect([wants(f)["sitter"], f.skate]).toEqual([100 - 7 * 2, 1]);
    const g = act(with4([5, 5], [["sitter", 7, 100]]), "lift:0=6");
    expect([wants(g)["sitter"], g.skate]).toEqual([100 - 2 * 2, 1]);
  });
});

test("the goldfish bowl: a turn in which nobody tipped it leaves both 1 more strength in the next, and only in that", () => {
  const f = landing([5, 5], [["widow", 4, 100]]);
  f.who[0]!.plan = null;
  const calm = { ...f, rules: { ...f.rules, bowl: 1 } };
  expect(door.forecast(calm).owe).toEqual([-1, -1]);
  const next = act(calm, "end");
  expect(next.arms).toEqual([f.rules["his"]! + 1, f.rules["hers"]! + 1]);
  expect(act(act({ ...next, hold: [9, 9] }, "lift:0=6"), "end").arms).toEqual([f.rules["his"], f.rules["hers"]]);
});

test("the cake bears a slope of 4, which is all a hand makes of it, and slides off at 5", () => {
  const f = { ...landing([5, 5], [["night", 4, 100]]), lid: ["cake", "oil"] }, with5 = { ...f, rules: { ...f.rules, cake: 5 } };
  expect(act(with5, "lift:1=4").lid).toEqual(["cake", "oil"]);
  const gone = act({ ...with5, just: { ...f.just, down: 1 } }, "lift:1=3");
  expect([gone.lid, door.result(gone).own]).toEqual([["oil"], { lid: ["oil"] }]);
});
