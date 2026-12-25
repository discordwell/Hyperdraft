// The owner's rule on the story's names (LN12, 2026-12-08): "no identifier in code or content carries the title or the
// hook, so changing either later is cheap". Four Dollars keyed its hook object `four-dollars` and its hook spread into
// everything; delve's first story encoding (T2 round 1, draft-3) keyed its facts by the hook's words. This reads the
// title from the manifest, so it names no title itself, and fails on any key of the bible or the pack that carries one
// of its words. The title is the hook's key words (docs/yard/delve/story/synthesis.md, section 2), so they guard both.
// ADDENDUM-18 (2026-12-20; LN670): the title became the game's id as a word. A word of the title that is the id's is
// the id's where a key starts with it (`delve_wolf`): the id stays when the title changes. Anywhere else in a key it is
// the title's.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";

// 2026-12-23, as asked: "a story that is invisible". The bible keeps every line as the reason nobody says.
describe("the story nobody says", () => {
  const cases = Object.values(game.content.cases);

  it("opens and closes every fight of the three acts in silence, but for one line of the Mason's and one of the King's", () => {
    expect(cases.filter((c) => c.opening !== null).map((c) => [c.name, c.opening!.who.by, c.opening!.says])).toEqual([
      ["The Mason", "enemy", "This stair comes up under your house."],
      // Whichever of his three ways he comes (content/act3/ways.ts).
      ...["The King", "The King in His House", "The King in Gold"].map((name) => [name, "enemy", "You’re building on my roof."]),
    ]);
    expect(cases.filter((c) => c.told !== undefined).map((c) => c.name)).toEqual([]);
  });
});
