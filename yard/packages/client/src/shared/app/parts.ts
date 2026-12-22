// The game's later parts (later.tsx), in the order a new run meets them. The first script is the title's (main.tsx), the
// second the game itself with its fight's page (game.tsx).

import { later } from "./later.tsx";

/** The figure and the street on the title: the 3D library and the cast. */
export const TITLE_WORLD = later(() => import("../../stage/cinema.ts"));
/** The fight's stage: the 2D library over the 3D one, with the renderer's own parts, which it asks for only as it opens. */
export const STAGE = later(async () => {
  const [stage] = await Promise.all([import("../../stage/app.ts"), import("../../stage/parts.ts")]);
  return stage;
});
/** Every screen between fights, the drawers, and what stands over the run. */
export const BETWEEN = later(() => import("../../run/between.ts"));
