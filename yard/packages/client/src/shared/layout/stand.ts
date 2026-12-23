// Where a spot on the picture stands a figure (encounter v2 2.6; core's
// `Mark`): x as a share of the picture's width as it is shown (a reverse
// shot's spots are already on the side the camera turned to: Augie's always
// lie left of the enemies' row, lint 20), and `lift` raising the feet, as a
// share of the picture's height, for stairs and sills.
//
// A raised spot stands further back, so the figure there is drawn smaller, as
// the picture's own perspective makes it: with the heads at the ruling's 40%
// line and the feet at 82% (the maintainer's ruling, 2026-12-03), a figure
// whose feet rise by r is drawn at 1 - r / 0.42 of its size, and its head stays
// on the 40% line, so a figure on the stairs or behind the fight line never
// rises into the case band. Bystanders and waiting figures stand a step
// upstage of the fight line at 85% (encounter v2 2.6: "behind the fight line
// at about 85% scale"; ui-v2 D12 and D15), so their feet rise by `UPSTAGE`
// before their own lift.

import type { Mark } from "@yard/core";
import type { Rect } from "./screens.ts";

/**
 * The whole-picture stage as shares of the picture (tools/art/finals.ts `STAGE`, the maintainer's ruling 2026-12-03;
 * review.py stands the detective at 0.17 of the width and one to three enemies at 0.62, 0.77 and 0.92). A plate is
 * 1672 by 941.
 */
export const STAGE = { head: 0.4, feet: 0.82, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92], aspect: 941 / 1672 } as const;

/** The picture's height from the heads' line to the feet's: a figure's size, as a share of the picture. */
const DEPTH = STAGE.feet - STAGE.head;

/** How far a bystander's or a waiting figure's feet rise behind the fight line: 85% of a figure's size. */
export const UPSTAGE = 0.15 * DEPTH;

/** The smallest a raised figure is drawn, so a sill's spot never draws a speck. */
const MIN_SCALE = 0.3;

export const markX = (m: Mark): number => (typeof m === "number" ? m : m.x);
export const markLift = (m: Mark): number => (typeof m === "number" ? 0 : m.lift);

/** A figure's place on screen: its feet, and its size as a share of what it would be on the fight line. */
export type Stand = { readonly x: number; readonly y: number; readonly scale: number };

/** Where `mark` stands a figure on `picture`, `rise` more of the picture's height upstage (bystanders: `UPSTAGE`). */
export function standAt(picture: Rect, mark: Mark, rise = 0): Stand {
  const up = markLift(mark) + rise;
  return { x: picture.x + markX(mark) * picture.w, y: picture.y + (STAGE.feet - up) * picture.h, scale: Math.max(MIN_SCALE, 1 - up / DEPTH) };
}

/** The smallest one with a seat is drawn, beside his own size, so that his head stays under `top`; what is still over it moves him down off his seat. */
const SEAT_LEAST = 0.8;

/** Where one of `height` sits with his seat at `mark` (assets/acts/look.ts `seats`), his head no higher than `top`. */
export function seatAt(picture: Rect, mark: Mark, height: number, top: number): { readonly x: number; readonly y: number; readonly height: number } {
  const y = picture.y + (STAGE.feet - markLift(mark)) * picture.h;
  const drawn = Math.min(height, Math.max(SEAT_LEAST * height, y - top));
  return { x: picture.x + markX(mark) * picture.w, y: Math.max(y, top + drawn), height: drawn };
}

/**
 * A standing figure's box on screen from its feet and drawn height: the art's canvas shape where the manifest has
 * one (its alpha is about the middle 80% of the canvas's width), else a figure 0.4 as wide as tall.
 */
export function figureBox(feet: { readonly x: number; readonly y: number }, height: number, canvas: readonly [number, number] | null, anchor: number | null): Rect {
  const aspect = canvas === null ? 0.4 : (canvas[0] / canvas[1]) * 0.8;
  const w = height * aspect;
  const left = canvas === null || anchor === null ? 0.5 : anchor / canvas[0];
  return { x: feet.x - w * left, y: feet.y - height, w, h: height };
}

/** A polygon on a plate, as shares of the unmirrored picture (the art manifest's `ways`). */
type Opening = readonly (readonly [number, number])[];

/**
 * A figure standing in a way's opening: its feet and height on screen, the opening on screen, which clips it, and where
 * its face shows when it is seen from the chest up (null when the whole figure stands in the opening).
 */
export type InOpening = { readonly feet: { readonly x: number; readonly y: number }; readonly height: number; readonly clip: readonly { readonly x: number; readonly y: number }[]; readonly face: { readonly x: number; readonly y: number } | null };

