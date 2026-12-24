// Legs for a body whose file has none: where its two feet and what is over them hang on one bone, each side gets a bone
// of its own (`leg1` its right, `leg-1` its left, the names a file's own legs have), so it can set one foot before the
// other and go down on its knees. What is a leg and nothing else, a boot, a plate on a shin, the wraps over it, is made as a
// piece of its own in such a file: that goes with its leg whole, and the cloth over it gives.
// Regression (a stranger's film, 2026-12-23): a plate reached from the shin over the knee, its lower half the leg's and its
// upper half the body's, so in every stride the leg was drawn out to a spike and brown sheets hung under the apron.

import * as THREE from "three";

export const LEGS = ["leg1", "leg-1"] as const;
/** What lies all of it under this and reaches down to that is a piece of a leg, as shares of its height. */
const PIECE = { under: 0.4, downTo: 0.2 } as const;
/** Where a leg begins: so far over its highest piece, but between these, as shares of its height. */
const HIP = { over: 0.07, least: 0.26, most: 0.42 } as const;
/** How much nearer the middle than its foot its hip is. */
const IN = 0.5;
/** Cloth goes with the leg as far as it is by it: all of it this near its pieces, none of it that far off, what is over them counted for so much; and less and less from this height to that. */
const CLOTH = { near: 0.03, far: 0.15, over: 0.5, from: 0.24, to: 0.45 } as const;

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

/** Which corners of a mesh are one piece, by the first of them: those of a triangle, and those that stand in one place. */
function piecesOf(mesh: Skinned, at: Float32Array, tall: number): Int32Array {
  const count = at.length / 3, up = Int32Array.from({ length: count }, (_, i) => i), places = new Map<string, number>(), index = mesh.geometry.index;
  const first = (i: number): number => {
    while (up[i] !== i) i = up[i] = up[up[i]!]!;
    return i;
  };
  for (let i = 0; i < count; i++) {
    const place = [0, 1, 2].map((k) => Math.round((at[i * 3 + k]! / tall) * 1e4)).join(), known = places.get(place);
    if (known === undefined) places.set(place, i);
    else up[first(i)] = first(known);
  }
  for (let i = 0; i < (index?.count ?? count); i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k)) as [number, number, number];
    up[first(a)] = first(b);
    up[first(b)] = first(c);
  }
  return up.map((_, i) => first(i));
}

/** Where a figure's legs begin, how high in the file; and how far each stands out from under its hip as he stands, radians: to its left, and before it. */
export type Legs = { readonly hip: number; readonly apart: readonly (readonly [left: number, before: number])[] };

