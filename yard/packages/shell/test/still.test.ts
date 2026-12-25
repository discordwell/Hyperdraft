// A figure's small picture (cinema/still.ts): one renderer for as long as the page lives, never read back by the page.
// Regression (measured 2026-12-23): a new context for each page that asked and `toDataURL` for each figure, 19 s of
// standing still from a fight's reward to the map on a machine whose graphics card is a program.

import { afterEach, beforeEach, expect, it, vi } from "vitest";

const card = vi.hoisted(() => ({ made: [] as { lost: boolean; on: unknown; closed: boolean }[], links: 0, dies: false }));
vi.mock("three", async (real) => {
  const three = await real<typeof import("three")>();
  class WebGLRenderer {
    readonly debug = { checkShaderErrors: true };
    readonly info = { programs: [{ usedTimes: 1, isReady: () => card.links === 0 || (card.links--, false) }] };
    readonly mine: (typeof card.made)[number];
    constructor({ canvas }: { canvas: unknown }) {
      card.made.push((this.mine = { lost: false, on: canvas, closed: false }));
    }
    setClearColor() {}
    setSize() {}
    compile() {}
    render() {
      if (card.dies) this.mine.lost = true;
      card.dies = false;
    }
    dispose() {
      this.mine.closed = true;
    }
    getContext = () => ({ isContextLost: () => this.mine.lost });
  }
  return { ...three, WebGLRenderer };
});
vi.mock("../src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));

/** The pages' frames, drawn one at a time by `frames`. */
let queue: (() => void)[] = [];
const frame = (): void => {
  const now = queue;
  queue = [];
  for (const fn of now) fn();
};
const settle = async (): Promise<void> => {
  for (let k = 0; k < 40; k++) {
    frame();
    await Promise.resolve();
  }
};
const reads = vi.fn(() => "data:by-the-page");

beforeEach(() => {
  Object.assign(card, { made: [], links: 0, dies: false });
  queue = [];
  reads.mockClear();
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => queue.push(fn));
  vi.stubGlobal("document", { createElement: () => ({ toDataURL: reads }) });
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
});
afterEach(() => vi.unstubAllGlobals());

/** A worker that writes out all it is sent, or cannot be had. */
function beside(can = true): void {
  vi.stubGlobal("OffscreenCanvas", class { transferToImageBitmap = () => ({}); });
  vi.stubGlobal("Worker", class {
    onmessage: ((e: unknown) => void) | null = null;
    onerror: (() => void) | null = null;
    terminate() {}
    postMessage({ key }: { key: string }) {
      queueMicrotask(() => (can ? this.onmessage?.({ data: { key, url: `data:${key}` } }) : this.onerror?.()));
    }
  });
}

async function stills() {
  const { Group } = await import("three"), { makeStills } = await import("../src/cinema/still.ts");
  return makeStills({ makeCast: () => ({ root: new Group(), animate() {} }), makeWorld: () => ({ root: new Group(), animate() {} }), rim: 0, key: 0, accent: 0 });
}

it("draws every page's figures with one renderer, and the page reads none of them back", async () => {
  beside();
  const all = await stills(), told = vi.fn();
  all.ask("moth", told);
  await settle();
  all.ask("rat", told);
  all.ask("moth", told);
  await settle();
  expect([all.of("moth"), all.of("rat")]).toEqual([{ url: "data:moth" }, { url: "data:rat" }]);
  expect(told).toHaveBeenCalledTimes(2);
  expect(card.made).toHaveLength(1);
  expect(reads).not.toHaveBeenCalled();
});

it("waits a frame at a time for a figure's shaders, and draws it then", async () => {
  beside();
  const all = await stills();
  card.links = 3;
  all.ask("moth", () => {});
  for (let k = 0; k < 3; k++) frame();
  expect(all.of("moth")).toBe("waiting");
  await settle();
  expect(all.of("moth")).toEqual({ url: "data:moth" });
});

it("draws a figure again on a new renderer when the browser has taken the graphics away", async () => {
  beside();
  const all = await stills();
  all.ask("moth", () => {});
  await settle();
  // Between two pages.
  card.made[0]!.lost = true;
  all.ask("rat", () => {});
  await settle();
  expect(all.of("rat")).toEqual({ url: "data:rat" });
  // And in the middle of a figure.
  card.dies = true;
  all.ask("cat", () => {});
  await settle();
  expect(all.of("cat")).toEqual({ url: "data:cat" });
  expect(card.made.map((one) => one.closed)).toEqual([true, true, false]);
});

it("has the page write them out itself where no worker can", async () => {
  beside(false);
  const all = await stills();
  all.ask("moth", () => {});
  all.ask("rat", () => {});
  await settle();
  expect([all.of("moth"), all.of("rat")]).toEqual([{ url: "data:by-the-page" }, { url: "data:by-the-page" }]);
});

it("a figure that waits for its body has its picture taken once that is here, the others before it", async () => {
  beside();
  const { Group } = await import("three"), { makeStills } = await import("../src/cinema/still.ts");
  let come = (): void => {}, made = 0;
  const comes = new Promise<void>((done) => { come = done; });
  const all = makeStills({ makeCast: (key: string) => { if (key === "guard") made++; return { root: new Group(), animate() {}, ...(key === "guard" ? { comes } : {}) }; }, makeWorld: () => ({ root: new Group(), animate() {} }), rim: 0, key: 0, accent: 0 });
  all.ask("guard", () => {});
  all.ask("moth", () => {});
  await settle();
  expect([all.of("guard"), all.of("moth")]).toEqual(["waiting", { url: "data:moth" }]);
  come();
  await settle();
  expect(all.of("guard")).toEqual({ url: "data:guard" });
  expect(made).toBe(2);
});
