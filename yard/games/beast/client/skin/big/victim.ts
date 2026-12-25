import type * as THREE from 'three';
import type { Kit } from '../kit.ts';

// Where the one it strikes stands, for whoever strikes from its place and has to reach him: on a desk he is three of SCP-106's
// heights away, on a phone nearly four, and a blow told by one number fell short of him or went through him (2026-12-24).

/** From the middle of a figure to the Beast's, across, and how tall he is, both in hundredths of its own height; null where nobody stands to be struck (a picture, a book). */
export type Victim = { readonly across: number; readonly tall: number };
/** What a figure stands in on the stage (cinema/scene.tsx): moved to its place, and as large as it is there. */
const placed = (o: THREE.Object3D): boolean => o.scale.x > 1.01;

/** What a figure itself stands in there, or null off the stage. */
export function placeOf(kit: Kit): THREE.Object3D | null {
  let me: THREE.Object3D | null = null;
  for (let q: THREE.Object3D | null = kit.body; q !== null; q = q.parent) if (Math.abs(q.position.x) > .3 && placed(q)) me = q;
  return me;
}
export function victimOf(kit: Kit): Victim | null {
  const me = placeOf(kit);
  if (me === null) return null;
  // He is the one furthest to the left.
  let him: THREE.Object3D | null = null;
  for (const q of me.parent?.children ?? []) if (q !== me && q.visible && placed(q) && q.position.x < (him?.position.x ?? me.position.x)) him = q;
  if (him === null) return null;
  kit.body.updateWorldMatrix(true, false);
  const e = kit.body.matrixWorld.elements, one = Math.hypot(e[4]!, e[5]!, e[6]!) || 1;
  return { across: (him.position.x - me.position.x) / one, tall: him.scale.x / one };
}
