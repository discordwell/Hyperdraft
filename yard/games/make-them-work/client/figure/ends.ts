// The pictures between two things that happen, so that the one follows from the other (letter 714, 2026-12-27): whoever
// sends him on stands at the stop as the bus is about to go; the last bus home, with one of the strivers at the wheel and the
// two of them asleep; and Bryce with a broom, for it is Doug's front step he sweeps.

import type { Picture } from "./drawn/index.js";
import { SCENE_SIZE, drawScene, paint, person, portrait } from "./drawn/index.js";
import { Pen, sheet } from "./pen.ts";
import type { Today } from "./places.ts";

const LINE = "#241f2a";
/** The bus as drawn/ has it: its windows' left edges from the tail on, his own and the driver's; how wide they are, how high, and where its nose ends. */
const BUS = { rows: [14, -88, -190], his: 116, driver: 262, wide: 92, his_w: 104, y: 36, h: 74, nose: 363, road: 178 } as const;

const cut = new Map<string, HTMLCanvasElement>();
/** Head and shoulders of somebody at a window of the bus, drawn once. */
function bust(who: string, ask: NonNullable<Parameters<typeof portrait>[1]>): HTMLCanvasElement {
  const key = `${who} ${JSON.stringify(ask)}`, had = cut.get(key);
  if (had !== undefined) return had;
  if (cut.size > 40) cut.clear();
  const canvas = document.createElement("canvas");
  paint(canvas, portrait(who, { zoom: 1.9, w: BUS.wide, h: BUS.h, tag: false, ...ask }), 1);
  cut.set(key, canvas);
  return canvas;
}
/** The glass gives back a little of the night. */
function glass(p: Pen, x: number, w: number): void {
  for (let r = 0; r < BUS.h; r++) p.rect(x + w - 18 - Math.floor(r / 3), BUS.y + r, 9, 1, "rgba(160,184,210,0.16)");
}
/** An empty window of it. */
function pane(p: Pen, x: number, w: number): void {
  p.rect(x, BUS.y, w, BUS.h, "#49566a");
  p.rect(x, BUS.y, w, 9, "#3b4659");
  p.rect(x, 84, w, 26, "#6a5148");
  p.rect(x, 84, w, 2, "#83665a");
}
const within = (p: Pen, x: number, y: number, w: number, h: number, draw: () => void): void => {
  p.to.save();
  p.to.beginPath();
  p.to.rect(x + p.x, y + p.y, w, h);
  p.to.clip();
  draw();
  p.to.restore();
};
/** `on`: how far the bus has jolted just now, as drawn/ has it. */
const aboard = (canvas: HTMLCanvasElement, t: number, w: number, h: number): Pen => new Pen(canvas.getContext("2d")!, Math.round((w - SCENE_SIZE.w) / 2), Math.round((h - SCENE_SIZE.h) / 2) + (t % 5.3 < 0.17 ? 1 : 0));

/** A mower that stands and waits. */
function parked(p: Pen, x: number, y: number): void {
  p.line(x - 14, y - 34, x - 2, y - 10, LINE);
  p.line(x - 13, y - 34, x - 1, y - 10, LINE);
  p.box(x - 6, y - 11, 24, 7, "#c2412f", LINE);
  p.box(x, y - 16, 11, 5, "#8d8f98", LINE);
  for (const at of [x - 3, x + 15]) (p.disc(at, y - 3, 4, LINE), p.disc(at, y - 3, 2, "#8f8a86"));
}
/** Somebody in a window behind his. A phone's page ends in the last one, so whoever has it sits at its front end, where all of their face is seen (a player by hand, 2026-12-28). */
function seated(p: Pen, i: number, who: HTMLCanvasElement): void {
  const x = BUS.rows[i]!;
  within(p, x, BUS.y, BUS.wide, BUS.h, () => p.to.drawImage(who, x + (i === BUS.rows.length - 1 ? 24 : 0) + p.x, BUS.y + p.y));
  glass(p, x, BUS.wide);
}
/** The bus is at its stop, he and whoever comes along are in it, and whoever sends him on stands beside it with the mower and is glad for him; or has left the mower there and comes along, wide awake. */
export function paintStop(canvas: HTMLCanvasElement, t: number, w: number, h: number, him: Pick<Today, "far" | "gear">, along: readonly string[], speaks: string): void {
  if (!drawScene(canvas, "bus", { day: him.far, gear: him.gear, t, w, h })) return;
  const p = aboard(canvas, t, w, h), still = new Pen(p.to, p.x, Math.round((h - SCENE_SIZE.h) / 2));
  // It stands: the road, the wheels and the houses behind it do not go by.
  still.rect(-300, 190, 1000, 12, "#33323c");
  for (let k = -4; k < 9; k++) still.rect(k * 90, 194, 42, 3, "#8c8878");
  still.rect(BUS.nose, -200, 400, 200 + BUS.road, "#1d2333");
  still.rect(-300, -200, 1000, 220, "#1d2333");
  [[-250, 9, 0], [-196, 14, 1], [-120, 6, 0], [-60, 12, 1], [30, 8, 0], [96, 15, 1], [170, 7, 0], [240, 13, 1], [318, 9, 0]].forEach(([x = 0, y = 0, near = 0]) => still.rect(x, y, 30, 21 - y, near === 1 ? "#262d40" : "#222839"));
  [[372, 30], [398, 52], [436, 22]].forEach(([x = 0, y = 0], i) => (still.rect(x, y, 30, BUS.road - y, i === 1 ? "#262d40" : "#222839"), still.rect(x + 8, y + 14, 3, 4, "#a08d5c"), still.rect(x + 18, y + 30, 3, 4, "#a08d5c")));
  for (const x of [40, 300]) (p.disc(x + 2, 172, 7, "#8f8a86"), p.rect(x + 1, 167, 2, 2, LINE));
  still.rect(BUS.nose, BUS.road, 400, 2, "#45434e");
  still.rect(BUS.nose, BUS.road - 6, 400, 6, "#55535e");
  // Whoever is awake sits beside him: the last window back is cut on a phone.
  [...along.filter((who) => who === speaks), ...along.filter((who) => who !== speaks)].slice(0, BUS.rows.length).forEach((who, i) => seated(p, i, bust(who, who === speaks ? { mood: "glad", yaw: 34 } : { mood: "asleep", yaw: 28 })));
  // The stop.
  still.rect(BUS.nose + 9, 48, 3, BUS.road - 50, "#8f8a86");
  still.box(BUS.nose + 2, 42, 17, 11, "#efe8d8", LINE);
  still.text("BUS", BUS.nose + 5, 45, "#2f2a38");
  parked(still, BUS.nose + 48, BUS.road - 1);
  if (!along.includes(speaks)) still.put(person(speaks, { pose: "signed", t, zoom: 1.15, yaw: -34 }), BUS.nose + 30, BUS.road);
}

