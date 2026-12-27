// A Bottle: seen from right down at the water, where it has come in between the posts, half in and half out of it. Pip has
// put his lantern on a stone behind it to look, and the light goes through the green glass and lies on the sea before us.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { motes, moths } from "./cove-air.ts";
import { Heap, PI, TAU, cos, exp, max, mix, ramp, sin } from "./cove-stuff.ts";
import { CORK, HERS, HIS, bottle as glass, glint, greenlight, letter, lies, puts } from "./dark-letter.ts";
import type { Lies } from "./dark-letter.ts";
import { rock, shells, wash, weed } from "./dark-sea.ts";
import type { Making, Now, Scene } from "./scene.ts";

const EYE: V3 = [0.06, 0.4, 3.5], NEAR = 1.42, MOON: V3 = [1.5, 1.5, 0.42];
/** How it floats: its foot under water to the right, its neck up toward him. Then under his arm. */
const LONG = 1.36, FLOATS = lies([0.6, -0.4, 1.0], [0.24, 0.72, 0.74], LONG, -0.35), HELD = lies([-0.78, 0.36, 0.34], [0.2, 0.66, 0.5], 0.98, 0.9);
/** Empty, and let go of while he reads. */
const BY = lies([0.84, -0.46, 0.8], [0.86, 0.72, 0.4], LONG, -0.35);
/** Where it is `far` from the eye on its way out to sea, down the road the moon lays on the water. */
const goes = (far: number, time: number): Lies => { const x = EYE[0] + (MOON[0] / (5 * NEAR)) * far - 0.1, z = EYE[2] - far, foot: V3 = [x, -0.44, z]; return lies(foot, [x - 0.24 + 0.1 * sin(time * 1.7), 0.8, z + 0.12 * sin(time * 1.3)], LONG, -0.35); };
/** Ms after he has said he writes back: his letter is in it, its cork is in, and he has let it go. */
const IN = 270, SHUT = 370, AWAY = 1900;
const out = (f: Now): number => { const ms = f.since("write"); return ms < SHUT ? 0 : 1 - (1 - ramp(ms, SHUT, SHUT + AWAY * 1.6) ** 0.6) ** 2; };

/** The letters lie in it slantwise, and go in and out by its neck. */
const REST: Lies = { at: [-0.025, 0.42, 0.03], turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, PI / 2 + 0.17)), size: 1 }, NECK: Lies = { at: [0, 1.02, 0], turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, PI / 2)), size: 0.92 };

const STOPS: Lies = { at: [0, CORK, 0], turn: new THREE.Quaternion(), size: 1 }, ACROSS = new THREE.Vector3(0, 0, 1);
/** Where a thing is now. */
const now = (o: THREE.Object3D): Lies => ({ at: o.position.toArray(), turn: o.quaternion.clone(), size: o.scale.x });

