import type { Size } from "../../../../packages/shell/src/game.ts";
import { box, ellipse, flat, n, stroke } from "../lines.ts";
import { INK } from "./after_you.ts";

// The ending's last picture (the coordinator, 2026-12-23): the camera has pulled back from his cell on day one, and round
// it is his whole block, each cell he shut this run with the very things he shut in it. Here is where each cell stands and
// how it is drawn; who is in it is the run's (client/back_in.tsx).

export type Seat = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The part of the day-one painting that is his cell: from its door to past his camera. */
export const HIS = { x: 62, y: 0, w: 1520, h: 941 } as const;

/** The least his cell is wide for its height, with all that must stay in it: from the hand on its door to the lens on its wall (framing.ts). */
const LEAST = 1.46;

/**
 * Where `n` cells stand round his, in a picture of a size: rows of them, his across the middle of the upper ones, as few
 * rows as hold them all, so that they are drawn as large as they can be. The cells he filled are those beside his, then
 * those under it (where a won run's deals lie), the nearest first, in the order he filled them as a page is read; the rest
 * have nobody in them (`spare`).
 */
export function seats(count: number, { w, h }: Size): { readonly his: Seat; readonly cells: readonly Seat[]; readonly spare: readonly Seat[] } {
  const head = h * 0.02, foot = h * 0.05;
  for (let rows = 3; ; rows++) {
    const tall = (h - head - foot) / rows;
    const deep = Math.max(2, Math.round((h * 0.6) / tall));
    const wide = Math.min(Math.max(w * 0.64, deep * tall * LEAST), (deep * tall * HIS.w) / HIS.h);
    const side = (w - wide) / 2;
    const beside = Math.floor(side / (tall * 0.68)), below = Math.max(1, Math.round(w / (tall * 0.94)));
    if ((beside < 1 || 2 * beside * deep + (rows - deep) * below < count) && rows < 14) continue;
    const his: Seat = { x: side, y: head, w: wide, h: deep * tall };
    const all: Seat[] = [];
    for (let r = 0; r < rows; r++) {
      const y = head + r * tall;
      if (r >= deep) for (let i = 0; i < below; i++) all.push({ x: (i * w) / below, y, w: w / below, h: tall });
      else for (const from of [0, side + wide]) for (let i = 0; i < beside; i++) all.push({ x: from + (i * side) / beside, y, w: side / beside, h: tall });
    }
    const under = (s: Seat): number => (s.y + s.h / 2 > his.y + his.h ? w + h : 0);
    const far = (s: Seat): number => under(s) + Math.hypot(s.x + s.w / 2 - w / 2, (s.y + s.h / 2 - (his.y + his.h / 2)) * 1.2);
    const near = new Set([...all].sort((a, b) => far(a) - far(b)).slice(0, count));
    const read = (a: Seat, b: Seat): number => a.y - b.y || a.x - b.x;
    return { his, cells: all.filter((s) => near.has(s)).sort(read), spare: all.filter((s) => !near.has(s)) };
  }
}

// His cell's own concrete and steel (its painting; 2026-12-24).
const WALL = "#454953", WALL_SHADE = "#2f333c", TILE = "#3a3e48", JOINT = "#2e323b", FLOOR = "#2b3340", FLOOR_EDGE = "#171c26";
const FRAME = "#5a6170", FRAME_SHADE = "#3a404c", FRAME_LIT = "#868e9d", BACK = "#2b3442", BACK_FOOT = "#1f2631", BAR = "#8d939d", BAR_LIT = "#c9ced5", TAG = "#e23aae", DARK = "#10151d";

const inked = (d: string, fill: string, w: number): string => flat(d, fill) + stroke(d, INK, w);
/** The thickness of the picture's lines, by a row's height. */
const pen = (s: Seat): number => Math.max(1.2, s.h * 0.018);

/** The inside of a cell's frame, where its things stand. */
export const room = (s: Seat): Seat => ({ x: s.x + s.w * 0.09, y: s.y + s.h * 0.2, w: s.w * 0.82, h: s.h * 0.72 });

/** The wall of the block behind every cell, its rows' floors, and the floor at its foot. */
export function blockWall({ w, h }: Size, rows: readonly Seat[]): string {
  let out = flat(box(0, 0, w, h), WALL);
  for (const y of new Set(rows.map((s) => s.y))) {
    const tall = rows.find((s) => s.y === y)!.h;
    out += flat(box(0, y + tall * 0.5, w, tall * 0.5), TILE) + stroke(Array.from({ length: Math.ceil(w / (tall * 0.16)) }, (_, i) => `M${n(i * tall * 0.16)} ${n(y + tall * 0.5)}V${n(y + tall)}`).join("") + [0.66, 0.82].map((f) => `M0 ${n(y + tall * f)}H${n(w)}`).join(""), JOINT, Math.max(0.6, tall * 0.006));
    out += flat(box(0, y + tall * 0.5 - 2, w, 2), WALL_SHADE) + flat(box(0, y + tall * 0.955, w, tall * 0.045), FLOOR_EDGE);
  }
  return out + flat(box(0, h * 0.945, w, h * 0.06), FLOOR) + flat(box(0, h * 0.945, w, h * 0.008), FLOOR_EDGE);
}

