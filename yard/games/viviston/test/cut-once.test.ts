// What is painted for her arms in a fight (look/high-arms.ts, look/grips.ts), and as it is lost (look/limbs.ts).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Spot } from "../client/fight/arms-types.ts";

vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }), calm: () => true, her: () => ({ place: (id: string) => ({ x: id === "rib:0" ? 900 : 400, y: 300 }), coming: () => false }) }));
vi.mock("../look/jib.ts", async (original) => ({ ...(await original<object>()), jib: (g: unknown, _d: number, arm: { readonly line: readonly Spot[]; readonly from: number }, from = 0, to = arm.line.length - 1) => { if (to - from >= 1) laid.push({ g, from: arm.line[from]!.y, to: arm.line[to]!.y, out: arm.line.slice(Math.max(from, arm.from), to + 1) }); } }));
vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), picture: async (name: string) => painted(name) }));
const all = new Map<string, object>(), painted = (name: string): object => { const had = all.get(name) ?? { width: 40, height: 60, naturalWidth: 40, naturalHeight: 60 }; all.set(name, had); return had; };
/** Every piece of an arm that was drawn: on which sheet, and how high it begins and ends. */
const laid: { readonly g: unknown; readonly from: number; readonly to: number; /** Every step of it, from where it is outside of her. */ readonly out: readonly Spot[] }[] = [];
/** Each tint that was asked for on any sheet. */
const tints: string[] = [];
const canvas = (): object => {
  const it = { width: 40, height: 60, closest: () => null, cloneNode: () => canvas(), getContext: () => g };
  const g: unknown = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : () => ({ addColorStop: () => undefined })), set: (_, k, to) => { if (k === "filter") tints.push(String(to)); return true; } });
  return it;
};

beforeEach(() => { vi.stubGlobal("Path2D", function () { return new Proxy({}, { get: () => () => undefined }); }); });
afterEach(() => vi.unstubAllGlobals());

// Regression (2026-12-24): each hand she grew herself was cut anew for every fight, and what was made of it was kept for good: two pictures more for each of them with every fight on one page.
it("a second fight paints none of her hands again", async () => {
  let made = 0;
  vi.stubGlobal("document", { createElement: () => { made++; return canvas(); } });
  const { armsOn } = await import("../look/high-arms.ts"), { inHands } = await import("../look/parts.ts"), behind = canvas() as HTMLCanvasElement, front = canvas() as HTMLCanvasElement;
  const fight = async (): Promise<number> => { const before = made, arms = await armsOn(behind, front); for (const part of inHands()) arms.spans!(part, 30, 40, 200); await new Promise((r) => setTimeout(r, 0)); return made - before; };
  expect(await fight(), "each is painted once").toBeGreaterThan(inHands().length);
  expect(await fight()).toBe(0);
});

// Regression (2026-12-24): where the page turned before the fight had let her hands go, their names stood on the last page and no arm did.
it("her arms are on the last page, though the fight had not let go of them when it turned", async () => {
  const frames: ((t: number) => void)[] = [], floats = [{ part: null, at: { x: 0, y: 0.2 }, way: 3, other: false, size: 1 }], paints = async (): Promise<void> => { for (let i = 0; i < 5; i++) { await new Promise((r) => setImmediate(r)); for (const f of frames.splice(0)) f(1000 + i); } };
  for (const [name, is] of Object.entries({ document: { createElement: () => Object.assign(canvas(), { dataset: {}, style: {}, closest: () => null, append: () => undefined, remove: () => undefined }) }, innerWidth: 1728, innerHeight: 934, devicePixelRatio: 1, setTimeout: () => 0, requestAnimationFrame: (f: (t: number) => void) => frames.push(f), cancelAnimationFrame: () => undefined })) vi.stubGlobal(name, is);
  const { leaving, limbsNow } = await import("../look/limbs.ts"), before = leaving(false, () => floats); await paints(); expect(before.stands(), "the fight draws them until then").toBe(false);
  const last = limbsNow(false); last.tell(floats); await paints(); expect(last.stands()).toBe(true);
});
