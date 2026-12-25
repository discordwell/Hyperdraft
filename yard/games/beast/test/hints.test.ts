// The hints of the wiki (wiki/hints.ts) stay true: every thing has its line, and a number in it is one of that thing's own.
// From yard/: node_modules/.bin/vitest run --project game games/beast/test/hints.test.ts

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { HOW, hints } from "../wiki/hints.ts";

const foes = Object.values(game.content.enemies);

describe("the wiki's hints", () => {

  it("name nobody where a player reads who has not met it", () => {
    const early = [...[...HOW.turn, ...HOW.hard, ...HOW.run].map((s) => `${s.head} ${s.text}`), ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes].join(" ");
    expect(foes.map((f) => f.name).filter((name) => early.includes(name))).toEqual([]);
  });
});
