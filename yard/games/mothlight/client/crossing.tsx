import { makeStage } from "../../../packages/shell/src/cinema/stage.tsx";
import { makeTitle } from "../../../packages/shell/src/cinema/scene.tsx";
import { makePip } from "./skin/pip.ts";
import { makeFoe } from "./skin/foes.ts";
import { makeCoast } from "./skin/coast.ts";

const coast = {
  makeWorld: (backdrop: string) => makeCoast(Number(backdrop.match(/moth_(\d)/)?.[1] ?? 1)),
  makeCast: (key: string) => key === "hero" ? makePip() : makeFoe(key.replace(/^enemy\//, "")),
  rim: 0x7fdcff, key: 0xffe1b2, accent: 0xffad46, lightWorld: true,
};

export const Harbour = makeTitle(coast);
export const Crossing = makeStage(coast);
