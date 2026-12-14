import { makeTitle, world, unavailable } from "../../../shell/src/cinema/scene.tsx";
import { makeWorld } from "../shared/theme/harrow.ts";
import { makeCast } from "./noir-cast.ts";

const night = {
  makeWorld, makeCast, rim: 0x8ad8ff, key: 0xffdfad, accent: 0xff9a53,
  titleHeight: 3.45, titleX: .36, titleY: -.18, turn: -.48, float: 0,
};

export const Harrow = makeTitle(night);

export function street(canvas: HTMLCanvasElement, backdrop: string) {
  if (unavailable()) return null;
  try {
    return world(canvas, night, backdrop);
  } catch {
    return null;
  }
}
