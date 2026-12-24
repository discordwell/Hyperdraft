// What the game's own drawing is told of the moment a scene is placed (stage/scenery.ts `SceneryNow`).

import { Container } from "pixi.js";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { StageScene } from "../../src/game.ts";
import type { StageDeps } from "../../src/stage/app.ts";
import type { Scenery, SceneryNow } from "../../src/stage/scenery.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { canvasOf, depsOf, made, run } from "./stage-app.ts";

beforeEach(() => void vi.stubGlobal("document", Object.assign(new EventTarget(), { createElement: canvasOf })));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const scene = (more: Partial<StageScene> = {}): StageScene => ({ rect: { x: 0, y: 0, w: 10, h: 10 }, backdrop: "b", figures: [], acting: null, bandTop: null, ...more }) as unknown as StageScene;

// Regression (a stranger's films of a train game, 2026-12-24): it learned both from its frames, and a boss whose fight was
// the first scene, or the first after a page that hid the stage, stood there before he came.
it("is the stage's own time and whether it moves, before its first frame and after a page that hid it", async () => {
  const told: SceneryNow[] = [];
  const drawing = { back: new Container(), front: new Container(), place: (_: unknown, __: unknown, now: SceneryNow) => (told.push(now), []), covers: () => false, beat: () => {}, snap: () => {}, frame: () => {}, carry: () => null, dress: () => false, camera: () => null, destroy: () => {} } as unknown as Scenery;
  const table = { ...depsOf(new ManualClock()).table, scenery: async () => () => drawing } as StageDeps["table"];
  for (const [more, moves] of [[{}, true], [{ level: () => "off" }, false], [{ frozen: true }, false]] as const) {
    const { stage, clock } = await made(() => {}, { table, ...more } as Partial<StageDeps>);
    await Promise.resolve();
    stage.layout(10, 10, 1, scene({ hidden: true }));
    run(clock, 3200);
    told.length = 0;
    stage.layout(10, 10, 1, scene());
    expect(told).toEqual([{ t: 3200, moving: moves }]);
  }
});
