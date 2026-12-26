// Viviston, painted, by night: the picture is laid down dark, and each of its forty lights has windows of its own in it, one great one and those round it. Where one is lit the wall beside it can be seen (asked for so, 2026-12-24).
import type { Nearness } from "../../client/berths.ts";
import { dealt } from "../../client/shapes.ts";
import { picture, url } from "../art.ts";
import { type Painting, seen, sharpened, whenSharp } from "../softly.ts";
import { GREAT, HARBOUR } from "./order.ts";
import { inked as drawn } from "../dress.ts";
import { inkBlack, inkFlies, inkHit, inkLamp, inkUnlit } from "./ink-lights.ts";
import { INK_BOXES, INK_WINDOWS } from "./ink-windows.ts";
import { BOXES as OLD_BOXES, SPARKS, WINDOWS } from "./windows.ts";

const BOXES = drawn ? INK_BOXES : OLD_BOXES, OF = drawn ? INK_WINDOWS : WINDOWS, /** The file it is painted in. */ PICTURE = (near: Nearness): string => (drawn ? "city-ink" : `city-${near}`);

/** How high the box is that the city hangs in, for its width. The city is 1000 wide in it and stands in its middle. */
export const CITY = 0.61;
export type Spot = { readonly x: number; readonly y: number };
/** One lit thing of a quarter, in a city 1000 wide: a window, with its half axes and its turn, or a `small` light among the trees. */
export type Light = Spot & { readonly rx: number; readonly ry: number; readonly turn: number; readonly small: boolean };
export type Sheet = Spot & { readonly w: number; readonly h: number };
type G = CanvasRenderingContext2D;

const tall = (near: Nearness): number => (BOXES[near][3] * 1000) / BOXES[near][2], down = (near: Nearness): number => (CITY * 1000 - tall(near)) / 2;
/** How far below the top of its box the city ends, for a city 1 wide. */
export const footOf = (near: Nearness): number => (down(near) + tall(near)) / 1000;
const had = new Map<Nearness, readonly (readonly Light[])[]>();
/** The forty quarters of the city as it is from so far off, by the number of their light; the first of each is its great window. */
export function quarters(near: Nearness): readonly (readonly Light[])[] {
  let all = had.get(near); if (all !== undefined) return all;
  const y0 = down(near), each = (of: readonly number[], n: number): number[][] => Array.from({ length: of.length / n }, (_, i) => of.slice(i * n, i * n + n).map((v) => v / 10));
  all = OF[near].map((of, q) => [...each(of, 5).map(([x, y, rx, ry, turn]) => ({ x: x!, y: y! + y0, rx: rx!, ry: ry!, turn: (turn! * Math.PI) / 18, small: false })), ...each(drawn ? [] : SPARKS[near][q]!, 2).map(([x, y]) => ({ x: x!, y: y! + y0, rx: 0, ry: 0, turn: 0, small: true }))]);
  had.set(near, all); return all;
}
/** The great window of a light. */
export const lampOf = (near: Nearness, q: number): Light => quarters(near)[q]![0]!;
/** So far the glow of a light goes. */
export const GLOWS = 78;
/** What of the page a quarter can shine on. */
export function sheetOf(near: Nearness, q: number): Sheet {
  const of = quarters(near)[q]!, wide = (l: Light): number => Math.max(GLOWS, l.rx * 2.2), x = Math.min(...of.map((l) => l.x - wide(l))), y = Math.min(...of.map((l) => l.y - wide(l)));
  return { x, y, w: Math.max(...of.map((l) => l.x + wide(l))) - x, h: Math.max(...of.map((l) => l.y + wide(l))) - y };
}

const there = (near: Nearness): Painting | null => seen(url(PICTURE(near)));
/** Whether its picture is here, and the way to wait for it. */
export const has = (near: Nearness): boolean => there(near) !== null;
export const comes = (near: Nearness): Promise<unknown> => picture(PICTURE(near));
/** Settles when it is to be drawn once more, for it stood softly (`softly.ts`); null: never. */
export const sharper = (near: Nearness): Promise<unknown> | null => { const im = there(near); return im === null ? null : sharpened([im]); };

