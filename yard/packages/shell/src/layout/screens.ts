// The design box every page shares (SPEC §3.1 `Layout`, §5.4; `DesignBox`): one pure
// function from the viewport to a design box. Between 1024 by 768 and 1440 by
// 900 the box is the viewport and rectangles interpolate; a side past that
// range keeps its nearest in-range size and the box scales uniformly to fit the
// viewport and centres on ink: larger past 1440 by 900, smaller below 1024 wide
// or 768 high. Only a viewport the box would shrink below 60% of itself in asks
// for landscape. React and Pixi both place from these rectangles, so a sprite
// and its plate never disagree. A game may also lay its pages out in a phone's
// box (`Form`, `FORMS`, `boxOf`), the same rule over a phone's range, and may
// ask for a desk box as wide as the window (`WIDEST`, `boxFor` `fills`).
//
// It imports page.ts alone, which imports nothing: a client of its own takes this file whole, and folders with no page
// in them (a game's bible, the art tools) read it through that client with no DOM in their types.

import type { Point, Rect, Size } from "../page.ts";

export type { Rect, Size };

export const WIDE: Size = { w: 1440, h: 900 };
export const NARROW: Size = { w: 1024, h: 768 };
/**
 * The widest desk box of a game that fills the window (game.ts `GameClient.fillsWindow`): a window of 2 by 1. A wider one
 * keeps a band of ground at each side, past which no page has anything to say.
 */
export const WIDEST = 1800;
/** How wide a box may be drawn to fill its window: false, no wider than the desk's own shape; true, to `WIDEST`; or to a width of its own. */
export type Fills = boolean | number;
/**
 * The smallest the box is drawn, as a share of its design size: below it (a phone, a window a few hundred pixels
 * across) the client asks for landscape.
 */
export const MIN_SCALE = 0.6;

/**
 * The design boxes a game may lay its pages out in (the YARD kit, DESIGN 1.1-1.2): `desk`, the box every game has, and
 * `phone`, a box a game opts into (`GameClient.forms`) for a phone held landscape. A game branches on `box.form` at the
 * top of each layout function; the shell gives a game only the forms it lists.
 */
export type Form = "desk" | "phone";

/** The design box: its size in design pixels, and how it maps onto the window. */
export type DesignBox = {
  readonly size: Size;
  readonly scale: number;
  readonly offset: Point;
  /**
   * 0 at 1024 wide, 1 at 1440 (clamped), in the desk form: rectangles interpolate between their narrow and wide places.
   * It says nothing of the width past 1440 (`GameClient.fillsWindow`): `size.w` does.
   */
  readonly fx: number;
  /** 0 at 768 high, 1 at 900 (clamped). */
  readonly fy: number;
  /**
   * The form it is laid out for: every box `boxFor` and `boxOf` make says it; absent means desk,
   * so a box written out by hand (a test's) is a desk box. In the phone form `fx` and `fy` are 0 at its narrow size and 1
   * at its wide (`FORMS.phone`), so `between()` works in either.
   */
  readonly form?: Form;
  /**
   * How far the window reaches past the box, in design px: at its sides for a game whose stage is drawn out to them
   * (`StageTable.bleeds`), and above and below too for one whose pages are (`GameClient.bleeds`), under a notch and a
   * home bar in the phone form, and in a desk window that is taller than its box: a place for scenery, where nothing is read or pressed. Absent: the box is all there is.
   */
  readonly bleed?: { readonly left: number; readonly right: number; readonly top?: number; readonly bottom?: number };
};

/** A form's range: the box is the viewport between `narrow` and `wide`, scales below `narrow` down to `minScale`, then asks. */
export type FormRange = { readonly narrow: Size; readonly wide: Size; readonly minScale: number };

