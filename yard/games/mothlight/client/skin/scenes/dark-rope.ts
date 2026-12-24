// The Bell Rope: a belfry's beam still stands over the sea, and its rope goes down into the water. Under the water, which
// is clear there, a pale hand has the other end, and it comes up out of a great bell. Now and then it pulls.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { Heap, PI, TAU, abs, cos, exp, max, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { THINGS, lantern, lanternGlass } from "./cove-things.ts";
import { town } from "./dark-moths.ts";
import { hewn } from "./gap.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** Where the rope goes into the water, and the middle of the wheel it hangs from. */
const ROPE = { x: 0.32, z: 0 }, WHEEL = { y: 2.86, r: 0.19 };
/** How far it is drawn down at `time`: a pull now and then, quick down and slow up again, and it is never quite still. */
const drawn = (f: Now): number => {
  const u = (f.time * 0.21) % 1, tug = ramp(u, 0.02, 0.06) * (1 - ramp(u, 0.12, 0.42)) + 0.5 * ramp(u, 0.56, 0.59) * (1 - ramp(u, 0.63, 0.8));
  const up = f.did("pull", 300, 760), down = f.did("tie", 760, 1900), goes = f.did("down", 250, 520) * (1 - f.did("down", 800, 1300));
  return 0.11 * tug * (1 - up) * (1 - down) - 0.42 * up + 0.5 * down + 0.08 * goes;
};