/** The opening on screen: the plate's polygon in the picture's pixels, flipped for a reverse shot. */
export function openingOnScreen(picture: Rect, opening: Opening, mirror: boolean): { readonly x: number; readonly y: number }[] {
  return opening.map(([x, y]) => ({ x: picture.x + (mirror ? 1 - x : x) * picture.w, y: picture.y + y * picture.h }));
}

/** Where the vertical line at `x` crosses a polygon: its top and bottom, or null where it misses. */
function spanAt(poly: readonly { readonly x: number; readonly y: number }[], x: number): { readonly top: number; readonly bottom: number } | null {
  let top = Number.POSITIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]!;
    if ((a.x <= x && b.x >= x) || (b.x <= x && a.x >= x)) {
      const y = a.x === b.x ? [a.y, b.y] : [a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y)];
      for (const v of y) {
        top = Math.min(top, v);
        bottom = Math.max(bottom, v);
      }
    }
  });
  return top <= bottom ? { top, bottom } : null;
}

/** Whether a point lies inside a polygon (even-odd). */
export function insidePolygon(poly: readonly { readonly x: number; readonly y: number }[], p: { readonly x: number; readonly y: number }): boolean {
  let inside = false;
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]!;
    if (a.y > p.y !== b.y > p.y && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x)) inside = !inside;
  });
  return inside;
}

/**
 * Where a figure of fight-line height `full` stands in a way's opening (ui-v2 D12: "clipped to the window or
 * doorway, so they read as people at the glass and not as holes"; the art manifest's `ways`), the `i`th of `n` there,
 * placed by the polygon and not by the floor line (screen A4, 2026-12-05: an upstaged rat at the drain's spot stood
 * above the drain's gap, clipped away to nothing). In an opening half again its height whose inside its upstage stand
 * at `mark` (`standAt`) lies in, it stands there (deep under the Jungle's arch). Otherwise, an opening it fits in
 * standing (a doorway, the wagon's door) stands it on the opening's sill, no taller than the opening; one it does not
 * fit in (a window, the cab's window, the drain's gap, a cellar door with steps going down) shows its head and
 * shoulders, as near the glass as a third of its height fills the opening, its face (`face`: shares of its height down
 * from its top and across from its feet) a third of the way down the part of the opening the plate's cut foreground
 * leaves open (Her Room's torn blind hangs over the window's upper half), and in the middle of the opening's width.
 * Side by side, the figures stand a third of a figure apart, as a wave waiting at one spot does.
 */
export function standInOpening(picture: Rect, opening: Opening, mirror: boolean, mark: Mark, full: number, opts: { readonly i?: number; readonly n?: number; readonly occluders?: readonly Opening[]; readonly face?: { readonly down: number; readonly across: number } } = {}): InOpening {
  const { i = 0, n = 1, occluders = [], face = { down: 0.1, across: 0 } } = opts;
  const clip = openingOnScreen(picture, opening, mirror);
  const xs = clip.map((p) => p.x);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const up = standAt(picture, mark, UPSTAGE);
  const upH = full * up.scale;
  const spread = Math.min(0.36 * upH, (x1 - x0) / Math.max(1, n));
  const mid = Math.max(x0, Math.min(x1, up.x));
  const x = Math.max(x0, Math.min(x1, mid + (i - (n - 1) / 2) * spread));
  const span = spanAt(clip, x) ?? { top: Math.min(...clip.map((p) => p.y)), bottom: Math.max(...clip.map((p) => p.y)) };
  const tall = span.bottom - span.top;
  // An opening a figure stands deep inside (the Jungle's arch, half again a man's height), with its spot in it: there.
  if (tall >= 1.4 * full && up.y <= span.bottom + 0.02 * tall && up.y - upH >= span.top - 0.05 * upH) return { feet: { x, y: up.y }, height: upH, clip, face: null };
  const standing = full * (1 - UPSTAGE / DEPTH);
  if (standing <= 1.1 * tall) {
    const h = Math.min(standing, 0.92 * tall);
    return { feet: { x, y: span.bottom - 0.02 * tall }, height: h, clip, face: null };
  }
  const h = Math.min(full, 3 * tall);
  // The open part's top: under any cut foreground that hangs over the opening's top at x.
  const open = occluders.reduce((top, o) => {
    const c = spanAt(openingOnScreen(picture, o, mirror), x);
    return c !== null && c.top <= top + 0.05 * tall && c.bottom > top ? Math.min(span.bottom, c.bottom) : top;
  }, span.top);
  const faceY = open + 0.35 * (span.bottom - open);
  return { feet: { x: x - face.across * h, y: faceY - face.down * h + h }, height: h, clip, face: { x, y: faceY } };
}
