// The layout frame every screen shares (SPEC §3.1 `Layout`, §5.4): one pure
// function from the viewport to a design box. Between 1024 by 768 and 1440 by
// 900 the box is the viewport and rectangles interpolate; a side past that
// range keeps its nearest in-range size and the box scales uniformly to fit the
// viewport and centres on ink: larger past 1440 by 900, smaller below 1024 wide
// or 768 high. A window 1440 wide or more is filled to both edges: where it is
// wider than that box's shape, the box is widened to it, up to `WIDEST`, height
// and scale as they were (the shell's `boxFor`, `fills`). Only a viewport the box
// would shrink below 60% of itself in asks for landscape. React and Pixi both place from these rectangles, so a sprite
// and its plate never disagree.
//
// On a phone (the YARD kit, DESIGN 1.1-1.2): a second box, the phone's, beside the desk's. Her Mark lays its pages out
// in both (`CLIENT_FORMS`); a window the desk's box fits gets it (`frameFor`), and a phone held landscape gets the
// phone's, the viewport itself at scale 1 between 712 by 300 and 932 by 430, so a design pixel is a CSS pixel there.
// The forms' ranges and the choice between them are the shell's own (packages/shell/src/layout/screens.ts, imported
// whole: it holds no more than pure functions and types), so the harness's phone checks read both clients alike.

import type { Form, FormRange, Insets } from "../../../../shell/src/layout/screens.ts";
import { FORMS, NARROW, NO_INSETS, WIDE, WIDEST, boxFor, boxOf, smallestFor } from "../../../../shell/src/layout/screens.ts";

export type { Form, FormRange, Insets };
export { FORMS, NARROW, NO_INSETS, WIDE, WIDEST, smallestFor };

export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Point = { readonly x: number; readonly y: number };
export type Size = { readonly w: number; readonly h: number };

/** The design box: its size in design pixels, and how it maps onto the viewport. */
export type Frame = {
  readonly size: Size;
  readonly scale: number;
  readonly offset: Point;
  /** 0 at 1024 wide, 1 at 1440 and in any box wider (clamped), for x and width: past 1440 a page places by `size.w` (`spare`). */
  readonly fx: number;
  /** 0 at 768 high, 1 at 900 (clamped), for y and height. */
  readonly fy: number;
  /**
   * The box's form: "phone" for a phone held landscape (its own layouts), absent or "desk" for the desk's. Optional, so
   * a frame written before the phone form (a test's literal) is the desk's.
   */
  readonly form?: Form;
  /** How far the window reaches past the box (`pastOf`), where the page knows its window. */
  readonly past?: Insets;
};

export type FrameResult = { readonly ok: true; readonly frame: Frame } | { readonly ok: false; readonly reason: "landscape" };

/**
 * The forms Her Mark lays its pages out in: the desk's, then the phone's (the YARD kit; owner, 2026-12-19: "I want to
 * play them on my phone").
 */
export const CLIENT_FORMS: readonly Form[] = ["desk", "phone"];

/**
 * Why no box is drawn (the shell's `BoxResult` reasons): `landscape`, a window too small for the desk's box in a client
 * without the phone's; `turn`, a phone held upright that would fit turned; `small`, a window too small either way.
 */
export type Ask = "landscape" | "turn" | "small";

export type FormResult = { readonly ok: true; readonly frame: Frame } | { readonly ok: false; readonly reason: Ask };

/** A window of 1440 or more is filled to both edges; a narrower one keeps the frame it has always had. */
const fills = (viewport: Size): boolean => viewport.w >= WIDE.w;

/** The design pixels a box is wider than the widest layout tables (1440): what a page has to spend past them. */
export const spare = (f: Pick<Frame, "size">): number => Math.max(0, f.size.w - WIDE.w);

/**
 * The frame for a window in the first of `forms` that fits it inside the device's insets (the shell's `boxOf`). For a
 * window the desk's box fits, the frame is `frameFor`'s with `form: "desk"`.
 */
export function frameOf(viewport: Size, forms: readonly Form[] = CLIENT_FORMS, insets: Insets = NO_INSETS): FormResult {
  const r = boxOf(viewport, forms, insets, fills(viewport));
  if (!r.ok) return { ok: false, reason: r.reason };
  const b = r.box;
  return { ok: true, frame: { size: b.size, scale: b.scale, offset: b.offset, fx: b.fx, fy: b.fy, form: b.form ?? "desk" } };
}