const OAK: Stuff = { color: "#7a6a78", under: "#3a3042", of: "wood", rough: 0.78 };
const TONES = ["#6f7690", "#646b86", "#7a7f97", "#697389", "#757390"] as const;
/** What is left of the belfry: a pier of cut stone out of the water, up out of the picture. */
function pier({ put, roll }: Making): void {
  const heap = new Heap(), high = 0.31;
  times(13, (c) => {
    const y = -0.1 + (c + 0.5) * high, wet = ramp(y, 0.75, 0.05), right = -1.78 + 0.02 * sin(c * 2.3) + (c === 0 ? 0.1 : 0), at = c % 2 ? [0.62, 0.44] : [0.4, 0.62];
    let x = right;
    for (const w of at) {
      const tint = new THREE.Color(TONES[Math.floor(roll() * 5)]!).multiplyScalar(0.8 + 0.25 * roll()).lerp(new THREE.Color("#24382f"), 0.62 * wet);
      hewn(heap, [x - w / 2, y, -0.62], [w - 0.012, high - 0.012, 0.95], c * 5.1 + w * 7, `#${tint.getHexString()}`, 0, [0, 0, 0], [5, 4, 5]);
      x -= w;
    }
  });
  put(heap, { casts: false });
}
/** The beam it was hung in, its brace, and the irons that hold them. */
function beam({ put }: Making): void {
  const heap = new Heap(), iron: Stuff = { ...THINGS.iron, color: "#3f3b48" };
  heap.within([-0.72, 3.02, -0.28], [0, 0, 0.045]).board(OAK, 3.1, 0.25, 0.24, 3);
  heap.within([-1.12, 2.4, -0.28], [0, 0, 0.82]).board({ ...OAK, color: "#6d5f6d" }, 1.62, 0.17, 0.16, 8);
  for (const [x, y] of [[-0.55, 3.03], [0.62, 3.08], [-1.62, 2.98]] as const) {
    heap.within([x, y, -0.28], [0, 0, 0.045]).add(new THREE.BoxGeometry(0.075, 0.275, 0.265), iron);
    for (const s of [-1, 1]) heap.ball(iron, [0, s * 0.07, 0.135], 0.02, 0.02, 0.012, 8);
  }
  // The two cheeks the wheel turns between.
  for (const z of [-0.075, 0.075]) heap.within([ROPE.x + WHEEL.r, 0, 0]).limb(iron, [[0, WHEEL.y + 0.2, z - 0.05], [0, WHEEL.y + 0.02, z], [0, WHEEL.y - 0.06, z]], 0.022, 6, 6);
  heap.within([ROPE.x + WHEEL.r, WHEEL.y, 0]).add(new THREE.CylinderGeometry(0.026, 0.026, 0.24, 10).rotateX(PI / 2), iron);
  put(heap);
}
/** All that runs: the wheel, the rope over it with the wool a ringer holds it by, and the end that hangs loose. */
function runs({ far, near, stuff, onFrame }: Making): void {
  const wheel = new Heap(), line = new Heap(), wool = new Heap(), loose = new Heap(), hemp: Stuff = { ...THINGS.rope, color: "#cdb893" }, R = WHEEL.r;
  wheel.add(new THREE.LatheGeometry([[0.03, -0.045], [R + 0.03, -0.05], [R + 0.03, -0.032], [R - 0.012, -0.01], [R - 0.012, 0.01], [R + 0.03, 0.032], [R + 0.03, 0.05], [0.03, 0.045]].map(([r, z]) => new THREE.Vector2(r, z)), 40).rotateX(PI / 2), { color: "#75697c", under: "#3b3140", of: "wood", rough: 0.6 }, (x, y, z) => [x, y, z]);
  times(5, (i) => { const a = (i / 5) * TAU; wheel.ball({ color: "#241f2b", rough: 1 }, [0.115 * cos(a), 0.115 * sin(a), 0.04], 0.034, 0.034, 0.014, 10); });
  line.rope(hemp, [[0, -WHEEL.y - 0.3, 0], [0, -2, 0], [0, -1, 0], [0, 0, 0]], 0.034, 74);
  // The wool, in two colours, where the ringer's hands go: it is far too low now.
  times(2, (k) => wool.sheet({ color: "#b8413c", under: "#6d1f28", of: "wool", rough: 1, thin: 0.2 }, 18, 14, (u, v): V3 => { const a = u * TAU, r = 0.038 + 0.05 * sin(PI * v) ** 0.5 * (1 + 0.07 * sin(a * 5 + v * 9)); return [r * cos(a), 0.95 - 0.46 * k - 0.36 * v, r * sin(a)]; }, (_x, _y, _z, u, v) => [u * 0.4, v * 0.4, k], true, (u, v) => (((v * 3 + u) % 1) < 0.5 ? "#9c2f34" : "#cfc4bb")));
  loose.rope(hemp, [[0, 0.05, 0], [0.01, -0.3, 0], [0.05, -0.62, 0.02], [0.03, -0.86, 0]], 0.03, 24);
  times(7, (i) => loose.limb(hemp, [[0.03, -0.85, 0], [0.03 + 0.012 * (i - 3), -0.93, 0.01 * sin(i * 2)], [0.03 + 0.024 * (i - 3), -1.0 - 0.02 * sin(i * 3), 0.02 * cos(i)]], 0.006, 4, 4));
  const over = new Heap();
  over.rope(hemp, Array.from({ length: 13 }, (_, i): V3 => { const a = PI - (i / 12) * PI; return [R * cos(a), R * sin(a), 0]; }), 0.032, 22);
  const mat = stuff(), w = wheel.mesh(mat), l = line.mesh(mat), held = wool.mesh(mat), e = loose.mesh(mat), o = over.mesh(mat, false);
  w.position.set(ROPE.x + R, WHEEL.y, 0); o.position.copy(w.position); e.position.set(ROPE.x + 2 * R, WHEEL.y, 0);
  far.add(w, e, o);
  // The hand is seen where its picture in the water would be.
  near.add(l, held);
  onFrame((f) => {
    const d = drawn(f), hum = 0.004 * sin(f.time * 31) * (1 + 3 * abs(d));
    w.rotation.z = d / R;
    held.position.set(ROPE.x + hum, -d, ROPE.z);
    l.position.set(ROPE.x + 0.5 * hum, WHEEL.y, ROPE.z);
    l.scale.y = 1 + d / WHEEL.y;
    e.scale.y = max(0.3, 1 - d * 1.0);
    e.rotation.z = 0.05 * sin(f.time * 1.3) + 0.35 * d;
    // Where it goes in, the water is never quiet, and a pull sends rings.
    const u = (f.time * 0.21) % 1;
    for (const from of [0.03, 0.57]) if (u > from && u < from + 0.36) { const k = (u - from) / 0.36; f.rings.push({ x: ROPE.x, z: ROPE.z, r: 0.1 + 1.7 * k, power: 1.2 * (1 - k) }); }
    for (const [answer, at] of [["pull", 330], ["down", 520], ["tie", 900]] as const) { const ms = f.since(answer) - at; if (ms > 0 && ms < 1500) f.rings.push({ x: ROPE.x, z: ROPE.z + 0.05, r: 0.1 + 1.5 * Math.sqrt(ms / 1500), power: 1.8 * (1 - ms / 1500) }); }
  });
}

