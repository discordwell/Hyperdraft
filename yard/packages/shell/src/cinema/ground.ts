// The ground under one who goes down (scene.tsx `Cinema.clears`): how low and how far to either side he reaches as he is
// drawn now, with whatever he wears and holds, so the stage lays all of him on the floor he stood on and none of him under it.

import * as THREE from "three";

/** Every way a corner is looked for in: those of a ball of 42 points. */
const WAYS: readonly THREE.Vector3[] = ((): THREE.Vector3[] => {
  const ball = new THREE.IcosahedronGeometry(1, 1).getAttribute("position"), ways = new Map<string, THREE.Vector3>();
  for (let i = 0; i < ball.count; i++) {
    const way = new THREE.Vector3().fromBufferAttribute(ball, i);
    ways.set(way.toArray().map((n) => n.toFixed(3)).join(), way);
  }
  return [...ways.values()];
})();
/** So many corners of a shape are looked through at the most: every so many of a finer one. */
const LOOKED = 6000;

/** A corner by which a shape rests on the ground, in the shape's own lengths, and the bones that hold it. */
type Corner = { readonly at: THREE.Vector3; readonly by: readonly { readonly bone: number; readonly share: number }[] };
const known = new WeakMap<THREE.BufferGeometry, readonly Corner[]>();

/** The corners of a shape that stand out furthest, of all of it or of what each bone holds: whichever way it is turned, it rests on one of them. */
function outermost(mesh: THREE.Mesh): readonly Corner[] {
  const shape = mesh.geometry as THREE.BufferGeometry, had = known.get(shape);
  if (had !== undefined) return had;
  const at = shape.getAttribute("position"), bones = mesh instanceof THREE.SkinnedMesh ? { index: shape.getAttribute("skinIndex"), weight: shape.getAttribute("skinWeight") } : null;
  const every = Math.max(1, Math.floor(at.count / LOOKED)), held = new Map<number, { readonly far: Float64Array; readonly which: Int32Array }>();
  const p = new THREE.Vector3();
  for (let i = 0; i < at.count; i += every) {
    let bone = 0;
    if (bones !== null) {
      let most = -1;
      for (let k = 0; k < 4; k++) if (bones.weight.getComponent(i, k) > most) {
        most = bones.weight.getComponent(i, k);
        bone = bones.index.getComponent(i, k);
      }
    }
    let of = held.get(bone);
    if (of === undefined) held.set(bone, of = { far: new Float64Array(WAYS.length).fill(Number.NEGATIVE_INFINITY), which: new Int32Array(WAYS.length) });
    p.fromBufferAttribute(at, i);
    for (let w = 0; w < WAYS.length; w++) {
      const far = p.dot(WAYS[w]!);
      if (far > of.far[w]!) {
        of.far[w] = far;
        of.which[w] = i;
      }
    }
  }
  const corners = [...new Set([...held.values()].flatMap(({ which }) => [...which]))].map((i): Corner => ({
    at: new THREE.Vector3().fromBufferAttribute(at, i),
    by: bones === null ? [] : [0, 1, 2, 3].flatMap((k) => (bones.weight.getComponent(i, k) > 0 ? [{ bone: bones.index.getComponent(i, k), share: bones.weight.getComponent(i, k) }] : [])),
  }));
  known.set(shape, corners);
  return corners;
}

/** Light and smoke lie on nothing. */
const solid = (mesh: THREE.Mesh): boolean => [mesh.material].flat().some((m) => m.visible && m.depthWrite && m.opacity > 0.5);

/** How low a figure reaches and how far left and right, in the world. */
export type Reach = { low: number; left: number; right: number };

const place = new THREE.Matrix4(), corner = new THREE.Vector3(), whole = new THREE.Vector3();

/** How far `root` reaches as it stands now, all of it that is to be seen. Null for one there is nothing of. */
export function reachOf(root: THREE.Object3D): Reach | null {
  root.updateWorldMatrix(true, false);
  root.updateMatrixWorld(true);
  const reach: Reach = { low: Number.POSITIVE_INFINITY, left: Number.POSITIVE_INFINITY, right: Number.NEGATIVE_INFINITY };
  root.traverseVisible((node) => {
    if (!(node instanceof THREE.Mesh) || !solid(node)) return;
    const bones = new Map<number, THREE.Matrix4>();
    for (const { at, by } of outermost(node)) {
      if (node instanceof THREE.SkinnedMesh) {
        whole.set(0, 0, 0);
        for (const { bone, share } of by) {
          let to = bones.get(bone);
          if (to === undefined) bones.set(bone, to = place.multiplyMatrices(node.skeleton.bones[bone]!.matrixWorld, node.skeleton.boneInverses[bone]!).multiply(node.bindMatrix).clone());
          whole.addScaledVector(corner.copy(at).applyMatrix4(to), share);
        }
        whole.applyMatrix4(node.bindMatrixInverse).applyMatrix4(node.matrixWorld);
      } else whole.copy(at).applyMatrix4(node.matrixWorld);
      reach.low = Math.min(reach.low, whole.y);
      reach.left = Math.min(reach.left, whole.x);
      reach.right = Math.max(reach.right, whole.x);
    }
  });
  return Number.isFinite(reach.low) ? reach : null;
}

/** Raises one who is down until all of him is over `line`, how high the ground he lies on is in the world; `by`: how much of the way, 0 to 1. By how much, all of the way. */
export function lay(group: THREE.Object3D, line: number, by: number): number {
  const reach = reachOf(group), under = reach === null ? 0 : Math.max(0, line - reach.low);
  group.position.y += under * by;
  return under;
}

/** Looks a figure through ahead of its fall, so that the blow that fells it waits for nothing. */
export const learn = (root: THREE.Object3D): void => root.traverse((node) => {
  if (node instanceof THREE.Mesh) outermost(node);
});
