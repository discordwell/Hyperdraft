// One of a kind: a copy of a file's figure with bones and surfaces of its own, over the shapes and the pictures it shares
// with the others (../shared.ts keeps them until the last of them goes).

import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { join } from "../shared.ts";
import type { Figure } from "./read.ts";
import { meshesOf } from "./read.ts";

/**
 * What is seen faces whoever sees it. Where a file's normals say of such a face that it looks away (the inside of a coat, a
 * fold filled in as the figure was cut out), it is lit as it is seen: else the lamps behind him light it through his body.
 * One whose own surface lies the other way round than its normal says has that turned about; one that is only a little past
 * the edge is brought back to it.
 */
function facesTheEye(shader: { fragmentShader: string }): void {
  shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
	{ vec3 eye = isOrthographic ? vec3(0., 0., 1.) : normalize(vViewPosition), face = cross(dFdx(vViewPosition), dFdy(vViewPosition));
	if (dot(normal, face) < -.2 * length(face)) normal = -normal;
	normal = normalize(normal - 2. * min(0., dot(normal, eye)) * eye); }`);
}

/** What of a figure is no cloth of his: skin, and what he carries. */
const BARE = /^(head|hand|fist|weapon)/i;

/** `tint`: what its colours are multiplied by, and `coat`: what those of its clothes are in place of that; `without`: the meshes left out of it. */
export function copyOf(figure: Figure, { tint, coat = tint, without = [] }: { readonly tint?: number | undefined; readonly coat?: number | undefined; readonly without?: readonly string[] | undefined } = {}): THREE.Group {
  const model = clone(figure.scene) as THREE.Group, own = new Map<string, THREE.Material>();
  for (const mesh of meshesOf(model)) if (without.includes(mesh.name)) mesh.removeFromParent();
  const mine = (m: THREE.Material, by: number | undefined): THREE.Material => {
    const which = `${m.uuid} ${by}`, known = own.get(which);
    if (known !== undefined) return known;
    const it = m.clone();
    if (by !== undefined && "color" in it && it.color instanceof THREE.Color) it.color.multiply(new THREE.Color(by));
    it.onBeforeCompile = facesTheEye;
    own.set(which, it);
    return it;
  };
  for (const mesh of meshesOf(model)) {
    const by = BARE.test(mesh.name) ? tint : coat;
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => mine(m, by)) : mine(mesh.material, by);
  }
  for (const shared of new Set([...meshesOf(model).map((m) => m.geometry), ...[...own.values()].flatMap((m) => Object.values(m).filter((v): v is THREE.Texture => v instanceof THREE.Texture))])) join(shared);
  return model;
}
