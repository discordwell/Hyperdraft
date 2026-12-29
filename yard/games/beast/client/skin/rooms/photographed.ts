import { ROOM_INKS, brush, type RoomName } from "../brush.ts";
import type { Room } from "../room.ts";

/** A room there is only a photograph of (2026-12-29; ../photo-files.ts): what stands there where that is not, one wall and one floor in its own colours. */
export const photographed = (name: RoomName): Room => {
  const { deep, steel } = ROOM_INKS[name];
  return {
    wall: (pen) => {
      const b = brush(pen, ROOM_INKS[name]);
      b.rect(-1920, 0, 3840, 1080, b.shade(0, 1080, deep, steel, deep));
    },
    tints: { ground0: steel, ground1: deep },
    floor: `vec3 ground(vec2 pos, float near, float grit){ return mix(ground1, ground0, .12 + .2*near) * (.94+.12*grit); }`,
    moves: [],
  };
};
