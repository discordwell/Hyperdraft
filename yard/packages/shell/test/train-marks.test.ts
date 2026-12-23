// Ask last-train T6-train-stage, its fifth part: a plate carries a car's place in the firing order (PlateModel.mark),
// and brackets stand round each figure a foe's intent names (StageScene.marked), at its place in the scene, over
// whichever stage draws the fight.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { StageScene } from "../src/game.ts";
import { StageMarks } from "../src/stage/marks.tsx";
import { PresenceContext } from "../src/ui/presence.ts";
import { Plate } from "../src/ui/plate/Plate.tsx";
import { plates } from "./fixture/game.tsx";
import { newRun, observe } from "./fixture/engine.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

const scene = (marked?: readonly string[]): StageScene => ({
  rect: { x: 0, y: 40, w: 1440, h: 500 },
  backdrop: "line",
  figures: [
    { id: "engine", art: "engine", faces: "left", feet: { x: 300, y: 400 }, height: 200, weight: "heavy", kind: "fighter", dark: false },
    { id: "car-2", art: "car_empty", faces: "left", feet: { x: 520, y: 400 }, height: 150, weight: "medium", kind: "fighter", dark: false },
  ],
  acting: null,
  bandTop: 600,
  ...(marked === undefined ? {} : { marked }),
});

describe("the train's marks", () => {
  it("draws a plate's mark at its left end, and none where the plate has no mark", () => {
    const o = observe(newRun({ seed: 1, difficulty: "regular", variant: null }));
    const marked = render(testStore().store, createElement(Plate, { plate: { ...plates(o).hero, mark: "2" }, name: "Flatcar" }));
    expect(tagsWith(marked, { "data-plate-mark": plates(o).hero.figure })).toHaveLength(1);
    expect(marked).toMatch(/data-plate-mark="[^"]+"[^>]*>2</);
    expect(render(testStore().store, createElement(Plate, { plate: plates(o).hero, name: "You" }))).not.toContain("data-plate-mark");
  });

  it("stands brackets round each figure an intent names, at its place, and none with none named", () => {
    const m = renderToStaticMarkup(createElement(StageMarks, { scene: scene(["car-2"]) }));
    expect(m.match(/data-marked-figure="([^"]+)"/g)).toEqual(['data-marked-figure="car-2"']);
    // Its box stands on its feet: 150 high, its bottom at the feet's y.
    expect(m).toMatch(/left:473.5px;top:250px/);
    expect(renderToStaticMarkup(createElement(StageMarks, { scene: scene() }))).toBe("");
  });

  // Regression (a player's look, 2026-12-23): while the train still rolled in, the brackets stood over the tender, round the place the carriage was yet to come to.
  it("shows no brackets round a figure's place until it stands there", () => {
    const seen = (present: readonly string[]): string => renderToStaticMarkup(createElement(PresenceContext.Provider, { value: new Set(present) }, createElement(StageMarks, { scene: scene(["car-2"]) })));
    expect(seen(["engine"])).toMatch(/data-marked-figure="car-2"[^>]*visibility:hidden/);
    expect(seen(["engine", "car-2"])).not.toContain("visibility:hidden");
  });
});