function found(it: Making): void {
  const { far, near, light, maps, onFrame } = it, b = glass(it), hers = letter(light, { tie: HERS.wing, ink: "#16383e" }), his = letter(light, { tie: HIS, ink: "#6b3a1e", seed: 4 }), flash = glint(maps, "#ffd27a");
  far.add(b.root, hers.root, his.root, b.cork);
  near.add(flash.root);
  // The green it gives back to him and to the stones.
  const green = new THREE.PointLight("#4dff8a", 0, 0, 2.2);
  far.add(green);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), size = new THREE.Vector3(), mouth = new THREE.Vector3();
  /** Puts a letter where it is in the bottle's own measure. */
  const inside = (o: THREE.Object3D, from: Lies, to: Lies, k: number) => { puts(o, from, to, k); o.updateMatrix(); m.multiplyMatrices(b.root.matrix, o.matrix).decompose(o.position, o.quaternion, o.scale); };
  const READ: Lies = { at: [0.27, 0.86, 0.92], turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.05, -0.26, -0.05)), size: 1.1 }, KEPT: Lies = { at: [-0.36, 0.5, 0.18], turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.3, 0.7)), size: 0.95 }, PEN: Lies = { at: [-0.12, 1.12, 0.62], turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 1.2)), size: 1.25 };
  onFrame((f) => {
    const { time, dark, did, since } = f, gone = out(f), taken = did("sell", 40, 380), shuts = did("write", IN, SHUT);
    if (gone > 0) { puts(b.root, FLOATS, goes(mix(2.5, 17, gone), time), ramp(gone, 0, 0.12)); b.root.position.y += 0.05 * sin(since("write") / 95) * exp(-max(0, since("write") - SHUT) / 260); }
    else puts(b.root, FLOATS, taken > 0 ? HELD : BY, taken > 0 ? taken : did("read", 260, 1000), 0.2 * taken);
    const floats = 1 - taken, held = did("write", 0, 90) * (1 - did("write", SHUT, SHUT + 80));
    b.root.position.y += (0.016 * sin(time * 1.1) - 0.05 * shuts * (1 - did("write", SHUT, SHUT + 200))) * floats;
    b.root.rotateZ(0.022 * sin(time * 0.9) * floats * (1 - held));
    b.root.updateMatrix();
    b.dark.value = dark;
    // The cork: out for a letter, and in again; or it drops in the sea and floats there.
    const pulls = did("read", 0, 150) + did("write", 0, 90) * (1 - did("write", IN - 40, SHUT - 10)), falls = did("read", 140, 560);
    inside(b.cork, STOPS, { at: [0.2, CORK + 0.17, 0.12], turn: new THREE.Quaternion().setFromAxisAngle(ACROSS, -0.6), size: 1 }, pulls);
    if (falls > 0) puts(b.cork, now(b.cork), { at: [0.94, 0.02 + 0.012 * sin(time * 1.7), 1.12], turn: q.setFromEuler(new THREE.Euler(0.4, 0.3, -1.35 + 0.06 * sin(time * 1.3))).clone(), size: LONG }, falls, 0.22);
    // Hers: in it, up to him, open before his lantern; or put by, for his own to go in.
    const reads = did("read", 110, 330), opens = did("read", 330, 640), lifts = did("read", 300, 600), by = did("write", 40, 170), kept = did("write", 150, 330);
    hers.opens(opens);
    inside(hers.root, REST, NECK, max(reads, by));
    if (lifts > 0 || kept > 0) puts(hers.root, now(hers.root), lifts > 0 ? READ : KEPT, max(lifts, kept), 0.12);
    if (lifts > 0) { hers.root.rotateX(0.03 * sin(time * 1.9)); hers.root.rotateZ(0.02 * sin(time * 1.3)); }
    // His own, that is in his hand at once.
    his.root.visible = since("write") > 0;
    if (his.root.visible) {
      const goesIn = did("write", 110, 200), drops = did("write", 190, IN);
      inside(his.root, NECK, REST, drops);
      if (goesIn < 1) puts(his.root, PEN, now(his.root), goesIn);
    }
    mouth.set(0, 0.8, 0.09).applyMatrix4(b.root.matrix);
    flash.root.position.copy(mouth);
    flash.flash(did("sell", 340, 440) * (1 - did("sell", 480, 900)) * 1.2 + 0.7 * did("write", SHUT - 10, SHUT + 50) * (1 - did("write", SHUT + 60, SHUT + 330)), 1.5);
    b.root.matrix.decompose(mouth, q, size);
    green.position.set(0.0, 0.45, 0).multiplyScalar(size.x).applyQuaternion(q).add(mouth).add(size.set(-0.12, 0.12, -0.1));
    green.intensity = 0.9 * f.burn * (1 - gone) ** 4 * (1 - taken);
    // What it stirs as it goes.
    sent.set(b.root.position.x + 0.1, b.root.position.z, ramp(gone, 0.02, 0.2) * (1 - dark));
    if (gone > 0) for (const i of [0, 1, 2]) { const age = since("write") - SHUT - i * 210; if (age > 0) { const u = age / 1500, at = goes(mix(2.5, 17, out({ ...f, since: () => SHUT + i * 210 })), time).at; if (u < 1) f.rings.push({ x: at[0], z: at[2], r: 0.25 + 1.3 * Math.sqrt(u), power: 1.1 * (1 - u) ** 1.5 }); } }
  });
  greenlight(it, b, 0.012, [0.55, 1.9], 4, "water", () => 1 - did_(it));
  function did_(_: Making): number { return hers.root.position.y > 0.7 ? 1 : 0; }
}