/**
 * The phone box is the viewport itself at scale 1 between 712 by 300 and 932 by 430, so a design pixel is a CSS pixel
 * there: 44 is 44 to press and 12 px is 12 px to read. The numbers are the landscape viewports Playwright's device table
 * measured on real phones (its 1.65 descriptors): Safari on an iPhone 12 mini to 17 is 712 to 756 by 325 to 352 (less
 * the 21 px foot of the home bar, which the box keeps clear: 304 to 331), Chrome on a Pixel 5, 9 or 10 or a Galaxy Flip
 * 756 to 840 by 293 to 312 under its toolbar, a Pixel 7 863 by 360, an installed app the whole screen (844 by 390 to 932
 * by 430). So `narrow` is 712 by 300: every one of them is drawn at scale 1 but the Pixel 5 (0.98) and the iPhone SE
 * (667 wide, 0.94). `wide` is the largest iPhone's screen. Below 0.85 (606 by 255: a phone split in two, a 2016 iPhone
 * SE) 44 would draw under 38 and 12 px text under 10.2, so the page asks instead.
 */
export const FORMS: Readonly<Record<Form, FormRange>> = {
  desk: { narrow: NARROW, wide: WIDE, minScale: MIN_SCALE },
  phone: { narrow: { w: 712, h: 300 }, wide: { w: 932, h: 430 }, minScale: 0.85 },
};

/**
 * Why no box is drawn: `landscape`, a desk-only game's window held upright that would fit turned; `turn`, a phone-form
 * game's window held upright that would fit turned; `small`, a window too small either way (`boxOf`; `boxFor`, one
 * form alone, names a desk window that does not fit `landscape` as it always has).
 */
export type BoxResult = { readonly ok: true; readonly box: DesignBox } | { readonly ok: false; readonly reason: "landscape" | "turn" | "small" };

/** The parts of the window a device covers or keeps for itself (a notch, the home bar), in CSS px: `env(safe-area-inset-*)`. */
export type Insets = { readonly top: number; readonly right: number; readonly bottom: number; readonly left: number };

/**
 * How much of a phone's length its browser's bars take from a window held upright, about, which one on its side has as its
 * width: an iPhone SE's window is 553 high in Safari, 530 or so in another app's browser, and 667 wide.
 */
const BARS = 130;

export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

const clamp01 = (n: number): number => (n < 0 ? 0 : n > 1 ? 1 : n);
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

/**
 * The box for a viewport in a form (desk unless named): each side the viewport's, held between the form's narrow and
 * wide sizes, then scaled to fit the viewport whole. Regression (2026-12-06, BRIEF 5.12, the owner: "The side button to
 * move on sometimes was clipped."): a viewport wider than 1440 and shorter than 768 (1920 by 720) took its height as the
 * box's, shorter than any layout is drawn for, and the box clipped the bottom of every screen; and a window shorter than
 * 700 (a laptop's browser, or one at 125%) showed only the landscape ask. The desk box is what it always was, to the
 * bit.
 *
 * `fills` is a game's that asks for its window whole (game.ts `GameClient.fillsWindow`): where a window is wider than the
 * desk box's shape, the box is widened to it, up to `WIDEST` (or the width it names, `Fills`), its height and scale as they were, so nothing but the
 * width changes; `fx` stays 1 there, so a page places by `size.w`. Regression (the owner's window, 2026-12-22): at 1728
 * by 934 a plain band 117 px wide stood at each side of every page.
 */
export function boxFor(viewport: Size, form: Form = "desk", fills: Fills = false): BoxResult {
  const { narrow, wide, minScale } = FORMS[form];
  const held = { w: clamp(viewport.w, narrow.w, wide.w), h: clamp(viewport.h, narrow.h, wide.h) };
  const scale = Math.min(viewport.w / held.w, viewport.h / held.h);
  // Regression (2026-12-26): on a phone narrower than its box (640 by 360, 667 by 375) the page is drawn smaller, and a plain band stood over and
  // under it while its own rows had no room. It is as high as the window is, as it is where the page lies sideways (app/sideways.ts).
  const size = form === "phone" ? { w: clamp(viewport.w / scale, narrow.w, wide.w), h: clamp(viewport.h / scale, narrow.h, wide.h) } : fills !== false && held.w * scale < viewport.w ? { w: Math.min(fills === true ? WIDEST : fills, viewport.w / scale), h: held.h } : held;
  if (scale < minScale) return { ok: false, reason: form === "desk" ? "landscape" : viewport.h > viewport.w ? "turn" : "small" };
  return {
    ok: true,
    box: {
      size,
      scale,
      offset: { x: (viewport.w - size.w * scale) / 2, y: (viewport.h - size.h * scale) / 2 },
      fx: clamp01((size.w - narrow.w) / (wide.w - narrow.w)),
      fy: clamp01((size.h - narrow.h) / (wide.h - narrow.h)),
      form,
    },
  };
}

