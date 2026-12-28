// The harbour cat rolled up asleep: one skin from her haunch round her back to her shoulder, her chin on her paws and her
// tail laid round in front of her. She breathes, her ears hear, she lifts her head; and she gets up and sits as on her quay.

import * as THREE from "three";
import { Heap, PI, abs, cos, max, min, mix, ramp, sin } from "./cove-stuff.ts";
import type { V3 } from "./cove-stuff.ts";
import { feather, fur as FUR, paw, sits } from "./dark-cat.ts";
import { catHead, plainBelow } from "./dark-cat-head.ts";
import { bone, egg, fuzz, hairs, meld, sculpt, slowly, strand } from "./dark-clay.ts";
import type { Making, Now } from "./scene.ts";

/** Her fur: darker than on her quay, for the lantern is close by her. */
export const fur = { ...FUR, color: "#2b2939" };
/** All of her but her head and her tail, in the measure she has on her quay: her back is away from us, 0 is under the middle of her. */
export function curled(x: number, y: number, z: number): number {
  let d = egg(x, y, z, [0.44, 0.33, 0.06], [0.45, 0.37, 0.44]);
  d = meld(d, egg(x, y, z, [0.2, 0.39, -0.26], [0.46, 0.38, 0.34]), 0.2);
  d = meld(d, egg(x, y, z, [-0.2, 0.4, -0.27], [0.44, 0.37, 0.33]), 0.2);
  d = meld(d, egg(x, y, z, [-0.52, 0.33, -0.04], [0.33, 0.33, 0.36]), 0.18);
  d = meld(d, egg(x, y, z, [0, 0.22, 0.02], [0.5, 0.26, 0.4]), 0.12);
  // Her neck, her near haunch, the hind foot before it and the fore leg her chin lies on.
  d = meld(d, bone(x, y, z, [-0.52, 0.34, 0.06], [-0.36, 0.32, 0.3], 0.25, 0.2), 0.12);
  d = meld(d, egg(x, y, z, [0.42, 0.26, 0.36], [0.33, 0.26, 0.2]), 0.07);
  d = meld(d, bone(x, y, z, [0.42, 0.09, 0.42], [0.12, 0.08, 0.46], 0.09, 0.075), 0.06);
  d = meld(d, bone(x, y, z, [-0.66, 0.18, 0.14], [-0.5, 0.2, 0.42], 0.12, 0.085), 0.08);
  return max(d, -y);
}

/** Where her head lies as she sleeps, how it is turned; where it is as she looks, and as she sits. */
type Holds = { readonly at: V3; readonly turn: V3; readonly collar: V3; readonly tips: number };
const SLEEPS: Holds = { at: [-0.34, 0.6, 0.56], turn: [0.06, -0.3, 0.16], collar: [-0.45, 0.58, 0.34], tips: 0.5 };
const LOOKS: Holds = { at: [-0.56, 1.06, 0.26], turn: [-0.05, -0.95, 0.02], collar: [-0.53, 0.78, 0.2], tips: 0.1 };
const SITS: Holds = { at: [0, 1.76, 0.12], turn: [0.06, 0, 0], collar: [0, 1.44, 0.13], tips: 0.02 };

/** What she does: how far she has woken, how far she has got up, and where her eyes go. */
export type Does = { readonly wakes: number; readonly rises: number; readonly eyes: number; /** What she turns to as she sits, in radians. */ readonly turns: number; /** How far her cheek is laid to whoever lies against her. */ readonly nears: number };

/** Her tail: over the rail as she sleeps, its tip turned up above the water; and behind her as she sits. */
const TAIL = ([[0.86, 0.34, 0.1], [0.84, 0.47, 0.42], [0.66, 0.49, 0.68], [0.46, 0.31, 0.83], [0.4, 0.12, 0.88], [0.52, 0.0, 0.9], [0.7, 0.07, 0.92]] as const).map((p) => new THREE.Vector3(...p));
const TAIL_UP = ([[0, 0.2, -0.5], [-0.06, 0.16, -0.8], [-0.14, 0.3, -1.05], [-0.18, 0.58, -1.12], [-0.16, 0.86, -1.04], [-0.12, 1.06, -1.1], [-0.12, 1.2, -1.26]] as const).map((p) => new THREE.Vector3(...p));

