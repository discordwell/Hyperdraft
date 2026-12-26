// His fur, over a body out of a file (skin/figures/): strands that grow out of his skin where the file says so (fur-roots.ts),
// drawn in one call (fur-draw.ts), that come after him as he moves (fur-late.ts). As many as the page can draw (fur-much.ts),
// down to none: there his skin's own painted fur stands alone, on a skin as large as he is with it. A file that says
// nothing of fur has none, and the build of the game says so.
//
//   await comb(figure);                    once, as the file is here
//   const fur = furred(model, figure);     null where the file says nothing of it
//   fur?.goesTo(time, calm);               as he is stood, before he is drawn; time 0: it stands still
//   fur?.blown(from, 3);                   a slam beside him: thrown back from there

import * as THREE from "three";
import { meshesOf, type Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import { join } from "../../../../../packages/shell/src/cinema/shared.ts";
import { furMaterial, SINKS, STRAND, strandsOf, type FurUniforms } from "./fur-draw.ts";
import { lateBones, type LateBones } from "./fur-late.ts";
import { beginsWith, finest, manyNow, sawHim } from "./fur-much.ts";
import { growing, peltOf, rootsOf, welded, type Pelt } from "./fur-roots.ts";

export type Fur = {
  /** Its shapes, for whoever lays a colour of his own over all of him (surface.ts). They hang on him already. */
  readonly meshes: readonly THREE.Mesh[];
  /** The stage's clock, in seconds: 0 where nothing is to move. `calm`: it hangs where it belongs and does not stir. */
  readonly goesTo: (time: number, calm?: boolean) => void;
  /** Blows it back from a place of the world. `force`: 1 stirs it, 3 lays it flat. */
  readonly blown: (from: THREE.Vector3, force: number) => void;
};

/** How far a blow of force 1 throws a tip, in the file's lengths a second, and where half of it is left. */
const BLOWS = { by: 4, reach: 1.6 } as const;
/** How long the fur takes from as much of it as there was to as much as the page is to draw, seconds. */
const THINS = 1.5;
/** What a strand gains in width where there are fewer of them, at the most. */
const WIDEST = 2.4;

type Told = { readonly fur?: { readonly long?: number } };
/** How long a strand is whose number in the file is the highest there can be (fur-roots.ts), in the file's lengths; 0 for a file without fur. */
export const longOf = (figure: Pick<Figure, "scene">): number => {
  const told = figure.scene.userData as { readonly figure?: Told; readonly kit?: Told };
  return (told.figure ?? told.kit)?.fur?.long ?? 0;
};

/** Tufts a body's maker has modelled for a page that draws no strands are a mesh of their own in its file, by this name: under strands they would be lumps. */
const TUFTS = "tufts";

/** What was worked out for a shape, for every copy of him: his cards' pictures stand him up some hundred times. */
const pelts = new WeakMap<THREE.BufferGeometry, Pelt | null>(), grown = new WeakMap<Pelt, Map<number, THREE.InstancedBufferGeometry>>();
function peltFor(shape: THREE.BufferGeometry, long: number): Pelt | null {
  const had = pelts.get(shape);
  if (had !== undefined) return had;
  const has = shape.getAttribute("_fur") !== undefined && long > 0, facings = has ? welded(shape) : null, pelt = facings === null ? null : peltOf(shape, long, facings);
  if (pelt !== null) shape.setAttribute("furOut", new THREE.BufferAttribute(facings!, 3));
  pelts.set(shape, pelt);
  return pelt;
}
function known(pelt: Pelt): Map<number, THREE.InstancedBufferGeometry> {
  const by = grown.get(pelt) ?? new Map<number, THREE.InstancedBufferGeometry>();
  grown.set(pelt, by);
  return by;
}
function strandsFor(pelt: Pelt, many: number): THREE.InstancedBufferGeometry {
  const by = known(pelt), had = by.get(many) ?? strandsOf(rootsOf(pelt, many, STRAND.tuft));
  by.set(many, had);
  return had;
}

/** Works out where `many` strands stand on one shape, a little at a time, for whoever has to let the page go on meanwhile; for a shape that has them, or no fur, it is done at once. */
export function* growsOn(shape: THREE.BufferGeometry, figure: Pick<Figure, "scene">, many: number): Generator<void, void> {
  const pelt = peltFor(shape, longOf(figure));
  if (pelt === null || many === 0 || known(pelt).has(many)) return;
  yield;
  const all = growing(pelt, many, STRAND.tuft);
  for (;;) {
    const { done, value } = all.next();
    if (done === true) { known(pelt).set(many, strandsOf(value)); return; }
    yield;
  }
}

/** So long it works at a time, ms, before the page has its turn. */
const AT_A_TIME = 5;
const turn = (): Promise<void> => new Promise((then) => setTimeout(then, 0));
/** Works out where his fur stands, as his file comes: a fifth of a second of work, in pieces between which the page goes on. Not done ahead, it is done as he is first stood up. */
export async function comb(figure: Pick<Figure, "scene">, still = false): Promise<void> {
  for (const mesh of meshesOf(figure.scene).filter((m) => m.name !== TUFTS)) {
    const all = growsOn(mesh.geometry, figure, still ? finest() : beginsWith());
    for (let since = performance.now(); all.next().done !== true; ) {
      if (performance.now() - since < AT_A_TIME) continue;
      await turn();
      since = performance.now();
    }
  }
}

/** Has fur grow on `model`, which is a copy of `figure` (the shell's figure/copy.ts). `still`: he is drawn once and stands still, and has the finest. `share`: how much of all his fur is on what is there of him (paw.ts). */
export function furred(model: THREE.Object3D, figure: Pick<Figure, "scene">, still = false, share = 1, room: THREE.IUniform<THREE.Color> = { value: new THREE.Color(0) }): Fur | null {
  const long = longOf(figure), all = meshesOf(model), tufts = all.filter((mesh) => mesh.name === TUFTS), coats = all.flatMap((mesh) => {
    const pelt = mesh instanceof THREE.SkinnedMesh && mesh.name !== TUFTS ? peltFor(mesh.geometry, long) : null;
    return pelt === null ? [] : [coatOf(mesh as THREE.SkinnedMesh, pelt, long, still, tufts, share, room)];
  });
  if (coats.length === 0) return null;
  return {
    meshes: coats.map((c) => c.mesh),
    goesTo: (time, calm = false) => { for (const c of coats) c.goesTo(time, calm); },
    blown: (from, force) => { for (const c of coats) c.blown(from, force); },
  };
}

type Coat = Pick<Fur, "goesTo" | "blown"> & { readonly mesh: THREE.Mesh };
const lengths = new THREE.Vector3(), part = new THREE.Vector4();
function coatOf(skin: THREE.SkinnedMesh, pelt: Pelt, long: number, still: boolean, tufts: readonly THREE.Mesh[], share: number, room: THREE.IUniform<THREE.Color>): Coat {
  const most = Math.round((still ? finest() : beginsWith()) * share), { skeleton } = skin, late: LateBones = lateBones(skeleton), own = [skin.material].flat()[0]!;
  if (skeleton.boneTexture === null) skeleton.computeBoneTexture();
  const { map = null, emissiveMap = null, emissive = null, emissiveIntensity = 1 } = own as Partial<THREE.MeshStandardMaterial>;
  const uniforms: FurUniforms = {
    map: { value: map }, glowMap: { value: emissiveMap }, glow: { value: emissiveMap === null || emissive === null ? new THREE.Color(0) : emissive.clone().multiplyScalar(emissiveIntensity) }, boneTexture: { value: skeleton.boneTexture }, lateTexture: { value: late.texture }, bound: { value: skin.bindMatrix }, inward: { value: new THREE.Matrix4() },
    longest: { value: pelt.long }, wide: { value: STRAND.wide }, pixel: { value: 0.001 }, grown: { value: 1 }, time: { value: 0 }, sways: { value: 1 }, room, light: { value: 1 },
  };
  const shape = join(strandsFor(pelt, most)), mesh = new THREE.Mesh(shape, furMaterial(uniforms));
  let clock = 0, many: number = still ? most : Math.round(manyNow() * share), from = many, since: number | null = null, to = many;
  mesh.name = "fur";
  const stands = (is: boolean): void => { mesh.visible = is; for (const t of tufts) t.visible = !is; };
  stands(to > 0);
  uniforms.grown.value = to > 0 ? 1 : 0;
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  sinks(skin, uniforms.grown, long);
  // On his hips: a stage that asks how low he lies hears of a place inside him.
  (skeleton.bones.find((bone) => bone.name === "body") ?? skin).add(mesh);

  /** As many as the page can draw by now: fewer come little by little, each wider, and the last of them shrink into his skin. */
  function thins(): void {
    const wants = Math.round((still ? finest() : manyNow()) * share);
    if (wants !== to) [from, to, since] = [many, wants, clock];
    if (since === null) return;
    const w = clock === 0 ? 1 : Math.min(1, Math.max(0, (clock - since) / THINS)), k = THREE.MathUtils.smoothstep(w, 0, 1);
    many = Math.round(THREE.MathUtils.lerp(from, to, k));
    uniforms.grown.value = to === 0 ? 1 - k : 1;
    if (w === 1) { since = null; stands(to > 0); }
  }
  mesh.onBeforeRender = (renderer, _scene, camera) => {
    if (!still) sawHim();
    late.goesTo(clock);
    uniforms.boneTexture.value = skeleton.boneTexture;
    (uniforms.inward.value as THREE.Matrix4).copy(mesh.matrixWorld).invert();
    // Fewer strands are wider, so that he is as thickly covered.
    const drawn = Math.min(shape.attributes["root"]!.count, Math.max(1, to === 0 ? from : many));
    shape.instanceCount = drawn;
    uniforms.wide.value = STRAND.wide * Math.min(WIDEST, Math.sqrt((STANDARD * share) / drawn));
    // The part of the canvas he is drawn into: many of him on one sheet had strands as thin as if each filled it.
    const flat = (camera as THREE.OrthographicCamera).isOrthographicCamera === true, eye = camera as THREE.OrthographicCamera & THREE.PerspectiveCamera, high = renderer.getCurrentViewport(part).w;
    uniforms.pixel.value = flat ? (eye.top - eye.bottom) / eye.zoom / high : (2 * Math.tan((eye.fov * Math.PI) / 360) * camera.position.distanceTo(mesh.getWorldPosition(lengths))) / eye.zoom / high;
  };
  return {
    mesh,
    goesTo(time, calm) {
      clock = calm ? 0 : time;
      uniforms.time.value = clock;
      uniforms.sways.value = clock === 0 ? 0 : 1;
      thins();
    },
    blown(where, force) {
      if (clock > 0) late.blown(where, BLOWS.by * force * skin.getWorldScale(lengths).y, BLOWS.reach * lengths.y);
    },
  };
}
/** `STRAND.wide` is right for so many of them. */
const STANDARD = 80_000;

/** Pulls his skin in where fur stands on it, and has it as dark as fur is at its roots; `much`: how much of it, 0 to 1. */
function sinks(skin: THREE.SkinnedMesh, much: THREE.IUniform<number>, long: number): void {
  for (const material of [skin.material].flat()) {
    const before = material.onBeforeCompile, key = material.customProgramCacheKey();
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      shader.uniforms["furGrown"] = much;
      shader.vertexShader = `attribute vec4 _fur; attribute vec3 furOut; uniform float furGrown; varying float vFur;\n${shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n\tvFur = _fur.w * _fur.w * ${long.toFixed(4)} * furGrown;\n\ttransformed -= furOut * (vFur * ${SINKS.toFixed(2)});`)}`;
      shader.fragmentShader = `varying float vFur;\n${shader.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n\tdiffuseColor.rgb *= mix(vec3(1.), (diffuseColor.rgb * .5 + .3) * vec3(.62, .52, .46), smoothstep(.01, .06, vFur));")}`;
    };
    material.customProgramCacheKey = () => `${key} under fur ${long}`;
  }
}
