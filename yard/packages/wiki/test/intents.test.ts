// The chips a Scene's water draws on its wiki page (rule 60; Her Mark 4b, R6): a damage to every enemy of a kind is a
// harm chip naming the kind, and a meter op a drain chip, each with the glyph the fight screen gives that part
// (client symbols.ts partSymbol). Before R6 the wiki drew neither: the water's damage to the Deep Shift fell out of the
// page, and a drain fell back to a glyph named for its part, which the symbol table lacks.

import { describe, expect, it } from "vitest";
import type { ActionDef } from "@yard/core";
import { actionId, enemyId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { partSymbol } from "../../client/src/shared/theme/symbols.ts";
import { noirArt } from "../src/game.ts";
import { actionChips } from "../src/intents.ts";

describe("a Scene's water on its page", () => {
  const kind = Object.values(noir.content.enemies)[0]!;
  const draining: ActionDef = {
    id: actionId("draining"),
    name: "Draining",
    effect: [
      { op: "damage", amount: 2, times: 1, target: { sel: "named", enemy: enemyId(kind.id) } },
      { op: "meter", n: 1 },
    ],
  };

  it("draws a harm chip naming the kind and a drain chip", () => {
    const chips = actionChips(noir.content, draining);
    expect(chips.map((c) => [c.part.part, c.n, c.note])).toEqual([
      ["harm", "2", kind.name],
      ["drain", "−1", ""],
    ]);
  });

  it("with the glyphs the fight screen draws them with", () => {
    expect(noirArt.partGlyph({ part: "harm", how: null })).toBe(partSymbol({ part: "harm", enemy: kind.id, name: kind.name, amount: 2 }));
    expect(noirArt.partGlyph({ part: "drain" })).toBe(partSymbol({ part: "drain", n: 1 }));
  });
});

describe("an amount that grows with a count", () => {
  it("a move's Strength is its least and a plus, and a count alone is X", () => {
    const grows = (base: number): ActionDef => ({ id: actionId("press"), name: "Press", effect: [{ op: "applyStatus", status: "grit", stacks: { base, per: 1, of: { count: "statusStacks", status: "grit", target: { sel: "self" }, every: 6 } }, target: { sel: "self" } }] });
    expect([1, 0].map((base) => actionChips(noir.content, grows(base)).map((c) => c.n))).toEqual([["1+"], ["X"]]);
  });
});
