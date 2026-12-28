// The Harbour Cat: three times as tall as Pip she sits on the quay before the moon, a feather in her mouth, her tail over
// the edge; and he stands before her with his lantern up, and all there is of her in its light is her chest and her face.

import * as THREE from "three";
import type { Pose } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, abs, clamp, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { THINGS, ridges } from "./cove-things.ts";
import { bone, dent, egg, fuzz, hairs, meld, sculpt, slowly, strand } from "./dark-clay.ts";
import { bollard, quay, town } from "./dark-harbour.ts";
import type { Making, Scene } from "./scene.ts";

export const TOP = 0.72, FUR = "#38354a", fur: Stuff = { color: FUR, under: "#15131f", of: "wool", rough: 0.86 };
/** Where she sits and how she is turned; her neck, her near shoulder. */
const SITS: V3 = [0.72, TOP, -0.22], TURNED = -0.5, NECK: V3 = [0, 1.5, 0.12], SHOULDER: V3 = [-0.17, 1.02, 0.24];

/** All of her but her head, her tail and the paw she strikes with. She looks along z, 0 between her paws. */
export function sits(x: number, y: number, z: number): number {
  const a = abs(x);
  let d = egg(x, y, z, [0, 0.42, -0.14], [0.55, 0.47, 0.6]);
  d = meld(d, egg(x, y, z, [0, 0.86, 0.0], [0.42, 0.56, 0.42]), 0.26);
  d = meld(d, egg(x, y, z, [0, 1.2, 0.1], [0.32, 0.36, 0.31]), 0.2);
  d = meld(d, bone(x, y, z, [0, 1.3, 0.1], [0, 1.62, 0.13], 0.24, 0.2), 0.16);
  d = meld(d, egg(x, y, z, [0, 1.08, 0.33], [0.19, 0.32, 0.13]), 0.14);
  d = meld(d, egg(a, y, z, [0.41, 0.36, 0.1], [0.2, 0.36, 0.42]), 0.07);
  d = meld(d, egg(a, y, z, [0.42, 0.07, 0.5], [0.12, 0.085, 0.2]), 0.07);
  if (x > -0.06) { d = meld(d, bone(x, y, z, [0.17, 0.98, 0.24], [0.15, 0.12, 0.47], 0.14, 0.088), 0.1); d = meld(d, paw(x - 0.15, y, z - 0.56), 0.06); }
  return max(d, -y);
}
/** Her trunk as she walks, its middle over 0. */
function walks(x: number, y: number, z: number): number {
  let d = egg(x, y, z, [0, 0.9, 0.36], [0.25, 0.32, 0.36]);
  d = meld(d, egg(x, y, z, [0, 0.86, -0.08], [0.25, 0.27, 0.52]), 0.2);
  d = meld(d, egg(x, y, z, [0, 0.92, -0.5], [0.26, 0.31, 0.32]), 0.18);
  d = meld(d, bone(x, y, z, [0, 1.04, 0.52], [0, 1.3, 0.74], 0.19, 0.17), 0.14);
  return meld(d, egg(abs(x), y, z, [0.17, 0.72, -0.5], [0.12, 0.26, 0.2]), 0.1);
}
/** A fore paw, its toes parted. */
export function paw(x: number, y: number, z: number): number {
  let d = egg(x, y, z, [0, 0.075, 0], [0.112, 0.082, 0.155]);
  for (const s of [-0.038, 0.038]) d = dent(d, bone(x, y, z, [s, 0.13, 0.08], [s * 1.15, 0.02, 0.18], 0.012, 0.014), 0.03);
  return d;
}
/** The fore leg on Pip's side, from her shoulder down. */
const leg = (x: number, y: number, z: number): number => { const [a, b, c] = SHOULDER; return max(meld(bone(x, y, z, [0, -0.04, 0], [0.02, 0.12 - b, 0.47 - c], 0.145, 0.088), paw(x - (-0.15 - a), y + b, z - (0.56 - c)), 0.06), -b - y); };
/** Her head, 0 in the middle of her skull. */
export function skull(x: number, y: number, z: number): number {
  const a = abs(x);
  let d = egg(x, y, z, [0, 0.02, -0.02], [0.35, 0.3, 0.32]);
  d = meld(d, egg(a, y, z, [0.17, -0.09, 0.08], [0.19, 0.15, 0.19]), 0.1);
  d = meld(d, bone(x, y, z, [0, 0.08, 0.22], [0, -0.05, 0.315], 0.075, 0.045), 0.08);
  d = meld(d, egg(a, y, z, [0.06, -0.12, 0.275], [0.088, 0.066, 0.075]), 0.045);
  d = meld(d, egg(x, y, z, [0, -0.19, 0.22], [0.075, 0.05, 0.075]), 0.05);
  // Ears: broad at the root, thin, and hollow to the front.
  const ear = bone(a, y, z * 2.1, [0.19, 0.2, -0.03], [0.265, 0.52, -0.12], 0.15, 0.012) * 0.7;
  d = meld(d, dent(ear, egg(a, y, z, [0.215, 0.31, 0.06], [0.09, 0.17, 0.085]), 0.03), 0.05);
  // Her eyes lie in, under a brow.
  d = dent(d, egg(a, y, z, [0.135, 0.015, 0.33], [0.082, 0.06, 0.075]), 0.05);
  return d;
}

