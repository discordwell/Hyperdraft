// Ruth's body out of her file (figures/foes/ruth.glb) on the person of man.ts, whom ruth.ts poses with her own measures:
// worn.ts puts trunk, arms and legs where that one's are, and this her face, her eyes and each finger by itself.
//
// Her file is made with the mouth a little open and rests with it shut; a face (`faces` in the file) says how far each
// feature goes from that, in her heights and degrees, and faces are laid on one another: { smile: 1, blink: 0.4 }.

import * as THREE from "three";
import type { Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import type { Man } from "../man.ts";
import type { Fits, Worn } from "./foes.ts";
import { RESTS } from "../ruth.ts";
import { worn } from "./worn.ts";

/** Her faces, as the file names them: a mouth, and lids or brows over it. */
export type RuthFace = "blink" | "wide" | "brows" | "smile" | "wry" | "glad" | "ah" | "ee" | "oh" | "mm" | "awe" | "fear" | "worry" | "dry";
/** Her face, how far her eyes are turned in her head (to the picture's right and up, radians) and how far each joint of a finger is shut (`curl0a-1`: her right forefinger's knuckle; 1 a fist). */
export type Feels = { readonly face: Partial<Record<RuthFace, number>>; readonly eyes: readonly [aside: number, up: number]; readonly fingers: Readonly<Record<string, number>>; /** Only her right arm is there: her hand on a key, as large as the picture (enter_key.ts). */ readonly arm?: boolean };
const now = new WeakMap<Man, Feels>();
export const ruthIs = (him: Man, feels: Feels): void => { now.set(him, feels); };

/** The bones of her right arm. */
const ARM = /^(sleeve|fore|fist|curl\d[a-z]|thumb\w*)-1$/;
/** How many of the file's metres are a hundredth of her height. */
export const RUTH_FITS: Fits = { unit: 0.0165 };
/** How far her eyes turn at the most, radians. */
const EYES = { aside: 0.5, up: 0.42 } as const;

type Six = readonly [number, number, number, number, number, number];
type Says = { readonly tall: number; readonly faces?: Readonly<Record<string, Readonly<Record<string, Six>>>>; readonly curls?: Readonly<Record<string, { readonly on: string; readonly about: readonly [number, number, number]; readonly most: number }>> };
const clamp = (v: number, far: number): number => Math.max(-far, Math.min(far, v));

export function wearsRuth(him: Man, figure: Figure, fits: Fits = RUTH_FITS, who = 0): Worn {
  const says = (figure.scene.userData["figure"] ?? figure.scene.userData["kit"]) as Says, before = new Set<THREE.Object3D>();
  him.stage.traverse((o) => before.add(o));
  // The file rests as she rests, and by now she may be doing something else.
  him.stand(RESTS);
  // How each bone lies in the file, before worn.ts takes it over: a finger's place on the one before it.
  const V = THREE.Vector3, Q = THREE.Quaternion, was = new Map<string, { at: THREE.Vector3; turn: THREE.Quaternion }>();
  const body = worn(him, figure, fits, who), bones = new Map<string, THREE.Object3D>();
  him.stage.traverse((o) => { if (!before.has(o) && (o as THREE.Bone).isBone) bones.set(o.name, o); });
  figure.scene.updateMatrixWorld(true);
  const from = new THREE.Matrix4().copy(figure.scene.matrixWorld).invert(), m = new THREE.Matrix4();
  figure.scene.traverse((o) => { if ((o as THREE.Bone).isBone) { const at = new V(), turn = new Q(); m.multiplyMatrices(from, o.matrixWorld).decompose(at, turn, new V()); was.set(o.name, { at, turn }); } });

  const by = new Q(), t = new Q(), v = new V(), e = new THREE.Euler(), curls = says.curls ?? {}, faces = says.faces ?? {};
  const deep = (n: string): number => { const on = curls[n]?.on; return on === undefined ? 0 : 1 + deep(on); };
  const fingers = Object.keys(curls).filter((n) => /^(curl|thumb)/.test(n) && bones.has(n)).sort((a, b) => deep(a) - deep(b));
  const features = [...bones.keys()].filter((n) => n.startsWith("face-")), six = new Map(features.map((n) => [n, [0, 0, 0, 0, 0, 0]]));

  /** The card swings, but not into her: leaning back she has it lie on her blouse. */
  const card = bones.get("hang-card"), hangs = new V(...((card?.userData as { tip?: [number, number, number] } | undefined)?.tip ?? [0, -1, 0])).normalize();
  function laysCard(): void {
    if (card === undefined) return;
    const trunk = bones.get("body")!, r = was.get("hang-card")!;
    by.copy(trunk.quaternion).multiply(t.copy(was.get("body")!.turn).invert());
    v.copy(hangs).applyQuaternion(t.copy(r.turn).invert().premultiply(card.quaternion)).applyQuaternion(t.copy(by).invert());
    if (v.z >= hangs.z) return;
    v.setZ(hangs.z).normalize();
    card.quaternion.setFromUnitVectors(hangs, v).multiply(r.turn).premultiply(by);
  }

  function stands(time: number, leans: number): void {
    body.stands(time, leans);
    laysCard();
    const feels = now.get(him);
    if (feels === undefined) return;
    for (const n of fingers) {
      const { on, about, most } = curls[n]!, bone = bones.get(n)!, o = bones.get(on)!, r = was.get(n)!, ro = was.get(on)!;
      by.copy(o.quaternion).multiply(t.copy(ro.turn).invert());
      bone.position.copy(r.at).sub(ro.at).applyQuaternion(by).add(o.position);
      bone.quaternion.copy(r.turn).premultiply(t.setFromAxisAngle(v.set(...about).normalize(), most * (feels.fingers[n] ?? 0))).premultiply(by);
    }
    for (const s of six.values()) s.fill(0);
    for (const [name, much] of Object.entries(feels.face)) if (much !== 0) for (const [n, way] of Object.entries(faces[name] ?? {})) { const s = six.get(n); if (s !== undefined) for (let i = 0; i < 6; i++) s[i]! += way[i]! * much; }
    const crown = bones.get("crown")!, rc = was.get("crown")!;
    by.copy(crown.quaternion).multiply(t.copy(rc.turn).invert());
    for (const [n, s] of six) {
      const bone = bones.get(n)!, r = was.get(n)!;
      bone.position.copy(r.at).sub(rc.at).add(v.set(s[0]!, s[1]!, s[2]!).multiplyScalar(says.tall)).applyQuaternion(by).add(crown.position);
      if (n.startsWith("face-eye")) t.setFromEuler(e.set(-clamp(feels.eyes[1], EYES.up), clamp(feels.eyes[0], EYES.aside), 0, "YXZ"));
      else t.setFromEuler(e.set(...(s.slice(3).map((d) => THREE.MathUtils.degToRad(d)) as [number, number, number]), "XYZ"));
      bone.quaternion.copy(r.turn).premultiply(t).premultiply(by);
    }
    if (feels.arm !== true) return;
    // All else of her is folded away into that arm's shoulder.
    for (const [n, bone] of bones) if (!ARM.test(n)) { bone.scale.setScalar(1e-6); bone.position.copy(bones.get("sleeve-1")!.position); }
  }
  stands(0, 0);
  return { stands, pales: body.pales };
}
