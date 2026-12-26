// How far a figure of the 3D stage is drawn round the place it stands on, as a fight draws it: measured on the figure
// itself, with no picture taken.

import * as THREE from "three";
import { inFight } from "../skin/theatre.tsx";

/** What the 3D stage draws of a figure's height, and how far over its feet its middle is (packages/shell/src/cinema/stage.tsx `UNIT`, `MIDDLE`). */
export const UNIT = 0.92;
export const MIDDLE = 0.53;
/** Held still, and through its sway and its breath. */
const TIMES = [0, 0.7, 1.3, 1.9, 2.6, 3.3, 4] as const;
/**
 * It goes into how it stands from the first moment it moves (skin/cast.ts `into`), so it moves once before it is measured.
 * Regression (seen on the page, 2026-12-24): measured on its way down, SCP-096 sat sobbing in a ring twice its height.
 */
const SETS_OUT = 0.2;

/** In its own heights: left and right of its feet, and over them. */
export type Drawn = { readonly left: number; readonly right: number; readonly up: number };
const known = new Map<string, Drawn>();

/** The points of what is drawn, in the world, at most `many` of each part. */
export function pointsOf(root: THREE.Object3D, many: number): THREE.Vector3[] {
  const out: THREE.Vector3[] = [], one = new THREE.Matrix4();
  root.traverseVisible((o) => {
    const at = o instanceof THREE.Mesh ? (o.geometry as THREE.BufferGeometry).getAttribute("position") : undefined;
    if (at === undefined || !(o instanceof THREE.Mesh) || o.geometry instanceof THREE.InstancedBufferGeometry) return;
    const copies = o instanceof THREE.InstancedMesh ? o.count : 1, by = Math.max(1, Math.floor((at.count * copies) / many));
    for (let k = 0; k < at.count * copies; k += by) {
      const p = o.getVertexPosition(k % at.count, new THREE.Vector3());
      if (o instanceof THREE.InstancedMesh) { o.getMatrixAt(Math.floor(k / at.count), one); p.applyMatrix4(one); }
      out.push(p.applyMatrix4(o.matrixWorld));
    }
  });
  return out;
}

/** How far it is drawn at the most, standing as its art key says; `fine`: by every point of it and at every time, as the tables are written, and not by some hundreds at three. */
export function drawnOf(art: string, fine = false): Drawn {
  const was = known.get(art);
  if (was !== undefined && !fine) return was;
  const { root, animate } = inFight(art);
  // The arm a limb of SCP-3125 hangs on goes up out of the picture to the rest of it (skin/big/limb.ts): that is no part of it where it stands.
  delete root.userData["hangs"];
  const built = { at: root.position.clone(), turn: root.quaternion.clone(), size: root.scale.clone() };
  const all = new THREE.Box3();
  for (const t of fine ? TIMES : [0, 1.3, 3.3]) {
    root.position.copy(built.at);
    root.quaternion.copy(built.turn);
    root.scale.copy(built.size);
    animate(t, 0, 0);
    root.updateMatrixWorld(true);
    if (fine) all.union(new THREE.Box3().setFromObject(root, true));
    else for (const p of pointsOf(root, 300)) all.expandByPoint(p);
    if (t === 0) animate(SETS_OUT, 0, 0);
  }
  const drawn = { left: -all.min.x * UNIT, right: all.max.x * UNIT, up: MIDDLE + all.max.y * UNIT };
  if (!fine) known.set(art, drawn);
  return drawn;
}
