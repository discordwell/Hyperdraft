import { afterEach, expect, it, vi } from "vitest";
import type { Fight } from "../client/fight/seam.ts";
import { slabs } from "../client/fight/stone.ts";
import { board } from "./board.ts";

vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), picture: async () => ({ naturalWidth: 400, naturalHeight: 230, width: 400, height: 230 }) }));
const { BLOCK, Gates, HALF, seatIn, SEEDS, WALL } = await import("../client/fight/gates.ts"), { Blocks } = await import("../client/fight/blocks.ts");
afterEach(() => vi.unstubAllGlobals());
const page = { w: 1728, bar: 55, k: 1 };

it("Absolute breaks between its shutters and through none of them, and half gone it is open from its upper edge to its lower one", () => {
  const lines = [...slabs([0, WALL.w], WALL.h, SEEDS).flatMap((q) => q.line), ...HALF.map(([x, y]) => [x - WALL.from, y] as const)];
  for (let i = 0; i < 5; i++) { const x = BLOCK.first + i * BLOCK.next - WALL.from; expect(lines.filter(([a, b]) => Math.abs(a - x) < BLOCK.w / 2 && Math.abs(b - BLOCK.y) < BLOCK.h / 2)).toEqual([]); }
  expect(HALF[0]![1]).toBeLessThan(0); expect(HALF.at(-1)![1]).toBeGreaterThan(WALL.h);
});

it("its wall and its shutters are drawn in every picture, from whole to the last light, and it is over", async () => {
  const g: CanvasRenderingContext2D = new Proxy({} as CanvasRenderingContext2D, { set: () => true, get: (_, k) => (k === "canvas" ? { width: 1728, height: 934 } : k === "getTransform" ? () => ({ a: 1 }) : /^create/.test(String(k)) ? () => ({ addColorStop: () => undefined }) : () => { drawn.push(String(k)); }) }), drawn: string[] = [];
  vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => g }) });
  const wall = new Gates(); await Promise.resolve(); await Promise.resolve();
  let v = board({ hand: ["palm"], foes: [{ kind: "everythingInItsPlace", hull: 200 }, "station", "station"] }) as unknown as Fight, now = 0; const shakes: number[] = [];
  const draws = (seconds: number): number => { let n = 0; for (const end = now + seconds; now < end; ) { now += 0.05; drawn.length = 0; const by = wall.draw(g, v, page, now, 0.05, false, { there: true, alpha: 1, at: (id) => seatIn(v.foes.find((f) => f.id === id)!, page)!, caught: () => false, pieces: null, rams: () => false, out: () => false, beams: v.foes.filter((f) => f.kind === "station").map((f) => ({ id: f.id, to: { x: 700, y: 500 }, bay: { x: 700, wide: 120 }, dim: 1 })), jolt: { x: 0, y: 0 }, hangs: null, back: () => 520, her: null }); if (by > 0) shakes.push(by); if (drawn.includes("drawImage")) n++; } return n; };
  expect(draws(1)).toBeGreaterThan(18); const [boss, one] = v.foes as Fight["foes"];
  wall.breaks(one!, now); v = { ...v, foes: v.foes.filter((f) => f !== one).map((f) => (f === boss ? { ...f, hull: 90 } : f)) } as Fight; expect(draws(2)).toBeGreaterThan(38); expect(shakes).toEqual([]);
  wall.breaks(v.foes[0]!, now); v = { ...v, foes: v.foes.slice(1) } as Fight; draws(3.4); expect(shakes[0]).toBe(1); expect(shakes.length).toBeGreaterThan(6); draws(4); expect(draws(1)).toBe(0);
});

it("in pieces the wall of Sentence goes column by column, from its ends to the middle, and the number stands on the one at stake", () => {
  const room = { w: 1728, h: 934, bar: 55, k: 1, foot: 430 }, seen: number[] = [];
  for (let gone = 0; gone < 7; gone++) {
    const all = { many: 7, gone, of: 80, left: 50 }, wall = new Blocks(() => all), at = { x: 0, y: 0 }, two = [wall.cell(2 * gone, at, room), wall.cell(2 * gone + 1, at, room)];
    expect(two.map((q) => Math.round(q.x))).toEqual([0, 1].map(() => Math.round(wall.aside(room)))); expect(two[0]!.y).toBeLessThan(two[1]!.y); seen.push(Math.round(wall.aside(room) / wall.piece(room)!));
    // Once it is gone what was said of it is where it was.
    expect(new Blocks(() => ({ ...all, gone: gone + 1, left: 0 })).aside(room)).toBe(wall.aside(room));
  }
  expect(seen).toEqual([-3, 3, -2, 2, -1, 1, 0]); expect(new Blocks(() => null).aside(room)).toBe(0);
});
