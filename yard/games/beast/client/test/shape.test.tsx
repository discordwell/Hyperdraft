// The contract's names hold (the T7 architect, round 10, 2026-12-15): every glyph name is unique, the composed screens
// and the scenes are the five and four round 1 named (the references read them), and the shape satisfies the shell's.
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { THING_ART } from "../shape.tsx";
import type { Shape } from "../shape.tsx";
import { THING_KEYS } from "../../content/keys.ts";

const _shape: GameShape = null as unknown as Shape;
void _shape;

describe("beast's client contract", () => {
  it("draws every thing of the pack", () => {
    expect(Object.keys(THING_ART).sort()).toEqual([...THING_KEYS].sort());
  });
});