const canvas = (w: number, h: number): HTMLCanvasElement => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
/** The picture in one ink. */
function inked(c: G, near: Nearness, ink: string): void {
  const im = there(near); if (im === null) return;
  const [x, y, w, h] = BOXES[near], put = (): void => c.drawImage(im, x, y, w, h, 0, down(near), 1000, tall(near));
  c.save(); c.imageSmoothingQuality = "high"; put(); c.globalCompositeOperation = "multiply"; c.fillStyle = ink; c.fillRect(0, 0, 1000, CITY * 1000); c.globalCompositeOperation = "destination-in"; put(); c.restore();
}
/** What is left of its colours by the daylight there is: a shape in the night, cold and hardly to be seen (asked for so, 2026-12-24). */
const NIGHT = { near: "#4a4056", middle: "#504660", far: "#7c6c8c" } as const;
export const dark = (c: G, near: Nearness): void => inked(c, near, drawn ? "#ffffff" : NIGHT[near]);
/** And in the light of its own windows, kept for each size it is seen at. */
const warm = new Map<string, HTMLCanvasElement>();
function warmOf(near: Nearness, k: number): HTMLCanvasElement {
  const key = `${near}${k.toFixed(4)}`, old = warm.get(key); if (old !== undefined) return old;
  const made = canvas(1000 * k, CITY * 1000 * k), c = made.getContext("2d")!; c.setTransform(k, 0, 0, k, 0, 0); inked(c, near, near === "far" ? "#ffc89a" : "#ffb98a");
  warm.set(key, made); whenSharp(there(near)!, () => warm.delete(key)); if (warm.size > 6) warm.delete(warm.keys().next().value!);
  return made;
}

/** Something round and soft, drawn once and then only put down. */
function soft(ink: string, stops: readonly (readonly [number, number])[]): () => HTMLCanvasElement {
  let made: HTMLCanvasElement | null = null;
  return () => {
    if (made !== null) return made;
    made = canvas(64, 64); const c = made.getContext("2d")!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, a] of stops) g.addColorStop(at, `rgba(${ink},${a})`);
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); return made;
  };
}
const glows = soft("255,214,150", [[0, 0.9], [0.12, 0.42], [0.36, 0.11], [1, 0]]), falls = soft("255,255,255", [[0, 1], [0.3, 0.62], [0.62, 0.2], [1, 0]]);
export const disc = (c: G, { x, y }: Spot, r: number, ink: string): void => { c.fillStyle = ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const oval = (c: G, { x, y, turn }: Light, rx: number, ry: number, ink: string | CanvasGradient): void => { c.fillStyle = ink; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, 7); c.fill(); };
const WARM = ["#ffe3b4", "#ffe3b4", "#ffd89c", "#fff3de", "#ffbf78", "#fff3de", "#cfeedd"] as const;

