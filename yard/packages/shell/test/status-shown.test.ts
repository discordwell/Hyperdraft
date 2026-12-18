// A status's count drawn as the game says it (asks beast T5-status-count, T7-shaken-count: Shaken, a state with no
// count, showed "1" under its owner): a state on or off draws its glyph alone, a hit's bonus what it adds. And the chip
// says which on the page (page.ts `ATTR.statusCount`), so the facts walker can tell a state drawn by its glyph alone
// from a count left off (asks beast T7-onoff-starstruck, only-skating T7-onoff-count: screen.glyphs failed every such
// chip as "shows no count").

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { ATTR } from "../src/page.ts";
import { StatusChip } from "../src/ui/plate/PlateParts.tsx";
import { render, testStore } from "./helpers.ts";

const chip = (shown?: "none" | "adds") => render(testStore().store, createElement(StatusChip, { figure: "foe", u: 1, chip: { glyph: "hit", n: 4, tip: "It hits harder.", ...(shown === undefined ? {} : { shown }) } }));
const drawn = (markup: string) => markup.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "");

describe("a status chip's count", () => {
  it("is its glyph alone for a state on or off, +N for a hit's bonus, and its count otherwise", () => {
    expect(drawn(chip("none"))).toBe("");
    expect(drawn(chip("adds"))).toBe("+4");
    expect(drawn(chip())).toBe("4");
  });

  it("is said on the chip for a state on or off and a hit's bonus, and not for a count", () => {
    const said = (markup: string) => new RegExp(`${ATTR.statusCount}="([a-z]+)"`).exec(markup)?.[1] ?? null;
    expect([said(chip("none")), said(chip("adds")), said(chip())]).toEqual(["none", "adds", null]);
  });
});
