import type { Size } from "../../../../packages/shell/src/game.ts";
import { box, flat, n, stroke } from "../lines.ts";
import cell from "./block/cell.webp?url";
import door from "./block/door.webp?url";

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

// The bays of his block as they were filmed: one with its steel door shut, one whose cell has bars (art-runs/yard-beast/asks/2026-12-27-block.json).
const DOOR = { url: door, w: 520, h: 520, /** Its door's frame, in its px. */ x: 170, y: 124, wide: 180, high: 380 } as const;
/** The barred front alone, its frame at its edges; its five bars' middles and how thick they are, in shares of its width, and how low they stand, of its height. */
const CELL = { url: cell, bars: [0.107, 0.304, 0.497, 0.692, 0.886], thick: 0.042, to: 0.962 } as const;
/** Both, for whoever has them come before the picture stands there (../next.ts). */
export const BAYS: readonly string[] = [door, cell];
const FLOOR = "#1b1b16", EDGE = "#0e0f0b", FRAME = "#6a6e62", TAG = "#e23aae";

/** The inside of a cell's frame, where its things stand. */
export const room = (s: Seat): Seat => ({ x: s.x + s.w * 0.09, y: s.y + s.h * 0.2, w: s.w * 0.82, h: s.h * 0.72 });

const front = (s: Seat): Seat => ({ x: s.x + s.w * 0.045, y: s.y + s.h * 0.045, w: s.w * 0.91, h: s.h * 0.91 });
const picture = (url: string, r: Seat, more = ""): string => `<image href="${url}" x="${n(r.x)}" y="${n(r.y)}" width="${n(r.w)}" height="${n(r.h)}" preserveAspectRatio="none"${more}/>`;

/** The dark under the rows, and the floor at the block's foot. */
export const blockWall = ({ w, h }: Size): string => flat(box(0, 0, w, h), FLOOR) + flat(box(0, h * 0.945, w, h * 0.008), EDGE);

/** A bay of the block's wall with nobody in it: its door shut, with no mark on it. */
export function spareCell(s: Seat): string {
  const k = (s.h * 0.85) / DOOR.high, x = s.w / 2 - (DOOR.x + DOOR.wide / 2) * k, y = s.h * 0.1 - DOOR.y * k;
  return `<svg x="${n(s.x)}" y="${n(s.y)}" width="${n(s.w + 0.6)}" height="${n(s.h + 0.6)}">${picture(DOOR.url, { x, y, w: DOOR.w * k, h: DOOR.h * k })}</svg>`;
}

/** A cell behind its things: the bay's wall, its frame, and the room in it. */
export const cellBehind = (s: Seat): string => spareCell(s) + picture(CELL.url, front(s));

/** A cell before its things: its bars and the rail they stand on, and his pink tag on the lock. */
export function cellBars(s: Seat): string {
  const f = front(s), r = room(s), t = s.h * 0.09, id = `bars-${n(s.x)}-${n(s.y)}`;
  const bars = CELL.bars.map((at) => box(f.x + (at - CELL.thick / 2) * f.w, f.y, CELL.thick * f.w, CELL.to * f.h)).join("") + box(f.x, f.y + CELL.to * f.h, f.w, f.h);
  return `<clipPath id="${id}"><path d="${bars}"/></clipPath>${picture(CELL.url, f, ` clip-path="url(#${id})"`)}${flat(box(r.x + r.w - t * 0.7, r.y + r.h * 0.46, t, t * 1.3), TAG)}`;
}

/** The light that falls into a cell from the lamp under its lintel, and out over its foot. */
export function lampLight(s: Seat): string {
  const r = room(s), foot = r.y + r.h + s.h * 0.05;
  return `M${n(r.x + r.w * 0.36)} ${n(r.y)}H${n(r.x + r.w * 0.64)}L${n(r.x + r.w)} ${n(foot)}H${n(r.x)}Z`;
}

/** His own cell's frame round the painting of it: no bars, and its door open. */
export const hisFrame = (s: Seat): string => stroke(box(s.x + 3, s.y + 3, s.w - 6, s.h - 6), EDGE, 9) + stroke(box(s.x + 3, s.y + 3, s.w - 6, s.h - 6), FRAME, 4);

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