export const EYE_R = 0.074;
export function eyes(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, uniforms: { shut: { value: 0 }, wide: { value: 0.16 }, looks: { value: new THREE.Vector2() }, lamp: { value: 1 } },
    vertexShader: "attribute float side; varying vec2 at; varying float s; void main() { at = uv; s = side; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: /* glsl */ `uniform float shut, wide, lamp; uniform vec2 looks; varying vec2 at; varying float s;
      void main() { vec2 q = at; float tilt = q.y - .16 * q.x * s;
        // An almond between its lids, the upper one drawn out to a corner.
        float open = 1. - shut, top = (.80 * open - .02) * (1. - pow(abs(q.x), 2.4)) , low = -.62 * mix(1., open, .5) * (1. - pow(abs(q.x), 2.)), in_ = smoothstep(.0, .10, top - tilt) * smoothstep(0., .10, tilt - low);
        vec2 p = q - looks * .30; float r = length(p), slit = abs(p.x) / max(.02, wide * (1. - .75 * p.y * p.y));
        vec3 iris = mix(vec3(1., .86, .34), vec3(.95, .47, .08), smoothstep(.1, .95, r)); iris *= .72 + .28 * sin(atan(p.y, p.x) * 26. + r * 9.) * smoothstep(.2, .5, r); iris += vec3(.30, .42, .12) * smoothstep(.5, .1, r);
        vec3 c = iris * (.34 + .62 * lamp) * (1. - .45 * smoothstep(.3, .9, q.y)); c = mix(vec3(.004, .005, .012), c, smoothstep(.85, 1.12, slit)); c *= smoothstep(1.02, .86, r);
        c += vec3(1., .93, .78) * smoothstep(.17, .10, length(q - vec2(-.30, .26))) * (.4 + .6 * lamp) + vec3(.6, .75, 1.) * .5 * smoothstep(.10, .05, length(q - vec2(.30, .36)));
        float rim = smoothstep(-.16, -.02, top - tilt) * smoothstep(-.16, -.02, tilt - low); if (rim < .02) discard;
        gl_FragColor = vec4(mix(vec3(.004, .004, .008), c, in_), rim);
        #include <colorspace_fragment>
      }`,
  });
}

/** A feather of somebody Pip's size: 0 at its quill, along x to its tip. */
export function feather(heap: Heap): void {
  const long = 0.92, deep = new THREE.Color("#1c7f8c"), pale = new THREE.Color("#ffd58a"), ink = new THREE.Color("#0f2238"), cream = new THREE.Color("#fff6d8"), rust = new THREE.Color("#d9622a"), wide = (u: number) => 0.135 * sin(PI * clamp((u - 0.1) / 0.9) ** 0.8) ** 0.7 * (1 - 0.15 * u);
  for (const s of [-1, 1] as const) heap.sheet({ color: "#ffffff", under: "#5a6a70", of: "cloth", rough: 0.6, thin: 0.6 }, 56, 9, (u, v): V3 => {
    const split = 0.014 * max(0, sin(u * 47 + s)) ** 6 * v, w = v * wide(u) * (s < 0 ? 0.82 : 1);
    return [long * (u + 0.13 * v * (1 - u) + split), s * w + 0.12 * u * u, 0.05 * sin(u * 3) - 0.35 * w * w - 0.01 * sin(u * 60) * v];
  }, (_x, _y, _z, u, v) => [u * 0.3 + v * 0.2, u * 3, 0], false, (u, v) => {
    const c = pale.clone().lerp(deep, ramp(v, 0.25, 0.62)), e = Math.hypot((u - 0.74) * 5.2, v * 0.95);
    if (u < 0.3) c.lerp(rust, 0.5 * ramp(0.3 - u, 0, 0.12));
    if (e < 0.62) c.copy(e < 0.2 ? cream : e < 0.42 ? ink : e < 0.52 ? rust : cream);
    return c.multiplyScalar(0.86 + 0.14 * sin(u * 190 + v * 14));
  });
  heap.limb({ color: "#fff0cf", rough: 0.4 }, [[-0.13, -0.01, 0], [0.2, 0.002, 0.028], [0.6, 0.045, 0.05], [long, 0.12, 0.012]], (t) => 0.0125 * (1 - 0.8 * t), 24, 6);
}

/** She herself, a part at a time. */
const herself = () => slowly(function* (it: Making) {
  const { far, stuff, roll, onFrame } = it, skin = stuff(), hair = hairs(stuff()), all = new THREE.Group(), head = new THREE.Group(), arm = new THREE.Group(), body = new THREE.Group();
  const furry = (g: THREE.BufferGeometry, n: number, long: number, comb: V3, keep?: (x: number, y: number, z: number) => number, tone?: (y: number, z: number) => string): THREE.Group => { const heap = new Heap(), over = new Heap(), to = new THREE.Group(); fuzz(over, g, n, long, "#4b4760", comb, roll, keep); heap.add(g, fur, undefined, tone === undefined ? undefined : (_u, _v, _x, y, z) => tone(y, z)); to.add(heap.mesh(skin), over.mesh(hair, false)); return to; };
  all.position.set(...SITS);
  all.rotation.y = TURNED;
  all.visible = false;
  far.add(all);
  const trunk = yield* sculpt(sits, [-0.72, -0.03, -0.86], [0.72, 1.9, 0.8], 0.053);
  const trunkOf = new THREE.Group();
  body.add(trunkOf);
  trunkOf.add(furry(trunk, 6600, 0.085, [0, -1, 0.1], (_x, y, z) => (y < 0.12 || (z > 0.4 && y < 0.8) ? 0.12 : y > 1.6 ? 0 : 0.8)));
  yield;
  const limb = yield* sculpt(leg, [-0.22, -1.03, -0.2], [0.22, 0.13, 0.6], 0.036);
  arm.add(furry(limb, 900, 0.05, [0, -1, 0.1], (_x, y) => (y < -0.8 ? 0.1 : 0.7)));
  arm.position.set(...SHOULDER);
  yield;
  const face = yield* sculpt(skull, [-0.46, -0.3, -0.38], [0.46, 0.6, 0.42], 0.0268);
  head.add(furry(face, 2800, 0.05, [0, -0.5, -0.75], (x, y, z) => (z > 0.24 ? 0 : y > 0.26 ? 0.55 : z > 0.1 && abs(x) < 0.2 ? 0.1 : 1)));
  yield;
  const bits = new Heap(), nose: Stuff = { color: "#b0646c", rough: 0.35 }, line: Stuff = { color: "#07060b", rough: 0.6 };
  bits.ball(nose, [0, -0.066, 0.352], 0.037, 0.024, 0.022, 14).ball(nose, [0, -0.082, 0.349], 0.016, 0.02, 0.018, 10);
  bits.limb(line, [[0, -0.095, 0.352], [0, -0.13, 0.345], [0, -0.142, 0.332]], 0.0055, 6, 5);
  for (const s of [-1, 1]) {
    bits.limb(line, [[0, -0.14, 0.34], [s * 0.035, -0.166, 0.336], [s * 0.085, -0.166, 0.31], [s * 0.13, -0.14, 0.262]], 0.0055, 12, 5);
    for (const [i, [y, up]] of ([[-0.095, 0.05], [-0.115, 0], [-0.135, -0.07], [-0.1, 0.12]] as const).entries()) bits.limb({ color: "#dfe7f2", rough: 0.4, glow: 0.1 }, [[s * (0.09 + 0.012 * i), y, 0.318 - 0.01 * i], [s * 0.3, y + 0.35 * up + 0.02, 0.33 - 0.03 * i], [s * (0.52 + 0.03 * sin(i * 3)), y + up - 0.03, 0.24 - 0.04 * i]], (t) => 0.0055 * (1 - 0.6 * t), 12, 4);
    // Within her ears.
    bits.sheet({ color: "#8a4f58", under: "#4a2734", of: "wool", rough: 0.9, thin: 0.7 }, 6, 8, (u, v): V3 => { const w = (u - 0.5) * 0.135 * (1 - v) ** 0.8; return [s * (0.2 + 0.052 * v + w), 0.215 + 0.225 * v, 0.03 - 0.035 * v - 0.02 * (1 - (2 * u - 1) ** 2)]; });
    times(9, (i) => bits.limb({ color: "#8d8798", rough: 0.9, thin: 0.6 }, [[s * (0.155 + 0.008 * i), 0.21, 0.05], [s * (0.18 + 0.007 * i), 0.27 + 0.012 * (i % 3), 0.065], [s * (0.195 + 0.008 * i), 0.31 + 0.03 * (i % 3), 0.045]], (t) => 0.004 * (1 - t) + 0.0006, 5, 3));
  }
  head.add(bits.mesh(skin));
  // She is somebody's: a red cord round her neck, and a bell on it.
  const cord = new Heap(), collar = new THREE.Group(), red: Stuff = { color: "#b8382b", under: "#4a1512", of: "cloth", rough: 0.7 }, { brass } = THINGS;
  cord.limb(red, Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * PI * 2; return [0.262 * sin(a), -0.05 * cos(a), 0.01 + 0.275 * cos(a)]; }), 0.026, 48, 8);
  cord.ball(brass, [0, -0.125, 0.315], 0.06, 0.06, 0.06, 18).limb(brass, [[0, -0.075, 0.306], [0, -0.04, 0.288]], 0.015, 3, 8);
  cord.add(new THREE.TorusGeometry(0.0605, 0.006, 6, 24).rotateX(PI / 2 + 0.1).translate(0, -0.127, 0.315), brass).limb(line, [[-0.024, -0.158, 0.366], [0.024, -0.158, 0.366]], 0.005, 2, 5);
  collar.add(cord.mesh(skin));
  all.add(collar);
  const seen = eyes(), balls = new THREE.BufferGeometry(), at: number[] = [], uv: number[] = [], sides: number[] = [], index: number[] = [], N = 14;
  for (const s of [-1, 1]) { const from = at.length / 3; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1, v = (j / N) * 2 - 1, k = 0.42 * Math.sqrt(max(0, 1 - 0.5 * (u * u + v * v))), x = u * EYE_R * 1.12, z = k * EYE_R; at.push(s * 0.135 + x * cos(0.42) + s * z * sin(0.42), 0.012 + v * EYE_R, 0.262 - s * x * sin(0.42) + z * cos(0.42)); uv.push(u, v); sides.push(s); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = from + j * (N + 1) + i, b = a + N + 1; index.push(a, a + 1, b, b, a + 1, b + 1); } }
  balls.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); balls.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); balls.setAttribute("side", new THREE.Float32BufferAttribute(sides, 1)); balls.setIndex(index);
  head.add(new THREE.Mesh(balls, seen));
  head.position.set(...NECK);
  yield;
  // The same cat on her feet: seen only as she goes.
  const up = new THREE.Group(), gait = yield* sculpt(walks, [-0.4, 0.4, -0.95], [0.4, 1.6, 1.05], 0.05);
  up.add(furry(gait, 5200, 0.085, [0, -0.7, -0.5], (_x, y) => (y > 1.32 ? 0 : 0.8)));
  const HIPS: readonly V3[] = [[0.15, 0.84, 0.44], [-0.15, 0.84, 0.44], [0.17, 0.78, -0.52], [-0.17, 0.78, -0.52]], legs = HIPS.map(([x, y, z]) => strand(fur, skin, 10, 9, (t) => mix(0.125, 0.068, t ** 0.7), (t) => [x, y * (1 - t) + 0.06, z])), feet = HIPS.map(() => new Heap().ball(fur, [0, 0.06, 0.05], 0.085, 0.06, 0.125, 14).mesh(skin));
  for (const { mesh } of legs) up.add(mesh);
  up.add(...feet);
  up.visible = false;
  all.add(up);
  yield;
  const prize = new Heap(), held = new THREE.Group();
  feather(prize);
  held.add(prize.mesh(stuff()));
  far.add(held);
  const step = (time: number, k: number): void => HIPS.forEach(([x, y, z], i) => {
    const p = time * 7.5 + [0, PI, PI * 1.25, PI * 0.25][i]!, reach = 0.24 * k * cos(p), lift = 0.13 * k * max(0, -sin(p)), knee = i < 2 ? 0.05 : -0.09;
    legs[i]!.bend((t) => { const b = sin(PI * t); return [x * (1 - 0.15 * t), mix(y, 0.075 + lift, t), z + reach * t + knee * b * (1 + 2 * lift)]; });
    feet[i]!.position.set(x * 0.85, lift, z + reach);
    feet[i]!.rotation.x = 2.2 * lift;
  });
  const hangs = (time: number, went: number) => (t: number): V3 => {
    // Along the planks behind her, over the edge, and its tip curls up again.
    const swing = 0.10 * sin(time * 0.9) + 0.05 * sin(time * 2.1), k = ramp(t, 0.35, 1), p = PATH.getPoint(t);
    return [p.x + k * k * (swing + 0.25 * went), p.y + 0.12 * ramp(t, 0.8, 1) * (0.5 + 0.5 * sin(time * 1.7)), p.z + 0.05 * k * sin(time * 1.3 + 1)];
  };
  const tail = strand(fur, skin, 34, 10, (t) => 0.098 * (1 - 0.38 * t) * (t > 0.94 ? Math.sqrt(max(0.02, 1 - ((t - 0.94) / 0.06) ** 2)) : 1), hangs(0, 0));
  all.add(body, arm);
  body.add(head);
  far.add(tail.mesh);
  all.visible = true;
  const turn = new THREE.Matrix4(), spot = new THREE.Vector3(), way = new THREE.Quaternion(), size = new THREE.Vector3(), at0 = new THREE.Vector3(), way0 = new THREE.Quaternion(), mouth = new THREE.Matrix4().compose(new THREE.Vector3(-0.055, -0.158, 0.35), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, PI + 0.12, 0.1)), new THREE.Vector3(1, 1, 1));
  onFrame(({ time, did, pip, burn }) => {
    const breath = sin(time * 1.25), blink = max(0, sin(time * 0.83 + 0.4)) ** 90, taken = did("back", 330, 720), angry = did("back", 200, 420) * (1 - did("back", 900, 1500)), plays = did("play", 60, 300), bats = plays * 0.62;
    body.scale.set(1 + 0.008 * breath, 1 + 0.006 * breath, 1 + 0.012 * breath);
    head.position.y = NECK[1] + 0.26;
    head.rotation.set(0.2 + 0.015 * breath + 0.1 * plays + 0.12 * angry, -0.02 + 0.05 * sin(time * 0.31) - 0.1 * plays, 0.06 + 0.04 * sin(time * 0.43) + 0.16 * plays - 0.1 * angry, "YXZ");
    const swat = max(did("play", 180, 340) * (1 - did("play", 340, 470)), did("play", 520, 680) * (1 - did("play", 680, 820)));
    arm.rotation.set(-(0.95 * bats + 0.45 * swat) - 1.05 * did("back", 200, 330) * (1 - did("back", 420, 760)), 0.3 * swat, -0.25 * plays * (1 - swat));
    arm.scale.copy(body.scale);
    seen.uniforms["shut"]!.value = max(blink, 0.45 * angry, 0.1);
    seen.uniforms["wide"]!.value = mix(0.2 + 0.03 * sin(time * 0.7), 0.62, plays);
    seen.uniforms["lamp"]!.value = min(1.2, burn);
    (seen.uniforms["looks"]!.value as THREE.Vector2).set(-0.5, -0.35);
    // She gets up, turns along the quay and goes, her tail up, and looks back whether he comes.
    const rises = did("follow", 40, 420), goes = did("follow", 260, 2600), on = goes > 0 ? ramp(goes, 0, 0.12) : 0, still = hangs(time, plays);
    up.visible = rises > 0.45; trunkOf.visible = arm.visible = !up.visible;
    all.position.set(SITS[0] + 5.2 * goes, TOP, SITS[2] - 0.06 * rises);
    all.rotation.y = mix(TURNED, 1.42, ramp(rises, 0.1, 1));
    trunkOf.scale.set(1, 1 - 0.25 * ramp(rises, 0, 0.45), 1);
    up.scale.set(1, mix(0.8, 1, ramp(rises, 0.45, 1)), 1);
    if (up.visible) step(time, on);
    if (rises > 0) { head.position.set(0, mix(NECK[1] + 0.26, 1.5 + 0.02 * sin(time * 15) * on, rises), mix(NECK[2], 0.86, rises)); head.rotation.set(0.12, mix(-0.02, -1.15 * (1 - 0.8 * ramp(goes, 0.25, 0.6)), rises), 0.05); }
    collar.position.set(0, mix(1.44, 1.16, rises), mix(0.13, 0.62, rises));
    collar.rotation.x = mix(0.02, 0.62, rises);
    const c = cos(all.rotation.y), s = sin(all.rotation.y);
    tail.bend(rises === 0 ? still : (t) => { const [x, y, z] = still(t), w = 0.12 * sin(time * 4 - t * 3) * t, b = 0.9 + 0.95 * sin(min(1, t * 1.05) * PI * 0.56), l = -0.74 - 0.34 * sin(t * PI * 0.8) + 0.16 * t * t; return [mix(x, all.position.x + w * c + l * s, rises), mix(y, TOP + b, rises), mix(z, all.position.z - w * s + l * c, rises)]; });
    // The feather is where her mouth is, till Pip has it.
    all.updateMatrix(); body.updateMatrix(); head.updateMatrix();
    turn.copy(all.matrix).multiply(body.matrix).multiply(head.matrix).multiply(mouth).decompose(spot, way, size);
    at0.set(pip.x + 0.16, pip.y - 0.02, pip.z + 0.2); way0.setFromEuler(new THREE.Euler(0, 0.2, 1.1));
    held.position.lerpVectors(spot, at0, taken); held.position.y += 0.35 * sin(taken * PI);
    held.quaternion.copy(way).slerp(way0, taken);
    held.scale.setScalar(mix(1, 0.62, taken));
  });
});
/** How her tail lies, in the place. */
const PATH = new THREE.CatmullRomCurve3(([[0.98, TOP + 0.2, -0.72], [1.34, TOP + 0.1, -0.62], [1.62, TOP + 0.09, -0.2], [1.74, TOP + 0.1, 0.42], [1.74, TOP + 0.02, 0.8], [1.72, TOP - 0.24, 0.93], [1.64, TOP - 0.52, 0.95], [1.46, TOP - 0.62, 0.97], [1.32, TOP - 0.5, 0.99]] as const).map((p) => new THREE.Vector3(...p)));

/** What is left of her supper. */
function bones({ near, stuff }: Making): void {
  const heap = new Heap().within([-0.3, TOP + 0.045, 0.36], [0.25, 0.45, 0], 1.15), white: Stuff = { color: "#d9d3bf", rough: 0.55 };
  heap.limb(white, [[-0.24, 0.0, 0], [0, 0.012, 0.01], [0.26, 0, 0]], 0.009, 14, 5);
  times(8, (i) => { const x = -0.14 + i * 0.042, l = 0.085 * sin(PI * (0.25 + i * 0.085)); for (const s of [-1, 1]) heap.limb(white, [[x, 0.005, 0], [x + 0.02, 0.02, s * l * 0.6], [x + 0.045, 0.0, s * l]], (t) => 0.006 * (1 - 0.6 * t), 5, 4); });
  heap.ball(white, [-0.27, 0.012, 0], 0.062, 0.034, 0.045, 12).ball({ color: "#15131a" }, [-0.285, 0.036, 0.018], 0.013, 0.01, 0.013, 8);
  for (const s of [-1, 1]) heap.limb(white, [[0.25, 0, 0], [0.31, 0.006, s * 0.04], [0.35, 0, s * 0.075]], (t) => 0.012 * (1 - 0.8 * t), 6, 4);
  near.add(heap.mesh(stuff()));
}

/** His lantern as high as he gets it, to see who she is. */
const SHOWS: Pose = { ...POSES.lifts, arm: [0.78, 0.86, 0.3] };

export const cat = (): Scene => ({
  eye: { at: [0, 1.42, 5], to: [0, 1.95, 0], up: 0, upright: true },
  moon: { at: [0.72, 1.22, 0.74], way: [0.3, 0.5, -0.8], shine: 1.45 },
  over: "#5f8fd0", under: "#101c30", dim: 0.7,
  bounce: 0.42,
  skies: { cloud: [0.46, 0.84], swell: 0.045, shine: 0.82, moon: "#f5f1df", upper: "#0f2f57", zenith: "#040a20" },
  lamp: { power: 1.2, spill: [2.4, 0.3] },
  pip: { at: [-1.02, TOP, 0.5], tall: 0.86, as: SHOWS, look: [50, 24] },
  marks: { gives: [-0.6, 0.0, 1.2], from: [0.35, 2.3, 0.3] },
  answers: {
    back: [{ from: 0, ms: 420, to: { at: [-0.42, 1.72, 0.55], as: "reaches", look: [62, 20], beats: 1 } }, { from: 560, ms: 620, to: { at: [-1.5, 1.6, 0.5], as: "sails", look: [-30, 6], beats: 1 } }],
    play: [{ from: 60, ms: 320, to: { at: [-0.92, TOP + 0.1, 0.42], as: "lifts", look: [48, 26] }, over: 0.25 }],
    follow: [{ from: 120, ms: 900, to: { at: [-0.1, 1.5, 0.75], as: "sails", look: [70, 8], beats: 1 } }, { from: 1020, ms: 1700, to: { at: [2.7, 1.6, 0.8] } }],
  },
  pieces: [
    (it) => quay(it, { top: TOP, from: -4.2, to: 8.2, front: 0.8, back: -0.95 }), (it) => bollard(it, [2.12, TOP, 0.12], 0.95), herself(), bones,
    (it) => town(it, -26, [[-21, -14.6, 2.1], [-14.2, -7.5, 1.5]], "#1d4254"), (it) => ridges(it, [[-60, 3.4, "#24505f", -46, 44], [-74, 5.4, "#224a5c", -30, 74]]),
    ({ mist }) => { mist([-2, 0.5, -9], 16, 1.5, "#4a8794", 0.3); },
  ],
});
