// The game's later parts (later.tsx), in the order a new run meets them. The first script is the title's (main.tsx), the
// second the game itself, its store and rules with the new run's page (game.tsx).

import { ENTRIES } from "../../../../shell/src/wiki/entries.ts";
import { learn } from "../assets/resolve.ts";
import { loadFaces } from "../ui/fonts.ts";
import { bringTerms } from "../wiki/terms.ts";
import { later } from "./later.tsx";

const faces = (): Promise<void> => (typeof document === "undefined" || document.fonts === undefined ? Promise.resolve() : loadFaces(document.fonts));

/** The title's picture, Augie on his street: the 3D library and the bodies people are drawn with. */
export const TITLE_PICTURE = later(() => import("../../stage/title.tsx"));
/** The people a run's end stands on its page (run/end/EndPage.tsx). */
export const END_PEOPLE = later(() => import("../../stage/end-people.tsx"));
/** The fight's page, with every face its words are measured in. */
export const FIGHT = later(async () => {
  const [fight] = await Promise.all([import("../../encounter/fight.ts"), faces()]);
  return fight;
});
/** What the page knows of every picture but the opening's (assets/tables.ts): whatever comes after a run's first fight waits for it. */
export const PICTURES = later(async () => {
  const { REST } = await import("../assets/rest.ts");
  if (REST !== null) learn(await REST());
  return REST;
});
/** The wiki (wiki/Frame.tsx) with what it knows of the game, so that it opens whole, and the words it explains, which the page marks from then on. Where what it knows cannot be had, the wiki itself says so. */
export const WIKI = later(async () => {
  const [frame, { terms }] = await Promise.all([import("../wiki/Frame.tsx"), import("../../../../../games/four-dollars/wiki/terms.ts"), ENTRIES.want()]);
  bringTerms(terms);
  return frame;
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
/** Every screen between fights, the drawers, and what stands over the run. */
export const BETWEEN = later(async () => {
  const [run] = await Promise.all([import("../../run/between.ts"), faces(), PICTURES.load()]);
  return run;
});
