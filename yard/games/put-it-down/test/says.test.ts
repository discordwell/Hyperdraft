// What a key in the hand says of a lift: as many rungs as there are above that end now.

import { expect, test } from "vitest";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import type { Fight } from "../fight/beam.ts";
import { cardOf, door, saysNow, whyNot } from "../fight/door.ts";

const hoist = (change: (f: Fight) => void, says: (f: Fight, uid: string) => string | null = saysNow): string | null => {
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
