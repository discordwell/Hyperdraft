// On a slow line she stands on the page of an event at once, and who or what has come comes in picture by picture: nothing on the page waits for all of them.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { boxOf } from "../../../packages/shell/src/layout/screens.ts";
import type { Arms } from "../client/fight/arms-types.ts";
import type { How } from "../look/calling.ts";

/** The one picture that is here; all others are on their way for as long as the test lasts. */
let here: string | null = null;
vi.mock("../look/art.ts", async (original) => {
  const picture = (name: string): Promise<object> => (here === name ? Promise.resolve({ width: 60, height: 40, naturalWidth: 60, naturalHeight: 40 }) : new Promise(() => undefined));
  return { ...(await original<object>()), picture, pictureFirst: picture, layer: () => { const c = canvas(); return [c, c.getContext()]; } };
});
vi.mock("../look/fetched.ts", async (original) => ({ ...(await original<object>()), fetched: () => new Promise(() => undefined) }));
const spot = { x: 700, y: 500, r: 20 }, layerOf = { append: () => undefined, prepend: () => undefined, closest: () => null, style: {}, dataset: {} };
vi.mock("../client/her-layer.tsx", () => ({ bear: () => undefined, calm: () => false, her: () => ({ grown: () => 1, coming: () => false, place: () => spot, under: () => ({ y: 500 }) }), placeOf: () => spot, under: () => ({ hold: layerOf, her: layerOf, front: layerOf }) }));

function canvas(): { width: number; height: number; dataset: Record<string, string>; style: Record<string, string>; remove: () => void; getContext: () => object } {
  const g = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : k === "drawImage" ? (im: object | undefined) => { if (im === undefined) throw new Error("a picture that is not here was drawn"); } : k === "getTransform" ? () => ({ a: 1 }) : () => ({ addColorStop: () => undefined })), set: () => true });
  return { width: 1, height: 1, dataset: {}, style: {}, remove: () => undefined, getContext: () => g };
}
let frames: ((t: number) => void)[] = [], now = 0;
/** So many ms go by, picture by picture of the page. */
async function goes(ms: number): Promise<void> { for (const end = now + ms; now < end;) { now += 50; vi.advanceTimersByTime(50); for (const f of frames.splice(0)) f(now); await Promise.resolve(); await Promise.resolve(); } }

beforeEach(() => {
  frames = []; now = 1000; vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("document", { createElement: canvas, addEventListener: () => undefined, hidden: false, body: { dataset: {} } }); vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f)); vi.stubGlobal("cancelAnimationFrame", () => undefined); vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("innerWidth", 1440); vi.stubGlobal("innerHeight", 800); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("addEventListener", () => undefined); vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("Path2D", function () { return new Proxy({}, { get: () => () => undefined }); });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const { CALLS } = await import("../look/calls/index.ts"), { fitted } = await import("../look/calls/call.ts");
const got = boxOf({ w: 1440, h: 800 }, ["desk", "phone"], undefined, true); if (!got.ok) throw new Error(got.reason);
const box = got.box, ABOUT = { box: { id: "box:0", picture: "box-0" }, piece: "loose-jaw", rack: "cubicle:3", first: { picture: "who-tam", head: [0.5, 0.29, 0.34] }, lights: { lit: 12, of: 40, drawn: 7 }, day: 9 } as const;

// Regression (2026-12-24): she and her hands waited for every picture of the event, and on a slow line the words stood six seconds beside an empty page.
describe.each(Object.keys(CALLS))("%s", (id) => {
  const call = CALLS[id]!;
  async function stands(): Promise<{ readonly hands: () => number; readonly begun: () => boolean }> {
    const { Calling } = await import("../look/calling.ts"); let hands = 0, begun = false;
    const arms = { draw: (all: readonly unknown[]) => { hands = all.length; }, size: () => undefined, dispose: () => undefined } as unknown as Arms;
    const how = { calm: false, pace: () => 1, there: () => undefined, told: false, begins: () => { begun = true; }, paint: () => "box-0", out: () => undefined } satisfies How;
    const it = new Calling(layerOf as unknown as HTMLElement, () => arms, call, ABOUT, how), { box: at, inside } = fitted(box, call.desk);
    it.lies(5, at, inside, call.desk, ABOUT); return { hands: () => hands, begun: () => begun };
  }
  it("her hands are there though none of its pictures is, and it begins without them", async () => {
    here = null; const page = await stands(); await goes(50);
    expect(page.hands()).toBe(5); await goes(4000); expect(page.begun()).toBe(true);
  });
});

it("her body waits for no other picture, not even for one of her own", async () => {
  const { FLANK } = await import("../look/flank.ts"), { makeHer } = await import("../look/her.ts"); here = FLANK.picture;
  let stood = false; void makeHer(layerOf as unknown as HTMLElement, { still: false }).then(() => { stood = true; }); await goes(400); expect(stood).toBe(true);
});

// Regression (reported 2026-12-26): "Your parts" has one of her of its own, and with one line of her back for both the arms of every fight after it came out under her as long beams.
it("she who lies open over a page takes nothing from her who stands on it", async () => {
  const { FLANK } = await import("../look/flank.ts"), { makeHer } = await import("../look/her.ts"), { backOf, herBack } = await import("../look/art.ts"); here = FLANK.picture;
  const page = layerOf as unknown as HTMLElement, opened = {}, over = { ...layerOf, closest: (of: string) => (of === ".hf-opened" ? opened : null) } as unknown as HTMLElement;
  void makeHer(page, { still: false }); await goes(400); const own = { ...herBack };
  void makeHer(over, { still: false }); await goes(400);
  expect({ ...backOf(page) }).toEqual(own); expect(backOf(over).at).not.toBe(own.at); expect(backOf(over).belly).not.toBe(own.belly);
});
