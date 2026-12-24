// Mind the Step: the lift hangs too low under her end, and what it takes up again wins the fight, a square for each rung.

import { describe, expect, test } from "vitest";
import { book, game } from "../content/index.ts";
import { type Fight, isThing, people, plan, stopAt } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { CAGE, GROUPS, MOST, RISES } from "../fight/foes.ts";
import { crew } from "../players/run.ts";
import { engine } from "../client/engine.ts";
import { type One, act, landing, wants } from "./landing.ts";

/** A landing with the cage under her end, so many squares lit. */
function caged(who: readonly One[], lit = 0, keys: readonly string[] = [], n = 0): Fight {
  const f = landing([7, 7], who, keys);
  f.cage = { lit, n, out: 0 };
  plan(f);
  return f;
}
const strong = (f: Fight): Fight => ({ ...f, hold: [40, 40] });
const depths = (f: Fight, e: 0 | 1): readonly number[] => door.legal(f).filter((a) => a.key.startsWith(`lift:${e}=`)).map((a) => 7 - Number(a.key.at(-1)));
const NIGHT: One = ["night", 4, 400];

describe("her end and the cage", () => {
  test("she can be pulled down as far as the cage hangs and no further, and he as far as ever", () => {
    for (let n = 0; n < CAGE.stops.length; n++) {
      const f = caged([NIGHT], 0, [], n);
      expect(depths(f, 1)).toEqual(Array.from({ length: CAGE.stops[n]! }, (_, i) => i + 1));
      expect(depths(f, 0)).toEqual([1, 2, 3, 4, 5, 6]);
    }
  });
  test("as the turn ends the lift takes her end up: it costs her nothing, each rung lights a square, and the cage hangs elsewhere", () => {
    const f = act(caged([NIGHT], 0, [], 1), "lift:1=3"), g = act(f, "end");
    expect([g.cage!.lit, g.h, g.reach, stopAt(g.cage!)]).toEqual([4, [7, 7], f.reach, CAGE.stops[2]]);
    // His end asks a strength for each rung as ever, and lights nothing.
    const his = act(act({ ...caged([NIGHT]), arms: [0, 9] }, "lift:0=4"), "end");
    expect([his.cage!.lit, his.reach[0]]).toEqual([0, 8 - 2 - 3]);
  });
  test("where it took nothing up it hangs where it hung", () => expect(stopAt(act(strong(caged([NIGHT])), "end").cage!)).toBe(CAGE.stops[0]));
  test("a key that has it level again has the lift take her up too, and the next throw finds the cage at its next stop", () => {
    const f = act(act(caged([["sitter", 4, 400], ["boy", 2, 400]], 0, ["geton"]), "lift:1=5"), "play:c1");
    expect([f.cage!.lit, f.tips, depths(f, 1).at(-1)]).toEqual([2, 1, CAGE.stops[1]]);
    const g = act(strong(act(f, "lift:1=3")), "end");
    expect(g.cage!.lit).toBe(6);
  });
  test("what the page says beforehand is what comes: as many squares, and as many rungs", () => {
    const f = act(caged([["sitter", 4, 400], ["widow", 6, 400]], 3, [], 1), "lift:1=3"), said = door.forecast(f), g = act(f, "end");
    expect([said.cage!.lit, said.reach]).toEqual([7, g.reach]);
    expect([g.cage!.lit, door.health(g)]).toEqual([7, { you: g.reach[0] + g.reach[1], youMax: 16, foes: CAGE.squares - 7, foesMax: CAGE.squares }]);
  });
});

describe("the last square", () => {
  test("wins, whoever is on it, before anything is weighed", () => {
    const g = act({ ...act(caged([["sitter", 8, 400], ["night", 7, 400]], CAGE.squares - 1), "lift:1=6"), reach: [1, 0] }, "end");
    expect([door.over(g), people(g), door.health(g).you]).toEqual(["won", [], 1]);
  });
  // A stranger had all of them lit and waited a quarter of a minute for something to happen (12-24).
  test("wins as soon as her end hangs low enough, with no turn to end, and not one rung sooner", () => {
    const f = caged([["sitter", 8, 400], ["night", 7, 400]], CAGE.squares - 2);
    expect(door.over(act(f, "lift:1=6"))).toBeNull();
    const r = door.step(f, door.read(f, "lift:1=5")!);
    expect([door.over(r.state), people(r.state), r.state.cage!.lit]).toEqual(["won", [], CAGE.squares]);
    expect((r.events.at(-1) as { readonly ev: unknown }).ev).toMatchObject({ t: "go", last: true });
    // And where the throw moves nobody.
    expect(door.over(act(caged([], CAGE.squares - 2), "lift:1=5"))).toBe("won");
  });
  test("and nothing else does: with all of them home it goes on", () => {
    const f = act(caged([["sitter", 7, 4]]), "lift:1=5");
    expect([people(f), door.over(f)]).toEqual([[], null]);
  });
});