/** The rock he stands on, and the smaller ones about it. */
const STAND: V3 = [-1.05, 0.5, 0.55];
function rock({ put, roll }: Making): void {
  const heap = new Heap(), tint: Stuff = { color: "#707a8a", under: "#38404f", of: "stone", rough: 0.85 };
  // A back like a seal's, out of the water and worn flat where he stands.
  heap.sheet(tint, 56, 20, (u, v): V3 => {
    const a = u * TAU, r = v * (1 + 0.13 * sin(a * 2 + 0.6) + 0.07 * sin(a * 3 + 2.1) + 0.03 * sin(a * 7 + v * 5)), high = 0.5 * (1 - ramp(v, 0.16, 1.25) * 1.35), crack = 0.035 * exp(-(((a - 4.1 - 0.5 * v + 0.12 * sin(v * 14)) / 0.09) ** 2)) + 0.03 * exp(-(((a - 5.4 + 0.4 * v - 0.1 * sin(v * 11)) / 0.08) ** 2));
    return [STAND[0] - 0.05 + r * 1.02 * cos(a), high + (0.05 * sin(a * 3 + v * 7) + 0.04 * sin(a * 5 - v * 9)) * ramp(v, 0.2, 0.7) - crack * ramp(v, 0.15, 0.4), STAND[2] - 0.08 + r * 0.72 * sin(a)];
  }, (x, y, z) => [x, y, z], true, (_u, v) => new THREE.Color("#7d8796").lerp(new THREE.Color("#2c3d38"), 0.8 * ramp(v, 0.6, 0.86)));
  times(9, (i) => { const a = 0.2 + i * 0.7, r = 1.0 + 0.2 * roll(); heap.stone({ ...tint, color: ["#6d6a80", "#5f6478", "#77707f"][i % 3]! }, [STAND[0] + r * cos(a), -0.01, STAND[2] + 0.62 * r * sin(a)], 0.09 + 0.1 * roll(), 0.07 + 0.05 * roll(), 0.1, i + 3, 2); });
  put(heap);
}

/**
 * What is seen through the water, though the sea is drawn over it: each point goes to just before the sea on its own way
 * to the eye, so it stands behind all that stands before the sea there. The water bends it, and takes its colour.
 */
