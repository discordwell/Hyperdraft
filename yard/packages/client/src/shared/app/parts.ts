// The game's later parts (later.tsx), in the order a new run meets them. The first script is the title's (main.tsx), the
// second the game itself, its store and rules with the new run's page (game.tsx).

import { loadFaces } from "../ui/fonts.ts";
import { later } from "./later.tsx";

const faces = (): Promise<void> => (typeof document === "undefined" || document.fonts === undefined ? Promise.resolve() : loadFaces(document.fonts));

/** The title's picture, Augie on his street: the 3D library and the bodies people are drawn with. */
export const TITLE_PICTURE = later(() => import("../../stage/title.tsx"));
/** The fight's page, with every face its words are measured in. */
export const FIGHT = later(async () => {
  const [fight] = await Promise.all([import("../../encounter/fight.ts"), faces()]);
  return fight;
});
/** The run's opening over its first fight. */
export const OPENING = later(() => import("../../run/hub/Prologue.tsx"));
/** The pictures drawn in code (assets/drawings.ts). */
export const DRAWINGS = later(() => import("../assets/drawings.ts"));
/** The fight's stage: the 2D library over the 3D one, with the renderer's own parts, which it asks for only as it opens. */
export const STAGE = later(async () => {
  const [stage] = await Promise.all([import("../../stage/app.ts"), import("../../stage/parts.ts")]);
  return stage;
});
/** The small places and the outlines of every scene but a new run's first. */
export const REST = later(() => import("../assets/rest.ts"));
/** The game's wiki in the game. */
export const WIKI = later(() => import("../wiki/Panel.tsx"));
/** Every screen between fights, the drawers, and what stands over the run. */
export const BETWEEN = later(async () => {
  const [run] = await Promise.all([import("../../run/between.ts"), REST.load(), faces()]);
  return run;
});
