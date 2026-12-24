// The line itself (line.ts says where it is): an upright plane that goes through him and through the eye that sees him, so
// from any side a picture is taken of him the one body is cut off where the other begins and one never looks into either.
// On it a white line, a finger wide, lit, from the floor to over his hair, and its small round handle with two arrowheads.

import * as THREE from "three";
import { meshesOf } from "../../../../../packages/shell/src/cinema/figure/read.ts";

const V = THREE.Vector3;
/** Half as wide as a finger, and how far its light reaches to the sides, in his heights. */
const FINGER = 0.0046, LIGHT = 0.05;
/** How far over his head it goes on, and how large its handle is: half as wide as his fist. */
const OVER = 0.045, HANDLE = 0.031;
/** How far before him it is drawn: before his hands, and behind whoever stands before him. */
const BEFORE = 0.42;
/** Its light on the cloth and the skin beside it. */
const LITS = 0.55;

export type Cuts = {
  /** Has the shapes of a body seen on one side of it alone: -1 its left. */
  readonly cuts: (model: THREE.Object3D, side: -1 | 1) => void;
  readonly root: THREE.Object3D;
  /** What it is asked for before it is drawn, by whoever knows where he is. */
  now: Now;
};
/** Where it goes: a point of it, how it lies in the room, and what is seen of it. */
export type Now = {
  /** Has the places below be where he is as he is drawn: whoever has him on a stage moves and sizes him after he was posed. */
  reads: () => void;
  /** His nose, the floor under him and the top of his head, in the world; one of his heights there. */
  readonly nose: THREE.Vector3;
  floor: number;
  top: number;
  belt: number;
  tall: number;
  /** How far to the right of his nose it stands, by how far he reaches to the left and to the right of that. */
  across: (right: THREE.Vector3) => number;
  /** How much of it is seen, and of its handle, 0 to 1; which body is seen by itself, or null. */
  shows: number;
  /** How much of the light round it: none in a picture with a line drawn round everything, which would go round that too. */
  glows: number;
  handle: number;
  alone: "host" | "beast" | null;
  /** How far a blow on him has him white, 0 to 1. */
  pale: number;
  /** He is a shape in the first of these colours, and what is white in his face in the other; null: as he is. */
  shade: readonly [dark: number, lit: number] | null;
};

type Shader = { vertexShader: string; fragmentShader: string; uniforms: Record<string, THREE.IUniform> };

export function makeCut(): Cuts {
  const plane = { value: new THREE.Vector4(1, 0, 0, 0) }, lit = { value: 0 }, pale = { value: 0 }, reaches = { value: 1 }, dark = { value: new THREE.Vector4() }, bright = { value: new THREE.Vector4() }, color = new THREE.Color(), root = new THREE.Group();
  const now: Now = { reads: () => {}, nose: new V(), floor: 0, top: 1, belt: 0.5, tall: 1, across: () => 0, shows: 1, glows: 1, handle: 0, alone: null, pale: 0, shade: null };
  const right = new V(), at = new V(), way = new V(), eye = new V();
  const uniforms = { base: { value: new V() }, right: { value: right }, eye: { value: way }, rises: { value: 1 }, much: { value: 1 }, light: { value: 1 }, glows: { value: 1 } };
  const marker = { ...uniforms, base: { value: new V() }, much: { value: 0 }, rises: { value: 0 } };

  /** Lays the plane through him for the eye that is about to see him. */
  function sees(camera: THREE.Camera): void {
    now.reads();
    const { tall } = now, flat = (camera as THREE.OrthographicCamera).isOrthographicCamera === true;
    camera.getWorldPosition(eye);
    camera.getWorldDirection(way);
    const lays = (point: THREE.Vector3): void => {
      if (!flat) way.copy(point).sub(eye);
      right.set(-way.z, 0, way.x);
      if (right.lengthSq() < 1e-8) right.set(1, 0, 0).applyQuaternion(camera.quaternion).setY(0);
      right.normalize();
    };
    lays(now.nose);
    at.copy(now.nose).addScaledVector(right, now.across(right));
    // A little to the side it is another plane through the eye.
    lays(at);
    plane.value.set(right.x, right.y, right.z, -at.dot(right));
    way.normalize().negate();
    lit.value = now.shows * LITS;
    pale.value = now.pale;
    color.set(now.shade?.[0] ?? 0);
    dark.value.set(color.r, color.g, color.b, now.shade === null ? 0 : 1);
    // What is white under his chin is a shoe.
    color.set(now.shade?.[1] ?? 0);
    bright.value.set(color.r, color.g, color.b, now.nose.y - 0.09 * tall);
    reaches.value = FINGER * 2.6 * tall;
    for (const [it, y] of [[uniforms, now.floor], [marker, now.belt]] as const) it.base.value.copy(at).setY(y).addScaledVector(way, BEFORE * tall);
    uniforms.rises.value = now.top + OVER * tall - now.floor;
    uniforms.much.value = now.shows;
    uniforms.glows.value = now.glows;
    marker.much.value = now.handle * now.shows;
  }

  const cuts: Cuts["cuts"] = (model, side) => {
    const own = side < 0 ? "host" : "beast", keeps: { value: number } = { value: side };
    for (const mesh of meshesOf(model)) {
      mesh.onBeforeRender = (_renderer, _scene, camera) => {
        sees(camera);
        keeps.value = now.alone === own ? 0 : side;
      };
      for (const material of new Set([mesh.material].flat())) {
        const before = material.onBeforeCompile, key = material.customProgramCacheKey();
        material.onBeforeCompile = (shader, renderer) => {
          before.call(material, shader, renderer);
          cut(shader as Shader, { cutPlane: plane, cutKeeps: keeps, cutLit: lit, cutReach: reaches, cutPale: pale, cutDark: dark, cutBright: bright });
        };
        material.customProgramCacheKey = () => `${key} cut`;
      }
    }
  };

  const line = strip(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), uniforms, (LIGHT * 2).toFixed(4), LINE), knob = strip(new THREE.PlaneGeometry(2, 2), marker, HANDLE.toFixed(4), KNOB);
  for (const [mesh, order] of [[line, 5], [knob, 6]] as const) {
    mesh.renderOrder = order;
    mesh.onBeforeRender = (_renderer, _scene, camera) => sees(camera);
    root.add(mesh);
  }
  /** Both are drawn in his heights, on a sheet that stands upright and has its broad side to the eye. */
  function strip(shape: THREE.BufferGeometry, by: typeof uniforms, wide: string, fragment: string): THREE.Mesh {
    const tall = { get value() { return now.tall; } } as THREE.IUniform<number>;
    const mesh = new THREE.Mesh(shape, new THREE.ShaderMaterial({ uniforms: { ...by, tall }, vertexShader: SHEET.replaceAll("WIDE", wide), fragmentShader: fragment, transparent: true, depthWrite: false, toneMapped: false }));
    mesh.frustumCulled = false;
    return mesh;
  }
  return { cuts, root, now };
}