function stones({ put, near, light, roll, stuff }: Making): void {
  const heap = new Heap(), hangs = new Heap(), low = [...rock(heap, [-0.42, -0.1, -0.15], [0.62, 0.28, 0.5], 3), ...rock(heap, [0.46, -0.07, 0.24], [0.36, 0.3, 0.26], 5), ...rock(heap, [-1.62, -0.05, 0.6], [0.42, 0.34, 0.36], 8)];
  shells(heap, low, 26, roll);
  // What is left of a landing stage, going out to sea.
  for (const [i, [x, z, high, r]] of ([[1.32, -0.5, 1.5, 0.12], [1.66, -2.0, 1.25, 0.12], [2.1, -3.8, 1.4, 0.13], [2.5, -5.8, 1.1, 0.13], [-1.75, -1.6, 1.35, 0.13], [-1.6, -4.2, 1.2, 0.13]] as const).entries()) {
    const lean = 0.06 * (roll() - 0.5), dry = new THREE.Color(["#3b3637", "#373337", "#403a39"][i % 3]!), wet = new THREE.Color("#141b1a"), foot: (readonly [V3, V3])[] = [], ring = (a: number, y: number): V3 => { const k = r * (1 - 0.1 * (y / high)) * (1 + 0.05 * sin(a * 3 + i) + 0.03 * sin(a * 7 + y * 4)); return [x + lean * y + k * sin(a), y, z + k * cos(a)]; };
    heap.sheet({ color: dry, under: "#19171b", of: "wood", rough: 0.85 }, 20, 12, (u, v) => ring(u * TAU, mix(high, -0.2, v)), (_px, y, _z, u) => [y + i * 3, u * 0.7, i], true, (u, v) => wet.clone().lerp(dry, ramp(mix(high, -0.2, v) + 0.05 * sin(u * 19 + i), 0.2, 0.42)));
    heap.turned({ color: "#5a524e", under: "#2a2524", of: "wood", rough: 0.85 }, [[r * 0.93, high - 0.015], [r * 0.72, high + 0.025], [0, high + 0.03]], x + lean * high, 0, z, 16);
    for (let k = 0; k < 40; k++) { const a = roll() * TAU, y = 0.02 + 0.3 * roll() ** 1.6; foot.push([ring(a, y), [sin(a), 0, cos(a)]]); }
    shells(heap, foot, i === 0 ? 18 : 8, roll, 0.32);
    weed(hangs, foot, i === 0 ? 9 : 4, 0.3, roll);
  }
  put(heap);
  const kelp = stuff({ sways: true }) as THREE.MeshStandardMaterial;
  // Else the lantern makes straw of it.
  kelp.color.setScalar(0.34);
  put(hangs, { near: true, casts: false, of: kelp });
  near.add(wash(light, [{ at: [0.45, 0.94], wide: 0.25, deep: 0.25, much: 0.5 }, { at: [-0.42, -0.15], wide: 0.6, deep: 0.45, much: 0.7 }, { at: [0.46, 0.28], wide: 0.32, deep: 0.22, much: 0.6 }, { at: [1.32, -0.5], wide: 0.13, deep: 0.13, much: 0.6 }]));
}

