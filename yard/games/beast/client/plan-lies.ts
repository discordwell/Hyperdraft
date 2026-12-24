// Where everything of an act's plan stands (2026-12-24, as asked: the plan lies on a desk as it does on a phone). The act
// reads from left to right: its first row stands at the left, its last at the right, each row's rooms down its column. A
// phone's room is a finger's size with the room drawn inside it (phone/pages.tsx `phonePlanGeometry`); a desk's is what is
// drawn. grid.tsx draws it, and history.tsx a past video's; nothing here is drawn, so tests and layouts read it alone.
// Only in the desk's map drawer does it stand, the first row at the foot: a strip at the page's side holds the whole act,
// and the cards he chooses between stay in sight beside it (2026-12-24, asked for so).

import type { Game } from "../../../packages/core/src/index.ts";
import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts, Point } from "../../../packages/shell/src/page.ts";

/** The act's rows from left to right, and the places down a row's column. */
export const PLAN_ROWS = 12;
export const PLAN_COLS = 7;

/** The places a row's stops stand in, from the top: two at the third and fifth, three at the second, fourth and sixth, four at every other one. */
export function columnsOf(n: number): readonly number[] {
  if (n <= 1) return [3];
  if (n === 2) return [2, 4];
  if (n === 3) return [1, 3, 5];
  if (n === 4) return [0, 2, 4, 6];
  return Array.from({ length: n }, (_, i) => (i * (PLAN_COLS - 1)) / (n - 1));
}

/** The plan in a box: the sheet's paper, what a press on a room takes, the room drawn in it, how far two rooms stand apart across and down, and whether the act reads from the foot up (`stands`) and not from the left. */
export type PlanGeometry = { readonly stands?: true; readonly paper: Rect; readonly room: Size; readonly drawn: Size; readonly pitch: Point; at(row: number, col: number): Rect; drawnAt(row: number, col: number): Rect };

/** A room drawn: its share of its row's width, which leaves the ways between two rows the rest, and its height by its width. */
const DESK = { share: 0.62, tall: 1.1, between: 0.65, edge: 10 } as const;
/** What stands clear over and under the sheet where a page has it: the boss's page, which reaches over its top edge, and what lies in the picture's lower corners. */
const CLEAR = { over: 48, under: 48, up: 24 } as const;

/** The plan on a desk: across `room` but for `side` px at each end, as tall as its rooms make it; a little over the middle, or at `top`. */
export function deskPlanGeometry(rows: number, room: Size, at: { readonly side: number; readonly top?: number }): PlanGeometry {
  const w = room.w - 2 * at.side, x = at.side;
  const px = w / Math.max(1, rows);
  // Four rooms down a column, and the room between them.
  const down = 4 + 3 * DESK.between;
  const dw = Math.round(px * DESK.share);
  const dh = Math.round(Math.min(dw * DESK.tall, (room.h - CLEAR.over - CLEAR.under - 2 * DESK.edge) / down));
  const h = Math.round(dh * down) + 2 * DESK.edge;
  const y = Math.round(at.top ?? Math.max(CLEAR.over, (room.h - h) / 2 - CLEAR.up));
  const py = (h - 2 * DESK.edge - dh) / (PLAN_COLS - 1);
  const drawnAt = (row: number, col: number): Rect => ({ x: Math.round(x + (row + 0.5) * px - dw / 2), y: Math.round(y + DESK.edge + col * py), w: dw, h: dh });
  return { paper: { x, y, w, h }, room: { w: dw, h: dh }, drawn: { w: dw, h: dh }, pitch: { x: px, y: py }, at: drawnAt, drawnAt };
}

/** A room of the standing plan: its share of its row's height, its width by its height, and the paper at the sheet's edge. */
const STRIP = { share: 0.56, wide: 1.28, edge: 6 } as const;

/** The plan standing in a strip: across the whole of it and down the whole of it, a row's rooms side by side. */
export function stripPlanGeometry(rows: number, room: Size): PlanGeometry {
  const n = Math.max(1, rows), py = (room.h - 2 * STRIP.edge) / n;
  const dh = Math.round(py * STRIP.share), dw = Math.round(dh * STRIP.wide);
  const px = (room.w - 2 * STRIP.edge - dw) / (PLAN_COLS - 1);
  const drawnAt = (row: number, col: number): Rect => ({ x: Math.round(STRIP.edge + col * px), y: Math.round(STRIP.edge + (n - row - 0.5) * py - dh / 2), w: dw, h: dh });
  return { stands: true, paper: { x: 0, y: 0, w: room.w, h: room.h }, room: { w: dw, h: dh }, drawn: { w: dw, h: dh }, pitch: { x: px, y: py }, at: drawnAt, drawnAt };
}

