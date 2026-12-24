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
const spot = { x: 700, y: 500, r: 20 }, layerOf = { append: () => undefined, prepend: () => undefined, style: {}, dataset: {} };
vi.mock("../client/her-layer.tsx", () => ({ bear: () => undefined, calm: () => false, her: () => ({ grown: () => 1, coming: () => false, place: () => spot, under: () => ({ y: 500 }) }), placeOf: () => spot, under: () => ({ hold: layerOf, her: layerOf, front: layerOf }) }));

type Drawn = { readonly width: number };
const drawn: Drawn[] = [];
function canvas(): { width: number; height: number; dataset: Record<string, string>; style: Record<string, string>; remove: () => void; getContext: () => object } {
  const g = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : k === "drawImage" ? (im: Drawn | undefined) => { if (im === undefined) throw new Error("a picture that is not here was drawn"); drawn.push(im); } : k === "getTransform" ? () => ({ a: 1 }) : () => ({ addColorStop: () => undefined })), set: () => true });
  return { width: 1, height: 1, dataset: {}, style: {}, remove: () => undefined, getContext: () => g };
}
let frames: ((t: number) => void)[] = [], now = 0;
/** So many ms go by, picture by picture of the page. */
async function goes(ms: number): Promise<void> { for (const end = now + ms; now < end;) { now += 50; vi.advanceTimersByTime(50); for (const f of frames.splice(0)) f(now); await Promise.resolve(); await Promise.resolve(); } }

beforeEach(() => {
  frames = []; now = 1000; drawn.length = 0; vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.stubGlobal("document", { createElement: canvas, addEventListener: () => undefined, hidden: false, body: { dataset: {} } }); vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f)); vi.stubGlobal("cancelAnimationFrame", () => undefined); vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("innerWidth", 1440); vi.stubGlobal("innerHeight", 800); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("addEventListener", () => undefined); vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal("Path2D", function () { return new Proxy({}, { get: () => () => undefined }); });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const { CALLS } = await import("../look/calls/index.ts"), { fitted } = await import("../look/calls/call.ts");
const got = boxOf({ w: 1440, h: 800 }, ["desk", "phone"], undefined, true); if (!got.ok) throw new Error(got.reason);
const box = got.box, ABOUT = { box: { id: "box:0", picture: "box-0" }, piece: "loose-jaw", rack: "cubicle:3", first: { picture: "who-tam", head: [0.5, 0.29, 0.34] }, lights: { lit: 12, of: 40, drawn: 7 } } as const;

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
    here = () => false; const page = await stands(); await goes(50);
    expect(page.hands()).toBe(5); await goes(4000); expect(page.begun()).toBe(true);
  });
  it("each picture that is there is seen, whatever the others do", async () => {
    here = () => true; await stands(); await goes(4000); const seen = call.pictures(ABOUT).filter((name) => drawn.includes(imageOf(name) as Drawn));
    for (const one of seen) { frames = []; drawn.length = 0; images.clear(); here = (name) => name === one; await stands(); /* the last piece of a scene comes in after two seconds */ await goes(3000); expect(drawn.includes(imageOf(one) as Drawn), one).toBe(true); }
  });
});

it("her body waits for no other picture, not even for one of her own", async () => {
  const { FLANK } = await import("../look/flank.ts"), { makeHer } = await import("../look/her.ts"); here = (name) => name === FLANK.picture;
  let stood = false; void makeHer(layerOf as unknown as HTMLElement, { still: false }).then(() => { stood = true; }); await goes(400); expect(stood).toBe(true);
});

// Regression (2026-12-24): which arm works was read off where she was as the page opened, on her way there from the map; an arm by her bow reached over the words to somebody at her tail.
it("the arm that works is the one nearest to what has come, by where she comes to lie", async () => {
  const { Calling } = await import("../look/calling.ts"), call = CALLS["armBack"]!, { box: at, inside } = fitted(box, call.desk); here = () => true; let all: readonly { readonly id: string; readonly size: number }[] = [];
  const arms = { draw: (now: typeof all) => { all = now; }, size: () => undefined, dispose: () => undefined } as unknown as Arms, how = { calm: false, pace: () => 1, there: () => undefined, told: false, begins: () => undefined, paint: () => "box-0", out: () => undefined } satisfies How;
  new Calling(layerOf as unknown as HTMLElement, () => arms, call, ABOUT, how).lies(5, at, inside, call.desk, ABOUT); await goes(900);
  expect(all.toSorted((a, b) => b.size - a.size)[0]?.id).toBe("call2");
});

// Asked for so, 2026-12-24: the city there gets its lights as the arm draws the mirrors taut. The map lit the same six a second time, for the bar still had the old number when the page went.
it("what an answer lights in the city is lit once: the bar has counted it when the answer is given", async () => {
  const { Calling } = await import("../look/calling.ts"), { burns } = await import("../look/city/burns.ts"), call = CALLS["usherLast"]!, { box: at, inside } = fitted(box, call.desk); here = () => true; let given: number | null = null;
  const arms = { draw: () => undefined, size: () => undefined, dispose: () => undefined } as unknown as Arms, how = { calm: false, pace: () => 1, there: () => undefined, told: false, begins: () => undefined, paint: () => "box-0", out: () => undefined } satisfies How;
  const it = new Calling(layerOf as unknown as HTMLElement, () => arms, call, ABOUT, how); it.lies(5, at, inside, call.desk, ABOUT); burns.set(ABOUT.lights.lit); await goes(3000); expect(burns.goal()).toBe(12);
  expect(it.does("row", null, () => { given = burns.goal(); })).toBe(true); await goes(4000); expect(given).toBe(18);
});
