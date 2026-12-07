// The stage's drawing resolution (SPEC §5.9): its buffer's pixels per design pixel.
//
// The art holds no more than STAGE_MAX_RESOLUTION: a background is 1672 px across a stage 1440 design pixels wide (1.2
// a design pixel), a figure about 800 px tall stood 340 high (2.3). The design box is 1440 wide whenever its scale is
// over 1, so past the cap a bigger buffer only costs. On a 5K screen (2560 by 1440 at ratio 2) the stage drew 4608 by
// 2880, and a drag of the window, which resized and redrew that buffer before every paint, ran at 20 frames a second
// (ux look, 2026-12-06, defect 3; the owner, BRIEF 5.13: resizing should be graceful). Capped, a window that big draws
// 3600 by 2250, and a drag that changes only the design box's scale leaves the buffer as it is.

export const STAGE_MAX_RESOLUTION = 2.5;

/** The stage's resolution for the window's pixel ratio and the design box's scale. */
export function stageResolution(dpr: number, scale: number): number {
  return Math.min(STAGE_MAX_RESOLUTION, (dpr || 1) * scale);
}
