// What a fight has not shown yet, drawn once beforehand where nobody sees it. A linked shader is only half of it: a graphics
// card makes the rest of its way of drawing (how it blends, what each corner carries) as something is first drawn so, and
// the picture stands meanwhile, with the page idle. Regression (a won fight, filmed on a Mac 2026-12-23): the star of the
// door that shuts the last cell was the first of its kind in the fight, and nothing moved for 150 ms from the slam on.

import * as THREE from "three";
import { linked } from "./shaders.ts";

type Drawn = THREE.Mesh | THREE.Points | THREE.Line | THREE.Sprite;
type Part = Drawn & { readonly material: THREE.Material | THREE.Material[]; readonly geometry: THREE.BufferGeometry };
const isPart = (node: THREE.Object3D): node is Part => "material" in node && "geometry" in node;

/** A layer no thing stands on: what is on it is drawn alone. */
const ALONE = 31;

/** How a part is drawn, in all that a graphics card makes ready for it. */
function wayOf(renderer: THREE.WebGLRenderer, part: Part): string {
  const materials = [part.material].flat().map((m) => {
    const shader = (renderer.properties.get(m) as { currentProgram?: { readonly id: number } }).currentProgram?.id;
    return [shader, m.blending, m.blendSrc, m.blendDst, m.side, m.transparent, m.depthTest, m.depthWrite, m.colorWrite].join();
  });
  const corners = Object.entries(part.geometry.attributes).map(([name, a]) => `${name}${a.itemSize}`).sort();
  return [part.type, part instanceof THREE.InstancedMesh, ...materials, ...corners].join(" ");
}

/** It and all it hangs on, up to the scene. */
function* up(part: THREE.Object3D): Generator<THREE.Object3D> {
  for (let at: THREE.Object3D | null = part; at !== null; at = at.parent) yield at;
}
const seenBy = (part: THREE.Object3D): boolean => [...up(part)].every((at) => at.visible);
const isIn = (scene: THREE.Scene, part: THREE.Object3D): boolean => [...up(part)].at(-1) === scene;

/** Draws `part` alone, in the light of the scene it stands in, whether or not it is seen there. All is as it was after. */
function drawAlone(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, part: Part): void {
  const back: (() => void)[] = [];
  for (const at of up(part)) {
    const was = at.visible;
    at.visible = true;
    back.push(() => void (at.visible = was));
  }
  const on = (node: THREE.Object3D): void => {
    const was = node.layers.mask;
    node.layers.enable(ALONE);
    back.push(() => void (node.layers.mask = was));
  };
  // The same lights as ever: another count of them is another shader.
  scene.traverse((node) => void (node instanceof THREE.Light && on(node)));
  on(part);
  const { mask } = camera.layers, { frustumCulled } = part;
  camera.layers.set(ALONE);
  part.frustumCulled = false;
  renderer.render(scene, camera);
  part.frustumCulled = frustumCulled;
  camera.layers.mask = mask;
  for (const undo of back) undo();
}

/** The ways each renderer has drawn in: they stay with it as its shaders do. */
const drawnBy = new WeakMap<THREE.WebGLRenderer, Set<string>>();

/**
 * Draws what stands in `scene` and is not seen, one of each way of drawing at a time, on a single point of the picture,
 * which the caller clears after it. `cast`: somebody new stands there, so it looks again; `next` draws one, once every
 * shader is linked; `waits`: whether there is one left.
 */
export function rehearsal(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): { cast(): void; next(): void; waits(): boolean } {
  const drawn = drawnBy.get(renderer) ?? new Set<string>();
  drawnBy.set(renderer, drawn);
  const waits = new Map<string, Part>();
  let looks = false;
  function look(): void {
    looks = false;
    waits.clear();
    const unseen: Part[] = [];
    scene.traverse((node) => {
      if (!isPart(node)) return;
      // What is seen is drawn by the picture itself.
      if (seenBy(node)) drawn.add(wayOf(renderer, node));
      else unseen.push(node);
    });
    for (const part of unseen) if (!drawn.has(wayOf(renderer, part))) waits.set(wayOf(renderer, part), part);
  }
  return {
    cast: () => void (looks = true),
    waits: () => looks || waits.size > 0,
    next() {
      if (looks && linked(renderer)) look();
      const next = waits.entries().next().value;
      if (next === undefined) return;
      const [way, part] = next;
      waits.delete(way);
      if (!isIn(scene, part)) return;
      drawn.add(way);
      renderer.setScissor(0, 0, 1, 1);
      renderer.setScissorTest(true);
      drawAlone(renderer, scene, camera, part);
      renderer.setScissorTest(false);
    },
  };
}
