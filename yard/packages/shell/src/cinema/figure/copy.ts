// One of a kind: a copy of a file's figure with bones and surfaces of its own, over the shapes and the pictures it shares
// with the others (../shared.ts keeps them until the last of them goes).

import * as THREE from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { join } from "../shared.ts";
import type { Figure } from "./read.ts";
import { meshesOf } from "./read.ts";

/** How much of the light behind him one of a kind takes, 0 to 1: it edges whoever stands, and on one who lies it would fall on all of his back and in under him, since the lamps behind throw no shadows. */
export type Behind = { value: number };
const LIT = "getDirectionalLightInfo( directionalLight, directLight );";
function litFromBehind(shader: { fragmentShader: string; uniforms: Record<string, { value: unknown }> }, behind: Behind): void {
  shader.uniforms["litBehind"] = behind;
  shader.fragmentShader = `uniform float litBehind;\n${shader.fragmentShader.replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace(LIT, `${LIT}\n\t\tif (directLight.direction.z < 0.) directLight.color *= litBehind;`))}`;
}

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

/** What is painted all but black is a way in: a lining, the inside of a sleeve. No lamp glances off that, or the ones behind him edge it in their own colour. */
function takesNoShine(shader: { fragmentShader: string }): void {
  shader.fragmentShader = shader.fragmentShader.replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>
	{ float shines = smoothstep(.006, .013, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));
	material.specularColor *= shines;
	material.specularF90 *= shines; }`);
}

/** What of a figure is no cloth of his: skin, and what he carries. */
const BARE = /^(head|hand|fist|weapon|second)/i;
/** The same by the joints it hangs on, in a file that has all of him in one mesh; and what hangs on him. */
const BARE_JOINT = /^(crown|fist|weapon|second|hang)/;

/** Dust on his clothes: its colour, and how much of them it covers, 0 to 1. */
export type Dust = { readonly color: number; readonly much: number };

/** How much of each corner of such a mesh is cloth, for all who share it; null for a mesh with none of him bare on it. */
function clothOf(mesh: THREE.Mesh): boolean {
  if (!(mesh instanceof THREE.SkinnedMesh)) return false;
  const shape = mesh.geometry as THREE.BufferGeometry;
  if (shape.getAttribute("cloth") !== undefined) return true;
  const bare = mesh.skeleton.bones.map((bone) => BARE_JOINT.test(bone.name)), { skinIndex, skinWeight } = shape.attributes;
  if (!mesh.skeleton.bones.some((bone) => bone.name === "crown")) return false;
  const cloth = Float32Array.from({ length: skinIndex!.count }, (_, i) => 1 - [0, 1, 2, 3].reduce((sum, k) => sum + (bare[skinIndex!.getComponent(i, k)] ? skinWeight!.getComponent(i, k) : 0), 0));
  shape.setAttribute("cloth", new THREE.BufferAttribute(cloth, 1));
  return true;
}
/** Dyes the cloth of a mesh that has skin on it too (`clothOf`), and lays dust on it. */
const dyed = (coat: number | undefined, dust: Dust | undefined, behind: Behind) => (shader: { vertexShader: string; fragmentShader: string; uniforms: Record<string, { value: unknown }> }): void => {
  shader.uniforms["coatDye"] = { value: new THREE.Color(coat ?? 0xffffff) };
  shader.uniforms["coatDust"] = { value: new THREE.Vector4(...new THREE.Color(dust?.color ?? 0).toArray(), dust?.much ?? 0) };
  shader.vertexShader = `attribute float cloth; varying float vCloth;\n${shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n\tvCloth = cloth;")}`;
  shader.fragmentShader = `uniform vec3 coatDye; uniform vec4 coatDust; varying float vCloth;\n${shader.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n\tdiffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * coatDye, coatDust.rgb, coatDust.a), vCloth);")}`;
  facesTheEye(shader);
  takesNoShine(shader);
  litFromBehind(shader, behind);
};

/** How much of the light behind him is left on one who lies. */
export const LYING_LIT = 0.1;

/** `tint`: what its colours are multiplied by, and `coat`: what those of its clothes are in place of that; `dust`: what lies on them; `without`: the meshes left out of it; `behind`: how much of the light behind him he takes, for whoever has a hold on that. */
export function copyOf(figure: Figure, { tint, coat, dust, without = [] }: { readonly tint?: number | undefined; readonly coat?: number | undefined; readonly dust?: Dust | undefined; readonly without?: readonly string[] | undefined } = {}, behind: Behind = { value: 1 }): THREE.Group {
  const model = clone(figure.scene) as THREE.Group, own = new Map<string, THREE.Material>();
  for (const mesh of meshesOf(model)) if (without.includes(mesh.name)) mesh.removeFromParent();
  const mine = (m: THREE.Material, by: number | undefined, cloth: boolean): THREE.Material => {
    const which = `${m.uuid} ${by} ${cloth}`, known = own.get(which);
    if (known !== undefined) return known;
    const it = m.clone();
    if (by !== undefined && "color" in it && it.color instanceof THREE.Color) it.color.multiply(new THREE.Color(by));
    it.onBeforeCompile = cloth ? dyed(coat, dust, behind) : (shader) => {
      facesTheEye(shader);
      takesNoShine(shader);
      litFromBehind(shader, behind);
    };
    if (cloth) it.customProgramCacheKey = () => "dyed cloth";
    own.set(which, it);
    return it;
  };
  for (const mesh of meshesOf(model)) {
    const bare = BARE.test(mesh.name), cloth = !bare && (coat !== undefined || dust !== undefined) && clothOf(mesh), by = bare || cloth ? tint : (coat ?? tint);
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => mine(m, by, cloth)) : mine(mesh.material, by, cloth);
  }
  for (const shared of new Set([...meshesOf(model).map((m) => m.geometry), ...[...own.values()].flatMap((m) => Object.values(m).filter((v): v is THREE.Texture => v instanceof THREE.Texture))])) join(shared);
  return model;
}
