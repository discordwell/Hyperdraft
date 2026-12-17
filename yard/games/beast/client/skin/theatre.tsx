import { makeTitle } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeStage } from "../../../../packages/shell/src/cinema/stage.tsx";
import { makeCast, makeFallen } from "./cast.ts";
import { makeWorld } from "./world.ts";

// The fallen (LN203 to LN208, `fallen/<role>`) are laid on the floor by `makeFallen`; every other figure is Codex's cast
// at beast-v0.5 (LN367).
export const cast = (key: string) => (key.startsWith("fallen/") ? makeFallen(key) : makeCast(key));

const show = {
  makeWorld, makeCast: cast, rim: 0x84ffff, key: 0xffdcc8, accent: 0xff526c,
  titleHeight: 2.75, titleX: .42, titleY: -.18, turn: -.32, float: 0,
};

export const Broadcast = makeTitle(show);
export const Theatre = makeStage(show);
