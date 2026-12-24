// How a figure is lit and shadowed, the same on the stage's canvas and in the page's own drawing of it (fallback.tsx).

import type { ShellTokens } from "../game.ts";

export type StageTokens = ShellTokens["stage"];

/** A bystander's value against the fighters', and a waiting figure's. */
export const VALUE = { bystander: 0.86, waiting: 0.2 } as const;
/** How far a figure past the light is printed in the ground's dark ink. */
export const DARK_K = 0.85;
/** The contact shadow under each figure's feet, in the shade's colour, and the dust's. */
export const SHADOW_ALPHA = 0.55;
/** The glow under every fighter (the light it stands in), in the pool's colour. */
export const POOL_ALPHA = 0.14;
/** How far a figure that has acted lies over the way it faces (StageFigure.turned), in radians, and how much of its light it keeps. */
export const TURNED = { lean: 0.62, light: 0.6 } as const;