let sheet: HTMLCanvasElement | null = null;
/** A quarter that is theirs: a black square with a pale edge over its great window, or only the edge where it would turn. No smaller than can be seen. */
export function blackened(c: G, q: number, px: number, near: Nearness, whole = true): void {
  if (drawn) return inkBlack(c, lampOf(near, q), px, whole);
  const { x, y } = lampOf(near, q), half = Math.max(2.6 / px, near === "far" ? 27 : 17), edge = Math.max(0.9 / px, 3);
  c.save(); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; if (whole) { c.fillStyle = "#050308"; c.fillRect(x - half, y - half, 2 * half, 2 * half); }
  c.strokeStyle = whole ? "#d9c6cf" : "#ff9384"; c.lineWidth = edge; c.strokeRect(x - half, y - half, 2 * half, 2 * half); c.restore();
}
/** What of a quarter is lit but its great window: the walls and trees it shines on, the windows of its houses, and the small lights. `px`: pixels for each unit of the city. `strong`: how much of its light each of them has, 0 to 1. */
export function burning(c: G, q: number, px: number, near: Nearness, strong: (one: Light) => number = () => 1): void {
  // In ink nothing is lit by them.
  if (drawn) return;
  const of = quarters(near)[q]!, at = sheetOf(near, q), { a: k } = c.getTransform(), r = dealt(`quarter${q}`), [great] = of;
  sheet ??= canvas(1, 1); sheet.width = Math.ceil(at.w * k); sheet.height = Math.ceil(at.h * k); const s = sheet.getContext("2d")!; s.setTransform(k, 0, 0, k, -at.x * k, -at.y * k); s.globalCompositeOperation = "lighter";
  for (const one of of) { const far = one === great ? Math.max(46, one.rx * 2.1) : one.small ? 9 : Math.max(20, one.rx * 3); s.globalAlpha = strong(one) * (one === great ? 0.8 : one.small ? 0.3 : 0.55); s.drawImage(falls(), one.x - far, one.y - far, far * 2, far * 2); }
  s.globalAlpha = 1; s.globalCompositeOperation = "source-in"; s.drawImage(warmOf(near, k), 0, 0, 1000, CITY * 1000);
  c.drawImage(sheet, at.x, at.y, sheet.width / k, sheet.height / k);
  for (const one of of) {
    const g = strong(one), ink = WARM[Math.floor(r() * WARM.length)]!, big = 0.55 + 0.5 * r(); if (one === great || g <= 0) continue;
    const wide = one.small ? 5 * big : one.rx * 2.6; c.globalAlpha = g * (one.small ? 0.7 : 0.5); c.drawImage(glows(), one.x - wide, one.y - wide, wide * 2, wide * 2);
    c.globalAlpha = g * (one.small ? 0.9 : 0.94); if (one.small) disc(c, one, Math.max(0.42 / px, big), ink); else if (one.rx * px > ROOM) room(c, one); else oval(c, one, Math.max(0.5 / px, one.rx), Math.max(0.45 / px, one.ry), ink);
  }
  c.globalAlpha = 1;
}
/** How large the light of a great window is, however small the window: its glow, its rim, its middle, and none ever smaller than can be seen. The nearer the city, the less it stands for all of its quarter. */
const LAMPS = { far: [[74, 5.4], [12.5, 1.25], [7.5, 0.75]], middle: [[50, 5.4], [8, 1.25], [4.6, 0.75]], near: [[36, 5.4], [4.6, 1.25], [2.6, 0.75]] } as const;
/** From so wide on, in pixels of the page, a window is a room one looks into: its light stands low in it. */
const ROOM = 5.5;
function room(c: G, at: Light): void {
  c.save(); c.translate(at.x, at.y); c.rotate(at.turn); c.scale(at.rx, at.ry); const g = c.createRadialGradient(0, 0.3, 0, 0, 0.1, 1.05);
  for (const [to, ink] of [[0, "#fff6e2"], [0.26, "#ffe6b4"], [0.6, "#f7bb70"], [1, "#c97c45"]] as const) g.addColorStop(to, ink);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
}
/** `px`: pixels for each unit of the city. `strong`: 0 is out, and over 1 it throws its light farther. No two are quite as large; the great ones can be told from the others. */
export function lamp(c: G, q: number, px: number, near: Nearness, strong = 1): void {
  if (strong <= 0) return; if (drawn) return inkLamp(c, lampOf(near, q), px, strong);
  if (q === HARBOUR && near !== "far") return gate(c, near, strong);
  const at = lampOf(near, q), big = q === HARBOUR ? 1.5 : GREAT.has(q) ? 1.28 : 0.84 + 0.3 * dealt(`lamp ${q}`)(), [glow, rim, middle] = LAMPS[near].map(([wide, least]) => Math.max(wide, least / px) * big) as [number, number, number];
  const [rx, ry] = near === "far" ? [rim, rim * 0.8] : [Math.max(rim, at.rx), Math.max(rim * 0.72, at.ry)], far = Math.max(glow, rx * 2.4) * (1 + 0.85 * Math.max(0, strong - 1));
  c.globalAlpha = Math.min(1, strong); c.globalCompositeOperation = "source-over"; c.drawImage(glows(), at.x - far, at.y - far, far * 2, far * 2);
  if (near !== "far" && at.rx * px > ROOM) room(c, at);
  else { oval(c, at, rx, ry, "#ffd796"); oval(c, at, Math.max(middle, rx * 0.72), Math.max(middle * 0.76, ry * 0.7), "#fff6e2"); }
  c.globalAlpha = 1;
}
/** What one sees in the gate of the harbour, from its opening to its far end: how large, in what ink where the light falls on it, and in what at its edge. */
const DEEP = [[1, "#432030", "#2b1322"], [0.84, "#5e2d35", "#3f1d2a"], [0.69, "#7e4138", "#562a30"], [0.55, "#a5613a", "#794034"], [0.42, "#cc8a4b", "#a4623a"], [0.3, "#efb972", "#cf8f50"], [0.19, "#ffe5ac", "#f2c17c"], [0.1, "#fff6e2", "#ffe9bd"]] as const;
/** The gate with its light on: one looks into it, rib behind rib, and the light is deep in there, so that it is the greatest of them and not a sun. */
function gate(c: G, near: Nearness, strong: number): void {
  const { x, y, rx: r } = lampOf(near, HARBOUR), far = r * 1.42, k = Math.min(1, strong);
  const deep = (of: number): Spot => ({ x, y: y + (1 - of) * 0.34 * r }), put = (at: Spot, far: number): void => c.drawImage(glows(), at.x - far, at.y - far, far * 2, far * 2);
  c.save(); c.globalAlpha = 0.4 * k; put({ x, y }, far); c.globalAlpha = k;
  DEEP.forEach(([of, inner, edge], i) => { const at = deep(of), next = DEEP[i + 1]?.[0] ?? 0, g = c.createRadialGradient(at.x, at.y + (of - next) * 0.34 * r, next * r, at.x, at.y, of * r); g.addColorStop(0, inner); g.addColorStop(1, edge); c.fillStyle = g; c.beginPath(); c.arc(at.x, at.y, of * r, 0, 7); c.fill(); });
  // Along both walls hang small lights, nearer and nearer to each other the deeper they are.
  for (const side of [-1, 1]) for (const turn of [0.1, 0.62]) for (let i = 0; i < 8; i++) { const of = 0.92 * 0.8 ** i, at = deep(of), one = { x: at.x + side * Math.cos(turn) * of * r, y: at.y - Math.sin(turn) * of * r }; c.globalAlpha = 0.8 * k; put(one, 0.085 * r * of); c.globalAlpha = k; disc(c, one, 0.011 * r * of, "#ffe3b4"); }
  c.globalAlpha = Math.min(1, 0.55 * strong); put(deep(0.1), r * 0.7 * (1 + 0.5 * Math.max(0, strong - 1)));
  c.restore();
}
/** From far off no window is painted: where a light hangs that has gone out it can still be seen that there was one. */
export function unlit(c: G, q: number, px: number, near: Nearness): void { if (drawn) return inkUnlit(c, lampOf(near, q), px); if (near !== "far" || q === HARBOUR) return; const at = lampOf(near, q); oval(c, at, Math.max(7, 0.8 / px), Math.max(5, 0.6 / px), "#150b1a"); }
let ranked: Partial<Record<Nearness, readonly ReadonlyMap<Light, number>[]>> = {};
/** How near each light of a quarter is to its great window, for those in it: 0 the farthest, 1 the nearest. In that order they go dark. */
export const nearIn = (near: Nearness, q: number): ReadonlyMap<Light, number> => (ranked[near] ??= quarters(near).map((of) => { const far = (l: Light): number => Math.hypot(l.x - of[0]!.x, l.y - of[0]!.y), all = [...of].sort((a, b) => far(b) - far(a)); return new Map(all.map((l, i) => [l, i / Math.max(1, all.length - 1)])); }))[q]!;
/** A light on its way to a quarter, from its place on her: `t` of the way, 0 to 1. It rises straight out of her, bends over and falls in, faster and faster, with the way it came still glowing behind it. */
export function flies(c: CanvasRenderingContext2D, from: Spot, to: Spot, t: number, px: number): void {
  const [dx, dy] = [to.x - from.x, to.y - from.y], up = 120 + 0.12 * Math.hypot(dx, dy), core = Math.max(5, 2.6 / px), glow = Math.max(54, 26 / px);
  const at = (u: number): Spot => { const e = u ** 1.6, r = 1 - e, [a, b, d, f] = [r * r * r, 3 * r * r * e, 3 * r * e * e, e * e * e]; return { x: a * from.x + b * from.x + d * (to.x - dx * 0.12) + f * to.x, y: a * from.y + b * (from.y - up) + d * (Math.min(from.y, to.y) - up) + f * to.y }; };
  c.globalCompositeOperation = "source-over"; if (drawn) return inkFlies(c, [0, 0.05, 0.1, 0.15].flatMap((late) => (t - late > 0 ? [at(t - late)] : [])), px);
  for (let i = TAIL; i >= 0; i--) {
    const u = t - (i * 0.264) / TAIL; if (u <= 0) continue;
    const p = at(u), left = 1 - i / (TAIL + 1), k = Math.min(1, u / 0.1), wide = i === 0 ? glow : glow * 0.4 * left;
    c.globalAlpha = k * (i === 0 ? 1 : 0.5 * left); c.drawImage(glows(), p.x - wide, p.y - wide, wide * 2, wide * 2);
    if (i < 14) { c.globalAlpha = k * left ** 2; disc(c, p, core * (1 - i * 0.062), i === 0 ? "#fff6e2" : "#ffd796"); }
  }
  c.globalAlpha = 1;
}
/** The stroke at a light, from the ship that lies before the city: there in one of its times, `q`, and gone in the next. Pale, as nothing else is before the city. Says whether there is anything to be seen of it. */
export const PALE = "233,240,255";
export function strikes(c: CanvasRenderingContext2D, from: Spot, to: Spot, q: number): boolean {
  if (q <= 0 || q >= 2.2) return false;
  const head = Math.min(1, q), tail = Math.max(0, (q - 1) / 1.2) ** 1.5, at = (t: number): Spot => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }), [a, b] = [at(tail), at(head)], left = 1 - tail;
  c.save(); c.lineCap = "round"; c.globalCompositeOperation = "lighter";
  for (const [wide, strong] of [[9, 0.1], [4.5, 0.24], [1.7, 1]] as const) { c.strokeStyle = `rgba(${PALE},${strong * left})`; c.lineWidth = wide; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
  const far = 15 * (1 - q / 2.2); c.globalAlpha = 1 - q / 2.2; c.drawImage(hits(), from.x - far, from.y - far, far * 2, far * 2);
  c.restore(); return true;
}
const golds = soft("252,205,96", [[0, 1], [0.16, 0.7], [0.4, 0.22], [1, 0]]);
/** The one light of the ship that lies before the city: the small gold door that every ship of the Court has (asked for so, 2026-12-24), higher than wide, `k` times two pixels. */
export function door(c: CanvasRenderingContext2D, { x, y }: Spot, k: number): void {
  const far = 8 * k; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.9; c.drawImage(golds(), x - far, y - far, far * 2, far * 2);
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.fillStyle = "#ffdc70"; c.fillRect(x - k, y - 1.5 * k, 2 * k, 3 * k); c.restore();
}
const hits = soft(PALE, [[0, 1], [0.16, 0.8], [0.4, 0.24], [1, 0]]);
/** Where it lands: the same flash in every picture of the city, so that one sees that it is the same light (asked for so, 2026-12-24). `left`: of its light, 0 to 1. */
export function hit(c: G, q: number, px: number, near: Nearness, left: number): void {
  if (left <= 0) return; if (drawn) return inkHit(c, lampOf(near, q), px, left); const at = lampOf(near, q), far = Math.max(near === "far" ? 96 : 60, 11 / px) * (0.6 + 0.4 * left);
  c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = left; c.drawImage(hits(), at.x - far, at.y - far, far * 2, far * 2); c.restore();
}
/** So many small lights are its tail: with fewer it comes apart into beads where it flies far. */
const TAIL = 60;
