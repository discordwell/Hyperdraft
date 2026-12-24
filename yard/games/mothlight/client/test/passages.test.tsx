// From one page to the next (passages.ts), and who stands on the stage as a page is come to (skin/theatre.tsx).

import { expect, it } from "vitest";
import type { Clock, StageScene } from "../../../../packages/shell/src/game.ts";
import { stage } from "../art.tsx";
import { PAGE } from "../skin/light.ts";
import { makeCast, onHisWay } from "../skin/theatre.tsx";

const scene: StageScene = {
  rect: { x: 0, y: 0, w: 1440, h: 800 }, backdrop: "quay", acting: null, bandTop: 560,
  figures: [["hero", "hero", "right", 300], ["e1", "enemy/moth_1_seal", "left", 1100]].map(([id, art, faces, x]) => ({ id: String(id), art: String(art), faces: faces as "left" | "right", feet: { x: Number(x), y: 500 }, height: 240, weight: "medium", kind: "fighter", dark: false })),
};

/** Where each of them is in the first frame after the page is come to. */
function stands(o: { readonly begins: boolean; readonly flies?: boolean }): readonly number[] {
  const clock = { now: () => 0 } as unknown as Clock, progress = o.begins ? { replay: 1, t: 0, factor: 1 } : null;
  const made = makeCast({ clock, replay: { progress: () => progress } as Parameters<typeof makeCast>[0]["replay"], table: stage, plays: () => false, drawn: () => null } as unknown as Parameters<typeof makeCast>[0], PAGE.fight, o.flies ?? false);
  made.place(scene, false, false);
  return scene.figures.map((f) => made.director.rigs.get(f.id)!.slot.at(0));
}

// Regression (filmed, 2026-12-23): gone on with from the title or met again after a reload, a fight had everybody fly in from
// the edges, as if it began anew.
it("has everybody stand in their places in a fight gone on with, and come in as one begins", () => {
  expect(stands({ begins: false })).toEqual([300, 1100]);
  const [pip, foe] = stands({ begins: true });
  expect(pip).toBeLessThan(0);
  expect(foe).toBeGreaterThan(1440);
});

it("has Pip in his place where he flies there from the page before, and the foes come in", () => {
  const [pip, foe] = stands({ begins: true, flies: true });
  expect(pip).toBe(300);
  expect(foe).toBeGreaterThan(1440);
});

// Regression (filmed, 2026-12-23): a run won put Pip a quarter larger in one frame, for the stage had him grow to his height
// on the last page while his flight there took him to it as well.
it("has Pip as high as his flight says on the way to a page that has him smaller", () => {
  const clock = { now: () => 0 } as unknown as Clock;
  const made = makeCast({ clock, replay: { progress: () => null } as Parameters<typeof makeCast>[0]["replay"], table: stage, plays: () => false, drawn: () => null } as unknown as Parameters<typeof makeCast>[0], PAGE.fight, false);
  made.place(scene, false, false);
  made.place({ ...scene, figures: [{ ...scene.figures[0]!, feet: { x: 240, y: 430 }, height: 190 }] }, false, false);
  const rig = made.director.rigs.get("hero")!, said = made.director.sampleOf(rig, 1, { now: 0, reduced: false, idles: false, level: "lively", scale: 1 });
  expect(said.sy).toBeGreaterThan(1.2);
  const flown = onHisWay(said, { x: 299, feet: 499 }, rig.grow.at(1));
  expect(flown).toMatchObject({ x: 299, y: 499 });
  expect(flown.sy).toBeCloseTo(1, 1);
});
