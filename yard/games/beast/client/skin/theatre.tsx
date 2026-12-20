import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { figureOf, makeCast, makeFallen, makeSmudge } from "./cast.ts";
import { makeWorld } from "./world.ts";

// The fallen (LN203 to LN208, `fallen/<role>`) are laid on the floor by `makeFallen`, and SCP-3125 (`SMUDGE`, G2) is
// built by `makeSmudge`; every other figure is the cast's own (`makeCast`: Codex's eight of beast-v0.5, LN367, and the
// acts' figures, beast cast-3d, 2026-12-20), the Director's among them.
export const cast = (key: string) => {
  const figure = figureOf(key);
  return figure === "fallen" ? makeFallen(key) : figure === "smudge" ? makeSmudge(key) : makeCast(key);
};

const show = {
  makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c,
  titleHeight: 2.75, titleX: .42, titleY: -.18, turn: -.32, float: 0,
};

export const Broadcast = makeTitle(show);
export const Theatre = makeStage(show);
