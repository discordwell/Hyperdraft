// Where the trophies lie (after the first fight, a storeroom of low security; storeroom.tsx): a row of wire lockers standing
// open in the corridor, the guard's stool beside them with nobody on it, his keys still in a door. As one
// thing is taken the shutters of the others drop. On a phone the wall has no room for the stool: the cap lies on the
// lockers. The picture says all of it; the sign is its only words.

import type { ReactNode } from "react";
import type { Brush, Pen } from "./skin/brush.ts";
import { DEEP_CELLS, randomSource } from "./skin/brush.ts";
import { Painted } from "./skin/painted.tsx";

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

const { deep, steel, light } = DEEP_CELLS;
const TALL = 1.9;

type Plan = {
  /** The measure everything thin is drawn in: 1 on a desk's full wall. */
  readonly u: number;
  /** A locker's uprights, its open door seen from the side, and the housing its shutter is rolled up in. */
  readonly post: number;
  readonly door: number;
  readonly box: number;
  readonly foot: number;
  readonly sign: Rect;
  readonly inside: readonly Rect[];
  /** Where the stool stands, or null where there is no room for one. */
  readonly stool: Rect | null;
};

function plan(w: number, h: number, n: number): Plan {
  const small = h < 380;
  const u = small ? 0.5 : Math.max(0.6, Math.min(1, h / 800));
  const post = Math.round(small ? 7 : 16 * u);
  const door = small ? Math.max(0, Math.min(26, Math.round((w - n * 176) / n - 2 * post))) : Math.round(58 * u);
  const signH = Math.round(small ? 25 : 74 * u);
  const box = Math.round(small ? 9 : 34 * u);
  const foot = Math.round(small ? 7 : 34 * u);
  const room = Math.round(small ? (w > 640 ? 76 : 0) : 178 * u);
  const top = signH + Math.round(small ? 2 : 10 * u) + box;
  const high = h - top - foot;
  const each = Math.min((w - room - n * (door + 2 * post)) / n, high / 1.05);
  const wide = n * (each + door + 2 * post) + room;
  const left = Math.max(0, (w - wide) / 2);
  const inside = Array.from({ length: n }, (_, i): Rect => ({ x: Math.round(left + i * (each + door + 2 * post) + door + post), y: top, w: Math.floor(each), h: high }));
  const signW = Math.round(signH * 5.6);
  const middle = left + door + (wide - room - door) / 2;
  const stoolH = Math.min(high * 0.62, room * TALL);
  return { u, post, door, box, foot, sign: { x: Math.round(middle - signW / 2), y: 0, w: signW, h: signH }, inside, stool: room === 0 ? null : { x: left + wide - room, y: h - foot * 0.5 - stoolH, w: room, h: stoolH } };
}

/** The clear inside of each locker, from the wall's top left corner. */
export function lockersInside(w: number, h: number, n: number): readonly Rect[] {
  return plan(w, h, n).inside;
}

/** The wall of lockers under its sign, one for each child, each child inside its own. `taken`: whose thing he took, which shuts the others. */
export function Lockers(props: { readonly sign: string; readonly w: number; readonly h: number; readonly taken: number | null; readonly children: readonly ReactNode[] }) {
  const { w, h, taken } = props;
  const n = props.children.length;
  const p = plan(w, h, n);
  // Where the one painting has the row of them and the stool, for what looks for a free place beside them (in-picture.tsx).
  const from = (p.inside[0]?.x ?? 0) - p.post - p.door, to = p.inside.reduce((x, r) => Math.max(x, r.x + r.w + p.post), 0);
  return (
    <div data-lockers="" style={{ position: "relative", width: w, height: h, flex: "none" }}>
      <Painted w={w} h={h} of={`lockers ${n} ${props.sign}`} draw={(b, pen) => wall(b, pen, p, h, props.sign)} />
      {[{ x: from, y: 0, w: to - from, h }, ...(p.stool === null ? [] : [p.stool])].map((r, i) => <i key={`drawn ${i}`} aria-hidden="true" data-drawn="" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, pointerEvents: "none" }} />)}
      {p.inside.map((r, i) => (
        <div key={i} data-locker={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
          {props.children[i]}
          <Shutter w={r.w} h={r.h} u={p.u} down={taken !== null && taken !== i} />
        </div>
      ))}
    </div>
  );
}

