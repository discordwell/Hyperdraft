// A browser that gives the stage no graphics, or takes them away in the middle of a run: the stage says so, and the page
// draws the scene's still pictures in its place (stage/Stage.tsx, stage/fallback.tsx). Regression (the owner's
// coordinator, 2026-12-22): Pixi, asked for WebGL where there is none, made its canvas renderer, which draws no figure's
// mesh and threw on every frame, so a fight was played against plates over an empty floor.

import { Application, RendererType } from "pixi.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StageApp } from "../../src/stage/app.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { graphicsOf, keepPainted } from "../../src/stage/graphics.ts";
import { textureOf } from "../../src/stage/kept-texture.ts";
import { SIZE, canvasOf, depsOf, made, run } from "./stage-app.ts";

beforeEach(() => {
  vi.stubGlobal("document", Object.assign(new EventTarget(), { createElement: canvasOf }));
  vi.stubGlobal("addEventListener", () => {});
  vi.stubGlobal("removeEventListener", () => {});
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a stage in a browser with no graphics", () => {
  it("is not made, so the page draws the still pictures from the start", async () => {
    // Pixi left to itself makes its canvas renderer here, the one that draws no mesh.
    const left = new Application();
    await left.init({ canvas: canvasOf(), ...SIZE, preference: "webgl", autoStart: false });
    expect(left.renderer.type).toBe(RendererType.CANVAS);

    expect(await StageApp.create(canvasOf(), SIZE, depsOf(new ManualClock()))).toBeNull();
  });
});

describe("a stage whose graphics go while it stands", () => {
  it("says so once where the browser keeps them, and not where it gives them back", async () => {
    const kept = await made(() => {});
    kept.canvas.dispatchEvent(new Event("webglcontextlost"));
    run(kept.clock, 3500);
    expect(kept.failed).not.toHaveBeenCalled();
    run(kept.clock, 3000);
    expect(kept.failed).toHaveBeenCalledTimes(1);

    const given = await made(() => {});
    given.canvas.dispatchEvent(new Event("webglcontextlost"));
    run(given.clock, 1000);
    given.canvas.dispatchEvent(new Event("webglcontextrestored"));
    run(given.clock, 8000);
    expect(given.failed).not.toHaveBeenCalled();
  });
});

describe("a stage whose renderer throws while it draws", () => {
  it("says so once, throws nothing at the page, and draws no more", async () => {
    const render = vi.fn(() => {
      throw new TypeError("no pipe draws this");
    });
    const { stage, clock, failed } = await made(render);
    stage.layout(10, 10, 1, { rect: { x: 0, y: 0, w: 10, h: 10 }, backdrop: "", figures: [], acting: null, bandTop: null });
    for (let i = 0; i < 20; i++) {
      run(clock, 50);
      await Promise.resolve();
    }
    expect(failed).toHaveBeenCalledTimes(1);
    expect(render).toHaveBeenCalledTimes(1);
    expect(() => stage.destroy()).not.toThrow();
  });
});

describe("the wait for graphics the browser took (stage/graphics.ts)", () => {
  it("counts the frames shown without them, never the time behind another app", () => {
    let now = 0;
    const canvas = canvasOf();
    const g = graphicsOf(canvas, { now: () => now }, () => {});
    canvas.dispatchEvent(new Event("webglcontextlost"));
    now = 60_000;
    expect(g.gone()).toBe(false);
    for (let i = 0; i < 60; i++) {
      now += 100;
      g.gone();
    }
    expect(g.gone()).toBe(true);
  });
});

// Regression (filmed 2026-12-23): a browser that takes the graphics takes the pictures painted in 2D as well, and what is
// painted once stayed empty when it gave them back.
describe("a picture painted once, given back empty", () => {
  const lose = (canvas: EventTarget): void => {
    canvas.dispatchEvent(new Event("contextlost"));
    canvas.dispatchEvent(new Event("contextrestored"));
  };

  it("is painted again before its texture takes it over, and has the stage that stands drawn", () => {
    vi.stubGlobal("HTMLCanvasElement", class { static [Symbol.hasInstance] = (x: object): boolean => "getContext" in x; });
    const told: string[] = [];
    const picture = canvasOf(), surface = canvasOf();
    const stop = keepPainted(picture, () => told.push("painted"));
    textureOf(picture).source.on("update", () => told.push("texture"));
    const stage = graphicsOf(surface, { now: () => 0 }, () => told.push("stage"));
    expect(told).toEqual(["painted"]);

    told.splice(0);
    lose(picture);
    expect(told).toContain("stage");
    expect(told.indexOf("painted")).toBe(0);
    expect(told.indexOf("texture")).toBeGreaterThan(0);

    // A stage whose own graphics are away is drawn as they come back, and not before.
    told.splice(0);
    surface.dispatchEvent(new Event("webglcontextlost"));
    lose(picture);
    expect(told).not.toContain("stage");
    surface.dispatchEvent(new Event("webglcontextrestored"));
    expect(told.at(-1)).toBe("stage");

    // One that is gone is not drawn, and a picture let go is not painted.
    told.splice(0);
    stage.stop();
    lose(picture);
    expect(told).toEqual(["painted", "texture"]);
    stop();
    lose(picture);
    expect(told.filter((x) => x === "painted")).toHaveLength(1);
  });
});
