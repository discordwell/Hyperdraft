// The stage's drawing resolution (SPEC §5.9): its buffer's pixels per design pixel.
//
// The art holds no more than STAGE_MAX_RESOLUTION: a background is 1672 px across a stage 1440 design pixels wide (1.2
// a design pixel), a figure about 800 px tall stood 340 high (2.3). The design box is 1440 wide whenever its scale is
// over 1, so past the cap a bigger buffer only costs. On a 5K screen (2560 by 1440 at ratio 2) the stage drew 4608 by
// 2880, and a drag of the window, which resized and redrew that buffer before every paint, ran at 20 frames a second
// (ux look, 2026-12-06, defect 3; the owner, BRIEF 5.13: resizing should be graceful). Capped, a window that big draws
// 3600 by 2250, and a drag that changes only the design box's scale leaves the buffer as it is.
//
// One function decides it for every stage and every reader (the YARD kit, DESIGN 1.1 "Performance"): the 2D stage
// (Stage.tsx), the 3D fight and title (cinema/scene.tsx), and what the graphics loop expects a buffer to be
// (gfx/resize.ts). A phone's box is drawn at scale 1 on a screen of ratio 3, where the desk caps gave a buffer about as
// large as a laptop's for a stage a third its size, on a phone's GPU and battery: the phone form caps lower.

import type { Form } from "../layout/screens.ts";

/** Which stage draws: the 2D (Pixi) or the 3D (Three) one. */
export type StageKind = "pixi" | "three";

/** The most buffer pixels per design pixel each stage draws, by form. The desk's are as they always were. */
export const STAGE_CAPS: Readonly<Record<Form, Readonly<Record<StageKind, number>>>> = {
  desk: { pixi: 2.5, three: 1.6 },
  phone: { pixi: 2, three: 1.5 },
};

/** The desk's 2D cap. */
export const STAGE_MAX_RESOLUTION = STAGE_CAPS.desk.pixi;

/** The widest the 3D stage's buffer is drawn, in buffer pixels. */
export const THREE_WIDEST = 2048;

/** A number the address asks for (`?name=1.5`), NaN without one. */
const asked = (name: string): number => (typeof location === "undefined" ? NaN : Number(new URLSearchParams(location.search).get(name) ?? NaN));

/**
 * `?sharp=0.4` in the address draws every stage at that share of its buffer: for a look at the page on a machine with no
 * graphics card, where a whole buffer takes seconds a frame. 1 without it, and never more.
 */
export const SHARP: number = asked("sharp") > 0 && asked("sharp") < 1 ? asked("sharp") : 1;

/**
 * `?widest=3456` in the address lets the 3D stage's buffer be that wide, in the screen's own pixels: to look at a game
 * drawn so beside itself as it is, and to time a frame of each.
 */
const WIDEST: number | undefined = asked("widest") > 0 ? asked("widest") : undefined;

/** A 3D buffer let wider than `THREE_WIDEST` (a game's own cinema/keyed.ts `Lit.widest`, or the address) has as many pixels as the screen on a desk, and on a phone up to this many a design pixel. */
const SHARP_PHONE = 2;

/**
 * The stage's resolution for the window's pixel ratio, the design box's scale and form, and the stage that draws; the
 * 3D stage's also no more than `THREE_WIDEST` buffer pixels across its `width` (design px), or than its game's own `widest`.
 */
export function stageResolution(dpr: number, scale: number, form: Form = "desk", stage: StageKind = "pixi", width = 0, widest = WIDEST): number {
  const cap = widest === undefined || stage === "pixi" ? STAGE_CAPS[form][stage] : form === "phone" ? SHARP_PHONE : Number.POSITIVE_INFINITY;
  const r = Math.min(cap, (dpr || 1) * scale);
  return SHARP * (stage === "three" ? Math.min(r, (widest ?? THREE_WIDEST) / Math.max(1, width)) : r);
}