/** A stop's room on the sheet, from the sheet's corner: `hit`, what a press takes. */
export type Room = { readonly id: string; readonly box: Rect; readonly hit: Rect; readonly cx: number; readonly cy: number; readonly wide: boolean };

/** The sheet: its paper where the page has it, each stop's room, and how large its lines are drawn (1 on a phone). */
export type Sheet = { readonly stands: boolean; readonly paper: Rect; readonly pitch: Point; readonly unit: number; readonly rooms: ReadonlyMap<string, Room> };

/** A named room alone in its row takes this many places of it (the coordinator's choice, 2026-12-19). */
const WIDE = 3.4;
/** The width a room is drawn at where the plan's lines are 1 px to the unit. */
const UNIT_W = 42;

/** The rows a plan has, and never fewer than an act's. */
export const rowsOf = (map: Pick<MapFacts, "stops">): number => Math.max(PLAN_ROWS, ...map.stops.map((s) => (s.row ?? 0) + 1));

/** Every stop's room. A room the plan names (content `StopKindDef.named`: the middle room, the last guard post) standing alone in its row reaches along it. */
export function sheetOf(map: MapFacts, geo: PlanGeometry, g: Game): Sheet {
  const { paper } = geo, stands = geo.stands === true;
  const on = (r: Rect): Rect => ({ ...r, x: r.x - paper.x, y: r.y - paper.y });
  const rows = new Map<number, MapStopFacts[]>();
  for (const s of map.stops) rows.set(s.row ?? 0, [...(rows.get(s.row ?? 0) ?? []), s]);
  const rooms = new Map<string, Room>();
  for (const [row, stops] of rows) {
    const cols = columnsOf(stops.length);
    [...stops].sort((a, b) => (a.col ?? 0) - (b.col ?? 0)).forEach((s, i) => {
      const wide = stops.length === 1 && g.content.map?.kinds[s.kind]?.named === true;
      const small = on(geo.drawnAt(row, cols[i]!)), press = on(geo.at(row, cols[i]!));
      const w = wide && stands ? Math.round(WIDE * geo.pitch.x) : small.w;
      const h = wide && !stands ? Math.round(Math.min(paper.h, WIDE * geo.pitch.y)) : small.h;
      const cx = small.x + small.w / 2, cy = small.y + small.h / 2;
      const box = { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w, h };
      rooms.set(s.id, { id: s.id, box, hit: !wide ? press : stands ? box : { ...press, y: box.y, h: Math.max(press.h, h) }, cx, cy, wide });
    });
  }
  return { stands, paper, pitch: geo.pitch, unit: Math.max(1, geo.drawn.w / UNIT_W), rooms };
}

/** A way between two rooms on the sheet: from the earlier room's door to the later one's. */
export type CorridorLine = readonly (readonly [number, number])[];

/** How far apart a room's doors stand, by the length of the side they are in, and the most of it they take together. */
const DOORS = { apart: 0.24, most: 0.72 } as const;

/**
 * Every way of the plan by its path's key (`a>b`): straight from a door of its own on the room's right side to a door of
 * its own on the next one's left (from its top to the next one's foot where the plan stands), the doors along each side in
 * the order of the rooms they lead to, so no two ways of one room run into each other. Regression (the first-timer, T7 r3, 2026-12-12): ways that shared a door lay on each other
 * and read as one, and a room seemed to lead to rooms it does not.
 */
export function corridorsOf(map: Pick<MapFacts, "paths">, sheet: Sheet): ReadonlyMap<string, CorridorLine> {
  const door = (room: Room, others: readonly Room[], to: Room): number => {
    const along = (r: Room): number => (sheet.stands ? r.cx : r.cy);
    const all = [...new Set(others)].sort((a, b) => along(a) - along(b)), n = all.length;
    const step = n < 2 ? 0 : Math.min(DOORS.apart, DOORS.most / (n - 1)) * (sheet.stands ? room.box.w : room.box.h);
    return along(room) + (all.indexOf(to) - (n - 1) / 2) * step;
  };
  const ways = map.paths.flatMap(([a, b]) => {
    const from = sheet.rooms.get(a), to = sheet.rooms.get(b);
    return from === undefined || to === undefined ? [] : [{ key: `${a}>${b}`, from, to }];
  });
  return new Map(ways.map(({ key, from, to }) => {
    const out = door(from, ways.filter((w) => w.from === from).map((w) => w.to), to), into = door(to, ways.filter((w) => w.to === to).map((w) => w.from), from);
    return [key, sheet.stands ? [[out, from.box.y], [into, to.box.y + to.box.h]] : [[from.box.x + from.box.w, out], [to.box.x, into]]] as const;
  }));
}

