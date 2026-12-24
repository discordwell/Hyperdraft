// Harrow's hints (wiki/hints.ts) name what the pack has: every foe has its line, every id is the pack's, and a step
// named in “ ” is one its people play.

import { describe, expect, it } from "vitest";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { hintFaults } from "../../../packages/wiki/src/hints.ts";
import { hints } from "../wiki/hints.ts";

const c = noir.content;

/** Every name in the pack: of a step, a move, a card, a case. */
function names(x: unknown, into = new Set<string>()): Set<string> {
  if (typeof x !== "object" || x === null) return into;
  if ("name" in x && typeof x.name === "string") into.add(x.name);
  for (const v of Object.values(x)) names(v, into);
  return into;
}

describe("Harrow's hints", () => {
  it("have a line for every foe, and name no id the pack has not", () => {
    const ids = { cards: new Set(Object.keys(c.cards)), relics: new Set(Object.keys(c.relics)), foes: new Set(Object.keys(c.enemies)) };
    expect(hintFaults(hints, ids)).toEqual([]);
  });

  it("name every step as its case does", () => {
    const known = names(c);
    const quoted = [...JSON.stringify(hints).matchAll(/“(.+?)”/g)].map((m) => m[1]!);
    expect(quoted.length).toBeGreaterThan(0);
    expect(quoted.filter((q) => !known.has(q))).toEqual([]);
  });
});
