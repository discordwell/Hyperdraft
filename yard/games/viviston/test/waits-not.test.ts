// On a slow line she stands on the page of an event at once, and who or what has come comes in picture by picture: nothing on the page waits for all of them.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { boxOf } from "../../../packages/shell/src/layout/screens.ts";
import type { Arms } from "../client/fight/arms-types.ts";
import type { How } from "../look/calling.ts";

/** The pictures that are here; all others are on their way for as long as the test lasts. */
let here: (name: string) => boolean = () => false;
const images = new Map<string, object>(), imageOf = (name: string): object => { const had = images.get(name) ?? { width: 60, height: 40, naturalWidth: 60, naturalHeight: 40, name }; images.set(name, had); return had; };
vi.mock("../look/art.ts", async (original) => {
  const picture = (name: string): Promise<object> => (here(name) ? Promise.resolve(imageOf(name)) : new Promise(() => undefined));
  return { ...(await original<object>()), picture, pictureFirst: picture, layer: () => { const c = canvas(); return [c, c.getContext()]; } };
});
let ribs: (id: string) => { x: number; y: number; r: number } = () => spot;
const spot = { x: 700, y: 500, r: 20 }, layerOf = { append: () => undefined, prepend: () => undefined, style: {}, dataset: {} };
vi.mock("../client/her-layer.tsx", () => ({ bear: () => undefined, calm: () => false, her: () => ({ grown: () => 1, coming: () => false, place: (id: string) => ribs(id), under: () => ({ y: 500 }) }), placeOf: (id: string) => ribs(id), under: () => ({ hold: layerOf, her: layerOf, front: layerOf }) }));

type Drawn = { readonly width: number };
const drawn: Drawn[] = [];
function canvas(): { width: number; height: number; dataset: Record<string, string>; style: Record<string, string>; remove: () => void; getContext: () => object } {
  const g = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : k === "drawImage" ? (im: Drawn | undefined) => { if (im === undefined) throw new Error("a picture that is not here was drawn"); drawn.push(im); } : () => ({ addColorStop: () => undefined })), set: () => true });
  return { width: 1, height: 1, dataset: {}, style: {}, remove: () => undefined, getContext: () => g };
}
let frames: ((t: number) => void)[] = [], now = 0;
/** So many ms go by, picture by picture of the page. */
async function goes(ms: number): Promise<void> { for (const end = now + ms; now < end;) { now += 50; vi.advanceTimersByTime(50); for (const f of frames.splice(0)) f(now); await Promise.resolve(); await Promise.resolve(); } }

beforeEach(() => {
  frames = []; now = 1000; drawn.length = 0; ribs = () => spot; vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("document", { createElement: canvas, addEventListener: () => undefined, hidden: false, body: { dataset: {} } }); vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f)); vi.stubGlobal("cancelAnimationFrame", () => undefined); vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("innerWidth", 1440); vi.stubGlobal("innerHeight", 800); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("addEventListener", () => undefined); vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("Path2D", function () { return new Proxy({}, { get: () => () => undefined }); });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const { CALLS } = await import("../look/calls/index.ts"), { fitted } = await import("../look/calls/call.ts");
const got = boxOf({ w: 1440, h: 800 }, ["desk", "phone"], undefined, true); if (!got.ok) throw new Error(got.reason);
const box = got.box;

// Regression (2026-12-24): she and her hands waited for every picture of the event, and on a slow line the words stood six seconds beside an empty page.
describe.each(Object.keys(CALLS))("%s", (id) => {
  const call = CALLS[id]!;
  async function stands(): Promise<{ readonly hands: () => number; readonly begun: () => boolean }> {
    const { Calling } = await import("../look/calling.ts"); let hands = 0, begun = false;
    const arms = { draw: (all: readonly unknown[]) => { hands = all.length; }, size: () => undefined, dispose: () => undefined } as unknown as Arms;
    const how = { calm: false, pace: () => 1, there: () => undefined, told: false, begins: () => { begun = true; }, paint: () => "box-0", out: () => undefined } satisfies How;
    const it = new Calling(layerOf as unknown as HTMLElement, () => arms, call, "box-0", how), { box: at, inside } = fitted(box, call.desk);
    it.lies(5, at, inside, call.desk, { id: "box:0", picture: "box-0" }); return { hands: () => hands, begun: () => begun };
  }
  it("her hands are there though none of its pictures is, and it begins without them", async () => {
    here = () => false; const page = await stands(); await goes(50);
    expect(page.hands()).toBe(5); await goes(4000); expect(page.begun()).toBe(true);
  });
  it("each picture that is there is seen, whatever the others do", async () => {
    here = () => true; await stands(); await goes(4000); const seen = call.pictures("box-0").filter((name) => drawn.includes(imageOf(name) as Drawn));
    for (const one of seen) { frames = []; drawn.length = 0; images.clear(); here = (name) => name === one; await stands(); await goes(1500); expect(drawn.includes(imageOf(one) as Drawn), one).toBe(true); }
  });
});

it("her body waits for no other picture, not even for one of her own", async () => {
  const { FLANK } = await import("../look/flank.ts"), { makeHer } = await import("../look/her.ts"); here = (name) => name === FLANK.picture;
  let stood = false; void makeHer(layerOf as unknown as HTMLElement, { still: false }).then(() => { stood = true; }); await goes(400); expect(stood).toBe(true);
});

// Regression (2026-12-24): the arm nearest to a place was chosen while she still sailed in from the chart, small and far to the left, and so it was always the one at her head.
it("the arm that works is the one nearest to its place where she lies, not where she was on her way there", async () => {
  const { FLANK, SITS } = await import("../look/flank.ts"), { Calling } = await import("../look/calling.ts"), call = CALLS["dinner"]!, { box: at, inside } = fitted(box, call.desk), long = inside.w * at.scale, mid = inside.x * at.scale + at.offset.x;
  const lying = (middle: number, wide: number) => (id: string) => { const [what, i] = id.split(/[:/]/), n = Number(i); return { x: middle + (what === "rib" ? (FLANK.wounds[n]?.x ?? 0) / FLANK.w - 0.5 + SITS.x : 0.14 * (n - 2)) * wide, y: 500, r: 20 }; };
  async function works(sails: boolean): Promise<string[]> {
    let last: readonly { id: string; lit?: number; palm: { x: number; y: number } }[] = []; const arms = { draw: (all: typeof last) => { last = all; }, size: () => undefined, dispose: () => undefined } as unknown as Arms;
    ribs = sails ? lying(160, 0.13 * long) : lying(mid, long); here = () => true;
    const it = new Calling(layerOf as unknown as HTMLElement, () => arms, call, "box-0", { calm: false, pace: () => 1, there: () => undefined, told: false, begins: () => undefined, paint: () => "box-0", out: () => undefined });
    it.lies(5, at, inside, call.desk, { id: "box:0", picture: "box-0" }); await goes(400); ribs = lying(mid, long); await goes(4000);
    const high = Math.min(...last.map((r) => r.palm.y)); return last.filter((r) => r.palm.y === high).map((r) => r.id);
  }
  expect(await works(true)).toEqual(await works(false));
});
