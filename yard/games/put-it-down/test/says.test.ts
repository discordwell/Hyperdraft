// What a key in the hand says of a lift: as many rungs as each end then moves.

import { expect, test } from "vitest";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import type { Fight } from "../fight/beam.ts";
import { cardOf, door, saysNow, whyNot } from "../fight/door.ts";
import { act, landing } from "./landing.ts";

const hoist = (change: (f: Fight) => void, says: (f: Fight, uid: string) => string | null = (f, uid) => saysNow(f, uid)?.now ?? null): string | null => {
  const s = game.rules.newRun({ seed: 1, difficulty: "hard" });
  const f = door.start({ seed: 1, act: 1, rank: "fight", group: "lunch", foes: ["sitter", "aunt"], deck: s.deck, artifacts: [], health: 16, healthMax: 16, rules: rulesOf(book, s) } as never);
  f.h = [4, 4];
  change(f);
  return says(f, f.cards.map((c) => c.uid).find((uid) => cardOf(f, uid).id === "hoist")!);
};

// A HOIST said 4 and gave 2, because the top rungs of her ladder were broken (a stranger, 12-23).
test("a key says how far it lifts the end now, and nothing else where it lifts as far as is printed on it", () => {
  expect(hoist(() => {})).toBeNull();
  expect(hoist((f) => { f.reach = [8, 5]; })).toBe("Her end up 1.");
  expect(hoist((f) => { f.reach = [4, 8]; })).toBeNull();
  expect(hoist((f) => { f.tied = 1; })).toBe("Her end up 0.");
});

// It took his strength and did nothing.
test("a key that only lifts can't be played on an end that hangs from its top rung", () => {
  expect(hoist(() => {}, whyNot)).toBeNull();
  expect(hoist((f) => { f.reach = [8, 4]; }, whyNot)).toBe("That end is as high as it goes.");
});

/** What `id` says on a piano that hangs so, on ladders that reach so far; `aim`: the end it is let go at. And how far each end then goes. */
const says = (id: string, h: readonly [number, number], reach: readonly [number, number]): string | null => saysNow(landing(h, [["sitter", -1]], [id], reach), "c1")?.now ?? null;
const goes = (id: string, h: readonly [number, number], reach: readonly [number, number], aim = ""): readonly number[] => ((f) => act(f, `play:c1${aim}`).h.map((x, e) => x - h[e]!))(landing(h, [["sitter", -1]], [id], reach));

test("a key that lifts both says how far each goes, where that is not as far as is printed", () => {
  expect(says("three", [4, 4], [8, 8])).toBeNull();
  expect([says("three", [4, 4], [6, 6]), goes("three", [4, 4], [6, 6])]).toEqual(["Both ends up 2.", [2, 2]]);
  expect([says("three", [4, 4], [5, 8]), goes("three", [4, 4], [5, 8])]).toEqual(["His end up 1. Her end up 3.", [1, 3]]);
  // Hers is as printed, and only his is less.
  expect(saysNow(landing([4, 4], [["sitter", -1]], ["three"], [5, 8]), "c1")!.printed).toBe("His end up 3. Her end up 3.");
  expect(whyNot(landing([4, 4], [["sitter", -1]], ["three"], [4, 4]), "c1")).toBe("Both ends are as high as they go.");
});

test("a key that lets one end down for the other says both ways, where they are not what is printed", () => {
  expect(says("overto", [4, 4], [8, 8])).toBeNull();
  expect([says("overto", [2, 4], [8, 8]), goes("overto", [2, 4], [8, 8])]).toEqual(["His end down 1. Her end up as many as his came down.", [-1, 1]]);
  expect([says("overto", [4, 4], [8, 5]), goes("overto", [4, 4], [8, 5])]).toEqual(["His end down 2. Her end up 1.", [-2, 1]]);
  // Tuned it asks which end, and says a number only where it is the same at both.
  expect([says("overto+", [5, 5], [6, 6]), goes("overto+", [5, 5], [6, 6], "@e1")]).toEqual(["Choose an end. It goes down 2. The other goes up 1.", [1, -2]]);
  expect(says("overto+", [5, 5], [8, 6])).toBeNull();
});
