import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { PORTER, figureOf, makeCast, makeFallen, makeSmudge } from "./cast.ts";
import { makeWorld } from "./world.ts";

// The fallen (LN203 to LN208, `fallen/<role>`) are laid on the floor by `makeFallen`, and SCP-3125 (`SMUDGE`, G2) is
// built by `makeSmudge`; every other figure is the cast's own (`makeCast`: Codex's eight of beast-v0.5, LN367, and the
// acts' figures, beast cast-3d, 2026-12-20), the Director's among them.
export const cast = (key: string) => {
  const figure = figureOf(key);
  const built = figure === "fallen" ? makeFallen(key) : figure === "smudge" ? makeSmudge(key) : makeCast(key);
  // The Porter stands in the gateway with SCP-3125 standing up behind him (story 7.3, the front gate): he is drawn in
  // front of its pale shells, which write no depth, so the smudge never washes him out (table.tsx `sceneFigureOf`).
  if (key === PORTER) built.root.position.z = PORTER_AHEAD;
  return built;
};

/** How far toward the camera the Porter stands, in his heights: past SCP-3125's shells at the gate. */
const PORTER_AHEAD = 1;

const show = {
  makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c,
  titleHeight: 2.75, titleX: .42, titleY: -.18, turn: -.32, float: 0,
};

export const Broadcast = makeTitle(show);
export const Theatre = makeStage(show);
