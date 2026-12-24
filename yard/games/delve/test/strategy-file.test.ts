// The game's strategy file (A5 r1: players/strategy.json, made by packages/discover/bin/strategy.ts from the lab's pass)
// is what `pnpm yard owner-runs --strategy` reads a person's run against: it must parse with no faults, name only cards
// the game has, and hold a note for every elite and boss of the game.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseStrategy } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

const file = JSON.parse(readFileSync(new URL("../players/strategy.json", import.meta.url), "utf8")) as {
  readonly uses: readonly { readonly card: string }[];
  readonly bosses: readonly { readonly case: string; readonly beats: string }[];
};

describe("the strategy file", () => {
  it("parses as a strategy people's runs are read against", () => {
    const read = parseStrategy(file);
    expect(read.faults).toEqual([]);
    expect(read.held.uses.length).toBeGreaterThan(0);
  });

  it("names only cards the game has", () => {
    for (const u of file.uses) expect(game.content.cards[u.card as never], u.card).toBeDefined();
  });

  it("holds a note on what beats each elite and boss", () => {
    const hard = Object.values(game.content.cases).filter((c) => c.tier === "elite" || c.tier === "boss").map((c) => c.id as string);
    expect(file.bosses.map((b) => b.case).sort()).toEqual([...hard].sort());
    for (const b of file.bosses) expect(b.beats.length, b.case).toBeGreaterThan(20);
  });
});
