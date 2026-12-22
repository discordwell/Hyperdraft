import { makeTitle, world, unavailable } from "../../../shell/src/cinema/scene.tsx";
import { makeWorld } from "../shared/theme/harrow.ts";
import { makeCast } from "./noir-cast.ts";

/** The light the fight's figures stand in: a cool rim from behind, a warm key from over the left. */
export const LIGHTS = { rim: 0x8ad8ff, key: 0xffdfad };

const night = {
  makeWorld, makeCast, ...LIGHTS, accent: 0xff9a53,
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
