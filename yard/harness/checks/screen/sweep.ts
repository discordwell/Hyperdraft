// The resize sweep's record and its three tests (DESIGN 7.4; B5.13-resize, the owner 2026-12-06: "it'd be nice to
// handle resizing much more gracefully because right now it just kind of awkwardly pops in"). `loops/resize.ts` walks
// a live page through the grid of window sizes a frame at a time and writes the record; the check
// `screen.resize-sweep` reads it. The tests are pure functions of the record, so a planted record fails them as a
// planted page would.
//
// 1. No blank frame: the stage is never drawn from an empty buffer.
// 2. The layout after a resize equals the layout loaded fresh at that size: at each size of the grid the sweep stops,
//    waits, and its boxes are held to a page opened at that size.
// 3. Between two neighbouring sizes of the sweep (two frames in a row) no control's or region's box moves farther than
//    the window's edges moved, by more than the layout's own rate. Read literally ("no farther than the window's edge
//    moved") the test fails smooth scaling: the client's box scales with the window's height below 768 high and its
//    rectangles interpolate between their 1024 and 1440 values, so on the trunk the run bar's buttons move 39 px while
//    the window grows 20 by 23 at 1280 by 720, with no pop. So a box may move MOVE_PER_PX times the two edges' moves
//    together (|dw| + |dh|), the same rate gfx/resize.ts holds region centres to, and MOVE_TOL more. A jump (columns
//    swapped for rows, a control thrown across the screen) moves hundreds of pixels on a step of a few.

import { join } from "node:path";

/** A box as [x, y, w, h] in the window's CSS pixels. */
export type Rect = readonly [number, number, number, number];

/** What one frame of the sweep showed, read after layout and before paint. */
export type SweepSample = {
  readonly i: number;
  readonly vw: number;
  readonly vh: number;
  /** What the screen shows past its kind (a screen that moves on by itself changes it). */
  readonly view: string;
  /** The stage canvas's buffer was resized and nothing drawn into it since; null with no stage. */
  readonly blank: boolean | null;
  /** Each control (`c:<id>`, the facts' id scheme) and region (`r:<name>#<n>`) drawn, at its box. */
  readonly boxes: Readonly<Record<string, Rect>>;
};

/** One size of the grid where the sweep stopped: its boxes after the resize, and a page's opened fresh at that size. */
export type SweepStop = {
  readonly size: string;
  readonly resized: SweepSample;
  readonly fresh: SweepSample;
};

export type SweepScreen = {
  readonly name: string;
  readonly samples: readonly SweepSample[];
  readonly stops: readonly SweepStop[];
  /** Why the screen could not be swept, or null. */
  readonly error: string | null;
};

export type TestId = "blank" | "fresh" | "jump";
export const TESTS: readonly TestId[] = ["blank", "fresh", "jump"];

export type Finding = { readonly test: TestId; readonly screen: string; readonly text: string };

/** A fault planted into the live page, the test it aims at, and its sweep, which the tests are run on again. */
export type LivePlant = { readonly plant: string; readonly aims: TestId; readonly what: string; readonly sweep: SweepScreen };

export type SweepRecord = {
  /** The game swept; a record written before it named one has none. */
  readonly game?: string;
  readonly version: number;
  /** The client build swept (loops/facts.ts buildId). */
  readonly build: string;
  readonly at: string;
  /** The grid, in the order the sweep visited it. */
  readonly sizes: readonly string[];
  readonly screens: readonly SweepScreen[];
  readonly plants: readonly LivePlant[];
};

export const SWEEP_VERSION = 1;

/** Where the sweep writes a game's record, under the yard/ folder (facts.ts `gameCache`: one folder a game). Not in git. */
export const recordSubpath = (gameId: string): string => join("loops", ".cache", gameId, "resize", "record.json");

/** CSS pixels a box may differ from the fresh page's (sub-pixel layout). */
export const FRESH_TOL = 1;
/** CSS pixels anything may move on its own between two frames (rounding, a figure's sway): gfx/resize.ts MOVE_TOL. */
export const MOVE_TOL = 2.5;
/** How fast a box may move against the window's edges: gfx/resize.ts MOVE_PER_PX, a rectangle between its 1024 and 1440 values. */
export const MOVE_PER_PX = 1.5;

