// Legs for a body whose file has none: where its two feet and what is over them hang on one bone, each side gets a bone
// of its own (`leg1` its right, `leg-1` its left, the names a file's own legs have), so it can set one foot before the
// other and go down on its knees.

import * as THREE from "three";

export const LEGS = ["leg1", "leg-1"] as const;
/** Where the legs of a file that has them begin, or of one whose cloth hides it, as a share of its height. */
const HIP = 0.26;
/** The share of a leg from its hip down over which it is still half the body's: the cloth over it gives. */
const GIVES = 0.34;

type Skinned = THREE.SkinnedMesh<THREE.BufferGeometry>;

/** The bone most of what stands on the ground hangs on. */
function groundBone(meshes: readonly Skinned[], under: (mesh: Skinned, i: number) => boolean): THREE.Bone | null {
  const held = new Map<THREE.Bone, number>();
  for (const mesh of meshes) {
    const { skinIndex, skinWeight, position } = mesh.geometry.attributes;
    for (let i = 0; i < position!.count; i++) if (under(mesh, i)) for (let k = 0; k < 4; k++) {
      const bone = mesh.skeleton.bones[skinIndex!.getComponent(i, k)]!;
      held.set(bone, (held.get(bone) ?? 0) + skinWeight!.getComponent(i, k));
    }
  }
  return [...held].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** The middles of two heaps of points on the floor, the one more to the figure's right (its -x) first. */
function twoFeet(points: readonly THREE.Vector2[]): readonly [THREE.Vector2, THREE.Vector2] | null {
  if (points.length < 8) return null;
  const middle = points.reduce((sum, p) => sum.add(p), new THREE.Vector2()).divideScalar(points.length);
  const far = (from: THREE.Vector2) => points.reduce((best, p) => (p.distanceTo(from) > best.distanceTo(from) ? p : best));
  const one = far(middle);
  let feet: [THREE.Vector2, THREE.Vector2] = [one.clone(), far(one).clone()];
  for (let round = 0; round < 12; round++) {
    const sums = feet.map(() => ({ at: new THREE.Vector2(), n: 0 }));
    for (const p of points) {
      const heap = sums[p.distanceTo(feet[0]) <= p.distanceTo(feet[1]) ? 0 : 1]!;
      heap.at.add(p);
      heap.n++;
    }
    if (sums.some((s) => s.n === 0)) return null;
    feet = [sums[0]!.at.divideScalar(sums[0]!.n), sums[1]!.at.divideScalar(sums[1]!.n)];
  }
  return feet[0].x <= feet[1].x ? feet : [feet[1], feet[0]];
}

/** Where a figure's legs begin, how high in the file; and how far each stands out from under its hip as he stands, radians: to its left, and before it. */
export type Legs = { readonly hip: number; readonly apart: readonly (readonly [left: number, before: number])[] };

export function giveLegs(scene: THREE.Object3D, low: number, tall: number): Legs {
  const hip = low + HIP * tall;
  const meshes: Skinned[] = [];
  scene.traverse((node) => {
    if (node instanceof THREE.SkinnedMesh) meshes.push(node as Skinned);
  });
  // Every corner where it stands now, by the bone that holds the feet alone.
  const at = new THREE.Vector3();
  const seen = (mesh: Skinned, i: number) => mesh.applyBoneTransform(i, at.fromBufferAttribute(mesh.geometry.getAttribute("position"), i)).applyMatrix4(mesh.matrixWorld);
  const ground = groundBone(meshes, (mesh, i) => seen(mesh, i).y < low + 0.06 * tall);
  if (ground === null) return { hip, apart: [] };
  const soles: THREE.Vector2[] = [];
  for (const mesh of meshes) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i++) {
    seen(mesh, i);
    if (at.y < low + 0.06 * tall) soles.push(new THREE.Vector2(at.x, at.z));
  }
  const feet = twoFeet(soles);
  if (feet === null) return { hip, apart: [] };
  // Each hangs from a hip nearer the middle than its foot stands.
  const middle = feet[0].clone().add(feet[1]).multiplyScalar(0.5);
  const hips = feet.map((foot) => foot.clone().lerp(middle, 0.3));
  const own = LEGS.map((name) => scene.getObjectByName(name)?.getWorldPosition(new THREE.Vector3()) ?? null);
  const apart = LEGS.map((_, i) => {
    // A file may call its left leg `leg1`: each has the foot under it.
    const from = own[i] ?? { x: hips[i]!.x, y: hip, z: hips[i]!.y }, foot = own[i] ? feet.toSorted((a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x))[0]! : feet[i]!;
    return [Math.atan2(foot.x - from.x, from.y - low), Math.atan2(foot.y - from.z, from.y - low)] as const;
  });
  if (own.every((bone) => bone !== null)) return { hip: own[0]!.y, apart };
  const bones = hips.map(({ x, y: z }, i) => {
    const bone = new THREE.Bone(), stands = new THREE.Matrix4().makeTranslation(x, hip, z);
    bone.name = LEGS[i]!;
    ground.updateWorldMatrix(true, false);
    ground.matrixWorld.clone().invert().multiply(stands).decompose(bone.position, bone.quaternion, bone.scale);
    return { bone, back: stands.clone().invert().multiply(ground.matrixWorld) };
  });
  for (const { bone } of bones) ground.add(bone);
  for (const skeleton of new Set(meshes.map((m) => m.skeleton))) {
    const held = skeleton.bones.indexOf(ground);
    if (held < 0) continue;
    const first = skeleton.bones.length;
    for (const mesh of meshes) if (mesh.skeleton === skeleton) share(mesh, held, first, (i) => {
      seen(mesh, i);
      const side = Math.hypot(at.x - feet[0].x, at.z - feet[0].y) <= Math.hypot(at.x - feet[1].x, at.z - feet[1].y) ? 0 : 1;
      return { side, part: THREE.MathUtils.smoothstep(hip - at.y, 0, GIVES * HIP * tall) };
    });
    const rest = skeleton.boneInverses[held]!;
    skeleton.bones.push(...bones.map(({ bone }) => bone));
    skeleton.boneInverses.push(...bones.map(({ back }) => back.clone().multiply(rest)));
    skeleton.init();
  }
  scene.updateMatrixWorld(true);
  return { hip, apart };
}

/** Hands part of what the bone `held` holds of each corner to the leg it belongs to. */
function share(mesh: Skinned, held: number, first: number, legOf: (corner: number) => { readonly side: number; readonly part: number }): void {
  const shape = mesh.geometry, { skinIndex, skinWeight } = shape.attributes, { count } = skinIndex!;
  const bones = new Uint16Array(count * 4), weights = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const row = [0, 1, 2, 3].map((k) => ({ bone: skinIndex!.getComponent(i, k), weight: skinWeight!.getComponent(i, k) }));
    const whole = row.filter((r) => r.bone === held).reduce((sum, r) => sum + r.weight, 0);
    if (whole > 0) {
      const { side, part } = legOf(i);
      for (const r of row) if (r.bone === held) r.weight *= 1 - part;
      if (part > 0) {
        const least = row.reduce((a, b) => (b.weight < a.weight ? b : a));
        const lost = least.weight;
        least.bone = first + side;
        least.weight = whole * part + lost;
      }
    }
    row.forEach((r, k) => {
      bones[i * 4 + k] = r.bone;
      weights[i * 4 + k] = r.weight;
    });
  }
  shape.setAttribute("skinIndex", new THREE.BufferAttribute(bones, 4));
  shape.setAttribute("skinWeight", new THREE.BufferAttribute(weights, 4));
}
