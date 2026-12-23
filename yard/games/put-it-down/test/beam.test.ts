// The rules of the piano, one landing at a time.

import { describe, expect, test } from "vitest";
import type { FightAct } from "../../../packages/run/src/index.ts";
import { book } from "../content/index.ts";
import { type End, type Fight, add, people, plan } from "../fight/beam.ts";
import { door } from "../fight/door.ts";

type One = readonly [id: string, place: number, want?: number, side?: End];
function landing(h: readonly [number, number], who: readonly One[], hand: readonly string[] = [], reach: readonly [number, number] = [8, 8]): Fight {
  const f = door.start({ seed: 3, act: 1, rank: "fight", group: "lunch", foes: [], deck: hand.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 })), artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules } as never });
  for (const [id, place, want, side] of who) add(f, id, side ?? 1, want).place = place;
  f.h = [...h];
  f.reach = [...reach];
  plan(f);
  return f;
}
const act = (f: Fight, key: string): Fight => {
  const a = door.read(f, key) as FightAct;
  expect(a, key).not.toBeNull();
  return door.step(f, a).state;
};
const wants = (f: Fight): Readonly<Record<string, number>> => Object.fromEntries(people(f).map((w) => [w.id, w.want]));

describe("an end", () => {
  test("goes down for nothing and up for a strength a step", () => {
    const f = landing([5, 5], []);
    f.who.push(...landing([5, 5], [["keeper", -1]]).who);
    expect(act(f, "lift:0=2").arms).toEqual([5, 4]);
    expect(act(f, "lift:0=7").arms).toEqual([3, 4]);
  });
  test("is not lifted past its last rung", () => expect(door.read(landing([5, 5], [["keeper", -1]], [], [6, 8]), "lift:0=7")).toBeNull());
  test("sinks by each weight nobody holds, and loses as many rungs", () => {
    const f = landing([5, 5], [["sitter", 0]]);
    f.who[0]!.weight = 5;
    f.who[0]!.plan = null;
    const g = act(f, "end");
    expect([g.h[0], g.reach[0]]).toEqual([3, 6]);
  });
  test("that touches the floor ends it, with rungs left", () => {
    const f = landing([1, 3], [["sitter", 0]]);
    f.who[0]!.weight = 4;
    const g = act(f, "end");
    expect(door.over(g)).toBe("lost");
    expect(door.health(g).you).toBe(0);
  });
});

describe("whoever can't hold on", () => {
  test("slides, and wants it as much less as he came far", () => expect(wants(act(landing([5, 5], [["sitter", 6, 30]]), "lift:0=3"))).toEqual({ sitter: 23 }));
  test("holds on at a gentle slope", () => expect(wants(act(landing([5, 5], [["sitter", 6, 30]]), "lift:0=4"))).toEqual({ sitter: 30 }));
  test("costs whom he runs into and whom he falls on as much", () => {
    // The boy comes 4 and runs into her: 4 each. She lets go and falls off after 3; he comes after her, 4 more, and lands on her.
    expect(wants(act(landing([5, 5], [["widow", 2, 30], ["boy", 7, 30]]), "lift:0=4"))).toEqual({ widow: 19, boy: 22 });
    expect(wants(act(landing([5, 5], [["boy", 7, 30], ["aunt", -1, 30, 0]]), "lift:0=4"))).toEqual({ boy: 22, aunt: 22 });
  });
  test("goes home at 0, and the last one ends the floor", () => expect(door.over(act(landing([5, 5], [["sitter", 6, 7]]), "lift:0=3"))).toBe("won"));
});

describe("the people", () => {
  test("a caretaker left alone gets on, so that something can be done about him", () => expect(landing([5, 5], [["keeper", -1]]).who[0]!.plan).toMatchObject({ do: "on" }));
  test("what falls into the lift pushes its floor down", () => {
    const f = landing([5, 5], [["lift", -1, 40], ["sitter", 1, 30]]);
    f.floor[1] = 2;
    const g = act(f, "lift:1=3");
    expect(g.floor[1]).toBe(0);
    expect(wants(g)["lift"]).toBe(32);
  });
});

test("what is shown before END TURN is what happens", () => {
  let f = door.start({ seed: 9, act: 1, rank: "hard", group: "party", foes: ["sitter", "widow", "aunt"], deck: book.starter.map((id, i) => ({ uid: `c${i}`, id, level: 0 })), artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules } as never });
  for (let i = 0; i < 6 && door.over(f) === null; i++) {
    const shown = door.forecast(f);
    f = act(f, "end");
    expect([f.h, f.reach, wants(f)]).toEqual([shown.h, shown.reach, wants(shown)]);
  }
});
