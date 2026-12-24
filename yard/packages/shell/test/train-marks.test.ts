// Ask last-train T6-train-stage, its fifth part: a plate carries a car's place in the firing order (PlateModel.mark).

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { plates } from "./fixture/game.tsx";
import { newRun, observe } from "./fixture/engine.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

describe("the train's marks", () => {
  it("draws a plate's mark at its left end, and none where the plate has no mark", () => {
    const o = observe(newRun({ seed: 1, difficulty: "regular", variant: null }));
    const marked = render(testStore().store, createElement(Plate, { plate: { ...plates(o).hero, mark: "2" }, name: "Flatcar" }));
    expect(tagsWith(marked, { "data-plate-mark": plates(o).hero.figure })).toHaveLength(1);
    expect(marked).toMatch(/data-plate-mark="[^"]+"[^>]*>2</);
    expect(render(testStore().store, createElement(Plate, { plate: plates(o).hero, name: "You" }))).not.toContain("data-plate-mark");
  });
});
