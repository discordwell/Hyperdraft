// How a trophy's picture is taken off the graphics card (skin/trophies.ts): it is asked for and comes some frames later.
// Regression (measured 2026-12-23): the 3D canvas itself was written out (`toBlob`), which waits for all the card has to do,
// and the page stood still 8.6 of the 10.2 s in which twelve cards got their pictures.

import { afterEach, expect, it, vi } from "vitest";
import { game } from "../../content/index.ts";

const card = vi.hoisted(() => ({ read: [] as number[], written: 0, plates: 0 }));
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
    readonly domElement = { toBlob: waits, toDataURL: waits };
    setClearColor() {}
    setSize() {}
    setRenderTarget() {}
    render() {}
    readRenderTargetPixels = waits;
    readRenderTargetPixelsAsync = async (_: unknown, _x: number, _y: number, wide: number, _high: number, to: Uint8Array) => {
      card.read.push(wide);
      expect(card.plates).toBe(1);
      return to;
    };
    getContext = () => ({ isContextLost: () => false });
  }
  return { ...three, WebGLRenderer, WebGLRenderTarget };
});
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));
vi.mock("../skin/compose-away.ts", () => ({ composed: async () => (card.written++, new Blob(["picture"])) }));
vi.mock("../../../../packages/shell/src/cinema/scene.tsx", async (real) => ({ ...(await real<object>()), light: () => {} }));
afterEach(() => vi.unstubAllGlobals());

it("reads a trophy and a thing of the Rest room back without a wait, and has them written out beside the page", async () => {
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:picture");
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {}), { trophies, ROOM_THINGS } = await import("../skin/trophies.ts");
  for (const name of [Object.keys(game.content.relics)[0]!, Object.keys(ROOM_THINGS)[0]!]) {
    trophies.ask(name, () => {});
    await vi.waitFor(() => expect(trophies.of(name)).not.toBe("waiting"));
    expect(trophies.of(name)).toMatchObject({ url: "blob:picture" });
  }
  expect(warn).not.toHaveBeenCalled();
  expect([card.read, card.written]).toEqual([[512, 1024], 2]);
  // What each was drawn on, up to 40 MB of graphics memory, stood for the page's life (measured 2026-12-24).
  expect(card.plates).toBe(0);
});
