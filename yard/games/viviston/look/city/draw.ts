// Viviston as it is drawn, at whatever size: every light a point of its own, on the branches the city has grown from its heart. Near by there are windows round each;
// from far off a whole quarter is one warm light: those are the lights that are counted, and they can be.
import { HIGH, LIGHTS } from "../../client/city-lights.ts";
import { dealt } from "../../client/shapes.ts";
import type { Nearness } from "../../client/berths.ts";
import { GREAT, HARBOUR } from "./order.ts";

/** In a city 1000 wide. `bears`: how many lights hang on this one, which is how thick its branch is. */
export type Light = { readonly x: number; readonly y: number; readonly bright: number; readonly quarter: number; readonly on: Light | null; bears: number };
let read: readonly Light[] | null = null;
export function lights(): readonly Light[] {
  if (read !== null) return read;
  const all: Light[] = [], n = (at: number, long: number): number => parseInt(LIGHTS.slice(at, at + long), 36);
  for (let i = 0; i < LIGHTS.length; i += 9) all.push({ x: n(i, 2), y: n(i + 2, 2), bright: n(i + 4, 1) / 35, quarter: n(i + 5, 2), on: i === 0 ? null : all[n(i + 7, 2)]!, bears: 1 });
  for (let i = all.length - 1; i > 0; i--) { const one = all[i]!; if (one.on !== null) one.on.bears += one.bears; }
  return (read = all);
}
/** How high it is for its width. */
export const CITY = HIGH / 1000;

const mid = (a: Light, b: Light): readonly [number, number] => [(a.x + b.x) / 2, (a.y + b.y) / 2];
/** The branch from the light before this one to this one, round in its joints. */
function branch(c: CanvasRenderingContext2D, one: Light): void {
  const { on } = one;
  if (on === null) return;
  c.beginPath();
  c.moveTo(one.x, one.y);
  if (on.on === null) c.lineTo(on.x, on.y);
  else c.quadraticCurveTo(on.x, on.y, ...mid(on, on.on));
  c.stroke();
}
const thick = (one: Light): number => 0.9 + 0.62 * Math.sqrt(one.bears);