/** A cell behind its things: its frame, and the room in it. */
export function cellBehind(s: Seat): string {
  const r = room(s), p = pen(s);
  return inked(box(s.x + s.w * 0.045, s.y + s.h * 0.045, s.w * 0.91, s.h * 0.91), FRAME, p) + flat(box(s.x + s.w * 0.06, s.y + s.h * 0.06, s.w * 0.88, s.h * 0.025), FRAME_LIT) + inked(box(r.x, r.y, r.w, r.h), BACK, p) + flat(box(r.x, r.y + r.h * 0.84, r.w, r.h * 0.16), BACK_FOOT) + flat(box(r.x, r.y, r.w, r.h * 0.07), DARK);
}

/** A cell before its things: its bars, and his pink tag on the lock. */
export function cellBars(s: Seat): string {
  const r = room(s), p = pen(s), many = Math.max(3, Math.min(6, Math.round(r.w / (r.h * 0.24)))), thick = Math.max(2, s.h * 0.026);
  let out = "";
  for (let i = 1; i <= many; i++) { const x = r.x + (r.w * i) / (many + 1); out += inked(box(x - thick / 2, r.y, thick, r.h), BAR, p * 0.7) + flat(box(x - thick / 2 + thick * 0.18, r.y, thick * 0.26, r.h), BAR_LIT); }
  const t = s.h * 0.09;
  return out + inked(box(r.x, r.y + r.h - thick * 0.6, r.w, thick * 1.2), FRAME_SHADE, p * 0.7) + inked(box(r.x + r.w - t * 0.7, r.y + r.h * 0.46, t, t * 1.3), TAG, p * 0.8);
}

/** The light that falls into a cell from the lamp under its lintel, and out over its foot. */
export function lampLight(s: Seat): string {
  const r = room(s), foot = r.y + r.h + s.h * 0.05;
  return `M${n(r.x + r.w * 0.36)} ${n(r.y)}H${n(r.x + r.w * 0.64)}L${n(r.x + r.w)} ${n(foot)}H${n(r.x)}Z`;
}

/** A cell nobody is in: its door shut, with no mark on it. */
export function spareCell(s: Seat): string {
  const p = pen(s), x = s.x + s.w * 0.5, w = Math.min(s.w * 0.62, s.h * 0.5), y = s.y + s.h * 0.14, h = s.h * 0.81;
  const bars = [0.25, 0.5, 0.75].map((f) => box(x - w * 0.22 + w * 0.44 * f - p, y + h * 0.13, p * 2, h * 0.2)).join("");
  return inked(box(x - w / 2 - s.h * 0.03, y - s.h * 0.03, w + s.h * 0.06, h + s.h * 0.03), FRAME_SHADE, p) + inked(box(x - w / 2, y, w, h), FRAME, p) + inked(box(x - w * 0.22, y + h * 0.13, w * 0.44, h * 0.2), DARK, p * 0.8) + flat(bars, BAR) + flat(ellipse(x + w * 0.34, y + h * 0.55, w * 0.05, w * 0.05), BAR);
}

/** His own cell's frame round the painting of it: no bars, and its door open. */
export const hisFrame = (s: Seat): string => stroke(box(s.x + 3, s.y + 3, s.w - 6, s.h - 6), INK, 9) + stroke(box(s.x + 3, s.y + 3, s.w - 6, s.h - 6), FRAME_LIT, 4);

/** Where `count` things stand in a cell, each a square of the picture: the back ones first. */
export function crowdIn(s: Seat, count: number): readonly Seat[] {
  const r = room(s);
  const back = count <= 2 ? 0 : Math.floor(count / 2), front = count - back;
  const side = Math.min(r.h * (count === 1 ? 0.96 : count === 2 ? 0.8 : count <= 4 ? 0.66 : 0.56), r.w * (count === 1 ? 1 : 0.72));
  const row = (many: number, foot: number, k: number): Seat[] => Array.from({ length: many }, (_, i) => {
    const d = side * k, room1 = Math.max(0, r.w - d);
    return { x: r.x + (many === 1 ? room1 / 2 : (room1 * i) / (many - 1)), y: foot - d, w: d, h: d };
  });
  return [...row(back, r.y + r.h * 0.72, 0.92), ...row(front, r.y + r.h * 0.99, 1)];
}
