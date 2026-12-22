import { Group } from "three";
import { world, unavailable } from "../../../shell/src/cinema/scene.tsx";
import { makeWorld } from "../shared/theme/harrow.ts";
import { makeCast } from "./noir-cast.ts";

/** The light the fight's figures stand in: a cool rim from behind, a warm key from over the left. */
export const LIGHTS = { rim: 0x8ad8ff, key: 0xffdfad };

const night = {
  makeWorld, makeCast, ...LIGHTS, accent: 0xff9a53,
  float: 0,
};

/** A fight stands in its case's own painted place, which stage/app.ts draws under the cast: here no scenery and no backdrop. */
const fight = { ...night, over: true, makeWorld: () => ({ root: new Group(), animate: () => {} }) };

export function street(canvas: HTMLCanvasElement) {
  if (unavailable()) return null;
  try {
    return world(canvas, fight, "");
  } catch {
    return null;
  }
}
