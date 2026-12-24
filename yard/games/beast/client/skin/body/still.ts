// His picture, which stands where he will until his two bodies are here (files.ts): they are over a megabyte, and on a slow
// line the first fight does not wait for them. It is taken of the bodies themselves (art/day-one-stills.ts), as he stands
// in a fight at the first moment of his idle, on nothing, in the fights' own light; so as they come he is where it was, as
// large, and goes on from there (two.ts `after`). One for each act of the run, for the line rests elsewhere in each.
//
// It goes where he goes and leans as he leans; what he holds is held before it.

import * as THREE from "three";
import { smooth } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import type { InAct } from "./line.ts";
import { GROUND, HIM, RUNS, type Man } from "./man.ts";
import { posed, poseOf, type Measure } from "./pose.ts";

/** What of the room round him a picture shows, in the drawn one's heights from that one's middle: as art/day-one-stills.ts takes it. */
export const FRAME = { left: -0.62, right: 0.62, low: -0.56, high: 0.72 } as const;

const PICTURES = import.meta.glob<string>("../figures/still-*.webp", { query: "?url", import: "default", eager: true });
const pictureOf = (act: InAct): string | undefined => PICTURES[`../figures/still-${act}.webp`];
const textures = new Map<InAct, { readonly texture: THREE.Texture; readonly came: Promise<void> }>();
/** Asks for the picture of an act, once. */
export function wantStill(act: InAct): Promise<void> {
  const url = pictureOf(act), had = textures.get(act);
  if (url === undefined || had !== undefined) return had?.came ?? Promise.resolve();
  let done = (): void => {};
  const came = new Promise<void>((then) => { done = then; });
  const texture = new THREE.TextureLoader().load(url, done, undefined, done);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  textures.set(act, { texture, came });
  return came;
}

/** A man of the usual measures, so that what he holds is where his hands are when they come. */
const { tall } = HIM, at = (x: number, y: number, z = 0): THREE.Vector3 => new THREE.Vector3(x * tall, y * tall, z * tall);
const USUAL: Measure = {
  tall, hips: at(0, 0.53), neck: at(0, 0.855), shoulders: [at(-0.115, 0.815), at(0.115, 0.815)], arm: [0.165 * tall, 0.145 * tall, 0.05 * tall],
  thighs: [at(-0.055, 0.52), at(0.055, 0.52)], leg: 0.46 * tall, ankle: 0.045 * tall, mouth: at(0, 0.025, 0.055), nose: at(0, 0.05, 0.068),
};

export function makeStill(): Man {
  const root = new THREE.Group(), place = new THREE.Group(), hat = new THREE.Group(), face = new THREE.Group(), pose = poseOf();
  root.name = "him";
  const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(FRAME.right - FRAME.left, FRAME.high - FRAME.low), material);
  sheet.position.set((FRAME.left + FRAME.right) / 2, (FRAME.low + FRAME.high) / 2, 0);
  sheet.visible = false;
  root.add(place.add(sheet, hat, face));
  let { act } = RUNS, shown: InAct | null = null;
  const show = (): void => {
    if (shown === act) return;
    shown = act;
    const mine = act;
    void wantStill(mine).then(() => {
      if (act !== mine) return;
      material.map = textures.get(mine)?.texture ?? null;
      material.needsUpdate = true;
      sheet.visible = material.map !== null;
    });
  };
  const palms = [new THREE.Vector3(), new THREE.Vector3()], other = new THREE.Vector3();
  return {
    root, hat, face,
    stands(him, built) {
      show();
      posed(him, built, USUAL, pose);
      const { spot } = pose, lean = new THREE.Euler().setFromQuaternion(pose.chest, "YXZ").z, middle = 0.5 * tall;
      // Turned about his feet as he leans, and about his middle as he goes over.
      place.rotation.z = spot.roll + 0.6 * lean * smooth((Math.abs(lean) - 0.05) / 0.1);
      place.position.set(spot.x - built.across, spot.up, spot.z).add(other.set(0, GROUND + middle * Math.abs(Math.sin(spot.roll)), 0));
      other.set(0, GROUND, 0).applyEuler(place.rotation);
      place.position.sub(other);
      for (const i of [0, 1] as const) palms[i]!.copy(pose.hands[i].at).add(other.set(spot.x, GROUND + spot.up, spot.z + 0.1));
      hat.position.set(built.across, GROUND + USUAL.neck.y + USUAL.nose.y + 0.012 * tall, 0.1);
      hat.scale.setScalar((0.05 * tall) / 29);
      face.position.copy(hat.position);
      root.updateMatrixWorld(true);
    },
    runs(so) { act = so.act ?? act; },
    shades() {},
    pales(much) { material.color.setScalar(1 + 1.6 * much); },
    palm: (i, into) => root.localToWorld(into.copy(palms[i]!)),
    mouth: (into) => face.getWorldPosition(into).add(other.set(0, -0.03, 0.05)),
  };
}
