// Without a graphics card Appeal was drawn three times a second, and the page did not answer one reader for minutes (four readers, 2026-12-27): his white ships were greyed and lined anew for every picture, each over the whole page,
// and behind every painted ship the one of the look before was drawn too, as faint as 1 in 200.
import { afterEach, expect, it, vi } from "vitest";
import type { Hull, Hulls } from "../client/fight/hulls-types.ts";
import { createCovers } from "../ship-painted/covers.ts";
import { createHulls } from "../ship-painted/hulls.ts";
import type { Shield } from "../ship-painted/shield.ts";

/** Every picture drawn through a filter: on the page itself, or on a sheet that is kept. */
let through: ("page" | "sheet")[] = [];
function canvas(is: "page" | "sheet"): HTMLCanvasElement {
  const own: Record<string, unknown> = { filter: "none" }, g: object = new Proxy(own, { set: (_, k, v) => { own[String(k)] = v; return true; }, get: (_, k) => (k in own ? own[String(k)] : k === "canvas" ? it : k === "getTransform" ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) : k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : k === "drawImage" ? () => { if (/drop-shadow/.test(String(own["filter"]))) through.push(is); } : () => ({ addColorStop: () => undefined })) });
  const it = { width: 1500, height: 800, dataset: {}, style: {}, getContext: () => g } as unknown as HTMLCanvasElement; return it;
}
vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), picture: async () => ({ width: 600, height: 240, naturalWidth: 600, naturalHeight: 240 }) }));
afterEach(() => vi.unstubAllGlobals());

const at = { x: 500, y: 200 }, ship: Hull = { id: "f1", kind: "picket", wreck: false, at, r: 80, lean: 0, number: at, hurt: 0, gripped: 0, hands: [], aims: null, shake: 0, lit: 0, alpha: 1 };

it("a white ship that hangs there is greyed and lined once, and never on the page itself", async () => {
  vi.stubGlobal("document", { createElement: () => canvas("sheet") }); const { corvettesOn } = await import("../look/corvettes.ts"), ships = await corvettesOn(canvas("page"), { draw: () => undefined, size: () => undefined } as unknown as Hulls, ["picket"]);
  ships.size(1500, 800, 1); let now = 1; const draws = (white: Partial<Hull> = {}, n = 60): void => { for (let i = 0; i < n; i++) ships.draw([{ ...ship, white: true, ...white }], (now += 1 / 60), false); };
  await vi.waitFor(() => { draws({}, 1); expect(through.length).toBeGreaterThan(0); }); draws(); through = []; draws(); expect(through).toEqual([]);
  // Pointed at it is brighter: that is another sheet, and one.
  draws({ lit: 1 }); const once = through.length; expect(once).toBeGreaterThan(0); draws({ lit: 1 }); expect(through.length).toBe(once); expect(through).not.toContain("page");
});

const shield = (alpha: number): Shield => ({ id: "f1", whose: "melk", field: { deep: new Float32Array(1), unit: 1, box: [0, 0, 1, 1] }, at, R: 80, turn: 0, touches: [], pressed: 0, pressing: 0, blows: [], out: null, alpha, seed: 0.3 }) as unknown as Shield;
type Made = { readonly size: (w: number, h: number, dpr: number) => void; readonly ready: () => Promise<unknown>; readonly draws: (alpha: number, now: number) => void };
it.each([["ships", (c: HTMLCanvasElement): Made => { const all = createHulls(c); return { size: all.size, ready: () => all.ready(["picket"]), draws: (alpha: number, now: number) => all.draw([{ ...ship, alpha }], now, false) }; }], ["shields", (c: HTMLCanvasElement): Made => { const all = createCovers(c); return { size: all.size, ready: async () => undefined, draws: (alpha: number, now: number) => all.draw([shield(alpha)], now, false) }; }]] as const)("the graphics card is left alone where nothing of the %s is seen", async (_, make) => {
  let work = 0; const does: Record<string, unknown> = { clear: () => { work++; }, drawElements: () => { work++; }, getParameter: () => [0, 0, 1, 1], getShaderParameter: () => true, getProgramParameter: () => true };
  const card = new Proxy({}, { get: (_t, k) => does[String(k)] ?? (/^[A-Z]/.test(String(k)) ? k : String(k).startsWith("create") ? () => ({}) : () => null) });
  vi.stubGlobal("fetch", async () => ({ ok: true, blob: async () => ({}) })); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("location", { search: "?pace=1" }); vi.stubGlobal("createImageBitmap", async () => ({ width: 8, height: 8, close: () => undefined })); vi.stubGlobal("document", { createElement: () => canvas("sheet") });
  const { size, ready, draws } = make({ width: 1, height: 1, getContext: () => card } as unknown as HTMLCanvasElement); size(400, 300, 1); await ready();
  for (let i = 0; i < 5; i++) draws(0.005, i / 60); work = 0; for (let i = 5; i < 30; i++) draws(0.005, i / 60); expect(work).toBe(0);
  draws(1, 0.6); expect(work).toBeGreaterThan(1); /* and what was there is wiped away once */ draws(0.005, 0.62); work = 0; draws(0.005, 0.64); expect(work).toBe(0);
});
