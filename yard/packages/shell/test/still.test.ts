// The small pictures of a game's figures (cinema/still.ts). Bug (2026-12-23): each page that asked had graphics of its own and
// read each figure back, and a machine without a graphics card stood still for 19 s from a fight's reward to the map.

import { beforeEach, expect, it, vi } from "vitest";

const card = vi.hoisted(() => ({ made: [] as { lost: boolean }[], dies: false }));
vi.mock("three", async (real) => {
  const three = await real<typeof import("three")>();
  class WebGLRenderer {
    readonly debug = { checkShaderErrors: true };
    readonly info = { programs: [{ usedTimes: 1, isReady: () => true }] };
    readonly mine: (typeof card.made)[number];
    constructor() {
      card.made.push((this.mine = { lost: false }));
    }
    setClearColor() {}
    setSize() {}
    compile() {}
    render() {
      if (card.dies) this.mine.lost = true;
      card.dies = false;
    }
    dispose() {}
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
  Object.assign(card, { made: [], dies: false });
  queue = [];
  reads.mockClear();
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => queue.push(fn));
  vi.stubGlobal("document", { createElement: () => ({ toDataURL: reads }) });
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
});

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

it("every page's figures are drawn by one renderer, and the page itself reads none of them back", async () => {
  beside();
  const all = await stills();
  for (const key of ["moth", "rat", "moth"]) {
    all.ask(key, () => {});
    await settle();
  }
  expect([all.of("moth"), all.of("rat")]).toEqual([{ url: "data:moth" }, { url: "data:rat" }]);
  expect([card.made.length, reads.mock.calls.length]).toEqual([1, 0]);
});

it("a figure still comes once the browser has taken the graphics away, and where no worker can write it out", async () => {
  beside();
  const all = await stills();
  all.ask("moth", () => {});
  await settle();
  card.made[0]!.lost = true;
  all.ask("rat", () => {});
  await settle();
  card.dies = true;
  all.ask("cat", () => {});
  await settle();
  expect([all.of("rat"), all.of("cat")]).toEqual([{ url: "data:rat" }, { url: "data:cat" }]);
  beside(false);
  const bare = await stills();
  bare.ask("moth", () => {});
  await settle();
  expect(bare.of("moth")).toEqual({ url: "data:by-the-page" });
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
