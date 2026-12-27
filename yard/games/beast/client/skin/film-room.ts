/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The rooms that are photographs (2026-12-27): rooms/film/<room>.webp, wall and floor in one picture, two and three quarter times
// as wide as high, which is what a desk's stage shows of a room; where a window shows more of it, it goes on as its mirror. A room with
// none stands as it is painted in code (rooms/).

import * as THREE from "three";
import type { RoomName } from "./brush.ts";
import { isFilm } from "./film.ts";

const FILES = import.meta.glob<string>("./rooms/film/*.webp", { query: "?url", import: "default", eager: true });
/** How large it stands at the back of the stage: as high as all that is seen there (room.ts `standingWall`). */
const HIGH = 10.8, FAR = -5.8, PAST = 1.6;

/** The room's photograph, or null. */
export function filmRoom(room: RoomName): { readonly root: THREE.Group; animate(time: number): void } | null {
  const url = FILES[`./rooms/film/${room}.webp`];
  if (url === undefined || typeof document === "undefined") return null;
  const root = new THREE.Group(), material = new THREE.MeshBasicMaterial({ toneMapped: false }), wall = new THREE.Mesh(new THREE.PlaneGeometry(1, HIGH), material);
  isFilm(material);
  wall.position.z = FAR;
  wall.visible = false;
  root.add(wall);
  new THREE.TextureLoader().load(url, (map) => {
    const { width, height } = map.image as HTMLImageElement;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    map.wrapS = THREE.MirroredRepeatWrapping;
    map.repeat.x = PAST;
    map.offset.x = (1 - PAST) / 2;
    material.map = map;
    material.needsUpdate = true;
    wall.scale.x = HIGH * (width / height) * PAST;
    wall.visible = true;
  });
  return { root, animate: () => {} };
}