/** Whatever lies past the plane is not drawn, and what lies close to it stands in the line's light. */
function cut(shader: Shader, uniforms: Record<string, THREE.IUniform>): void {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = `uniform vec4 cutPlane; varying float vCut, vTall;\n${shader.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n\tvCut = dot(modelMatrix * vec4(transformed, 1.), vec4(cutPlane.xyz, cutPlane.w));\n\tvTall = (modelMatrix * vec4(transformed, 1.)).y;")}`;
  shader.fragmentShader = `uniform float cutKeeps, cutLit, cutReach, cutPale; uniform vec4 cutDark, cutBright; varying float vCut, vTall;\n${shader.fragmentShader
    .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n\tif (vCut * cutKeeps < 0.) discard;")
    .replace("#include <opaque_fragment>", "outgoingLight += vec3(1., .98, .95) * cutLit * abs(cutKeeps) * exp(-abs(vCut) / cutReach) * (.25 + diffuseColor.rgb);\n\toutgoingLight = mix(outgoingLight, vec3(1., .98, .9), cutPale);\n\toutgoingLight = mix(outgoingLight, mix(cutDark.rgb, cutBright.rgb, step(cutBright.a, vTall) * smoothstep(.34, .5, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)))), cutDark.a);\n\t#include <opaque_fragment>")}`;
}

const SHEET = `uniform vec3 base, right; uniform float rises, tall; varying vec2 vAt; varying float vHigh;
void main() {
	vAt = position.xy * vec2(WIDE, 1.);
	vHigh = position.y;
	float up = rises > 0. ? position.y * rises : position.y * WIDE * tall;
	vec4 place = vec4(base + right * position.x * WIDE * tall + vec3(0., up, 0.), 1.);
	gl_Position = projectionMatrix * viewMatrix * place;
}`;
const LINE = `uniform float much, light, rises, tall, glows; varying vec2 vAt; varying float vHigh;
void main() {
	float off = abs(vAt.x), soft = fwidth(vAt.x), high = vHigh * rises / tall;
	float ends = smoothstep(0., .02, high) * smoothstep(0., .05, rises / tall - high);
	float core = 1. - smoothstep(${FINGER.toFixed(4)} - soft, ${FINGER.toFixed(4)} + soft, off);
	float halo = .5 * exp(-off / .0085) + .16 * exp(-off / .021);
	float all = max(core, glows * halo * smoothstep(${LIGHT.toFixed(3)}, .02, off)) * ends * much;
	gl_FragColor = vec4(mix(vec3(.80, .93, 1.), vec3(1.), core) * light, all);
	#include <colorspace_fragment>
}`;
const KNOB = `uniform float much, light; varying vec2 vAt; varying float vHigh;
float arrow(vec2 p) { return max(abs(p.y) * .82 + p.x - .74, .30 - p.x); }
void main() {
	vec2 p = vec2(vAt.x / ${HANDLE.toFixed(4)}, vHigh) / (.55 + .45 * much);
	float r = length(p), soft = fwidth(r) + .001, disc = 1. - smoothstep(1. - 2. * soft, 1., r);
	float dark = 1. - smoothstep(-soft, soft, arrow(vec2(abs(p.x), p.y)));
	gl_FragColor = vec4(mix(vec3(1.), vec3(.07, .08, .12), dark) * light, disc * much);
	#include <colorspace_fragment>
}`;
