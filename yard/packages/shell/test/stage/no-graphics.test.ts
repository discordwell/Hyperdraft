// A browser that gives the stage no graphics, or takes them away in the middle of a run: the stage says so, and the page
// draws the scene's still pictures in its place (stage/Stage.tsx, stage/fallback.tsx). Regression (the owner's
// coordinator, 2026-12-22): Pixi, asked for WebGL where there is none, made its canvas renderer, which draws no figure's
// mesh and threw on every frame, so a fight was played against plates over an empty floor.

import { Application, RendererType } from "pixi.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StageProps } from "../../src/game.ts";
import type { StageDeps } from "../../src/stage/app.ts";
import { StageApp } from "../../src/stage/app.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { graphicsOf } from "../../src/stage/graphics.ts";

/** A canvas of a browser with no WebGL and no WebGPU: it draws in 2D alone. */
function canvasOf(): HTMLCanvasElement & EventTarget {
  const flat = new Proxy({}, { get: () => () => ({ data: new Uint8ClampedArray(4) }) });
  return Object.assign(new EventTarget(), { width: 10, height: 10, style: {}, getContext: (kind: string) => (kind === "2d" ? flat : null) }) as unknown as HTMLCanvasElement & EventTarget;
}

const TOKENS = { shade: "#000000", pool: "#ffffff", rim: "#ffffff", keyline: null, flash: "#ffffff" } as unknown as StageDeps["tokens"];
const replay = { progress: () => null, subscribe: () => () => {}, setReach: () => {}, setGoing: () => {}, setPlaced: () => {} } as unknown as StageProps["replay"];
const depsOf = (clock: ManualClock, onFail: () => void): StageDeps => ({ clock, replay, table: { poses: () => ["idle"], looks: () => ({}), backdrop: () => ({ drawn: () => "<svg/>" }) } as unknown as StageDeps["table"], art: { figure: () => null } as unknown as StageDeps["art"], tokens: TOKENS, frozen: false, level: () => "light", onPresent: () => {}, onFail });
const SIZE = { width: 10, height: 10, resolution: 1 };

/** A stage on a renderer that was made; what it draws with is the test's. */
async function made(render: () => void) {
  const canvas = canvasOf();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(Application.prototype, "init").mockImplementation(async function (this: Application) {
    this.renderer = { canvas, resolution: 1, resize: () => {}, render, destroy: () => {} } as unknown as Application["renderer"];
  });
  const clock = new ManualClock();
  const failed = vi.fn();
  const stage = await StageApp.create(canvas, SIZE, depsOf(clock, failed));
  if (stage === null) throw new Error("no stage was made");
  return { stage, canvas, clock, failed };
}
const run = (clock: ManualClock, ms: number): void => {
  for (let t = 0; t < ms; t += 16) clock.advance(16);
};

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

    expect(await StageApp.create(canvasOf(), SIZE, depsOf(new ManualClock(), () => {}))).toBeNull();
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