/** The feather in her mouth: over the rail as she sleeps, its face to us, and out before her as she is awake. */
const DROOPS = new THREE.Quaternion().setFromRotationMatrix(basis([-0.8, -0.36, 0.44], [0.25, 0.35, 1])), HOLDS = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, PI + 0.12, 0.1));
function basis(along: V3, faces: V3): THREE.Matrix4 {
  const x = new THREE.Vector3(...along).normalize(), z = new THREE.Vector3(...faces), y = new THREE.Vector3().crossVectors(z, x).normalize();
  return new THREE.Matrix4().makeBasis(x, y, z.crossVectors(x, y));
}
/** `into`: where she lies. */
export const curledCat = (into: THREE.Group, size: number, does: (now: Now) => Does, seated: (rises: number) => readonly [at: V3, turn: number]) => slowly(function* (it: Making) {
  const { stuff, roll, onFrame } = it, skin = stuff({ bounce: 0.2 }), hair = hairs(stuff({ bounce: 0.2 })), all = new THREE.Group(), lies = new THREE.Group(), up = new THREE.Group();
  const furry = (g: THREE.BufferGeometry, n: number, comb: V3, keep: (x: number, y: number, z: number) => number): THREE.Group => { const heap = new Heap(), over = new Heap(), to = new THREE.Group(); fuzz(over, g, n, 0.062, "#35324a", comb, roll, keep); heap.add(g, fur, (x, y, z) => [x * 2.6, y * 2.6, z * 2.6]); to.add(plainBelow(heap.mesh(skin, 0.125)), plainBelow(over.mesh(hair, false))); return to; };
  all.visible = false;
  into.add(all);
  all.add(lies, up);
  lies.add(furry(yield* sculpt(curled, [-1.0, -0.03, -0.75], [1.0, 0.9, 0.8], 0.048), 11500, [0.55, -0.45, 0.2], (_x, y, z) => (y < 0.1 ? 0.1 : z > 0.45 && y < 0.2 ? 0.2 : 0.85)));
  yield;
  up.add(furry(yield* sculpt((x, y, z) => min(sits(x, y, z), sits(-abs(x), y, z), paws(x, y, z)), [-0.72, -0.03, -0.86], [0.72, 1.9, 0.8], 0.053), 9500, [0, -1, 0.1], (_x, y, z) => (y < 0.12 || (z > 0.4 && y < 0.8) ? 0.12 : y > 1.6 ? 0 : 0.8)));
  up.visible = false;
  yield;
  const head = yield* catHead(skin, hair, roll, fur);
  all.add(head.root, head.collar);
  const neck = strand(fur, skin, 10, 14, (t) => mix(0.27, 0.21, t), (t) => [0, t, 0]), a = new THREE.Vector3(), b = new THREE.Vector3(), slept = new THREE.CatmullRomCurve3(TAIL), sat = new THREE.CatmullRomCurve3(TAIL_UP);
  const tail = strand(fur, skin, 34, 10, (t) => 0.085 * (1 - 0.45 * t) * (t > 0.87 ? Math.sqrt(max(0.01, 1 - ((t - 0.87) / 0.13) ** 2)) : 1), (t) => TAIL[Math.round(t * 6)]!.toArray());
  // In her mouth, still, the feather she had on her quay.
  const prize = new Heap(), held = new THREE.Group();
  feather(prize);
  held.add(prize.mesh(stuff()));
  held.position.set(-0.055, -0.158, 0.35);
  head.root.add(held);
  all.add(neck.mesh, tail.mesh);
  all.visible = true;
  const q = new THREE.Quaternion(), p = new THREE.Quaternion(), turn = new THREE.Euler(), of = (h: Holds, x = 0, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(turn.set(h.turn[0] + x, h.turn[1] + y, h.turn[2] + z, "YXZ"));
  onFrame((now) => {
    const { time, burn } = now, { wakes, rises, eyes, turns, nears } = does(now), breath = sin(time * 1.15) + 0.25 * sin(time * 2.3 + 0.6), sleeping = (1 - wakes) * (1 - rises), swap = rises > 0.4;
    lies.visible = neck.mesh.visible = !swap;
    up.visible = swap;
    // Her side goes up and down: slow, and to be seen.
    lies.scale.set(1 + 0.008 * breath, (1 + 0.032 * breath) * (1 + 0.25 * ramp(rises, 0, 0.4)), 1 + 0.014 * breath);
    up.scale.set(1 + 0.006 * breath, mix(0.72, 1, ramp(rises, 0.4, 1)) * (1 + 0.004 * breath), 1 + 0.008 * breath);
    const [at, way] = seated(rises);
    all.position.set(...at);
    all.rotation.y = way;
    all.scale.setScalar(size * mix(1, 0.88, rises));
    // Her head: on her paws, up, or over her shoulders.
    const nod = 0.02 * breath, sniff = wakes * (1 - rises) * 0.03 * sin(time * 9) * (0.5 + 0.5 * sin(time * 1.7));
    head.root.position.set(...SLEEPS.at).lerp(a.set(...LOOKS.at), wakes).lerp(a.set(...SITS.at), rises);
    head.root.position.x -= 0.05 * nears;
    head.root.position.y += 0.012 * breath;
    q.copy(of(SLEEPS, nod, -0.1 * nears, 0.12 * nears)).slerp(p.copy(of(LOOKS, sniff, 0.05 * sin(time * 0.5))), wakes).slerp(p.copy(of(SITS, 0, turns + 0.06 * sin(time * 0.6), 0.02 * sin(time * 0.43))), rises);
    head.root.quaternion.copy(q);
    head.collar.position.set(...SLEEPS.collar).lerp(a.set(...LOOKS.collar), wakes).lerp(a.set(...SITS.collar), rises);
    head.collar.quaternion.setFromEuler(turn.set(mix(mix(SLEEPS.tips, LOOKS.tips, wakes), SITS.tips, rises), mix(mix(-1.3, -0.9, wakes), turns * 0.4, rises), 0, "YXZ"));
    head.sleeps(eyes < 0.06);
    const { shut, wide, looks, lamp } = head.eyes.uniforms, blink = max(0, sin(time * 0.83 + 0.4)) ** 90;
    shut!.value = max(blink, mix(0.8, 0.08, eyes)); wide!.value = 0.34 + 0.05 * sin(time * 0.7); lamp!.value = min(1.3, burn) * (1 + 0.45 * rises); (looks!.value as THREE.Vector2).set(-0.1, 0.05);
    // One ear or the other hears something, even as she sleeps.
    const hears = (rate: number, from: number) => { const u = (time * rate + from) % 1; return ramp(u, 0, 0.03) * (1 - ramp(u, 0.2, 0.27)) + 0.35 * ramp(u, 0.34, 0.36) * (1 - ramp(u, 0.36, 0.4)); };
    head.ears(0.95 * hears(0.17, 0.62) * sleeping + 0.1, (0.9 * hears(0.13, 0.05)) * sleeping + 0.1);
    a.set(-0.52, 0.42, 0.0); b.copy(head.root.position); b.x += 0.02; b.y -= 0.1;
    neck.bend((t) => { const k = sin(PI * t) * 0.07 * wakes; return [mix(a.x, b.x, t) - k, mix(a.y, b.y, t), mix(a.z, b.z, t) - k * 0.3]; });
    held.quaternion.copy(DROOPS).slerp(HOLDS, max(wakes, rises));
    held.scale.setScalar(mix(0.8, 1, rises));
    tail.bend((t) => {
      const s = slept.getPoint(t), u = sat.getPoint(t), flick = ramp(t, 0.72, 1) * max(0, sin(time * 0.71 + 2)) ** 6 * 0.16;
      return [mix(s.x + 0.05 * sin(time * 0.9) * t * t, u.x, rises), mix(s.y + flick, u.y + 0.1 * ramp(t, 0.8, 1) * (0.5 + 0.5 * sin(time * 2.1)), rises), mix(s.z, u.z, rises)];
    });
  });
});
/** Both her fore paws as she sits up and keeps watch. */
const paws = (x: number, y: number, z: number): number => meld(bone(x, y, z, [-0.17, 0.98, 0.24], [-0.15, 0.12, 0.47], 0.14, 0.088), paw(x + 0.15, y, z - 0.56), 0.06);
/** What of `cos` and `sin` a turn takes a point to. */
export const turnedBy = (a: number, [x, y, z]: V3): V3 => [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)];