export function giveLegs(scene: THREE.Object3D, low: number, tall: number): Legs {
  const meshes: Skinned[] = [];
  scene.traverse((node) => {
    if (node instanceof THREE.SkinnedMesh) meshes.push(node as Skinned);
  });
  // Every corner where it stands now, by the bone that holds the feet alone.
  const at = new THREE.Vector3();
  const seen = (mesh: Skinned, i: number) => mesh.applyBoneTransform(i, at.fromBufferAttribute(mesh.geometry.getAttribute("position"), i)).applyMatrix4(mesh.matrixWorld);
  const ground = groundBone(meshes, (mesh, i) => seen(mesh, i).y < low + 0.06 * tall), none = low + HIP.least * tall;
  if (ground === null) return { hip: none, apart: [] };
  const soles: THREE.Vector2[] = [];
  for (const mesh of meshes) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i++) {
    seen(mesh, i);
    if (at.y < low + 0.06 * tall) soles.push(new THREE.Vector2(at.x, at.z));
  }
  const feet = twoFeet(soles);
  if (feet === null) return { hip: none, apart: [] };
  const own = LEGS.map((name) => scene.getObjectByName(name)?.getWorldPosition(new THREE.Vector3()) ?? null);
  const apartFrom = (hips: readonly THREE.Vector3[]): Legs["apart"] => LEGS.map((_, i) => {
    // A file may call its left leg `leg1`: each has the foot under it.
    const from = hips[i]!, foot = own[i] ? feet.toSorted((a, b) => Math.abs(a.x - from.x) - Math.abs(b.x - from.x))[0]! : feet[i]!;
    return [Math.atan2(foot.x - from.x, from.y - low), Math.atan2(foot.y - from.z, from.y - low)] as const;
  });
  if (own.every((bone) => bone !== null)) return { hip: own[0]!.y, apart: apartFrom(own) };

  const sideOf = (x: number, z: number): number => (Math.hypot(x - feet[0].x, z - feet[0].y) <= Math.hypot(x - feet[1].x, z - feet[1].y) ? 0 : 1);
  // The pieces of each leg, and how high they reach.
  const shaped = meshes.filter((mesh) => mesh.skeleton.bones.includes(ground)).map((mesh) => {
    const corners = new Float32Array(mesh.geometry.getAttribute("position").count * 3);
    for (let i = 0; i < corners.length / 3; i++) seen(mesh, i).toArray(corners, i * 3);
    const piece = piecesOf(mesh, corners, tall), boxes = new Map<number, THREE.Box3>();
    piece.forEach((first, i) => {
      const box = boxes.get(first) ?? new THREE.Box3();
      box.expandByPoint(at.fromArray(corners, i * 3));
      boxes.set(first, box);
    });
    const legs = new Map([...boxes].flatMap(([first, box]) => {
      const middle = box.getCenter(new THREE.Vector3());
      return box.max.y < low + PIECE.under * tall && box.min.y < low + PIECE.downTo * tall ? [[first, { side: sideOf(middle.x, middle.z), top: box.max.y }] as const] : [];
    }));
    return { mesh, corners, piece, legs };
  });
  const top = Math.max(low, ...shaped.flatMap(({ legs }) => [...legs.values()].map((leg) => leg.top)));
  const hip = low + THREE.MathUtils.clamp((top - low) / tall + HIP.over, HIP.least, HIP.most) * tall;
  // Each hangs from a hip nearer the middle than its foot stands.
  const middle = feet[0].clone().add(feet[1]).multiplyScalar(0.5);
  const hips = feet.map((foot) => foot.clone().lerp(middle, IN)).map(({ x, y: z }) => new THREE.Vector3(x, hip, z));
  const bones = hips.map(({ x, y, z }, i) => {
    const bone = new THREE.Bone(), stands = new THREE.Matrix4().makeTranslation(x, y, z);
    bone.name = LEGS[i]!;
    ground.updateWorldMatrix(true, false);
    ground.matrixWorld.clone().invert().multiply(stands).decompose(bone.position, bone.quaternion, bone.scale);
    return { bone, back: stands.clone().invert().multiply(ground.matrixWorld) };
  });
  for (const { bone } of bones) ground.add(bone);
  // Where each leg's pieces are, or the sole of one that has none, for how near cloth is to them: so many of their corners tell it.
  const pieces: readonly (readonly number[])[] = [0, 1].map((side) => {
    const of = (is: (shape: (typeof shaped)[number], i: number) => boolean): readonly number[] => shaped.flatMap((shape) => {
      const all = [...shape.piece.keys()].filter((i) => is(shape, i)), every = Math.max(1, Math.floor(all.length / 220));
      return all.filter((_, n) => n % every === 0).flatMap((i) => [...shape.corners.subarray(i * 3, i * 3 + 3)]);
    });
    const mine = of(({ piece, legs }, i) => legs.get(piece[i]!)?.side === side);
    return mine.length > 0 ? mine : of(({ corners }, i) => corners[i * 3 + 1]! < low + 0.06 * tall && sideOf(corners[i * 3]!, corners[i * 3 + 2]!) === side);
  });
  const nearTo = (side: number, x: number, y: number, z: number): number => {
    let least = Number.POSITIVE_INFINITY;
    const all = pieces[side]!;
    for (let k = 0; k < all.length; k += 3) {
      const up = (y - all[k + 1]!) * CLOTH.over;
      least = Math.min(least, (x - all[k]!) ** 2 + up * up + (z - all[k + 2]!) ** 2);
    }
    return Math.sqrt(least);
  };
  for (const skeleton of new Set(shaped.map(({ mesh }) => mesh.skeleton))) {
    const held = skeleton.bones.indexOf(ground), first = skeleton.bones.length;
    for (const { mesh, corners, piece, legs } of shaped) if (mesh.skeleton === skeleton) share(mesh, first, (i) => {
      const leg = legs.get(piece[i]!);
      if (leg !== undefined) return leg.side === 0 ? [1, 0] : [0, 1];
      const [x, y, z] = [corners[i * 3]!, corners[i * 3 + 1]!, corners[i * 3 + 2]!], high = (y - low) / tall;
      if (high >= CLOTH.to) return null;
      const gives = 1 - THREE.MathUtils.smoothstep(high, CLOTH.from, CLOTH.to), by = [0, 1].map((side) => gives * (1 - THREE.MathUtils.smoothstep(nearTo(side, x, y, z) / tall, CLOTH.near, CLOTH.far))), all = by[0]! + by[1]!;
      return all === 0 ? null : (by.map((one) => (one * Math.max(...by)) / all) as [number, number]);
    });
    const rest = skeleton.boneInverses[held]!;
    skeleton.bones.push(...bones.map(({ bone }) => bone));
    skeleton.boneInverses.push(...bones.map(({ back }) => back.clone().multiply(rest)));
    skeleton.init();
  }
  scene.updateMatrixWorld(true);
  return { hip, apart: apartFrom(hips) };
}

/** Hands part of each corner to the legs it goes with; null for one that goes with neither. */
function share(mesh: Skinned, first: number, legsOf: (corner: number) => readonly [number, number] | null): void {
  const shape = mesh.geometry, { skinIndex, skinWeight } = shape.attributes, { count } = skinIndex!;
  const bones = new Uint16Array(count * 4), weights = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const row = [0, 1, 2, 3].map((k) => ({ bone: skinIndex!.getComponent(i, k), weight: skinWeight!.getComponent(i, k) })), legs = legsOf(i);
    if (legs !== null) {
      for (const r of row) r.weight *= 1 - legs[0] - legs[1];
      legs.forEach((weight, side) => {
        if (weight <= 0) return;
        const least = row.reduce((a, b) => (b.weight < a.weight ? b : a));
        least.bone = first + side;
        least.weight += weight;
      });
    }
    row.forEach((r, k) => {
      bones[i * 4 + k] = r.bone;
      weights[i * 4 + k] = r.weight;
    });
  }
  shape.setAttribute("skinIndex", new THREE.BufferAttribute(bones, 4));
  shape.setAttribute("skinWeight", new THREE.BufferAttribute(weights, 4));
}
