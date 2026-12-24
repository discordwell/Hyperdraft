import { afterEach, expect, it, vi } from "vitest";
import type { Ev, Fight } from "../client/fight/seam.ts";
import { slabs } from "../client/fight/stone.ts";
import { step } from "../fight/engine.ts";
import { board, K } from "./board.ts";

vi.mock("../look/softly.ts", async (original) => ({ ...(await original<object>()), seen: () => ({ width: 800, height: 230 }) }));
vi.mock("../look/art.ts", async (original) => ({ ...(await original<object>()), picture: async () => ({ naturalWidth: 400, naturalHeight: 230, width: 400, height: 230 }) }));
const { BLOCK, Gates, HALF, numberOnPiece, seatIn, SEEDS, WALL } = await import("../client/fight/gates.ts"), { Blocks } = await import("../client/fight/blocks.ts"), { rules } = await import("../client/fight/rules.ts"), { lasts, play } = await import("../client/fight/play.ts");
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

it("in pieces the number of Absolute stands on the lit block, and touches no number of a shutter", () => {
  for (const [page, phone] of [[{ w: 1728, bar: 55, k: 1 }, false], [{ w: 844, bar: 38, k: 844 / 1728 }, true]] as const) for (let gone = 0; gone < 5; gone++) for (const many of [1, 2, 3, 4, 5]) {
    const v = board({ hand: ["palm"], foes: ["everythingInItsPlace", ...Array.from({ length: many }, () => "station")] }) as unknown as Fight, { x, how } = numberOnPiece(v, { many: 5, gone, of: 51, left: 30 }, page, phone), one = page.w / 5;
    // Two figures of it, half their breadth to each side; a shutter's number is no broader.
    const half = 0.6 * 43 * 1.5 * how * page.k, said = 0.6 * 43 * 0.8 * page.k; expect(x - half).toBeGreaterThan(gone * one - 2); expect(x + half).toBeLessThan((gone + 1) * one + 2);
    for (const f of v.foes.filter((q) => q.kind === "station")) expect(Math.abs(seatIn(f, page)!.x - x)).toBeGreaterThan(half + said);
  }
});

it("where another ship lies behind it no door opens for the last one, the page waits less for it, and on Hard it says what is so on Hard", () => {
  const last = { hand: ["palm"], foes: [{ kind: "sentence", hull: 1 }], city: 3, lights: 3, hard: true } as const, one = { ...board(last), act: 3, rank: "boss" as const }, two = { ...one, follows: true as const };
  const ends = [one, two].map((s) => step(K, s, "end")); expect(ends.map((e) => e.state.over)).toEqual(["won", "won"]);
  expect(ends.map((e) => (e.events as unknown as readonly Ev[]).filter((q) => q.t === "won").map((q) => q.next))).toEqual([[undefined], [true]]);
  const long = () => 2000, [alone, followed] = ends.map((e) => lasts(e.events as unknown as readonly Ev[], false, long)) as [number, number]; expect(followed).toBeLessThan(alone - 2000);
  expect(ends.map((e) => play(e.events as unknown as readonly Ev[], null).last)).toEqual([true, false]);
  const done = (s: typeof one) => ({ ...s, foes: [] }) as unknown as Fight; expect([one, two].map((s) => rules.over(done(s)))).toEqual(["in", "next"]);
  const says = (s: object) => rules.means(s as Fight, (s as Fight).foes[0]!, "never"); expect(says(one)).toMatch(/and again four turns later/); expect(says({ ...one, hard: undefined })).toMatch(/twice/);
});

it("Sentence says for how long its blocks fall, those that had come loose with them: until then they are drawn, whoever draws them", async () => {
  const drawn: string[] = [], g = new Proxy({} as CanvasRenderingContext2D, { set: () => true, get: (_, k) => (k === "canvas" ? { width: 1728, height: 934 } : () => { drawn.push(String(k)); }) });
  const wall = new Blocks(() => null), room = { w: 1728, h: 934, bar: 55, k: 1, foot: 430 }, sentence = (board({ hand: ["palm"], foes: [{ kind: "sentence", hull: 20 }] }) as unknown as Fight).foes[0]!, loose = Array.from({ length: 11 }, (_, i) => ({ x: 1500, y: 100 + 60 * i, r: 40, lean: 0 }));
  const draws = (now: number): boolean => { drawn.length = 0; wall.draw(g, undefined, null, room, 520, now, false, { alpha: 1, comes: null }); return drawn.includes("drawImage"); };
  expect(wall.lasts).toBe(0);
  wall.breaks(sentence, { x: 700, y: 200 }, room, 10, [], loose); expect(wall.lasts).toBeGreaterThan(2);
  expect([draws(10.1), draws(10 + wall.lasts - 0.05), draws(10 + wall.lasts + 0.05)]).toEqual([true, true, false]);
});