/** How far a window reaches past a box in it on each side, in the box's own px: a band past the widest box, a phone's notch and home bar. */
export function pastOf(f: Frame, window: Size): Insets {
  const over = (px: number): number => Math.max(0, px) / f.scale;
  return { top: over(f.offset.y), right: over(window.w - f.offset.x - f.size.w * f.scale), bottom: over(window.h - f.offset.y - f.size.h * f.scale), left: over(f.offset.x) };
}

/**
 * The box as if it were the whole window, for a page drawn out to every edge of it (the title). Regression (the owner's
 * side, 2026-12-24): at 1280 by 720 the title's picture ended 40 px before the window did, a strip of bare ground on each side.
 */
export function wholeOf(f: Frame): Frame {
  const p = f.past ?? NO_INSETS;
  return { ...f, size: { w: p.left + f.size.w + p.right, h: p.top + f.size.h + p.bottom }, past: NO_INSETS };
}

/** The `inset` of what lies over the whole window and not the box alone, whatever its shape: the dark behind a sheet, a press outside it. The box or the root cuts it off. */
export const OVER_WINDOW = "-60vw";

/** Whether a frame is the phone's. */
export const isPhone = (f: { readonly form?: Form } | null | undefined): boolean => f?.form === "phone";

/**
 * The box for a viewport: each side the viewport's, held between its 1024 by 768 and 1440 by 900 sizes, then scaled
 * to fit the viewport whole. Regression (2026-12-06, BRIEF 5.12, the owner: "The side button to move on sometimes
 * was clipped."): a viewport wider than 1440 and shorter than 768 (1920 by 720) took its height as the box's, shorter
 * than any layout is drawn for, and the box clipped the bottom of every screen; and a window shorter than 700 (a
 * laptop's browser, or one at 125%) showed only the landscape ask. Regression (2026-12-22, the owner's window): at 1728
 * by 934 a dark band 117 px wide stood at each side of every page.
 */
export function frameFor(viewport: Size): FrameResult {
  const r = boxFor(viewport, "desk", fills(viewport));
  if (!r.ok) return { ok: false, reason: "landscape" };
  const { form: _desk, ...frame } = r.box;
  return { ok: true, frame };
}

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;

/** A rectangle between its 1024 by 768 and 1440 by 900 values: x and w on width, y and h on height. */
export function between(narrow: Rect, wide: Rect, f: Frame): Rect {
  return { x: lerp(narrow.x, wide.x, f.fx), y: lerp(narrow.y, wide.y, f.fy), w: lerp(narrow.w, wide.w, f.fx), h: lerp(narrow.h, wide.h, f.fy) };
}

export const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** The box round a polygon. */
export function boundsOf(poly: readonly Point[]): Rect {
  const xs = poly.map((p) => p.x);
  const ys = poly.map((p) => p.y);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

export function bottom(r: Rect): number {
  return r.y + r.h;
}

export function right(r: Rect): number {
  return r.x + r.w;
}

type Pt = { readonly x: number; readonly y: number };

const cross2 = (o: Pt, a: Pt, b: Pt): number => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

/** Whether segments ab and cd cross or touch. */
function segmentsMeet(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = cross2(c, d, a);
  const d2 = cross2(c, d, b);
  const d3 = cross2(a, b, c);
  const d4 = cross2(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  const on = (p: Pt, q: Pt, r: Pt) => Math.min(p.x, q.x) <= r.x && r.x <= Math.max(p.x, q.x) && Math.min(p.y, q.y) <= r.y && r.y <= Math.max(p.y, q.y);
  return (d1 === 0 && on(c, d, a)) || (d2 === 0 && on(c, d, b)) || (d3 === 0 && on(a, b, c)) || (d4 === 0 && on(a, b, d));
}

/** Whether a triangle and a rectangle share any point: a corner of one inside the other, or two edges crossing. */
export function triangleMeetsRect(tri: readonly Pt[], r: Rect): boolean {
  const inRect = (p: Pt) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  if (tri.some(inRect)) return true;
  const corners = [{ x: r.x, y: r.y }, { x: r.x + r.w, y: r.y }, { x: r.x + r.w, y: r.y + r.h }, { x: r.x, y: r.y + r.h }];
  const [a, b, c] = tri as [Pt, Pt, Pt];
  const inTri = (p: Pt) => {
    const s1 = cross2(a, b, p);
    const s2 = cross2(b, c, p);
    const s3 = cross2(c, a, p);
    return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
  };
  if (corners.some(inTri)) return true;
  const edges = [[a, b], [b, c], [c, a]] as const;
  return edges.some(([p, q]) => corners.some((k, i) => segmentsMeet(p, q, k, corners[(i + 1) % 4]!)));
}