function Shutter(props: { readonly w: number; readonly h: number; readonly u: number; readonly down: boolean }) {
  const { w, h, u, down } = props;
  return (
    <div aria-hidden="true" data-shutter={down ? "down" : "up"} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${down ? 0 : -h - 2}px)` }}>
        <Painted w={w} h={h} of={`shutter ${u}`} draw={(b) => shutter(b, w, h, u)} />
      </div>
    </div>
  );
}

function shutter(b: Brush, w: number, h: number, u: number): void {
  const slat = 26 * u;
  b.rect(0, 0, w, h, deep);
  for (let y = h - 30 * u; y > -slat; y -= slat) {
    b.rect(0, y - slat, w, slat, b.shade(y - slat, y, "#6f9bb0", "#3f7188", steel, "#0c2434"));
    b.rect(0, y - 2 * u, w, 2 * u, "#020c18");
  }
  b.rect(0, 0, w, h, b.across(0, w, "#020b18aa", "#020b1800", "#9adfe814", "#020b1800", "#020b18aa"));
  b.rect(0, 0, w, 60 * u, b.shade(0, 60 * u, "#020a14e0", "#020a1400"));
  b.rect(0, h - 30 * u, w, 30 * u, b.shade(h - 30 * u, h, "#4d7d92", "#173a4e"));
  b.caution(0, h - 21 * u, w, 12 * u);
  b.round(w / 2 - 34 * u, h - 25 * u, 68 * u, 20 * u, 5 * u, "#0a1c2a");
  b.round(w / 2 - 26 * u, h - 20 * u, 52 * u, 7 * u, 3 * u, "#9fc4d2");
}

// ---- the paint ----------------------------------------------------------------------------------------------------------------

/** Wire in diamonds, a mesh `gap` wide, over the box given. */
function wire(b: Brush, box: Rect, gap: number, thick: number, dark: string, lit: string): void {
  for (const [dx, ink] of [[thick * 0.6, dark], [0, lit]] as const)
    for (let at = -box.h; at < box.w; at += gap) {
      b.stroke(ink, thick, [box.x + at + dx, box.y], [box.x + at + box.h + dx, box.y + box.h]);
      b.stroke(ink, thick, [box.x + at + box.h + dx, box.y], [box.x + at + dx, box.y + box.h]);
    }
}

function wall(b: Brush, pen: Pen, p: Plan, h: number, words: string): void {
  const { u } = p;
  const floor = h - p.foot * 0.55;
  const first = p.inside[0], last = p.inside.at(-1);
  if (first === undefined || last === undefined) return;
  const left = first.x - p.post, right = last.x + last.w + p.post;
  // The floor under it: its own dark, and what the lamps inside throw out on it.
  b.within(new Path2D(`M0 ${floor - 30 * u}H9999V${h}H0Z`), () => {
    pen.save();
    pen.translate((left + right) / 2, floor);
    pen.scale((right - left) * 0.56, 26 * u);
    const g = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#02060cee"); g.addColorStop(0.8, "#02060ccc"); g.addColorStop(1, "#02060c00");
    pen.fillStyle = g; pen.fillRect(-1, -1, 2, 2);
    pen.restore();
  });
  for (const r of p.inside) locker(b, p, r, floor);
  if (p.door > 0) for (const [i, r] of p.inside.entries()) door(b, p, r, floor, i === p.inside.length - 1);
  else keys(b, last.x - p.post * (p.inside.length > 1 ? 1 : 0.5), last.y + last.h * 0.12, 0.62);
  sign(b, p.sign, first.y - p.box, words);
  if (p.stool !== null) stool(b, p.stool);
  else cap(b, right - 34, first.y - p.box - 1, 0.42);
}

function locker(b: Brush, p: Plan, r: Rect, floor: number): void {
  const { u, post, box } = p;
  const x = r.x - post, y = r.y - box, w = r.w + 2 * post;
  b.rect(x - 2 * u, y - 2 * u, w + 4 * u, floor - y + 2 * u, "#030b15");
  // Its inside: the back in the lamp's light, wire on it, and the two sides going in.
  const back: Rect = { x: r.x, y: r.y, w: r.w, h: r.h };
  b.rect(back.x, back.y, back.w, back.h, b.shade(back.y, back.y + back.h, "#3d7f97", steel, "#0f2f43", "#081b2b"));
  const path = new Path2D();
  path.rect(back.x, back.y, back.w, back.h);
  b.within(path, () => {
    wire(b, back, 30 * u, 1.6 * u, "#04101d66", "#7fb9ca30");
    b.glow(back.x + back.w / 2, back.y, back.w * 0.62, back.h * 0.62, light + "5c");
    b.glow(back.x + back.w / 2, back.y + back.h, back.w * 0.6, back.h * 0.16, light + "26");
  });
  const deepIn = Math.min(16 * u, r.w * 0.05);
  b.shape(b.across(r.x, r.x + deepIn, "#02080f", "#0d2839"), [r.x, r.y], [r.x + deepIn, r.y + deepIn], [r.x + deepIn, r.y + r.h - deepIn], [r.x, r.y + r.h]);
  b.shape(b.across(r.x + r.w - deepIn, r.x + r.w, "#0d2839", "#02080f"), [r.x + r.w, r.y], [r.x + r.w - deepIn, r.y + deepIn], [r.x + r.w - deepIn, r.y + r.h - deepIn], [r.x + r.w, r.y + r.h]);
  b.shape("#17394b", [r.x, r.y + r.h], [r.x + deepIn, r.y + r.h - deepIn], [r.x + r.w - deepIn, r.y + r.h - deepIn], [r.x + r.w, r.y + r.h]);
  // The lamp under the housing.
  b.rect(r.x + r.w * 0.18, r.y, r.w * 0.64, 5 * u, "#e9ffff");
  b.glow(r.x + r.w / 2, r.y + 3 * u, r.w * 0.5, 34 * u, light + "60");
  // The uprights, the foot, and the housing with the shutter rolled up in it.
  for (const px of [x, r.x + r.w]) {
    b.rect(px, y, post, floor - y, b.across(px, px + post, "#0b1f2e", "#4b8299", steel, "#081622"));
    b.rect(px + post * 0.24, y, 1.5 * u, floor - y, "#c6f4ff44");
  }
  b.rect(x, r.y + r.h, w, floor - r.y - r.h, b.shade(r.y + r.h, floor, "#3a6d83", "#123044", "#050f1a"));
  b.rect(x, r.y + r.h, w, 2 * u, "#bdeeff55");
  b.rect(x, y, w, box, b.shade(y, y + box, "#5b93a9", steel, "#0e2a3b", "#050f1a"));
  b.rect(x, y, w, 2 * u, "#d4f8ff66");
  b.rect(r.x, r.y - 4 * u, r.w, 4 * u, "#02070e");
  for (const px of [x + post, x + w - post]) b.oval(px, y + box * 0.42, 3 * u, 3 * u, "#a9d3e0");
  worn(b, { x, y: r.y + r.h, w, h: floor - r.y - r.h }, u, x);
  worn(b, { x, y, w, h: box }, u, x + 7);
}

/** Years of trolleys and boots: short bright scratches and a little rust, the same at every drawing. */
export function worn(b: Brush, r: Rect, u: number, seed: number): void {
  const any = randomSource(Math.round(seed) + 29);
  for (let k = 0; k < r.w / (26 * u); k++) {
    const x = r.x + any() * r.w, y = r.y + r.h * (0.25 + any() * 0.6), long = (5 + any() * 16) * u;
    b.stroke(any() > 0.72 ? "#6b391f88" : "#d6f6ff33", 1.3 * u, [x, y], [Math.min(r.x + r.w, x + long), y + (any() - 0.5) * 4 * u]);
  }
}

/** The door of a locker, swung wide: a frame of tube with wire in it, hung on the left upright, its far edge the nearer to him. */
function door(b: Brush, p: Plan, r: Rect, floor: number, keyed: boolean): void {
  const { u } = p;
  const x1 = r.x - p.post * 0.6, x0 = x1 - p.door;
  const y0 = r.y - p.box * 0.2, y1 = floor - 6 * u, out = 20 * u;
  const edge = [[x1, y0], [x0, y0 - out], [x0, y1 + out * 0.45], [x1, y1]] as const;
  const path = new Path2D();
  for (const [i, [x, y]] of edge.entries()) if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
  path.closePath();
  b.within(path, () => {
    b.rect(x0, y0 - out, p.door, y1 - y0 + 2 * out, "#0a1e2d99");
    const gap = 30 * u, lean = p.door;
    for (let y = y0 - 3 * out; y < y1 + 3 * out; y += gap) {
      b.stroke("#7fb2c4aa", 1.8 * u, [x0, y], [x1, y + lean * 0.9]);
      b.stroke("#7fb2c4aa", 1.8 * u, [x0, y + lean * 0.9], [x1, y]);
    }
  });
  const tube = 7 * u;
  const middle = (y0 + y1) / 2;
  for (const [ink, wide] of [["#04101b", tube + 4 * u], ["#4b8299", tube], ["#b9e6f3", 1.6 * u]] as const) {
    b.stroke(ink, wide, ...edge, edge[0]);
    b.stroke(ink, wide, [x0, middle], [x1, middle]);
  }
  // Its lock; the keys were left in the last one.
  b.round(x0 - 7 * u, middle - 30 * u, 24 * u, 60 * u, 4 * u, "#04101b");
  b.round(x0 - 5 * u, middle - 28 * u, 20 * u, 56 * u, 3 * u, b.shade(middle - 28 * u, middle + 28 * u, "#86b3c3", "#2e5b70"));
  b.oval(x0 + 5 * u, middle - 8 * u, 4 * u, 4 * u, "#04101b");
  if (keyed) keys(b, x0 + 5 * u, middle - 8 * u, u);
}

const BRASS = ["#fff0b8", "#e7b04a", "#8a5a1c"] as const;

function keys(b: Brush, x: number, y: number, u: number): void {
  const k = Math.max(u, 0.55) * 1.25;
  const dark = "#140c04", turned = "#7a4e16";
  b.glow(x, y + 30 * k, 60 * k, 70 * k, "#ffc46b55");
  for (const [ink, more] of [[turned, 1.4 * k], [BRASS[1], 0]] as const) {
    b.stroke(ink, 6 * k + more, [x, y], [x + 1 * k, y + 13 * k]);
    b.oval(x + 1 * k, y + 14 * k, 8 * k + more / 2, 7 * k + more / 2, ink);
  }
  b.oval(x + 1 * k, y + 14 * k, 3 * k, 2.5 * k, dark);
  const ring: [number, number][] = Array.from({ length: 25 }, (_, i) => [x + 1 * k + Math.sin((i / 24) * Math.PI * 2) * 15 * k, y + 31 * k - Math.cos((i / 24) * Math.PI * 2) * 16 * k]);
  b.stroke("#4c6975", 4.4 * k, ...ring);
  b.stroke("#d9e6ea", 3 * k, ...ring);
  for (const [a, long] of [[-0.42, 38], [-0.05, 44], [0.36, 36]] as const) {
    const at = (d: number, side = 0): [number, number] => [x + 1 * k + Math.sin(a) * d * k + Math.cos(a) * side * k, y + 40 * k + Math.cos(a) * d * k - Math.sin(a) * side * k];
    for (const [ink, more] of [[turned, 1.6 * k], [BRASS[1], 0]] as const) {
      b.stroke(ink, 4.5 * k + more, at(6), at(long));
      b.stroke(ink, 4 * k + more, at(long - 3), at(long - 3, 7));
      b.stroke(ink, 4 * k + more, at(long - 11), at(long - 11, 6));
      const [hx, hy] = at(6);
      b.oval(hx, hy, 7.5 * k + more / 2, 7.5 * k + more / 2, ink);
    }
    const [hx, hy] = at(6);
    b.oval(hx, hy, 2.6 * k, 2.6 * k, dark);
    b.stroke(BRASS[0], 1.2 * k, at(15, -1), at(long - 5, -1));
  }
}

/** Where the enamel has gone from the sign's edge: a chip's outline, once round about its own middle. */
const CHIP = "M-9 1C-8-5-4-4-2-7 1-8 3-4 7-4 10-1 7 2 8 4 4 7 1 4-2 6-5 7-7 4-9 1Z";

/** Enamel on steel, hung over the lockers: bottle green inside a cream line, chipped at its edge. */
export function sign(b: Brush, r: Rect, top: number, words: string): void {
  const { x, y, w, h } = r;
  const s = h / 74;
  for (const at of [x + w * 0.12, x + w * 0.88]) b.rect(at - 4 * s, y + h - 4 * s, 8 * s, top - y - h + 6 * s, "#0a1c2a");
  b.round(x, y, w, h - 2 * s, 9 * s, "#04100e");
  b.round(x + 2 * s, y + 2 * s, w - 4 * s, h - 7 * s, 8 * s, b.shade(y, y + h, "#2f8b74", "#176051", "#0e4a40"));
  b.round(x + 8 * s, y + 8 * s, w - 16 * s, h - 19 * s, 4 * s, "#f2ecd2");
  b.round(x + 11 * s, y + 11 * s, w - 22 * s, h - 25 * s, 3 * s, b.shade(y, y + h, "#25806b", "#15594c"));
  b.text(words, x + w / 2, y + h * 0.63, Math.min(41, 520 / words.length) * s, "#fff5d8");
  b.shape("#ffffff1c", [x + w * 0.1, y + 3 * s], [x + w * 0.34, y + 3 * s], [x + w * 0.27, y + h - 6 * s], [x + w * 0.03, y + h - 6 * s]);
  for (const [cx, cy, size] of [[0.024, 0.93, 1], [0.972, 0.07, 0.9], [0.6, 0.97, 0.6]] as const) {
    b.form("#0c2622", CHIP, x + w * cx, y + (h - 6 * s) * cy, size * s, ["#f2ecd2", 1.6]);
    b.form("#7a3f20", CHIP, x + w * cx + s, y + (h - 6 * s) * cy, size * s * 0.62);
  }
  for (const at of [0.045, 0.955]) { b.oval(x + w * at, y + h * 0.46, 5 * s, 5 * s, "#08231e"); b.oval(x + w * at - s, y + h * 0.46 - s, 3.4 * s, 3.4 * s, "#cfe6dd"); }
}

/** The guard's stool with his cap on it, and nobody. */
function stool(b: Brush, r: Rect): void {
  const s = r.w / 178;
  const x = r.x + r.w * 0.53, foot = r.y + r.h - 6 * s, seat = foot - 210 * s;
  b.oval(x, foot, 80 * s, 13 * s, "#02060ccc");
  b.glow(x, seat + 20 * s, 84 * s, 150 * s, light + "2c");
  for (const [side, near] of [[-1, false], [1, false], [-0.45, true], [0.45, true]] as const) {
    const wide = (near ? 11 : 8) * s;
    const top: [number, number] = [x + side * 34 * s, seat + 8 * s], end: [number, number] = [x + side * 70 * s, foot - (near ? 0 : 10) * s];
    b.stroke(near ? "#24485a" : "#163344", wide + 2 * s, top, end);
    b.stroke(near ? "#5d94aa" : "#2b5a70", wide, top, end);
    b.stroke("#cdf4ff77", 2 * s, [top[0] - 2 * s, top[1]], [end[0] - 2 * s, end[1]]);
  }
  for (const [ink, wide] of [["#2c5163", 8.5], ["#7fb0c2", 6]] as const) {
    const ring: [number, number][] = Array.from({ length: 33 }, (_, i) => [x + Math.cos((i / 32) * Math.PI * 2) * 56 * s, foot - 78 * s + Math.sin((i / 32) * Math.PI * 2) * 11 * s]);
    b.stroke(ink, wide * s, ...ring);
  }
  // The seat, worn hollow.
  b.oval(x, seat + 10 * s, 63.5 * s, 18 * s, "#32150f");
  b.oval(x, seat + 8 * s, 63 * s, 17 * s, b.shade(seat - 9 * s, seat + 25 * s, "#8a4a35", "#4a2118"));
  b.oval(x, seat, 63 * s, 16 * s, b.shade(seat - 16 * s, seat + 16 * s, "#d07f55", "#9a5039"));
  b.oval(x, seat + 1 * s, 44 * s, 9 * s, "#7c3c2c88");
  b.oval(x + 4 * s, seat, 54 * s, 10 * s, "#1a0c0a99");
  cap(b, x, seat, s);
}

/** A guard's cap, laid down on `y`: its crown, its band, its badge and its peak. */
function cap(b: Brush, x: number, y: number, s: number): void {
  const edge = ["#1c2f52", 2.4] as const;
  b.form("#3a5788", "M-43-8C-48-20-54-28-50-36-44-50-20-58 4-60 26-61 48-52 54-40 56-31 46-20 43-8Z", x, y, s, edge);
  b.form("#5d82b8", "M-48-36C-42-49-20-56 4-58 26-59 46-51 52-40 40-46 24-49 4-48-18-47-36-43-48-36Z", x, y, s);
  b.form("#131f3c", "M-43-24C-18-31 20-31 44-24L42-6C20-12-18-12-41-6Z", x, y, s);
  b.form("#22365c", "M-42-9C-20-13 6-12 20-7 6-2-12 6-34 9-52 11-70 9-74 4-70-2-56-6-42-9Z", x, y, s, edge);
  b.form("#7f9fcc", "M-70 3C-56-3-30-9-6-9-26-5-48 3-70 3Z", x, y, s);
  b.form("#ffd77c", "M0-41C5-37 9-37 12-37 12-26 8-19 0-15-8-19-12-26-12-37-9-37-5-37 0-41Z", x - 4 * s, y - 4 * s, s, ["#b07f2c", 1.8]);
}
