// A sign is found in the wiki by how it looks (the owner, 2026-12-24): every drawing the client has is said in two to five
// words in games/four-dollars/wiki/looks.ts. What a player then finds by them: packages/wiki/test/entries/four-dollars.test.ts.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { RELIC_LOOKS, RULE_LOOKS, SIGN_LOOKS, TRAIT_LOOKS } from "../../../../games/four-dollars/wiki/looks.ts";
import { RULE_THINGS } from "../../src/encounter/rule-things.ts";
import { SYMBOL_NAMES } from "../../src/shared/theme/symbols.ts";
import { TAB_SIGNS } from "../../src/shared/ui/Corner.tsx";
import { TRAIT_GLYPH } from "../../src/shared/ui/Sym.tsx";

const TABLES = [
  ["the signs and the corner's buttons", SIGN_LOOKS, [...SYMBOL_NAMES, ...Object.keys(TAB_SIGNS)]],
  ["what one man wears", TRAIT_LOOKS, Object.keys(TRAIT_GLYPH)],
  ["what a case's rule folds into", RULE_LOOKS, Object.keys(RULE_THINGS)],
  ["the relics", RELIC_LOOKS, Object.keys(noir.content.relics)],
] as const;

describe("how a drawing looks", () => {
  it.each(TABLES)("is said of each of %s, and of none that is gone", (_, looks, drawn) => {
    expect(Object.keys(looks).sort()).toEqual([...drawn].sort());
  });

  it.each(TABLES)("takes two to five words: %s", (_, looks) => {
    expect(Object.entries(looks).filter(([, said]) => said.split(" ").length < 2 || said.split(" ").length > 5)).toEqual([]);
  });
});
