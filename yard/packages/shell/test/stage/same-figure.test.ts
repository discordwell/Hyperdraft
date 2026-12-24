// A figure whose key changes and who is the same one, standing another way (DirectorEnv.same). Regression (filmed in one
// game, 2026-12-24): it put its readiness down as it ran to a smaller place, and was less than half as tall in one frame.

import { describe, expect, it } from "vitest";
import type { StageFigure, StageScene } from "../../src/game.ts";
import type { DirectorEnv } from "../../src/stage/director.ts";
import { Director } from "../../src/stage/director.ts";
import { scene, tableEnv } from "./fixture.ts";

const as = (o: Partial<StageFigure>): StageScene => {
  const s = scene([{ id: "e1", x: 1100, height: 400 }]);
  return { ...s, figures: s.figures.map((f) => (f.id === "e1" ? { ...f, ...o } : f)) };
};

/** How tall it is drawn, frame by frame, from the one it is placed under its new key in, 150 tall and at `x`. */
function tall(x: number, env: Partial<DirectorEnv>): readonly number[] {
  const d = new Director({ ...tableEnv(), ...env });
  d.place(as({}), 0);
  for (let t = 0; t <= 3000; t += 16) d.present(t);
  d.place(as({ art: "blob", height: 150, feet: { x, y: 590 } }), 3000, true);
  const r = d.rigs.get("e1")!;
  return Array.from({ length: 200 }, (_, i) => {
    d.present(3000 + 16 * i);
    return r.height * r.grow.at(3000 + 16 * i);
  });
}

describe("a figure under another key", () => {
  it("comes to its new size on its way where it is the same one, and stands at it at once where it is another", () => {
    for (const x of [500, 1100]) {
      const goes = tall(x, { same: (who, art) => who === "e1" && art === "blob" });
      expect(goes[0], `to ${x}`).toBeCloseTo(400, 0);
      expect(goes.at(-1)).toBeCloseTo(150, 5);
      expect(Math.max(...goes.slice(1).map((h, i) => goes[i]! - h)), "never much in one frame").toBeLessThan(40);
      for (const other of [{}, { same: () => false }]) expect(tall(x, other)[0]).toBeCloseTo(150, 5);
    }
  });
});
