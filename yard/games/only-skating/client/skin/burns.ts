import type * as T from 'three';

/**
 * Where Scuff's body is in the picture that is being drawn: what of a fire stays on her (shots.ts) stays there as she goes
 * down, and not where she stood. Her figure says which it is as it is posed, before the shots are drawn (theatre.tsx).
 */
let her: { readonly root: T.Object3D; readonly hips: readonly T.Object3D[] } | null = null;

export function posed(root: T.Object3D): void {
  if (her?.root === root) return;
  her = { root, hips: ['leg1', 'leg-1'].flatMap((name) => root.getObjectByName(name) ?? []) };
}

/** The middle of her, between her hips and her chest, put into `out`; false where nobody has posed her. */
export function onHer(out: T.Vector3, spot: T.Vector3, lift: number): boolean {
  if (her === null || her.hips.length === 0) return false;
  out.set(0, 0, 0);
  for (const hip of her.hips) out.add(hip.getWorldPosition(spot));
  out.divideScalar(her.hips.length).y += lift;
  return true;
}