/** A game that names no forms lays out the desk box alone. */
export const DESK_ONLY: readonly Form[] = ["desk"];

/** How far the window goes past each side of a box, in the box's own px. */
function past(viewport: Size, { size, scale, offset }: DesignBox): Insets {
  const over = (px: number) => Math.max(0, px) / scale;
  return { top: over(offset.y), right: over(viewport.w - offset.x - size.w * scale), bottom: over(viewport.h - offset.y - size.h * scale), left: over(offset.x) };
}

/**
 * The box a game gets: its first form that fits the window inside its insets, placed inside them. None fitting, a
 * window held upright that would fit turned is asked to turn (`turn` for a phone-form game, `landscape` for a desk-only
 * one); any other, a window already on its side among them, gets `small`, which never asks for a turn. `fills`: a desk
 * box as wide as the window (`boxFor`). `bleeds`: a phone's box says how far the window goes past it (`DesignBox.bleed`),
 * and a desk box in a window taller than itself does.
 */
export function boxOf(viewport: Size, forms: readonly Form[], insets: Insets = NO_INSETS, fills: Fills = false, bleeds = false): BoxResult {
  const room = { w: Math.max(0, viewport.w - insets.left - insets.right), h: Math.max(0, viewport.h - insets.top - insets.bottom) };
  const list = forms.length === 0 ? DESK_ONLY : forms;
  for (const form of list) {
    const r = boxFor(room, form, fills);
    if (!r.ok) continue;
    const box = insets.left === 0 && insets.top === 0 ? r.box : { ...r.box, offset: { x: r.box.offset.x + insets.left, y: r.box.offset.y + insets.top } };
    // Regression (2026-12-24): a desk window held upright (a tablet, 820 by 1100) is taller than any box, and the pages of a
    // game that draws them over the whole window were clipped to the box: its top bar and its hand were cut off.
    const over = bleeds ? past(viewport, box) : null;
    return { ok: true, box: over !== null && (form === "phone" || over.top + over.bottom > 1) ? { ...box, bleed: over } : box };
  }
  // Regression (the YARD kit, 2026-12-20; the hosted King Below at 844 by 390 and 932 by 430): a desk-only game asked a
  // phone already held on its side to "turn the device to landscape". An ask to turn is given only to a window held
  // upright that would fit turned; every other window that fits no form is `small`.
  // Regression (2026-12-25): an iPhone SE held upright was told that the game needs a bigger screen, and turned it fits.
  if (!(room.h > room.w && list.some((f) => boxFor({ w: room.h + (f === "phone" ? BARS : 0), h: room.w }, f).ok))) return { ok: false, reason: "small" };
  return { ok: false, reason: list.includes("phone") ? "turn" : "landscape" };
}

/**
 * The box of a game whose stage is drawn out to the window's sides (StageTable.bleeds): how far the window reaches past
 * it on each, in design px.
 */
export function withBleed(box: DesignBox, window: number): DesignBox {
  const left = Math.max(0, box.offset.x / box.scale);
  const right = Math.max(0, (window - box.offset.x) / box.scale - box.size.w);
  return left === 0 && right === 0 ? box : { ...box, bleed: { ...box.bleed, left, right } };
}

/**
 * The smallest window a game with these forms is drawn in, in CSS px (what the shelf's games.json `screen` says): each
 * form's narrow size at its least scale, the least of them side by side. The phone's is under the desk's on both sides,
 * so for a game with both it is the phone's.
 */
export function smallestFor(forms: readonly Form[]): Size {
  const list = forms.length === 0 ? DESK_ONLY : forms;
  const least = list.map((f) => FORMS[f]).map((r) => ({ w: Math.ceil(r.narrow.w * r.minScale), h: Math.ceil(r.narrow.h * r.minScale) }));
  return { w: Math.min(...least.map((s) => s.w)), h: Math.min(...least.map((s) => s.h)) };
}

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f;

/**
 * A rectangle between its values at the box's form's narrow and wide sizes (the desk's 1024 by 768 and 1440 by 900):
 * x and w on width, y and h on height.
 */
export function between(narrow: Rect, wide: Rect, f: DesignBox): Rect {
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
