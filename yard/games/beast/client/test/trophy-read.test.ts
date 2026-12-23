// How a trophy's picture is taken off the graphics card (skin/trophies.ts): it is asked for and comes some frames later.
// Regression (measured 2026-12-23): the 3D canvas itself was written out (`toBlob`), which waits for all the card has to do,
// and the page stood still 8.6 of the 10.2 s in which twelve cards got their pictures.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { game } from "../../content/index.ts";

const card = vi.hoisted(() => ({ read: [] as number[], written: 0, open: 0, plates: 0 }));
vi.mock("three", async (real) => {
  const three = await real<typeof import("three")>();
  const waits = () => { throw new Error("the page waits for the graphics card"); };
  class WebGLRenderTarget extends three.WebGLRenderTarget {
    constructor(...of: ConstructorParameters<typeof three.WebGLRenderTarget>) {
      super(...of);
      card.plates++;
    }
    override dispose() {
      card.plates--;
    }
  }
  class WebGLRenderer {
    readonly debug = {};
    constructor() {
      card.open++;
    }
    dispose() {}
    forceContextLoss = () => void card.open--;
    readonly domElement = { toBlob: waits, toDataURL: waits };
    setClearColor() {}
    setSize() {}
    setRenderTarget() {}
    render() {}
    readRenderTargetPixels = waits;
    readRenderTargetPixelsAsync = async (_: unknown, _x: number, _y: number, wide: number, _high: number, to: Uint8Array) => (card.read.push(wide), to);
    getContext = () => ({ isContextLost: () => false });
  }
  return { ...three, WebGLRenderer, WebGLRenderTarget };
});
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));
vi.mock("../skin/compose-away.ts", () => ({ composed: async () => (card.written++, new Blob(["picture"])) }));
vi.mock("../../../../packages/shell/src/cinema/scene.tsx", async (real) => ({ ...(await real<object>()), light: () => {} }));
beforeEach(() => {
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:picture");
});
afterEach(() => vi.unstubAllGlobals());

it("reads a trophy and a thing of the Rest room back without a wait, and has them written out beside the page", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {}), { trophies, ROOM_THINGS } = await import("../skin/trophies.ts");
  for (const name of [Object.keys(game.content.relics)[0]!, Object.keys(ROOM_THINGS)[0]!]) {
    trophies.ask(name, () => {});
    await vi.waitFor(() => expect(trophies.of(name)).not.toBe("waiting"));
    expect(trophies.of(name)).toEqual({ url: "blob:picture" });
  }
  expect(warn).not.toHaveBeenCalled();
  expect([card.read, card.written]).toEqual([[512, 1024], 2]);
});

// Measured 2026-12-23: its two plates, some 40 MB, stood in the graphics memory for the page's life, on a phone too.
it("lets what they are drawn on go once the last is drawn, and has it again for one asked for later", async () => {
  const { trophies } = await import("../skin/trophies.ts"), relics = Object.keys(game.content.relics);
  const drawn = async (name: string) => {
    trophies.ask(name, () => {});
    await vi.waitFor(() => expect(trophies.of(name)).toEqual({ url: "blob:picture" }));
  };
  await drawn(relics[1]!);
  expect(card.open).toBe(1);
  await vi.waitFor(() => expect([card.open, card.plates]).toEqual([0, 0]), { timeout: 5000 });
  await drawn(relics[2]!);
  expect(card.open).toBe(1);
});
