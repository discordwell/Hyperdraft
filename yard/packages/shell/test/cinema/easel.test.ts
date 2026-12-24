// The canvas and renderer the fights of a page are drawn with (cinema/easel.ts). Regression (measured 2026-12-23): each
// fight had new ones, and the page stood still while its shaders were linked again.

import type { WebGLRenderer } from "three";
import { Group } from "three";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const made = vi.hoisted(() => [] as { lost: boolean; closed: boolean; wide: number }[]);
vi.mock("three", async (real) => {
  const three = await real<typeof import("three")>();
  class WebGLRenderer {
    readonly debug = { checkShaderErrors: true };
    readonly mine = { lost: false, closed: false, wide: 0 };
    readonly canvas: { width: number; height: number };
    constructor(on: { canvas: { width: number; height: number } }) {
      this.canvas = on.canvas;
      made.push(this.mine);
    }
    getContext = () => ({ isContextLost: () => this.mine.lost });
    setSize = (w: number, h: number) => {
      this.mine.wide = w;
      Object.assign(this.canvas, { width: w, height: h });
    };
    dispose = () => void (this.mine.closed = true);
  }
  return { ...three, WebGLRenderer };
});
beforeEach(() => {
  made.length = 0;
  vi.useFakeTimers();
  vi.stubGlobal("document", { createElement: () => ({ style: {}, remove() {} }) });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
const kept = async () => (await import("../../src/cinema/easel.ts")).keptEasel({});

it("draws ten fights with one renderer, its picture as large as it was, and on a phone none between two", async () => {
  const easels = await kept(), first = easels.take();
  for (let k = 0; k < 9; k++) {
    first.renderer.setSize(1728, 934, false);
    easels.back(first, k % 2 === 1);
    expect(made[0]!.wide).toBe(k % 2 === 1 ? 1 : 1728);
    expect(easels.take()).toBe(first);
  }
  expect(made.map((one) => one.closed)).toEqual([false]);
});

// Regression (measured 2026-12-24): a fight's end shows more of the floor, its canvas was taller for it, and the page stood
// still for 1 to 2 s while it was given that size, come to from the fight and by the way back from the map.
it("is given one size, the page's, for a fight and its end, and each draws in the top of it", async () => {
  vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => null }) });
  const { world } = await import("../../src/cinema/scene.tsx"), figure = () => ({ root: new Group(), animate: () => {} });
  const given: string[] = [], seen: number[][] = [];
  const canvas = { width: 300, height: 150, clientWidth: 1000, clientHeight: 600, style: {} } as unknown as HTMLCanvasElement;
  const renderer = {
    setSize: (w: number, h: number) => void (given.push(`${w}x${h}`), Object.assign(canvas, { width: w, height: h })),
    setViewport: (...at: number[]) => void seen.push(at),
  } as unknown as WebGLRenderer;
  for (const high of [400, 600, 400]) world({ canvas, renderer }, { makeWorld: figure, makeCast: figure, rim: 0, key: 0, accent: 0, over: true }, "room").size(1, "desk", 1, high);
  expect(given).toHaveLength(1);
  // From the canvas's foot, as the graphics count: the stage's own height ends at its top.
  const k = canvas.width / 1000;
  expect(seen).toEqual([400, 600, 400].map((high) => [0, Math.round((600 - high) * k), canvas.width, Math.round(high * k)]));
});

it("takes a new one where the browser has taken the graphics of the last between two fights", async () => {
  const easels = await kept(), first = easels.take();
  easels.back(first, false);
  made[0]!.lost = true;
  const second = easels.take();
  expect(second).not.toBe(first);
  expect(made.map((one) => one.closed)).toEqual([true, false]);
  easels.back(second, false);
  expect(easels.take()).toBe(second);
});

it("lends a second stage beside the first one of its own, let go with it", async () => {
  const easels = await kept(), first = easels.take(), second = easels.take();
  expect(second).not.toBe(first);
  easels.back(second, false);
  expect(made.map((one) => one.closed)).toEqual([false, true]);
  easels.back(first, false);
  expect(easels.take()).toBe(first);
});

it("leaves no picture behind on a canvas of its own, as a title's is, and none of its shaders", async () => {
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => null }) });
  const { world } = await import("../../src/cinema/scene.tsx"), figure = () => ({ root: new Group(), animate: () => {} });
  const canvas = { width: 1728, height: 934 } as HTMLCanvasElement;
  world(canvas, { makeWorld: figure, makeCast: figure, rim: 0, key: 0, accent: 0, over: true }, "title", true).destroy();
  expect([canvas.width, canvas.height]).toEqual([1, 1]);
  expect(made.map((one) => one.closed)).toEqual([true]);
});