describe("who is still in the cage", () => {
  const begun = (foeHits: number): Fight => door.start({ seed: 1, act: 1, rank: "boss", group: "step", foes: GROUPS["step"]!.foes, deck: [], artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits } as never });
  const after = (f: Fight, turns: number): Fight => Array.from({ length: turns }).reduce<Fight>((g) => act(strong(g), "end"), f);
  test("one gets out every few turns, later on Regular, and never more than there is room for", () => {
    const many = (foeHits: number, turns: number): number => people(after(begun(foeHits), turns)).length;
    expect([many(1, RISES.hard - 1), many(1, RISES.hard), many(0.75, RISES.hard), many(0.75, RISES.regular), many(1, 14)]).toEqual([3, 4, 3, 4, MOST]);
  });
  test("he stands beside her end for a turn before he gets on", () => {
    const f = after(begun(1), RISES.hard), one = (g: Fight) => people(g).find((w) => w.id === CAGE.then[0])!;
    expect([one(f).place, one(f).side, one(after(f, 1)).place >= 0]).toEqual([-1, 1, true]);
  });
  test("no turn begins with nobody on the lid", () => {
    const empty = act(caged([["sitter", 7, 4]]), "lift:1=5"), g = act(empty, "end");
    expect(people(g).map((w) => [w.id, w.place])).toEqual([[CAGE.then[0], 8]]);
    // Who stood beside it gets on when the others have gone.
    const h = act(act(caged([["sitter", 7, 4], ["widow", -1, 400]]), "lift:1=5"), "end");
    expect(people(h).filter((w) => w.place >= 0).map((w) => w.id)).toEqual(["widow"]);
  });
  test("they want it less on Regular", () => expect([1, 0.75].map((x) => wants(begun(x))["sitter"])).toEqual([368, 276]));
});

describe("which of the two ways", () => {
  test("the seed says it, and a run meets one of them", () => {
    const met = Array.from({ length: 40 }, (_, i) => game.rules.newRun({ seed: i + 1, difficulty: "regular" }).boss);
    expect(new Set(met)).toEqual(new Set(["lift", "step"]));
    for (const way of ["lift", "step"]) expect(met.filter((x) => x === way).length).toBeGreaterThan(10);
  });
  test("every group can be opened by its name in the address, at its own floor", () => {
    expect(Object.keys(engine.starts!)).toEqual(Object.keys(GROUPS));
    for (const [group, start] of Object.entries(engine.starts!)) {
      const s = start(3), go = game.rules.legal(s)[0]!, r = game.rules.step(s, go.key);
      expect(r.ok && r.state.place.at === "fight" && [r.state.place.group, r.state.place.rank], group).toEqual([group, GROUPS[group]!.rank]);
      const f = r.ok && r.state.place.at === "fight" ? (r.state.place.fight as Fight) : null;
      expect([f?.lift != null, f?.cage !== undefined, f!.who.filter((w) => !isThing(w)).length > 0], group).toEqual([group === "lift", group === "step", true]);
    }
  });
});

// He kept the end of the line that had won the last fight, which was END TURN, and every count of whole runs was too low by that (12-24).
test("the player who counts whole runs plays the first turn of a fight, also after one he won in the middle of a turn", () => {
  const s = engine.starts!["step"]!(3), at = (f: Fight, floors: number) => ({ ...s, path: s.path.slice(0, floors), place: { at: "fight", rank: "fight", group: "lunch", then: [], fight: f } }) as never;
  const play = crew.near(1), next = at(landing([7, 7], [["sitter", 4, 90], ["aunt", 6, 90]], ["wax", "shove"]), 6);
  expect(play(at(landing([7, 7], [["sitter", 4, 5]]), 5))).toMatch(/^f:lift:/);
  expect(play(next)).toBe(crew.near(1)(next));
  expect(play(next)).not.toBe("f:end");
});
