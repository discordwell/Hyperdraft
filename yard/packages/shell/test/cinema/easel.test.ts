// The canvas and renderer the fights of a page are drawn with (cinema/easel.ts). Regression (measured 2026-12-23): each
// fight had new ones, and the page stood still while its shaders were linked again.

import { Group } from "three";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const made = vi.hoisted(() => [] as { lost: boolean; closed: boolean; wide: number }[]);
vi.mock("three", async (real) => {
  const three = await real<typeof import("three")>();
  class WebGLRenderer {
    readonly debug = { checkShaderErrors: true };
    readonly mine = { lost: false, closed: false, wide: 0 };
    constructor() {
      made.push(this.mine);
    }
    getContext = () => ({ isContextLost: () => this.mine.lost });
    setSize = (w: number) => void (this.mine.wide = w);
    dispose = () => void (this.mine.closed = true);
  }
  return { ...three, WebGLRenderer };
});
beforeEach(() => {
  made.length = 0;
  vi.stubGlobal("document", { createElement: () => ({ style: {}, remove() {} }) });
});
afterEach(() => vi.unstubAllGlobals());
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