/** Where the bottle is that he has sent off, and how much of the moon's light comes through it: green on the water before it. */
const sent = new THREE.Vector3();
/** The moon's road, from under the moon to us. The sea has a little of it by itself; so low over the water it is a narrow path of sparks, and it brightens when he sends his answer down it. */
function road({ near, light, maps, onFrame }: Making): void {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 44).rotateX(-PI / 2).translate(4, 0.006, -20), new THREE.ShaderMaterial({
    uniforms: { ripples: { value: maps.ripples }, clock: light.clock, moon: light.moon, much: { value: 0 }, sent: { value: sent } }, ...LIGHT,
    vertexShader: "varying vec3 p; void main() { p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
    fragmentShader: `uniform sampler2D ripples; uniform float clock, much; uniform vec3 moon, sent; varying vec3 p; void main() {
      float far = cameraPosition.z - p.z, off = (p.x - cameraPosition.x) / far - ${(MOON[0] / (5 * NEAR)).toFixed(4)};
      vec3 a = texture2D(ripples, p.xz * vec2(.23, .52) + vec2(clock * .02, clock * .05)).rgb, b = texture2D(ripples, p.xz * vec2(.71, 1.3) + vec2(-clock * .03, clock * .06)).rgb;
      float wide = .035 + .10 / (1. + far * .12), k = exp(-pow((off + (a.x - .5) * .10) / wide, 2.)), spark = smoothstep(.50, .74, a.b * .5 + b.b * .5 + .10 * k);
      gl_FragColor = vec4(mix(moon, vec3(.8, .95, 1.), .3) * k * (.05 + spark) * much * smoothstep(2.6, 5., far) * smoothstep(44., 24., far)
        + vec3(.10, .85, .30) * sent.z * exp(-pow(((p.x - cameraPosition.x) / far - (sent.x - cameraPosition.x) / (cameraPosition.z - sent.y) + (a.x - .5) * .05) / .024, 2.)) * step(sent.y, p.z) * exp(-(p.z - sent.y) * .55) * (.12 + 1.3 * smoothstep(.46, .68, a.b * .4 + b.b * .6)), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = 11;
  near.add(m);
  onFrame(({ did, dark }) => { m.material.uniforms["much"]!.value = (0.34 + 0.75 * did("write", SHUT, SHUT + 500)) * (1 - 0.9 * dark); });
}

/** His light in the air: laid down before the glass is, which so has its own green of it. */
function air({ near, light, maps, onFrame }: Making): void {
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color: "#ffab54", fog: false, depthTest: false, ...LIGHT })), specks = motes(light, 60, [2, 1.2, 1.2]);
  glow.renderOrder = 32; specks.renderOrder = 33;
  glow.scale.setScalar(2.7);
  near.add(glow, specks, moths(light, 3));
  onFrame(({ flame, burn }) => { glow.position.copy(flame); glow.material.opacity = 0.5 * burn; });
}

const BENDS: Pose = { ...POSES.leans, down: { at: [0.56, 0.275, 0.26], roll: 0 }, arm: [0.72, -0.2, 0.66], hand: [0.5, -0.42, 0.75], wings: [0.34, 0.3, 0.22], legs: [[-0.35, 0.1], [-0.62, 0.12]], lean: [0.55, -0.1], nod: 0 };
/** Up again, the letter open before him and the lantern behind it. */
const READS: Pose = { arm: [0.9, 0.62, 0.3], hand: [0.5, 0.02, 0.86], wings: [0.3, 0.24, 0.3], legs: [[0, 0.08], [0.06, 0.1]], lean: [0.06, 0.02], nod: 0.04 };
const STUFFS: Pose = { ...BENDS, arm: [0.7, 0.2, 0.68], hand: [0.62, 0.16, 0.76], lean: [0.3, -0.1] };
/** He looks after it, his lantern held up to it. */
const WAVES: Pose = { arm: [0.62, 0.95, 0.1], hand: [0.2, -0.75, 0.5], wings: [0.6, 0.44, 0.24], legs: [[0, 0.08], [0.06, 0.1]], lean: [0.02, 0.05] };
const CARRIES: Pose = { ...BENDS, arm: [0.5, -0.3, 0.8], hand: [-0.3, -0.42, 0.85], wings: [0.4, 0.34, 0.3], legs: [[0, 0.08], [0.1, 0.1]], lean: [0.02, -0.06] };
const AT: V3 = [-0.32, 0.1, -0.08];

export const bottle = (): Scene => ({
  eye: { at: EYE, to: [EYE[0], 0.72, 0], up: 0.05, near: NEAR, upright: true }, tight: { near: 1.3 },
  moon: { at: MOON, shine: 0.9 },
  over: "#5f93d8", under: "#122038", dim: 0.6,
  shore: true, bare: true,
  pip: { at: AT, tall: 1.3, as: BENDS, look: [32, -14] },
  marks: { gives: [0.24, 0.86, 0.74], from: [0.2, 0.66, 0.6] },
  answers: {
    read: [{ from: 60, ms: 440, to: { as: READS, look: [26, 2], at: [AT[0] - 0.08, AT[1], AT[2]] } }],
    write: [{ from: 0, ms: 170, to: { as: STUFFS, look: [32, -8] } }, { from: 420, ms: 380, to: { as: WAVES, look: [56, 8] } }],
    sell: [{ from: 0, ms: 360, to: { as: CARRIES, look: [6, 4] } }],
  },
  pieces: [found, stones, road, air],
});