function under(it: Making, tint: string, own: { readonly glow: THREE.IUniform<number>; readonly warm: THREE.IUniform<number>; readonly reach: number; /** How much nearer to the surface it seems than it is, and whether it stands before the rest. */ readonly lifts: number; readonly before: boolean }): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ripples: { value: it.maps.ripples }, clock: it.light.clock, tint: { value: new THREE.Color(tint) }, glow: own.glow, heat: own.warm, warmth: it.light.warm, reach: { value: own.reach } },
    transparent: true, side: own.before ? THREE.FrontSide : THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float clock; attribute vec3 color; varying vec3 n, p, c;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * normal); c = color; float deep = max(0., -w.y);
        w.y *= ${own.lifts.toFixed(2)};
        float a = clock * 1.1 + w.z * 3.1 + deep * 4.7, b = clock * .83 - w.x * 4.3 + deep * 3.1;
        w.xz += vec2(sin(a) + .5 * sin(a * 2.3 + 1.), sin(b) + .4 * sin(b * 2.1)) * ${own.before ? ".020" : ".024"} * min(1., deep * 2.5);
        gl_Position = projectionMatrix * viewMatrix * w;
        if (w.y < 0.) { vec3 over = mix(cameraPosition, w.xyz, cameraPosition.y / (cameraPosition.y - w.y)); vec4 s = projectionMatrix * viewMatrix * vec4(over, 1.); gl_Position.z = (s.z / s.w - ${own.before ? ".0044" : ".0004"} - .0030 * (1. - clamp(distance(cameraPosition, w.xyz) / 9., 0., 1.))) * gl_Position.w; }
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D ripples; uniform vec3 tint, warmth; uniform float clock, glow, heat, reach; varying vec3 n, p, c;
      void main() {
        vec3 v = normalize(cameraPosition - p), m = normalize(n) * (dot(n, v) < 0. ? -1. : 1.); float deep = max(0., -p.y);
        // The light that comes down through the water runs over it in threads.
        float a = texture2D(ripples, p.xz * .9 + p.y * .3 + vec2(clock * .05, -clock * .04)).b, b = texture2D(ripples, p.xz * 1.3 - p.y * .2 - vec2(clock * .06, -clock * .03)).b, threads = pow(max(0., 1. - 3.6 * abs(a * .5 + b * .5 - .5)), 3.);
        float side = .5 + .5 * dot(m, normalize(vec3(-.35, .85, .45))), rim = pow(1. - max(0., dot(m, v)), 2.2);
        vec3 lit = c * tint * (.05 + 1.05 * side * side + .9 * threads * side) * glow + tint * rim * .45 * glow + warmth * heat * (.3 + .7 * side) / (1. + deep * 2.);
        float seen = exp(-deep * reach);
        gl_FragColor = vec4(lit / (1. + .5 * max(lit.r, max(lit.g, lit.b))), seen * smoothstep(-.01, .07, deep));
        #include <colorspace_fragment>
      }`,
  });
}
/** A hand shut round the rope, the arm it is on, and the mouth of the bell that comes out of. */
function below(it: Making): void {
  const { near, onFrame } = it, glow = { value: 1 }, warm = { value: 0 }, arm = new Heap(), bell = new Heap(), skin: Stuff = { color: "#ffffff" };
  // Four fingers from behind it to before it, one over another, each with its joints; the thumb goes over them.
  const bone = (u: number, y: number, z: number) => new THREE.Color("#ffffff").lerp(new THREE.Color("#0d2630"), 0.85 * ramp(z, 0.05, -0.05) + 0.25 * u + 0 * y), knob = (t: number, at: number, wide: number) => exp(-(((t - at) / wide) ** 2));
  const finger = (points: readonly V3[], r: (t: number) => number) => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), rows = 26, frames = curve.computeFrenetFrames(rows), at = Array.from({ length: rows + 1 }, (_, i) => curve.getPointAt(i / rows));
    arm.sheet(skin, 10, rows, (u, v): V3 => { const i = Math.round(v * rows), a = u * TAU, k = r(v), n = frames.normals[i]!, b = frames.binormals[i]!, m = at[i]!; return [m.x + k * (cos(a) * n.x + sin(a) * b.x), m.y + k * (cos(a) * n.y + sin(a) * b.y), m.z + k * (cos(a) * n.z + sin(a) * b.z)]; }, undefined, true,
      // Dark where one lies against the next, and at the joints' folds.
      (u, v, _x, y, z) => { const up = abs(y - at[Math.round(v * rows)]!.y) / r(v); return bone(0, 0, z).multiplyScalar(1 - 0.72 * ramp(up, 0.55, 1) - 0.3 * knob(v, 0.52, 0.03) - 0.3 * knob(v, 0.76, 0.03) + 0 * u); });
    const end = at[rows]!;
    arm.ball(skin, [end.x, end.y, end.z], r(1), r(1), r(1), 8);
  };
  times(4, (i) => {
    const y = -0.02 - i * 0.083, r = [0.031, 0.034, 0.032, 0.027][i]!, end = [0.012, -0.022, -0.012, 0.03][i]!;
    finger([[0.03, y + 0.02, -0.09], [0.10, y + 0.022, -0.055], [0.134, y + 0.014, 0.012], [0.108, y + 0.002, 0.078], [0.055, y - 0.008, 0.104], [end, y - 0.016, 0.098]], (t) => r * (1 + 0.24 * knob(t, 0.36, 0.07) + 0.16 * knob(t, 0.66, 0.06)) * (1 - 0.3 * ramp(t, 0.84, 1)));
    // Its nails have gone on growing.
    arm.ball({ color: "#ffffff" }, [end - 0.012, y - 0.02, 0.118], 0.026, 0.017, 0.008, 8);
  });
  // The thumb goes up along the rope, and the heel of the hand lies behind it.
  finger([[-0.05, -0.31, -0.03], [-0.118, -0.22, 0.015], [-0.122, -0.10, 0.06], [-0.082, 0.0, 0.092], [-0.045, 0.085, 0.09]], (t) => 0.043 * (1 - 0.34 * t) * (1 + 0.18 * knob(t, 0.62, 0.08)));
  arm.ball({ color: "#6f8f98" }, [-0.045, -0.17, -0.02], 0.075, 0.15, 0.06, 16).ball({ color: "#4d6a74" }, [0.03, -0.16, -0.07], 0.09, 0.16, 0.05, 16);
  arm.rope({ color: "#b98a55" }, [[0, 0.2, 0.02], [0, 0, 0.02], [0, -0.3, 0.02]], 0.03, 16);
  // The wrist is thin, and the arm is long.
  arm.limb(skin, [[0.01, -0.29, -0.05], [0.008, -0.42, -0.03], [0.012, -0.7, 0.04], [0.02, -1.0, 0.2]], (t) => 0.05 + 0.034 * ramp(t, 0.1, 0.6), 24, 14);
  for (const x of [-0.02, 0.012]) arm.limb(skin, [[x, -0.26, -0.005], [x * 0.7, -0.44, 0.022], [x * 1.2, -0.75, 0.1]], 0.009, 10, 5);
  // The bell, on its side down there, its mouth up to us, and the dark in it.
  const R = 0.86;
  bell.within([0.16, -1.3, 0.5], [0.6, 0, -0.16]);
  for (const [r, w, h] of [[R, 0.06, 0.02], [R * 0.985, 0.03, 0.17], [R * 0.955, 0.026, 0.25], [R * 0.72, 0.022, 0.78]] as const) bell.add(new THREE.TorusGeometry(r, w, 8, 72).rotateX(PI / 2).translate(0, -h, 0), skin);
  bell.sheet({ color: "#9fb4b0" }, 64, 12, (u, v): V3 => { const a = u * TAU, r = R * (1.0 - 0.32 * ramp(v, 0, 0.6) - 0.12 * v); return [r * cos(a), -1.5 * v, r * sin(a)]; }, undefined, true);
  bell.sheet({ color: "#05090c" }, 56, 6, (u, v): V3 => { const a = u * TAU, r = R * 0.95 * (1 - v); return [r * cos(a), -0.03 - 0.5 * v, r * sin(a)]; }, undefined, true, (_u, v) => new THREE.Color("#33555c").lerp(new THREE.Color("#010304"), ramp(v, 0, 0.35)));
  const a = arm.mesh(under(it, "#a4f0ff", { glow, warm, reach: 0.5, lifts: 0.9, before: true }), false), b = bell.mesh(under(it, "#4aa6bc", { glow, warm, reach: 0.62, lifts: 0.62, before: false }), false);
  a.renderOrder = 13; b.renderOrder = 12;
  a.position.set(ROPE.x, 0, ROPE.z);
  a.scale.setScalar(2.1); b.position.x = ROPE.x;
  for (const m of [a, b]) m.frustumCulled = false;
  near.add(a, b);

  // Its own cold light, lying on the water over it; and a warm one, where a lantern goes down.
  const pool = (color: string, wide: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({
      uniforms: { ripples: { value: it.maps.ripples }, clock: it.light.clock, color: { value: new THREE.Color(color) }, much: { value: 0 } }, ...LIGHT,
      vertexShader: "varying vec2 at; varying vec3 p; void main() { at = uv * 2. - 1.; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform sampler2D ripples; uniform float clock, much; uniform vec3 color; varying vec2 at; varying vec3 p; void main() { float r = length(at), a = texture2D(ripples, p.xz * .8 + vec2(clock * .04, clock * .03)).b, b = texture2D(ripples, p.xz * 1.7 - vec2(clock * .05, -clock * .06)).b, lace = pow(max(0., 1. - 3. * abs(a * .55 + b * .45 - .5)), 3.);
        gl_FragColor = vec4(color * much * pow(max(0., 1. - r), 2.) * (.42 + .75 * lace), 1.);
        #include <colorspace_fragment>
      }`,
    }));
    m.scale.set(wide, 1, wide);
    m.position.set(ROPE.x, 0.012, ROPE.z + 0.25);
    m.renderOrder = 11;
    near.add(m);
    return m;
  };
  const cold = pool("#2f9ab8", 3.4), hot = pool("#ff9a45", 2.6);
  onFrame((f) => {
    const d = drawn(f), went = f.did("down", 300, 620), sank = f.did("tie", 900, 1300), live = 1 - 0.75 * f.dark;
    a.position.y = -0.13 - d * 0.9;
    a.rotation.y = 0.06 * sin(f.time * 0.7);
    const pulse = 0.86 + 0.14 * sin(f.time * 1.1), rung = f.did("pull", 300, 620) * (1 - 0.6 * f.did("pull", 700, 2200));
    glow.value = live * pulse * (1 + 0.9 * rung);
    cold.material.uniforms["much"]!.value = 0.5 * live * pulse * (1 + 1.5 * rung);
    const h = max(went * (1 - 0.7 * f.did("down", 900, 2300)), sank * (1 - 0.8 * f.did("tie", 1500, 2300)));
    warm.value = 1.6 * h * live;
    hot.material.uniforms["much"]!.value = 1.5 * h * live;
  });
}

