// Ruth's finger on ENTER, as large as the picture: the close of the last room's script is told in it (script-shots.ts
// `cutOf`). It stands off the stage's edge, where only a cut of the camera sees it. Two photographs (rooms/film/): her finger over
// the key, and the same with the key down.

import * as THREE from 'three';
import { isFilm } from './film.ts';
import { room } from './fodder/coats.ts';
import type { Build } from './kit.ts';
import { roomPhoto } from './photo-files.ts';
import { pictureOf } from './photo.ts';
import { enterDown } from './saying.ts';

/** How high it is in its own units; where the middle of the cut is in that, and how wide the widest stage sees of it (script-shots.ts `enterStands` and the cut's own `part`). */
const HIGH = 100, MIDDLE = 57, WIDE = 200;
/** It is held in a hand, so it is never quite still. */
const SWAYS = .35;

export const enterKey: Build = (kit) => {
  const { body, move, turn } = kit;
  turn(0);
  room(body, [-WIDE / 2, 0, -1], [WIDE / 2, HIGH, 1]);
  const shots = ['enter-key', 'enter-key-down'].map((name, k) => {
    const its = roomPhoto(name);
    if (its === null || typeof document === 'undefined') return null;
    const material = new THREE.MeshBasicMaterial({ map: pictureOf(its, k === 0).texture, toneMapped: false, transparent: true, depthWrite: false }), shot = new THREE.Mesh(new THREE.PlaneGeometry(WIDE, (WIDE * 758) / 2075).translate(0, MIDDLE, k * .1), material);
    isFilm(material);
    body.add(shot);
    return shot;
  });
  move(t => {
    const down = enterDown();
    for (const [k, shot] of shots.entries()) if (shot !== null) {
      shot.visible = k === 0 || down > .5;
      shot.position.set(SWAYS * Math.sin(t * 1.1), SWAYS * Math.sin(t * 1.7 + 1), 0);
    }
  });
};
