// The layout frame every screen shares (SPEC §3.1 `Layout`, §5.4): one pure
// function from the viewport to a design box. Between 1024 by 768 and 1440 by
// 900 the box is the viewport and rectangles interpolate; above, the 1440 by
// 900 box scales uniformly to fit and centres on ink; below 1024 wide or 700
// high, the client asks for landscape. React and Pixi both place from these
// rectangles, so a sprite and its plate never disagree.

export type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Point = { readonly x: number; readonly y: number };
export type Size = { readonly w: number; readonly h: number };

export const WIDE: Size = { w: 1440, h: 900 };
export const NARROW: Size = { w: 1024, h: 768 };
export const MIN_SIZE: Size = { w: 1024, h: 700 };

/** The design box: its size in design pixels, and how it maps onto the viewport. */
export type Frame = {
  readonly size: Size;
  readonly scale: number;
  readonly offset: Point;
  /** 0 at 1024 wide, 1 at 1440 (clamped), for x and width. */
  readonly fx: number;
  /** 0 at 768 high, 1 at 900 (clamped), for y and height. */
  readonly fy: number;
};

export type FrameResult = { readonly ok: true; readonly frame: Frame } | { readonly ok: false; readonly reason: "landscape" };

const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);

export function frameFor(viewport: Size): FrameResult {
  if (viewport.w < MIN_SIZE.w || viewport.h < MIN_SIZE.h) return { ok: false, reason: "landscape" };
  if (viewport.w <= WIDE.w && viewport.h <= WIDE.h) {
    const size = { w: viewport.w, h: Math.max(viewport.h, NARROW.h) };
    const scale = Math.min(1, viewport.h / size.h);
    return {
      ok: true,
      frame: { size, scale, offset: { x: (viewport.w - size.w * scale) / 2, y: 0 }, fx: clamp01((size.w - NARROW.w) / (WIDE.w - NARROW.w)), fy: clamp01((size.h - NARROW.h) / (WIDE.h - NARROW.h)) },
    };
  }
  // Wider or taller than 1440 by 900 on one side: keep the in-range side, scale the box to fit.
  const size = { w: Math.min(viewport.w, WIDE.w), h: Math.min(viewport.h, WIDE.h) };
  const scale = Math.min(viewport.w / size.w, viewport.h / size.h);
  return {
    ok: true,
    frame: {
      size,
      scale,
      offset: { x: (viewport.w - size.w * scale) / 2, y: (viewport.h - size.h * scale) / 2 },
      fx: clamp01((size.w - NARROW.w) / (WIDE.w - NARROW.w)),
      fy: clamp01((size.h - NARROW.h) / (WIDE.h - NARROW.h)),
    },
  };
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

export function bottom(r: Rect): number {
  return r.y + r.h;
}

export function right(r: Rect): number {
  return r.x + r.w;
}