/** The ways' widths, in the sheet's units: the paper either side that keeps two that cross apart, the print's edge, its tint, his chalk. */
export const CORRIDOR = { casing: 7, print: 5, tint: 3, chalk: 2.5 } as const;

/** The order the ways are drawn in: the shut ones first, so an open one passes over a shut one. */
export function corridorOrder<P extends readonly [string, string]>(paths: readonly P[], shut: (a: string, b: string) => boolean): readonly P[] {
  return [...paths.filter(([a, b]) => shut(a, b)), ...paths.filter(([a, b]) => !shut(a, b))];
}

/** A page's title in lines of whole words: one, or two as even as its words let them be. */
export function titleLines(title: string): readonly string[] {
  const words = title.split(/\s+/).filter((w) => w !== "");
  if (words.length <= 1 || title.length <= 9) return [title];
  let best: readonly string[] = [title];
  for (let i = 1; i < words.length; i++) {
    const two = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (Math.max(...two.map((l) => l.length)) < Math.max(...best.map((l) => l.length))) best = two;
  }
  return best;
}

/** The boss's page by form: its title's letters, its picture's height at the most, its least width, how far it reaches over the sheet's top, and what it keeps clear of the sheet's edge and of the room under it. */
const PAGE = { desk: { px: 20, picture: 96, least: 128, over: 44, edge: 14 }, phone: { px: 12, picture: 56, least: 78, over: -4, edge: 4 } } as const;
/** The least a phone's letters are drawn at. */
const PAGE_PX_LEAST = 11;
/** What it keeps clear of the last rooms and of the sheet's edge where it is pinned beside them. */
const BESIDE = 8;
const PAGE_IN = { pin: 9, foot: 6, sides: 9, letter: 0.64, line: 1.05 } as const;

/**
 * Where the boss's page is pinned: over the act's last room, at the sheet's end, clear of the room itself, and on a plan
 * that stands beside its last two rooms, in the corner on their right; its title's size and its picture's height.
 */
export function bossPageOf(sheet: Sheet, last: Room, title: string, phone: boolean): Rect & { readonly px: number; readonly picture: number } {
  const p = phone ? PAGE.phone : PAGE.desk, lines = titleLines(title);
  // On the smallest phones a long name's letters are a little smaller, so that the page stays clear of the rooms two rows before it.
  const longest = Math.max(...lines.map((l) => l.length)) * PAGE_IN.letter;
  const beside = last.box.x + last.box.w + BESIDE;
  const free = sheet.stands ? sheet.paper.w - BESIDE - beside : sheet.paper.w - p.edge - (last.cx - 2 * sheet.pitch.x + last.box.w / 2 + 2);
  const px = Math.min(p.px, Math.max(PAGE_PX_LEAST, Math.floor((10 * (free - 2 * PAGE_IN.sides)) / longest) / 10));
  const w = Math.round(Math.max(p.least, longest * px + 2 * PAGE_IN.sides));
  const y = sheet.stands ? BESIDE : -Math.min(p.over, sheet.paper.y - 4);
  const x = Math.round(sheet.stands ? beside + (free - w) / 2 : Math.min(sheet.paper.w - w - p.edge, last.cx - w / 2));
  // Down to the first room under any part of it.
  const under = Math.min(...[...sheet.rooms.values()].filter((r) => r.box.x < x + w && x < r.box.x + r.box.w).map((r) => r.box.y));
  const words = PAGE_IN.pin + lines.length * px * PAGE_IN.line, clear = (sheet.stands ? last.box.y + 2 * sheet.pitch.y : under - p.edge) - p.edge - y;
  const picture = Math.round(Math.max(0, Math.min(p.picture, clear - words - PAGE_IN.foot)));
  return { x, y, w, h: Math.round(words + picture + PAGE_IN.foot), px, picture };
}
