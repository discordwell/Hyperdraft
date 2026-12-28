// The places that are photographs (2026-12-27): rooms/film/<room>.webp, wall and floor in one picture, 2075 by 758 px, which is what a
// desk's stage shows of a room; where a window shows more of it, it goes on as its mirror. A place with none stands as it is painted in
// code (rooms/, world.ts).

import * as THREE from "three";
import { afraid, failing } from "./fear.ts";
import { isFilm } from "./film.ts";
import { greatDoor } from "./great-door.ts";
import { isHall, placeIn, roomPhoto } from "./photo-files.ts";
import { pictureOf } from "./photo.ts";

/** How large it stands at the back of the stage: as high as all that is seen there (room.ts `standingWall`), and as wide as its picture is for that. */
const HIGH = 10.8, WIDE = (HIGH * 2075) / 758, FAR = -5.8, PAST = 1.6;

export type FilmRoom = { readonly root: THREE.Group; animate(time: number, scenery?: Readonly<Record<string, string | number>>): void };

/** A place's photograph, by its backdrop's key, or null. `holed`: a part of it is a hole, and something is seen behind it (containment.ts). In a hall the round door in its middle is one a boss comes out of (great-door.ts). */
export function filmRoom(backdrop: string, holed = false): FilmRoom | null {
  const its = roomPhoto(placeIn(backdrop));
  if (its === null || typeof document === "undefined") return null;
  const { texture } = pictureOf(its), plane = new THREE.PlaneGeometry(), root = new THREE.Group();
  texture.wrapS = THREE.MirroredRepeatWrapping;
  texture.repeat.x = PAST;
  texture.offset.x = (1 - PAST) / 2;
  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, transparent: holed, depthWrite: !holed }), wall = new THREE.Mesh(plane, material);
  isFilm(material);
  wall.position.z = FAR;
  wall.scale.set(WIDE * PAST, HIGH, 1);
  root.add(wall);
  if (!isHall(backdrop)) return { root, animate: () => {} };
  const door = greatDoor(root, plane, texture, "#c9cfc6", LEAVES.down, { radius: LEAVES.radius, wide: WIDE });
  // Its first tube hangs over him and stutters while he is afraid (fear.ts), and it gets darker under it.
  const dark = new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0, alphaMap: under() }), veil = new THREE.Mesh(plane, dark);
  isFilm(dark);
  veil.position.set(TUBE.x, 0, FAR + 0.02);
  veil.scale.set(TUBE.wide, HIGH, 1);
  root.add(veil);
  return {
    root,
    animate(time, scenery) {
      door(time, scenery);
      dark.opacity = afraid() ? 0.6 * (1 - failing(time)) : 0;
    },
  };
}
/** Where the two leaves stand in a hall's photograph: how far down their middle is, and their radius, both in px, 100 to a unit. */
const LEAVES = { down: 517, radius: 250 } as const;
/** The hall's first tube: where its middle is, and how wide it is dark under it, in units. */
const TUBE = { x: -10.6, wide: 15 } as const;
/** Dark in the middle and nothing at the sides. */
function under(): THREE.DataTexture {
  const wide = 64, data = new Uint8Array(wide * 4).map((_, i) => 255 * Math.sin((Math.PI * ((i >> 2) + 0.5)) / wide) ** 2), map = new THREE.DataTexture(data, wide, 1);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}
