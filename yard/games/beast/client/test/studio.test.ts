// Where the cards' pictures are drawn (skin/stills.ts): a canvas of its own with him, the moth and every thing beside them,
// which goes with the last of the game's pictures and comes back by itself for one that is asked for after that.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { shotOf } from "../skin/shots.ts";
import { makePictures } from "../skin/stills.ts";

/** What the photographs of whoever is on a card come over. */
const line = { open: true, asked: [] as string[] };
const rooms = vi.hoisted(() => [] as { open: boolean; lost: boolean }[]);
vi.mock("three", async (real) => {
  class WebGLRenderer {
    readonly debug = {};
    private readonly room = { open: true, lost: false };
    constructor() { rooms.push(this.room); }
    setClearColor() {}
    setSize() {}
    setRenderTarget() {}
    compileAsync = async () => {};
    render() { expect(this.room).toEqual({ open: true, lost: false }); }
    readRenderTargetPixelsAsync = async (_: unknown, _x: number, _y: number, _wide: number, _high: number, to: Uint8Array) => to;
    getContext = () => ({ isContextLost: () => this.room.lost });
    dispose() { this.room.open = false; }
    forceContextLoss() { this.room.lost = true; }
  }
  return { ...(await real<object>()), WebGLRenderer };
});
vi.mock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), unavailable: () => false }));
// No page to fetch his body from: it is here at once, and he is the drawn one.
vi.mock("../skin/body/files.ts", () => ({ wantBody: async () => {} }));
// Nothing here can read a body's file, and a picture of the D-class waits for his.
vi.mock("../skin/body/foe-files.ts", () => ({ foeHere: async () => {}, foesAhead: () => {} }));
vi.mock("../skin/compose-away.ts", () => ({ callHelper: () => {}, composed: async () => new Blob(["picture"]) }));

beforeEach(() => {
  rooms.length = 0;
  line.open = true;
  line.asked = [];
  vi.stubGlobal("Image", class {
    onload = (): void => {};
    decode = async (): Promise<void> => {};
    set src(url: string) {
      const comes = (): void => (line.open ? queueMicrotask(() => this.onload()) : void setTimeout(comes, 5));
      line.asked.push(url);
      comes();
    }
  });
  vi.stubGlobal("requestIdleCallback", (then: (left: object) => void) => setTimeout(() => then({ didTimeout: false, timeRemaining: () => 50 }), 0));
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:picture");
});
afterEach(() => void (vi.unstubAllGlobals(), vi.restoreAllMocks()));

// A picture takes a second to be drawn here, and longer beside other work: waitFor gives up after one by itself.
const DRAWN = { timeout: 20_000 };
const shown = (pictures: ReturnType<typeof makePictures>, card: string) => vi.waitFor(() => expect(pictures.of(card)).toMatchObject({ url: "blob:picture" }), DRAWN);
const GONE = { open: false, lost: true };

it("closes after the last of the game's pictures, and opens again for each that is asked for later", async () => {
  const pictures = makePictures(shotOf);
  pictures.soon([], ["surprise", "duck"]);
  await shown(pictures, "surprise");
  await shown(pictures, "duck");
  await vi.waitFor(() => expect(rooms).toEqual([GONE]), DRAWN);
  pictures.ask("selfie", () => {});
  await shown(pictures, "selfie");
  await vi.waitFor(() => expect(rooms).toEqual([GONE, GONE]), DRAWN);
});

// Regression (seen on the site, 2026-12-29): the gorilla on DUCK, a card of every deck, was the blur that stands in for his photograph, for as long as the page was open.
it("takes no picture of anybody whose photograph is still on its way", async () => {
  line.open = false;
  const pictures = makePictures(shotOf);
  pictures.ask("jump_scare", () => {});
  await vi.waitFor(() => expect(line.asked.some((url) => url.includes("penguin"))).toBe(true), DRAWN);
  await new Promise((then) => setTimeout(then, 400));
  expect(pictures.of("jump_scare")).toBe("waiting");
  line.open = true;
  await shown(pictures, "jump_scare");
});