const WARM = ["#ffe3b4", "#ffe3b4", "#ffd89c", "#fff3de", "#ffbf78", "#fff3de", "#cfeedd"] as const;
/** Something round and soft, drawn once and then only put down: a light's glow, and the flesh of the city. */
function soft(ink: string, stops: readonly (readonly [number, number])[]): () => HTMLCanvasElement {
  let made: HTMLCanvasElement | null = null;
  return () => {
    if (made !== null) return made;
    const el = Object.assign(document.createElement("canvas"), { width: 64, height: 64 }), c = el.getContext("2d")!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, a] of stops) g.addColorStop(at, `rgba(${ink},${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    return (made = el);
  };
}
const glows = soft("255,214,150", [[0, 0.9], [0.12, 0.42], [0.36, 0.11], [1, 0]]), flesh = soft("30,43,49", [[0, 0.5], [0.5, 0.3], [1, 0]]), warms = soft("255,184,118", [[0, 0.05], [0.5, 0.024], [1, 0]]);
/** Flesh round every light: together they are the body of the city. */
const body = (c: CanvasRenderingContext2D, some: readonly Light[], of: HTMLCanvasElement, k: number): void => { for (const one of some) { const r = k * (13 + 1.2 * Math.sqrt(one.bears) + 9 * one.bright); c.drawImage(of, one.x - r, one.y - r * 0.86, r * 2, r * 1.72); } };

/** How far the light of a quarter goes over its lamps, near by: less, and it ended at a straight edge (2026-12-23). */
export const GLOWS = 78;
export type Spot = { readonly x: number; readonly y: number };
let hung: readonly Spot[] | null = null;
/** Where the one light of each quarter hangs, seen from far off: on the brightest of its lights near its middle, and none so near to another that the two would be one. */
export function lamps(of: number): readonly Spot[] {
  if (hung?.length === of) return hung;
  const at = Array.from({ length: of }, (_, q) => {
    const all = quarterOf(q), x = all.reduce((sum, l) => sum + l.x, 0) / all.length, y = all.reduce((sum, l) => sum + l.y, 0) / all.length;
    const best = all.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) - 40 * b.bright < Math.hypot(a.x - x, a.y - y) - 40 * a.bright ? b : a));
    return { x: best.x, y: best.y };
  });
  for (let turn = 0; turn < 40; turn++) for (const a of at) for (const b of at) {
    const [dx, dy] = [b.x - a.x, b.y - a.y], d = Math.hypot(dx, dy);
    if (a === b || d >= APART || d === 0) continue;
    const by = (APART - d) / d / 4;
    a.x -= dx * by; a.y -= dy * by; b.x += dx * by; b.y += dy * by;
  }
  return (hung = at);
}
const APART = 62;
export type Sheet = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export const quarterOf = (q: number): readonly Light[] => lights().filter((l) => l.quarter === q);
export const round = (of: readonly Spot[], by: number): Sheet => {
  const xs = of.map((l) => l.x), ys = of.map((l) => l.y), x = Math.min(...xs) - by, y = Math.min(...ys) - by;
  return { x, y, w: Math.max(...xs) + by - x, h: Math.max(...ys) + by - y };
};

/** One window near a light, square and small. */
function windows(c: CanvasRenderingContext2D, one: Light, r: () => number, size: number): void {
  const a = r() * 6.3, far = 1.5 + 13 * r() ** 0.8;
  c.fillRect(one.x + Math.cos(a) * far, one.y + Math.sin(a) * far * 0.85, size, size);
}

/** The city as it is without its mirrors: what it has grown, and near by here and there a lamp of its own. The farther off it is, the less of it can be seen by daylight: with few lights left the picture is dark. */
export function dark(c: CanvasRenderingContext2D, some: readonly Light[], s: number, near: Nearness): void {
  const [flat, spreads, ink, shines] = { near: [1, 1.25, "#141d21", "#5c737614"], middle: [0.8, 1.6, "#1b272d", "#5c737630"], far: [0.62, 2, "#1f2d33", "#5c737638"] }[near] as [number, number, string, string];
  c.globalAlpha = flat;
  body(c, some, flesh(), spreads);
  c.globalAlpha = 1;
  c.lineCap = "round";
  for (const [stroke, more, up] of [["#0a101399", 1.6, 0], [ink, 0, 0], [shines, -0.6, -0.24]] as const) {
    c.strokeStyle = stroke;
    for (const one of some) { const wide = more > 0 ? thick(one) + more : more === 0 ? thick(one) : thick(one) * (1 + more); c.lineWidth = Math.max(0.34 / s, wide); c.save(); c.translate(0, up * thick(one)); branch(c, one); c.restore(); }
  }
  // Windows, some of them with a light of their own.
  const r = dealt("windows");
  for (const one of near === "near" ? some : []) for (let i = 7; i > 0; i--) {
    c.fillStyle = r() < 0.04 ? "#d99a5a55" : r() < 0.5 ? "#8fa9b226" : "#8fa9b212";
    windows(c, one, r, 0.9);
  }
}
/** One quarter with its mirror on it, and near by (`panes`) with windows round every lamp. `strong`: how much of its light each of its lamps has, 0 to 1. */
export function lit(c: CanvasRenderingContext2D, some: readonly Light[], s: number, strong: (one: Light) => number = () => 1, panes = true): void {
  const r = dealt(`quarter${some[0]?.quarter ?? 0}`);
  c.globalCompositeOperation = "lighter";
  // What it shines on: the flesh of the quarter is warm with it.
  for (const one of some) { c.globalAlpha = strong(one); body(c, [one], warms(), 1.35); }
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,206,150,.16)";
  for (const one of some) { c.globalAlpha = strong(one); c.lineWidth = Math.max(0.3 / s, thick(one) * 0.5); branch(c, one); }
  for (const one of some) {
    const k = strong(one), big = 0.5 + 1.1 * one.bright ** 1.8, wide = 6 * Math.max(big, 0.9 / s);
    c.globalAlpha = k * (0.35 + 0.6 * one.bright);
    c.drawImage(glows(), one.x - wide, one.y - wide, wide * 2, wide * 2);
    c.globalAlpha = k;
    c.fillStyle = WARM[Math.floor(r() * WARM.length)]!;
    c.beginPath();
    c.arc(one.x, one.y, Math.max(0.45 / s, big), 0, 7);
    c.fill();
    // Each stands where it stands, however much of its light it has.
    if (panes) for (let i = 13; i > 0; i--) { c.globalAlpha = k * (0.25 + 0.7 * r() ** 2); windows(c, one, r, 0.7 + 0.5 * r()); }
    c.globalAlpha = 1;
  }
}
/** The lamps beyond the quarters that are `lit` which still have some of their light, less and less of it the farther they are: so the light has no edge (asked for so, 2026-12-23). Not far, or a city with few lights left looks full: few are to look few (asked for so, 2026-12-24). */
export function beyond(lit: (q: number) => boolean): ReadonlyMap<Light, number> {
  const on = lights().filter((l) => lit(l.quarter)), all = new Map<Light, number>();
  for (const one of lights()) { if (lit(one.quarter)) continue; let far = RUNS; for (const l of on) far = Math.min(far, Math.hypot(l.x - one.x, l.y - one.y)); if (far < RUNS) all.set(one, (1 - far / RUNS) ** 1.6); }
  return all;
}
const RUNS = 30;
export const disc = (c: CanvasRenderingContext2D, { x, y }: Spot, r: number, ink: string): void => { c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
/** From far off: what a quarter's one light shines on. `strong`: how much of that each of its small ones has, 0 to 1. */
function shone(c: CanvasRenderingContext2D, some: readonly Light[], strong: (one: Light) => number = () => 1): void {
  c.globalCompositeOperation = "lighter";
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,206,150,.3)";
  for (const one of some) { const k = strong(one); if (k <= 0) continue; c.globalAlpha = k; body(c, [one], warms(), 2.2); c.lineWidth = Math.max(2.4, thick(one)); branch(c, one); }
  c.globalAlpha = 1;
}
let ranked: readonly ReadonlyMap<Light, number>[] | null = null;
/** How near each light of a quarter is to its lamp, for those in it: 0 the farthest, 1 the nearest. In that order they go dark. */
export const nearIn = (q: number, of: number): ReadonlyMap<Light, number> => (ranked ??= lamps(of).map((at, k) => { const all = quarterOf(k).map((l) => [l, Math.hypot(l.x - at.x, l.y - at.y)] as const).sort((a, b) => b[1] - a[1]); return new Map(all.map(([l], i) => [l, i / Math.max(1, all.length - 1)])); }))[q]!;
/** How large that light itself is: its glow, its rim, its middle, and none ever smaller than can be seen. The nearer the city, the less it stands for all of its quarter. */
const LAMPS = { far: [[74, 5.4], [12.5, 1.25], [7.5, 0.75]], middle: [[50, 5.4], [8, 1.25], [4.6, 0.75]], near: [[36, 5.4], [4.6, 1.25], [2.6, 0.75]] } as const;
/** `px`: pixels for each unit of the city. `strong`: 0 is out, and over 1 it throws its light farther. No two are quite as large; the great ones can be told from the others. */
export function lamp(c: CanvasRenderingContext2D, q: number, at: Spot, px: number, near: Nearness, strong = 1): void {
  if (strong <= 0) return;
  const big = q === HARBOUR ? 1.5 : GREAT.has(q) ? 1.28 : 0.84 + 0.3 * dealt(`lamp ${q}`)(), [glow, rim, middle] = LAMPS[near].map(([wide, least]) => Math.max(wide, least / px) * big) as [number, number, number], far = glow * (1 + 0.85 * Math.max(0, strong - 1));
  c.globalAlpha = Math.min(1, strong);
  c.globalCompositeOperation = "source-over";
  c.drawImage(glows(), at.x - far, at.y - far, far * 2, far * 2);
  disc(c, at, rim, "#ffd796");
  disc(c, at, middle, "#fff6e2");
  c.globalAlpha = 1;
}
/** What of a quarter is lit but its one great light: from far off what that one shines on, nearer all the small ones, and near by their windows. */
export const burning = (c: CanvasRenderingContext2D, q: number, px: number, near: Nearness, strong?: (one: Light) => number): void => (near === "far" ? shone(c, quarterOf(q), strong) : lit(c, quarterOf(q), px, strong, near === "near"));
/** A light on its way to a quarter, from its place on her: `t` of the way, 0 to 1. It rises straight out of her, bends over and falls in, faster and faster, with the way it came still glowing behind it. */
export function flies(c: CanvasRenderingContext2D, from: Spot, to: Spot, t: number, px: number): void {
  const [dx, dy] = [to.x - from.x, to.y - from.y], up = 120 + 0.12 * Math.hypot(dx, dy), core = Math.max(5, 2.6 / px), glow = Math.max(54, 26 / px);
  const at = (u: number): Spot => { const e = u ** 1.6, r = 1 - e, [a, b, d, f] = [r * r * r, 3 * r * r * e, 3 * r * e * e, e * e * e]; return { x: a * from.x + b * from.x + d * (to.x - dx * 0.12) + f * to.x, y: a * from.y + b * (from.y - up) + d * (Math.min(from.y, to.y) - up) + f * to.y }; };
  c.globalCompositeOperation = "source-over";
  for (let i = TAIL; i >= 0; i--) {
    const u = t - (i * 0.264) / TAIL; if (u <= 0) continue;
    const p = at(u), left = 1 - i / (TAIL + 1), k = Math.min(1, u / 0.1), wide = i === 0 ? glow : glow * 0.4 * left;
    c.globalAlpha = k * (i === 0 ? 1 : 0.5 * left); c.drawImage(glows(), p.x - wide, p.y - wide, wide * 2, wide * 2);
    if (i < 14) { c.globalAlpha = k * left ** 2; disc(c, p, core * (1 - i * 0.062), i === 0 ? "#fff6e2" : "#ffd796"); }
  }
  c.globalAlpha = 1;
}
/** So many small lights are its tail: with fewer it comes apart into beads where it flies far. */
const TAIL = 60;
/** Where a light hangs that has gone out it can still be seen that there was one. */
export const unlit = (c: CanvasRenderingContext2D, at: Spot, px: number, near: Nearness): void => { const k = LAMPS[near][1][0] / LAMPS.far[1][0]; disc(c, at, Math.max(9 * k, 0.9 / px), "#0b1216"); disc(c, at, Math.max(6 * k, 0.55 / px), "#53656c"); };
