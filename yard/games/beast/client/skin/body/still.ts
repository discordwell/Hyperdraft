// His picture, which stands where he will until his body is here (files.ts): that is two megabytes, and on a slow line the
// first fight does not wait for it. It is taken of the body itself (art/beast-still.ts), as he stands in a fight at the
// first moment of his idle, on nothing, in the fights' own light; so as the body comes he is where it was, as large, and
// goes on from there (one.ts `after`).
//
// It goes where he goes and leans as he leans; what he holds is held before it.

import * as THREE from "three";
import { smooth } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { GROUND, HIM, pictureNow, type Man } from "./man.ts";
import { posed, poseOf, type Measure } from "./pose.ts";

/** What of the room round him the picture shows, in the drawn one's heights from that one's middle: as still-shot.ts takes it. */
export const FRAME = { left: -0.78, right: 0.78, low: -0.58, high: 0.72 } as const;

let shown: { readonly texture: THREE.Texture; readonly came: Promise<boolean> } | null = null;
/** Asks for the picture, once; whether it came. */
function wantStill(): Promise<boolean> {
  const url = pictureNow();
  if (url === null || shown !== null) return shown?.came ?? Promise.resolve(false);
  let done = (_: boolean): void => {};
  const came = new Promise<boolean>((then) => { done = then; });
  const texture = new THREE.TextureLoader().load(url, () => done(true), undefined, () => done(false));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  shown = { texture, came };
  return came;
}

const { tall } = HIM, at = (x: number, y: number, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z).multiplyScalar(tall);
/** What such a body measures, for where his hands are while nobody has it yet: near enough for what he holds. */
export const USUAL: Measure = {
  tall, hips: at(0, 0.33), neck: at(0, 0.66, 0.02), shoulders: [at(-0.23, 0.63), at(0.23, 0.63)], arm: [0.2 * tall, 0.2 * tall, 0.08 * tall],
  thighs: [at(-0.13, 0.33), at(0.13, 0.33)], leg: 0.24 * tall, ankle: 0.09 * tall, mouth: at(0, 0.08, 0.15), nose: at(0, 0.13, 0.18), eyes: at(0, 0.18, 0.14),
  trunk: { wide: 0.28 * tall, front: 0.22 * tall, back: 0.2 * tall }, head: { wide: 0.16 * tall, high: 0.3 * tall }, fingers: 4,
};

export function makeStill(): Man {
  const root = new THREE.Group(), place = new THREE.Group(), hat = new THREE.Group(), face = new THREE.Group(), pose = poseOf();
  root.name = "him";
  const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(FRAME.right - FRAME.left, FRAME.high - FRAME.low), material);
  sheet.position.set((FRAME.left + FRAME.right) / 2, (FRAME.low + FRAME.high) / 2, 0);
  sheet.visible = false;
  root.add(place.add(sheet, hat, face));
  void wantStill().then((came) => {
    material.map = came ? shown!.texture : null;
    material.needsUpdate = true;
    sheet.visible = came;
  });
  const palms = [new THREE.Vector3(), new THREE.Vector3()], other = new THREE.Vector3(), lean = new THREE.Euler();
  return {
    root, hat, face,
    stands(him, built) {
      posed(him, built, USUAL, pose);
      const { spot } = pose, over = lean.setFromQuaternion(pose.chest, "YXZ").z, middle = 0.5 * tall;
      // Turned about his feet as he leans, and about his middle as he goes over.
      place.rotation.z = spot.roll + 0.6 * over * smooth((Math.abs(over) - 0.05) / 0.1);
      place.scale.set(1 + 0.5 * spot.squash, 1 - spot.squash, 1);
      place.position.set(spot.x - built.across, spot.up, spot.z).add(other.set(0, GROUND + middle * Math.abs(Math.sin(spot.roll)), 0));
      other.set(0, GROUND, 0).multiply(place.scale).applyEuler(place.rotation);
      place.position.sub(other);
      for (const i of [0, 1] as const) palms[i]!.copy(pose.hands[i].at).add(other.set(spot.x, GROUND + spot.up, spot.z + 0.1));
      face.position.set(built.across, GROUND + USUAL.neck.y + USUAL.nose.y, 0.15);
      hat.position.copy(face.position).y += 0.02 * tall;
      hat.scale.setScalar(USUAL.head.wide / 29);
      root.updateMatrixWorld(true);
    },
    shades() {},
    pales(much) { material.color.setScalar(1 + 1.6 * much); },
    palm: (i, into) => root.localToWorld(into.copy(palms[i]!)),
    mouth: (into) => face.getWorldPosition(into).add(other.set(0, -0.05, 0.05)),
  };
}
