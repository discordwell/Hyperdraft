// What people gave them to take up: it stands on the lid in every fight, and weighs on neither end.

import { describe, expect, test } from "vitest";
import { ARTIFACTS } from "../content/artifacts.ts";
import { book } from "../content/index.ts";
import { type Fight, OWN, loadOf } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { type One, act, landing, wants } from "./landing.ts";

const START = { seed: 1, act: 1, rank: "fight", group: "lunch", foes: [], deck: [], health: 16, healthMax: 16 } as const;

test("all of it stands on the lid, and the piano weighs on each end what it weighs without it, but for the crates of the hand truck", () => {
  const all = Object.keys(ARTIFACTS).filter((id) => id !== "truck");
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
    const f = act({ ...with4([7, 7], [["sitter", 7, 100]]), hold: [9, 9] }, "lift:0=5");
    expect([wants(f)["sitter"], f.skate]).toEqual([100 - (8 + 4) * 2, 0]);
  });
  test("from anywhere else, and to the end where it lies, nobody rides", () => {
    const f = act({ ...with4([7, 7], [["sitter", 6, 100]]), hold: [9, 9] }, "lift:0=5");
    expect([wants(f)["sitter"], f.skate]).toEqual([100 - 7 * 2, 1]);
    const g = act(with4([7, 7], [["sitter", 7, 100]]), "lift:1=5");
    expect([wants(g)["sitter"], g.skate]).toEqual([100 - 2 * 2, 1]);
  });
});

test("the goldfish bowl: a turn in which nobody tipped it leaves both 1 more strength in the next, and only in that", () => {
  const f = landing([7, 7], [["widow", 4, 100]]);
  f.who[0]!.plan = null;
  const calm = { ...f, rules: { ...f.rules, bowl: 1 } };
  expect(door.forecast(calm).owe).toEqual([-1, -1]);
  const next = act(calm, "end");
  expect(next.arms).toEqual([f.rules["his"]! + 1, f.rules["hers"]! + 1]);
  expect(act(act({ ...next, hold: [9, 9] }, "lift:1=5"), "end").arms).toEqual([f.rules["his"], f.rules["hers"]]);
});

test("the cake bears a slope of 4, and slides off at 5", () => {
  const f = { ...landing([7, 7], [["night", 4, 100]]), lid: ["cake", "oil"] }, with5 = { ...f, rules: { ...f.rules, cake: 5 } };
  expect(act(with5, "lift:1=3").lid).toEqual(["cake", "oil"]);
  const gone = act(with5, "lift:1=2");
  expect([gone.lid, door.result(gone).own]).toEqual([["oil"], { lid: ["oil"] }]);
});

describe("one thing for each way", () => {
  const start = (id: string, deck: readonly string[] = []): Fight => door.start({ ...START, deck: deck.map((k, i) => ({ uid: `c${i + 1}`, id: k, level: 0 })), foes: ["sitter", "widow"], artifacts: [{ id, counts: {} }], rules: book.tongue.rules({ offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules }, [id]) });
  test("the hand truck: a fight begins with a crate at each end", () => {
    expect(start("truck").who.filter((w) => w.id === "crate").map((w) => w.place).sort()).toEqual([0, 8]);
    expect(start("oil").who.some((w) => w.id === "crate")).toBe(false);
  });
  test("the sewing machine: music counts twice", () => {
    expect(["sewing", "oil"].map((id) => act(start(id, ["hum"]), "play:c1").made.music)).toEqual([2, 1]);
  });
  test("the stepladder: up to 2 rungs that keys broke are whole again after the fight, and none that a weight broke", () => {
    const f = start("ladder", ["second", "myback", "allgot"]), g = act(act(act(f, "play:c1"), "play:c2"), "play:c3");
    expect([door.health(g).you, door.result(g).health]).toEqual([13, 15]);
    expect(door.result({ ...f, reach: [5, 5] }).health).toBe(10);
  });
});