/** A lantern on the rope, once he has tied his light to it; it goes down with the next pull. */
function tied({ near, stuff, onFrame, light }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), burn = { value: 0 };
  lantern(heap);
  const glass = lanternGlass(burn, light.clock), own = new THREE.PointLight("#ffbe7c", 0, 0, 2.2);
  all.add(heap.mesh(stuff(), false), glass, own);
  own.position.set(0.12, -0.2, 0.3);
  all.scale.setScalar(0.42);
  near.add(all);
  onFrame((f) => {
    const on = f.did("tie", 300, 420);
    all.visible = on > 0;
    all.position.set(ROPE.x + 0.02, 0.86 - 1.7 * f.did("tie", 760, 1900), ROPE.z + 0.09);
    burn.value = on * (1 - f.dark);
    own.intensity = 9 * burn.value * (1 - f.did("tie", 1000, 1300));
  });
}

/** What the sea does about the foot of the rock and the pier: thin white threads that come and go. */
function laps({ near, maps, light }: Making): void {
  for (const [x, z, w, d] of [[STAND[0], STAND[2] + 0.02, 2.05, 1.6], [-2.35, -0.6, 1.75, 1.7]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), new THREE.ShaderMaterial({
      uniforms: { ripples: { value: maps.ripples }, clock: light.clock, lampAt: light.lamp, warmth: light.warm, power: light.power }, transparent: true, depthWrite: false,
      vertexShader: "varying vec2 at; varying vec3 p; void main() { at = uv * 2. - 1.; p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
      fragmentShader: `uniform sampler2D ripples; uniform float clock, power; uniform vec3 lampAt, warmth; varying vec2 at; varying vec3 p; void main() { float a = texture2D(ripples, p.xz * .7 + vec2(clock * .02, 0.)).b, b = texture2D(ripples, p.xz * 1.9 - vec2(0., clock * .04)).b, r = length(at) + .22 * (a - .5) + .03 * sin(clock * .9);
        float line = exp(-pow((r - .86) * 26., 2.)) + .6 * exp(-pow((r - .96) * 34., 2.)), k = line * smoothstep(.38, .6, b); vec3 to = lampAt - p; gl_FragColor = vec4(vec3(.36, .48, .62) + warmth * power * 1.1 / (1. + dot(to, to) * 1.6), .55 * k);
        #include <colorspace_fragment>
      }`,
    }));
    m.position.set(x, 0.01, z);
    m.renderOrder = 14;
    near.add(m);
  }
}

