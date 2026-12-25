// Where the cards' pictures are drawn (skin/stills.ts): a canvas of its own with him, the moth and every thing beside them,
// which goes with the last of the game's pictures and comes back by itself for one that is asked for after that.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { shotOf } from "../skin/shots.ts";
import { makePictures } from "../skin/stills.ts";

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
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
  // A picture's time counts only while somebody looks at the page.
  vi.stubGlobal("document", { hidden: false });
  vi.stubGlobal("requestIdleCallback", (then: (left: object) => void) => setTimeout(() => then({ didTimeout: false, timeRemaining: () => 50 }), 0));
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:picture");
});
afterEach(() => void (vi.unstubAllGlobals(), vi.restoreAllMocks()));

const shown = (pictures: ReturnType<typeof makePictures>, card: string) => vi.waitFor(() => expect(pictures.of(card)).toMatchObject({ url: "blob:picture" }));
const GONE = { open: false, lost: true };

it("closes after the last of the game's pictures, and opens again for each that is asked for later", async () => {
  const pictures = makePictures(shotOf);
  pictures.soon([], ["surprise", "duck"]);
  await shown(pictures, "surprise");
  await shown(pictures, "duck");
  await vi.waitFor(() => expect(rooms).toEqual([GONE]));
  pictures.ask("selfie", () => {});
  await shown(pictures, "selfie");
  await vi.waitFor(() => expect(rooms).toEqual([GONE, GONE]));
});

it("closes too when the game names its pictures and each has been drawn before, as after a look through the wiki", async () => {
  const pictures = makePictures(shotOf);
  pictures.ask("surprise", () => {});
  await shown(pictures, "surprise");
  expect(rooms).toEqual([{ open: true, lost: false }]);
  pictures.soon([], ["surprise"]);
  await vi.waitFor(() => expect(rooms).toEqual([GONE]));
});

it("opens again once the browser has taken its canvas back", async () => {
  const pictures = makePictures(shotOf);
  pictures.ask("surprise", () => {});
  await shown(pictures, "surprise");
  rooms[0]!.lost = true;
  pictures.ask("duck", () => {});
  await shown(pictures, "duck");
  expect(rooms).toHaveLength(2);
});