/** How far a box may move between two frames: the layout's rate times how far the window's two edges moved. */
export const allowedMove = (p: { readonly vw: number; readonly vh: number }, x: { readonly vw: number; readonly vh: number }): number =>
  MOVE_PER_PX * (Math.abs(x.vw - p.vw) + Math.abs(x.vh - p.vh)) + MOVE_TOL;

const fmt = (r: Rect): string => `${Math.round(r[0])},${Math.round(r[1])} ${Math.round(r[2])}x${Math.round(r[3])}`;

/** How far a box moved: the most any of its four edges moved. */
export function edgeMove(a: Rect, b: Rect): number {
  return Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[0] + b[2] - (a[0] + a[2])), Math.abs(b[1] + b[3] - (a[1] + a[3])));
}

/** Test 1: frames whose stage is blank. */
export function blankFrames(s: SweepScreen): Finding[] {
  return s.samples.filter((x) => x.blank === true).map((x) => ({ test: "blank", screen: s.name, text: `frame ${x.i} at ${x.vw}x${x.vh}: the stage is blank (its buffer was resized and nothing drawn yet)` }));
}

/** Test 2: at each stop, every box after the resize equals the fresh page's, and the same boxes are drawn. */
export function staleLayouts(s: SweepScreen): Finding[] {
  const out: Finding[] = [];
  for (const stop of s.stops) {
    const a = stop.resized.boxes;
    const b = stop.fresh.boxes;
    const onlyResized = Object.keys(a).filter((k) => !(k in b));
    const onlyFresh = Object.keys(b).filter((k) => !(k in a));
    if (onlyResized.length > 0) out.push({ test: "fresh", screen: s.name, text: `at ${stop.size} after resizing, drawn but not on a fresh page: ${onlyResized.slice(0, 6).join(", ")}${onlyResized.length > 6 ? ", ..." : ""}` });
    if (onlyFresh.length > 0) out.push({ test: "fresh", screen: s.name, text: `at ${stop.size} after resizing, missing that a fresh page draws: ${onlyFresh.slice(0, 6).join(", ")}${onlyFresh.length > 6 ? ", ..." : ""}` });
    for (const [k, r] of Object.entries(a)) {
      const f = b[k];
      if (f !== undefined && edgeMove(r, f) > FRESH_TOL) out.push({ test: "fresh", screen: s.name, text: `at ${stop.size}: ${k} stands at ${fmt(r)} after resizing and at ${fmt(f)} on a fresh page` });
    }
  }
  return out;
}

/** Test 3: between two frames in a row showing the same view, no box moves farther than the window's change explains. */
export function jumps(s: SweepScreen): Finding[] {
  const out: Finding[] = [];
  for (let n = 1; n < s.samples.length; n++) {
    const p = s.samples[n - 1]!;
    const x = s.samples[n]!;
    if (p.view !== x.view) continue;
    const allow = allowedMove(p, x);
    for (const [k, r] of Object.entries(x.boxes)) {
      const was = p.boxes[k];
      if (was === undefined) continue;
      const moved = edgeMove(was, r);
      if (moved > allow)
        out.push({ test: "jump", screen: s.name, text: `frame ${x.i} at ${x.vw}x${x.vh} (was ${p.vw}x${p.vh}): ${k} moved ${Math.round(moved)} px (${fmt(was)} to ${fmt(r)}); the window's change explains ${Math.round(allow)}` });
    }
  }
  return out;
}

/** Every finding of the three tests on one screen. */
export function sweepFindings(s: SweepScreen): Finding[] {
  return [...blankFrames(s), ...staleLayouts(s), ...jumps(s)];
}

/** Which tests a screen fails. */
export function failedTests(s: SweepScreen): TestId[] {
  const f = sweepFindings(s);
  return TESTS.filter((t) => f.some((x) => x.test === t));
}

/** Whether the tests saw a live plant: its sweep ran and fails the test it aims at. */
export const caught = (p: LivePlant): boolean => p.sweep.error === null && failedTests(p.sweep).includes(p.aims);
