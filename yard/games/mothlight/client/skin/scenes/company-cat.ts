// The harbour cat asleep at a cove: rolled up as in his boat (dark-curled.ts), in fewer faces, for she is small there. At a
// touch she lifts her head, sees who it was, and lays it down again.

import * as THREE from "three";
import { dice } from "../paint.ts";
import type { Comes } from "./company.ts";
import { Heap, between, makeStuff, max, min, mix, ramp, sin } from "./cove-stuff.ts";
import type { V3 } from "./cove-stuff.ts";
import { catHead } from "./dark-cat-head.ts";
import { fuzz, hairs, sculpt, strand } from "./dark-clay.ts";
import { curled, fur } from "./dark-curled.ts";

/** Her head on her paws, and up; and what goes with it. Whoever she looks at is on the side her head lies on, and in the cliff across from it. */
const SLEEPS = { at: [-0.34, 0.6, 0.56], turn: [0.06, -0.3, 0.16], collar: [-0.45, 0.58, 0.34] } as const, LOOKS = { at: [-0.5, 1.0, 0.36], turn: [-0.02, -0.72, -0.06], across: [-0.02, 0.5, 0.06], collar: [-0.5, 0.74, 0.24] } as const;
/** Her tail, round her and before her paws. */
const TAIL = ([[0.86, 0.3, 0.1], [0.98, 0.2, 0.46], [0.74, 0.12, 0.78], [0.36, 0.1, 0.9], [0.02, 0.1, 0.94], [-0.2, 0.12, 0.98]] as const).map((p) => new THREE.Vector3(...p));

export const cat: Comes = function* ({ light, onFrame }, into, act) {
  // In the cliff the lantern hangs so near that she would be a grey cat.
  const roll = dice(77), coat = act === 3 ? { ...fur, color: "#14121d" } : fur, look = act === 3 ? { bounce: 0.15, rim: 0.7 } : { bounce: 0.5, rim: 1.5 }, skin = makeStuff(light, look), hair = hairs(makeStuff(light, look)), body = new Heap(), over = new Heap(), lies = new THREE.Group(), all = new THREE.Group();
  const shape = yield* sculpt(curled, [-1.0, -0.03, -0.75], [1.0, 0.9, 0.8], 0.085);
  fuzz(over, shape, 3000, 0.08, act === 3 ? "#1f1c2a" : "#413d5a", [0.55, -0.45, 0.2], roll, (_x, y, z) => (y < 0.1 ? 0.1 : z > 0.45 && y < 0.2 ? 0.2 : 0.85));
  body.add(shape, coat, (x, y, z) => [x * 2.6, y * 2.6, z * 2.6]);
  lies.add(body.mesh(skin), over.mesh(hair, false));
  yield;
  const head = yield* catHead(skin, hair, roll, coat, 0.6);
  head.root.traverse((m) => { m.castShadow = false; });
  yield;
  const neck = strand(coat, skin, 8, 10, (t) => mix(0.27, 0.21, t), (t) => [0, t, 0]), curve = new THREE.CatmullRomCurve3(TAIL);
  const tail = strand(coat, skin, 26, 8, (t) => 0.095 * (1 - 0.4 * t) * (t > 0.87 ? Math.sqrt(max(0.01, 1 - ((t - 0.87) / 0.13) ** 2)) : 1), (t) => curve.getPoint(t).toArray());
  all.add(lies, head.root, head.collar, neck.mesh, tail.mesh);
  into.add(all);
  const a = new THREE.Vector3(), q = new THREE.Quaternion(), p = new THREE.Quaternion(), turn = new THREE.Euler(), of = ([x, y, z]: V3) => new THREE.Quaternion().setFromEuler(turn.set(x, y, z, "YXZ")), down = of(SLEEPS.turn), up = of(act === 3 ? LOOKS.across : LOOKS.turn);
  onFrame((now, ms) => {
    const { time } = now, wakes = between(ms, 60, 560, 2500, 3500), eyes = between(ms, 260, 620, 2300, 2900), breath = sin(time * 1.15) + 0.25 * sin(time * 2.3 + 0.6);
    lies.scale.set(1 + 0.008 * breath, 1 + 0.036 * breath, 1 + 0.014 * breath);
    head.root.position.set(...SLEEPS.at).lerp(a.set(...LOOKS.at), wakes);
    head.root.position.y += 0.014 * breath;
    // Awake, she puts it a little to one side.
    head.root.quaternion.copy(q.copy(down).slerp(p.copy(up).multiply(of([0, 0, 0.16 * between(ms, 900, 1300, 1700, 2200)])), wakes));
    head.collar.position.set(...SLEEPS.collar).lerp(a.set(...LOOKS.collar), wakes);
    head.collar.quaternion.setFromEuler(turn.set(mix(0.5, 0.1, wakes), mix(-1.3, -0.8, wakes), 0, "YXZ"));
    head.sleeps(eyes < 0.06);
    const { shut, wide, looks, lamp } = head.eyes.uniforms, blink = between(ms, 1450, 1530, 1560, 1660);
    shut!.value = max(blink, mix(0.8, 0.04, eyes)); wide!.value = 0.4; lamp!.value = min(1.3, now.burn) * 1.25; (looks!.value as THREE.Vector2).set(0, 0.02);
    // One ear or the other hears something, even as she sleeps.
    const hears = (rate: number, from: number) => { const u = (time * rate + from) % 1; return ramp(u, 0, 0.03) * (1 - ramp(u, 0.2, 0.27)) + 0.35 * ramp(u, 0.34, 0.36) * (1 - ramp(u, 0.36, 0.4)); };
    head.ears(0.8 * hears(0.17, 0.62) * (1 - wakes) + 0.1, 0.8 * hears(0.13, 0.05) * (1 - wakes) + 0.1);
    neck.bend((t) => [mix(-0.52, head.root.position.x + 0.02, t), mix(0.42, head.root.position.y - 0.1, t), mix(0, head.root.position.z, t)]);
    tail.bend((t) => { const s = curve.getPoint(t), flick = ramp(t, 0.6, 1) * (max(0, sin(time * 0.71 + 2)) ** 6 * 0.1 + 0.2 * wakes * (0.5 + 0.5 * sin(time * 3))); return [s.x, s.y + flick, s.z]; });
  });
};
