import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { makeCast } from "./cast.ts";
import { makeWorld } from "./world.ts";

const show = {
  makeWorld, makeCast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c,
  titleHeight: 2.75, titleX: .42, titleY: -.18, turn: -.32, float: 0,
};

export const Broadcast = makeTitle(show);
export const Theatre = makeStage(show);
