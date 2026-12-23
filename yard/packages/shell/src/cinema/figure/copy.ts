// One of a kind: a copy of a file's figure with bones and surfaces of its own, over the shapes and the pictures it shares
// with the others (../shared.ts keeps them until the last of them goes).

import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { join } from "../shared.ts";
import type { Figure } from "./read.ts";
import { meshesOf } from "./read.ts";

/** `tint`: what its colours are multiplied by; `without`: the meshes left out of it. */
export function copyOf(figure: Figure, tint?: number, without: readonly string[] = []): THREE.Group {
  const model = clone(figure.scene) as THREE.Group, own = new Map<THREE.Material, THREE.Material>();
  for (const mesh of meshesOf(model)) if (without.includes(mesh.name)) mesh.removeFromParent();
  const mine = (m: THREE.Material): THREE.Material => {
    const known = own.get(m);
    if (known !== undefined) return known;
    const it = m.clone();
    if (tint !== undefined && "color" in it && it.color instanceof THREE.Color) it.color.multiply(new THREE.Color(tint));
    own.set(m, it);
    return it;
  };
  for (const mesh of meshesOf(model)) mesh.material = Array.isArray(mesh.material) ? mesh.material.map(mine) : mine(mesh.material);
  for (const shared of new Set([...meshesOf(model).map((m) => m.geometry), ...[...own.values()].flatMap((m) => Object.values(m).filter((v): v is THREE.Texture => v instanceof THREE.Texture))])) join(shared);
  return model;
}
