import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { makeStills } from "../../../../packages/shell/src/cinema/still.ts";
import { PORTER, figureOf, makeCast, makeFallen } from "./cast.ts";
import { makeWorld } from "./world.ts";

// Only the fallen are laid out on the floor instead of built as standing figures.
export const cast = (key: string) => {
  const figure = figureOf(key);
  const built = figure === "fallen" ? makeFallen(key) : makeCast(key);
  if (key === PORTER) built.root.position.z = PORTER_AHEAD;
  if (key === "enemy/beast_a3_portal") built.root.position.z = -1;
  return built;
};

/** How far toward the camera the Porter stands, in his heights. */
const PORTER_AHEAD = 1;

const show = {
  makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c,
  titleHeight: 2.75, titleX: .42, titleY: -.18, turn: -.32, float: 0,
};

export const Broadcast = makeTitle(show);
export const Theatre = makeStage(show);
/** Each figure as a small picture: the Site's book's pages, a past video's catch, the boss's page on the plan. */
export const stills = makeStills(show);