/** He leans out to it, and holds the lantern back over the water to see. */
const LOOKS: Pose = { arm: [0.95, 0.24, 0.34], hand: [-0.5, -0.35, 0.72], wings: [0.62, 0.46, 0.24], legs: [[0.24, 0.1], [-0.3, 0.12]], lean: [0.16, -0.04], nod: 0.12, scarf: -0.36 };
/** Both hands to the rope. */
const HAULS: Pose = { arm: [0.72, 0.36, 0.6], hand: [0.5, 0.2, 0.86], wings: [0.2, 0.2, 0.4], legs: [[0.7, 0.1], [0.3, 0.14]], lean: [-0.3, 0.1], scarf: -0.5 };
const DIVES: Pose = { arm: [0.86, 0.3, 0.42], hand: [0.3, 0.86, 0.4], wings: [1.0, 0.9, 0.5], legs: [[0.1, 0.06], [-0.1, 0.06]], lean: [0, 0] };

export const rope = (): Scene => ({
  eye: { at: [0, 1.92, 5.0], to: [0, 1.0, 0], up: -0.12, upright: true },
  moon: { at: [1.32, 1.72, 0.27], shine: 0.7 },
  over: "#5a72d0", under: "#16264a", dim: 0.62,
  skies: { cloud: [0.44, 0.84], swell: 0.035, stars: 0.6 },
  air: [6, 46],
  bounce: 0.2,
  lamp: { power: 1.05, spill: [2.7, 0.55] },
  pip: { at: [STAND[0] + 0.08, STAND[1], STAND[2]], tall: 0.86, as: LOOKS, look: [38, -10] },
  marks: { gives: [-0.1, 0.03, 1.3], from: [ROPE.x, 0.05, 0.1], takes: { tie: [ROPE.x, 0.72, 0.09] } },
  answers: {
    pull: [{ from: 40, ms: 280, to: { at: [ROPE.x - 0.34, 0.62, 0.12], as: HAULS, look: [48, 0], beats: 0.5 }, over: 0.2 }, { from: 330, ms: 430, to: { at: [ROPE.x - 0.42, 1.06, 0.1], beats: 1 } }],
    down: [{ from: 40, ms: 300, to: { at: [ROPE.x - 0.12, 0.42, 0.16], as: DIVES, look: [40, 0], beats: 0.4 }, over: 0.3 }, { from: 340, ms: 520, to: { at: [ROPE.x - 0.1, -1.25, 0.12], beats: 0 } }],
    tie: [{ from: 60, ms: 300, to: { at: [STAND[0] + 0.42, 0.44, 0.5], as: "reaches", look: [70, 2] }, over: 0.06 }],
  },
  pieces: [pier, beam, runs, rock, below, tied, laps, town([[-5.2, -9.5, 0.5, 1.3, 2.3], [-2.0, -19, 0.5, 1.0, 2.0], [4.6, -14, 0.55, 1.1, 2.2], [8.6, -17, 0.8, 1.8, 3.4]]), ({ mist }) => { mist([-1, 0.6, -6], 14, 1.7, "#4a63a8", 0.4); }],
});
