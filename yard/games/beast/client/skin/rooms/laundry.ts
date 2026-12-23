import { ROOM_INKS, brush } from "../brush.ts";
import type { Room } from "../room.ts";

const { deep, steel } = ROOM_INKS.laundry;

export const laundry: Room = {
  wall(pen) {
    const { rect } = brush(pen, ROOM_INKS.laundry);
    rect(-1920, 0, 3840, 1080, steel);
  },
  tints: { ground0: deep },
  floor: "vec3 ground(vec2 pos, float near, float grit){ return ground0 + shine(pos, vec2(.002,.03)) * .2; }",
  lives: () => () => {},
};
