// Bones that stand half way between two others: at each shoulder, elbow, wrist, hip, knee and ankle, at the nape and in the
// small of the back (`half-sleeve1`: between the trunk and his left arm). A naked body is one skin, and one whose arms go
// from flung out to its own face would be pinched at the shoulder without them. own-bones.ts has it asked once a frame, when all
// other bones stand.
import * as THREE from "three";
import type { OwnBones, Wearing } from "./own-bones.ts";

/** Each by the bone at whose joint it stands and the one that joint hangs on, and how far it goes along with the first. */
const JOINTS: Readonly<Record<string, readonly [own: string, on: string, share: number]>> = Object.fromEntries([
  ["half-crown", "crown", "body", 0.5], ["half-body", "body", "hips", 0.5],
  ...["-1", "1"].flatMap((s) => ([["sleeve", "body", 0.5], ["fore", "sleeve", 0.5], ["fist", "fore", 0.5], ["leg", "hips", 0.5], ["shin", "leg", 0.5], ["shoe", "shin", 0.5]] as const).map(([own, on, share]) => [`half-${own}${s}`, own + s, on === "body" || on === "hips" ? on : on + s, share] as const)),
].map(([name, own, on, share]) => [name, [own, on, share]])) as Record<string, readonly [string, string, number]>;

/** The toes (`half-toes1`) are no half: they hang on the foot, and stay flat on the floor as its heel goes up. How far the sole is tipped in the file, in radians, and how far toes bend. */
const SOLE = 0.373, BENDS = 1.15;

export function halves({ rest, now }: Wearing): OwnBones | null {
  const all = Object.entries(JOINTS).filter(([name]) => rest.has(name)).map(([name, [own, on, share]]) => ({ to: now.get(name)!, was: rest.get(name)!, a: now.get(own)!, a0: rest.get(own)!.turn.clone().invert(), at0: rest.get(name)!.at.clone().sub(rest.get(own)!.at), b: now.get(on)!, b0: rest.get(on)!.turn.clone().invert(), share }));
  if (all.length === 0) return null;
  const toes = ["-1", "1"].filter((s) => rest.has(`half-toes${s}`)).map((s) => {
    const to = now.get(`half-toes${s}`)!, was = rest.get(`half-toes${s}`)!, foot = now.get(`shoe${s}`)!, foot0 = rest.get(`shoe${s}`)!, ahead = was.at.clone().sub(foot0.at).setY(0).normalize().multiplyScalar(Math.cos(SOLE)).setY(-Math.sin(SOLE));
    return { to, was, foot, back: foot0.turn.clone().invert(), off: was.at.clone().sub(foot0.at), ahead };
  });
  const way = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const p = new THREE.Quaternion(), q = new THREE.Quaternion();
  return { follows: () => {
    for (const { to, was, a, a0, at0, b, b0, share } of all) {
      p.copy(b.turn).multiply(b0);
      q.copy(a.turn).multiply(a0);
      p.slerp(q, share);
      to.turn.copy(was.turn).premultiply(p);
      to.at.copy(at0).applyQuaternion(p).add(a.at);
    }
    for (const { to, was, foot, back, off, ahead } of toes) {
      q.copy(foot.turn).multiply(back);
      way.copy(ahead).applyQuaternion(q);
      to.at.copy(off).applyQuaternion(q).add(foot.at);
      const down = Math.min(BENDS, Math.max(0, -Math.asin(Math.max(-1, Math.min(1, way.y)))));
      to.turn.copy(was.turn).premultiply(q);
      if (down > 0) to.turn.premultiply(p.setFromAxisAngle(side.crossVectors(way, up).normalize(), down));
    }
  } };
}