/** The last bus: she is not at its wheel. One of those who signed is, and could not be happier; the others are wide awake, and the two of them sleep. */
export function paintHome(canvas: HTMLCanvasElement, t: number, w: number, h: number, him: Pick<Today, "far" | "gear">, drives: string, others: readonly string[]): void {
  if (!drawScene(canvas, "bus", { day: him.far, gear: him.gear, t, w, h })) return;
  const p = aboard(canvas, t, w, h), breath = Math.round(Math.sin(t * 0.8) * 0.8), { his, driver, y } = BUS;
  others.slice(0, BUS.rows.length).forEach((who, i) => seated(p, i, bust(who, { mood: "glad", yaw: 34 })));
  pane(p, his, BUS.his_w);
  p.to.imageSmoothingEnabled = false;
  within(p, his, y, BUS.his_w, BUS.h, () => {
    // Each leans on the other.
    for (const [who, ask, x, foot, turns] of [["doug", { day: him.far, gear: him.gear, mood: "asleep", yaw: 6 }, his + 33, y + 78, 0.1], ["tess", { mood: "asleep", yaw: -20 }, his + 74, y + 88 + breath, -0.26]] as const) {
      p.to.save();
      p.to.translate(x + p.x, foot + p.y);
      p.to.rotate(turns);
      p.to.drawImage(bust(who, ask), -BUS.wide / 2, -BUS.h);
      p.to.restore();
    }
  });
  pane(p, driver, BUS.wide);
  within(p, driver, y, BUS.wide, BUS.h, () => p.to.drawImage(bust(drives, { mood: "glad", yaw: 44 }), driver - 6 + p.x, y + p.y + (t % 1.4 < 0.16 ? 1 : 0)));
  p.rect(338, 86, 3, 24, LINE);
  p.line(330, 84, 346, 96, LINE);
  p.line(331, 84, 347, 96, LINE);
  glass(p, driver, BUS.wide);
}

const strokes = new Map<string, Picture>();
/** Somebody with a broom: `t` seconds, of which they walk `walks`, and then they sweep on the spot. On a sheet of `size`, their feet at its middle, `feet` down. */
export function drawBroom(canvas: HTMLCanvasElement, who: string, { t, walks, zoom, size }: { readonly t: number; readonly walks: number; readonly zoom: number; readonly size: { readonly w: number; readonly h: number; readonly feet: number } }): void {
  const goes = t < walks, n = Math.floor(t * 10) % 10, key = `${who} ${goes} ${goes ? n : 0} ${zoom.toFixed(3)}`, k = (v: number): number => Math.round(v * zoom);
  if (strokes.size > 40) strokes.clear();
  const picture = strokes.get(key) ?? person(who, goes ? { pose: "walk", t: t % 1, zoom, yaw: 30 } : { pose: "stand", t: 1, zoom, yaw: 30 });
  strokes.set(key, picture);
  const wide = Math.round(size.w * zoom), high = Math.round(size.h * zoom), p = sheet(canvas, wide, high, { w: wide, h: high }), x = Math.round(wide / 2), y = Math.round(size.feet * zoom);
  p.to.clearRect(0, 0, wide, high);
  p.put(picture, x, y);
  // It goes to and fro before him, and his hand is on it.
  const sweeps = goes ? 0 : Math.round(Math.sin(t * 5) * 5), hand = { x: x + k(17), y: y - k(44) }, foot = { x: x + k(30 + sweeps), y: y - k(9) }, top = { x: hand.x - (foot.x - hand.x) * 0.8, y: hand.y - (foot.y - hand.y) * 0.8 };
  for (const d of [-1, 0, 1, 2]) p.line(top.x + d, top.y, foot.x + d, foot.y, d === -1 || d === 2 ? "#2f1a1e" : "#b08a5c");
  p.poly([[foot.x - k(5), foot.y - 1], [foot.x + k(7), foot.y - 1], [foot.x + k(11 - sweeps), y + 1], [foot.x - k(9 + sweeps), y + 1]], "#2f1a1e");
  p.poly([[foot.x - k(4), foot.y], [foot.x + k(6), foot.y], [foot.x + k(10 - sweeps) - 1, y], [foot.x - k(8 + sweeps) + 1, y]], "#d9b25e");
  p.disc(hand.x + 1, hand.y, Math.max(2, k(3)), "#2f1a1e");
  p.disc(hand.x + 1, hand.y, Math.max(1, k(3) - 1), "#d7a17c");
}
