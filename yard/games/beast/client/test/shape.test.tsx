// The contract's names hold (the T7 architect, round 10, 2026-12-15): every glyph name is unique, the composed screens
// and the scenes are the five and four round 1 named (the references read them), and the shape satisfies the shell's.
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { CLASS_GLYPH, COMPOSED, GLYPHS, MARK_GLYPH, SCENES_SHOWN, THING_ART } from "../shape.tsx";
import type { Shape } from "../shape.tsx";
import { THING_KEYS } from "../../content/keys.ts";

const _shape: GameShape = null as unknown as Shape;
void _shape;

describe("beast's client contract", () => {
  it("names each glyph once, and every class and mark chip is a glyph", () => {
    expect(new Set(GLYPHS).size).toBe(GLYPHS.length);
    for (const g of [...Object.values(CLASS_GLYPH), ...Object.values(MARK_GLYPH)]) expect(GLYPHS).toContain(g);
  });
  it("keeps round 1's composed screens and scenes", () => {
    expect([...COMPOSED]).toEqual(["cells", "eyes", "caged", "boss", "run"]);
    expect([...SCENES_SHOWN]).toEqual(["intro-1", "intro-2", "intro-3", "act1-close"]);
  });
  it("draws every thing of the pack", () => {
    expect(Object.keys(THING_ART).sort()).toEqual([...THING_KEYS].sort());
  });
  // G1 (2026-12-17): the art tables, the catalog, the handoff and the art checks key each thing by its content id, and
  // its kept pictures moved there, so the client draws it by that id too.
  it("draws each thing by its content id, the id its pictures stand under", () => {
    for (const [k, id] of Object.entries(THING_ART)) expect(id, k).toBe(`beast_${k}`);
  });
});
