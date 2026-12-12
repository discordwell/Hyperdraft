// The contract's own test (the T7 architect, 2026-12-11): the names the units share are what the shape says, so a unit
// that codes against them finds them. Each unit adds its own test/<unit>.test.tsx beside this one.
import { describe, expect, it } from "vitest";
import { THING_KEYS } from "../../content/keys.ts";
import { COMPOSED, GLYPHS, KEY, THING_ART, composeTag } from "../shape.tsx";

describe("beast's client contract", () => {
  it("names an art id for every thing of the pack", () => {
    expect(Object.keys(THING_ART).sort()).toEqual([...THING_KEYS].sort());
  });
  it("keeps the press the pack's own end-turn key", () => {
    expect(KEY.press("shut")).toBe("endTurn:shut");
    expect(KEY.door("hold")).toBe("door:hold");
  });
  it("lists each glyph and each composed screen once", () => {
    expect(new Set(GLYPHS).size).toBe(GLYPHS.length);
    expect(new Set(COMPOSED.map(composeTag)).size).toBe(COMPOSED.length);
  });
});
