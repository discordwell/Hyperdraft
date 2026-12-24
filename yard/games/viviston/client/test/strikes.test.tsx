// A painted ship that strikes: its point goes in where the wound opens (2026-12-24).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BITES } from "../../look/moves.ts";
import type { Hull, Hulls } from "../fight/hulls-types.ts";

vi.mock("../../look/art.ts", async (original) => {
  const picture = (name: string): Promise<object> => Promise.resolve({ width: 60, height: 40, name });
  return { ...(await original<object>()), picture, pictureFirst: picture };
});
/** Answers to every name and every call, and draws nothing. */
function canvas(): HTMLCanvasElement {
  const g = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : () => ({ addColorStop: () => undefined })), set: () => true });
  return { width: 1, height: 1, dataset: {}, style: {}, getContext: () => g } as unknown as HTMLCanvasElement;
}
beforeEach(() => { vi.stubGlobal("document", { createElement: canvas, addEventListener: () => undefined, hidden: false }); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("Path2D", function () { return new Proxy({}, { get: () => () => undefined }); }); });
afterEach(() => vi.unstubAllGlobals());

it("is as large when it flies past the next one as in its place, so its point ends in the wound and not beside it", async () => {
  const { corvettesOn } = await import("../../look/corvettes.ts"), none = { draw: () => undefined, gun: () => null } as unknown as Hulls, all = await corvettesOn(canvas(), none, ["picket"]);
  const ship = (id: string, x: number, more: Partial<Hull> = {}): Hull => ({ id, kind: "picket", wreck: false, at: { x, y: 200 }, r: 70, lean: 0, number: { x, y: 200 }, hurt: 0, gripped: 0, hands: [], aims: null, shake: 0, lit: 0, alpha: 1, ...more });
  let now = 1; const runs = (hulls: readonly Hull[]): number => { for (let i = 0; i < 60; i++) all.draw(hulls, (now += 1 / 60), false); const gun = all.gun("f1")!, { at } = hulls[0]!; return Math.hypot(gun.x - at.x, gun.y - at.y); };
  const rests = runs([ship("f1", 700), ship("f2", 1200)]), to = { x: 900, y: 600 };
  // On its way it is close before the other one: there is no room between them.
  expect(runs([ship("f1", 1100, { free: 20, blow: { t: 0.1, p: BITES.pose(0.1), to, rows: [{ to, t: 0.1 }] } }), ship("f2", 1200)])).toBeCloseTo(rests, 0);
  expect(runs([ship("f1", 1100, { free: 20 }), ship("f2", 1200)]), "it makes room when it stands there").toBeLessThan(0.9 * rests);
});
