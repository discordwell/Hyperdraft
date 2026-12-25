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

/** How far it is drawn at the most, standing as its art key says. */
export function drawnOf(art: string): Drawn {
  const was = known.get(art);
  if (was !== undefined) return was;
  const { root, animate } = inFight(art);
  // The arm a limb of SCP-3125 hangs on goes up out of the picture to the rest of it (skin/big/limb.ts): that is no part of it where it stands.
  delete root.userData["hangs"];
  const built = { at: root.position.clone(), turn: root.quaternion.clone(), size: root.scale.clone() };
  const all = new THREE.Box3();
  for (const t of TIMES) {
    root.position.copy(built.at);
    root.quaternion.copy(built.turn);
    root.scale.copy(built.size);
    animate(t, 0, 0);
    root.updateMatrixWorld(true);
    all.union(new THREE.Box3().setFromObject(root, true));
    if (t === 0) animate(SETS_OUT, 0, 0);
  }
  const drawn = { left: -all.min.x * UNIT, right: all.max.x * UNIT, up: MIDDLE + all.max.y * UNIT };
  known.set(art, drawn);
  return drawn;
}
