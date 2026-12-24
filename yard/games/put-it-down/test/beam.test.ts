// The rules of the piano, one landing at a time: a turn begins level with everybody on it, one tips it once, and nobody slides but in a tip.

import { describe, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { type Fight, START, onIt, isThing, people, slope } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/foes.ts";
import { near } from "../players/fights.ts";
import { act, landing, wants } from "./landing.ts";

const place = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.place;
const lifts = (f: Fight): readonly string[] => door.legal(f).filter((a) => a.kind === "lift").map((a) => a.key);

describe("a tip", () => {
  test("lets the low end down 1 and brings the other up by what is not needed to carry it, 3 at most", () => {
    // He carries 5: 2 of the piano leave 3. With the man who weighs 3 at his end none is left.
    expect(act(landing([5, 5], [["sitter", 4]]), "lift:1=4").h).toEqual([8, 4]);
    expect(act(landing([5, 5], [["sitter", 1]]), "lift:1=4").h).toEqual([5, 4]);
    expect(act(landing([5, 5], [["sitter", 1]], ["brace"]), "play:c1").h).toEqual([5, 5]);
    expect(act(act(landing([5, 5], [["sitter", 1]], ["brace"]), "play:c1"), "lift:1=4").h).toEqual([8, 4]);
  });
  test("is one a turn, and by the end that comes up one chooses how far", () => {
    const f = landing([5, 5], [["sitter", 4]]);
    expect(lifts(f)).toEqual(["lift:0=4", "lift:0=6", "lift:0=7", "lift:0=8", "lift:1=4", "lift:1=6", "lift:1=7"]);
    expect(act(f, "lift:0=6").h).toEqual([6, 4]);
    expect(lifts(act(f, "lift:0=6"))).toEqual([]);
  });
  test("is over when the turn ends: it is level again, and nobody slides by that", () => {
    const f = act(act(landing([5, 5], [["night", 4, 60]]), "lift:0=6"), "end");
    expect([f.h, f.tips, wants(f)]).toEqual([[START, START], 1, { night: 60 }]);
  });
});

describe("whoever can't hold on", () => {
  test("loses what it slopes for each place he goes, and the more the longer the way", () => {
    expect(wants(act(landing([5, 5], [["sitter", 4, 60]]), "lift:1=4"))).toEqual({ sitter: 60 - 5 * 4 });
    expect(wants(act({ ...landing([5, 5], [["sitter", 2, 60]]), hold: [9, 0] }, "lift:0=6"))).toEqual({ sitter: 60 - 7 * 2 });
  });
  test("costs whom he runs into and whom he falls on as much", () => {
    const f = act(landing([5, 5], [["boy", 4, 60], ["night", 6, 60], ["keeper", -1, 60, 1]]), "lift:0=6");
    // He comes one place at a slope of 2 and runs into the sleeper, who lets go, goes 3 and falls on the caretaker; then the boy goes the other 4 and does too.
    expect(wants(f)).toEqual({ boy: 60 - 2 - 8, night: 60 - 2 - 6 - 8, keeper: 60 - 6 });
    expect(wants(act(landing([5, 5], [["boy", 4, 60], ["keeper", -1, 60, 1]]), "lift:0=6"))).toEqual({ boy: 50, keeper: 50 });
  });
  test("goes home at 0, and the last one ends the floor", () => expect(door.over(act(landing([5, 5], [["sitter", 4, 10]]), "lift:0=6"))).toBe("won"));
});

describe("the end of a turn", () => {
  test("whoever fell gets on where he fell, the boy at the other end, the aunt with a crate for the other end, and the caretaker hangs", () => {
    const f = act(act(landing([5, 5], [["sitter", 6], ["boy", 7]]), "lift:0=6"), "end");
    expect([place(f, "sitter"), place(f, "boy")]).toEqual([8, 0]);
    const g = act(act(landing([5, 5], [["aunt", 6]]), "lift:0=6"), "end");
    expect([place(g, "aunt"), place(g, "crate")]).toEqual([8, 0]);
    const h = act(act(landing([5, 5], [["keeper", 4], ["sitter", 5]], ["wax"]), "lift:0=8"), "end");
    expect(h.who.find((w) => w.id === "keeper")).toMatchObject({ place: -1, side: 1, hung: true });
  });
  test("each weight that nobody carries breaks a rung, and what one has no rung left for the other pays", () => {
    const f = landing([5, 5], [["sitter", 8]]);
    // 3, 1 more as he eats, and 2 of the piano, against her 4.
    expect(act(f, "end").reach).toEqual([8, 6]);
    expect(act({ ...f, reach: [8, 1] }, "end").reach).toEqual([7, 0]);
    expect(door.over(act({ ...f, reach: [1, 1] }, "end"))).toBe("lost");
  });
  test("the widow plays when it finds her on it, and everybody else wants it more; thrown off she does not", () => {
    const f = landing([5, 5], [["widow", 4, 60], ["sitter", 5, 60]]);
    expect(wants(act(f, "end"))).toEqual({ widow: 60, sitter: 72 });
    expect(wants(act(act(f, "lift:0=8"), "end"))["sitter"]).toBeLessThan(60);
  });
});

test("whoever hangs from an end is pulled onto the lid when it comes up, and slides with the rest", () => {
  const f = landing([5, 5], [["keeper", -1, 60, 0], ["sitter", 4, 60]]);
  f.who[0]!.hung = true;
  f.hold = [9, 0];
  const g = act(f, "lift:0=8");
  expect([g.who.find((w) => w.id === "keeper")!.side, wants(g)["keeper"]! < 60]).toEqual([1, true]);
});

const begun = (group: string, seed: number): Fight => door.start({ seed, act: 1, rank: GROUPS[group]!.rank, group, foes: GROUPS[group]!.foes, deck: book.starter.map((id, i) => ({ uid: `c${i}`, id, level: 0 })), artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, foeHits: 1, ...book.numbers.rules } as never });

// In 8 of 11 turns of a real run nobody was on it when the turn began: whoever got on slid off again before the player could act (12-24).
test("every turn of every floor begins level, with somebody on it or hanging from it", () => {
  const play = near(3, 4);
  for (const group of Object.keys(GROUPS)) for (let seed = 1; seed < 4; seed++) {
    let f = begun(group, seed);
    for (let i = 0; i < 12 && door.over(f) === null; i++) {
      expect([group, seed, i, slope(f), onIt(f).some((w) => !isThing(w)) || people(f).some((w) => w.hung === true)]).toEqual([group, seed, i, 0, true]);
      for (const a of play(f, 0)) if (door.over(f) === null) f = door.step(f, a).state;
      if (door.over(f) === null) f = act(f, "end");
    }
  }
});

test("what is shown before END TURN is what happens", () => {
  let f = begun("party", 9);
  for (let i = 0; i < 6 && door.over(f) === null; i++) {
    const shown = door.forecast(f);
    f = act(f, "end");
    expect([f.h, f.reach, wants(f)]).toEqual([shown.h, shown.reach, wants(shown)]);
  }
});
