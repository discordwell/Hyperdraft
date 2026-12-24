// A figure's small picture is taken off the graphics card without a wait (cinema/still.ts): it is asked for and comes some
// frames later. Regression (a lead's look, 2026-12-23): the 3D canvas itself was written out, which waits for all the card
// has to do, and a page of figures stood still for seconds.

import { afterEach, expect, it, vi } from "vitest";
import type { Cinema } from "../../src/cinema/scene.tsx";

const card = vi.hoisted(() => ({ reads: [] as (() => void)[], opened: 0, closed: 0 }));
vi.mock("three", async (real) => {
  const three = await real<typeof import("three")>();
  const waits = () => { throw new Error("the page waits for the graphics card"); };
  class WebGLRenderer {
    readonly domElement = { toBlob: waits, toDataURL: waits };
    constructor() { card.opened++; }
    setClearColor() {}
    setSize() {}
    setRenderTarget() {}
    render() {}
    readRenderTargetPixels = waits;
    readRenderTargetPixelsAsync = (_: unknown, _x: number, _y: number, _w: number, _h: number, to: Uint8Array) => new Promise((come) => card.reads.push(() => come(to)));
    getContext = () => ({ isContextLost: () => false });
    dispose() {}
    forceContextLoss() { card.closed++; }
  }
  return { ...three, WebGLRenderer };
});
vi.mock("../../src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));
vi.mock("../../src/cinema/scene.tsx", async (real) => ({ ...(await real<object>()), unavailable: () => false, light: () => {}, release: () => {} }));
afterEach(() => vi.unstubAllGlobals());

it("asks for each figure's picture and draws the next while it comes, on one context that goes once all are there", async () => {
  const [{ Group }, { makeStills }] = [await import("three"), await import("../../src/cinema/still.ts")];
  const pen = { canvas: { toDataURL: () => "data:picture" }, createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} };
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => pen }) });
  const frames: (() => void)[] = [];
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => frames.push(f));
  const stills = makeStills({ makeCast: () => ({ root: new Group(), animate() {} }) } as unknown as Cinema);
  const told: string[] = [];
  for (const key of ["mole", "bull", "mole"]) stills.ask(key, () => told.push(key));
  while (frames.length > 0) frames.shift()!();
  expect([card.reads.length, stills.of("mole"), stills.of("bull"), card.closed]).toEqual([2, "waiting", "waiting", 0]);
  for (const come of card.reads) come();
  await vi.waitFor(() => expect(told).toEqual(["mole", "mole", "bull"]));
  expect([stills.of("mole"), stills.of("bull")]).toEqual([{ url: "data:picture" }, { url: "data:picture" }]);
  expect([card.opened, card.closed]).toEqual([1, 1]);
});

it("stands what was read back upright, and gives an edge its whole colour", async () => {
  const { unpack } = await import("../../src/cinema/still.ts");
  const to = new Uint8ClampedArray(16);
  // Two rows of two: the card gives the foot first.
  unpack(new Uint8Array([1, 2, 3, 255, 0, 0, 0, 0, 100, 50, 0, 128, 9, 9, 9, 255]), to, 8);
  expect([...to]).toEqual([137, 68, 0, 128, 9, 9, 9, 255, 1, 2, 3, 255, 0, 0, 0, 0]);
});
