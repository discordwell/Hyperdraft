// The Ferry's Wake: she has gone by, lit from end to end, and what she turned over still runs out behind her. Pip stands
// on a rock at the edge of it with his lantern held out; between him and her lies the road she left, with what fell off
// her on it. It is the ferry that comes for him at the end of a run (end-ferry.ts), seen from behind and far away.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { dice } from "../paint.ts";
import { Heap, PI, TAU, abs, clamp, cos, exp, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { THINGS, ridges } from "./cove-things.ts";
import { makeSmoke } from "./end-air.ts";
import { makeFerry } from "./end-ferry.ts";
import type { Making, Scene } from "./scene.ts";

/** Where she is, how large, and how she is turned: away from us, and a little to the right. */
const SHE: V3 = [3.7, 0, -20.5], SIZE = 0.6, TURN = 0.95;
/** Where he stands, and the box that fell. */
const TOP = 0.98, HIS: V3 = [-1.5, TOP, 0.55], BOX: V3 = [0.86, 0.02, 0.05];

// ---- The rock.
/** How far a block cut by planes reaches in a direction. */
function reach(planes: readonly (readonly [V3, number])[], x: number, y: number, z: number, worn: number): number {
  let s = 0;
  for (const [[a, b, c], d] of planes) { const k = (a * x + b * y + c * z) / d; if (k > 0) s += k ** worn; }
  return s ** (-1 / worn);
}
const waves = (x: number, y: number, z: number, f: number): number => sin(x * f + 1.3) * sin(z * f * 1.3 + y * f * 0.7) * 0.5 + sin(x * f * 2.3 - z * f * 1.9 + y * 2) * 0.3;
/** A crag: its middle, its half sizes, its top flat. Weed and wet where the sea has been on it. */
function crag(heap: Heap, [x, y, z]: V3, [w, h, d]: V3, seed: number, fine: number): void {
  const roll = dice(seed), planes: (readonly [V3, number])[] = [[[0.04, 0.996, 0.07], 0.8]];
  times(15, () => { const a = roll() * TAU, up = roll() * 1.15 - 0.62, l = sqrt(max(0.05, 1 - up * up)); planes.push([[l * cos(a), up, l * sin(a)], 0.74 + 0.24 * roll()]); });
  const tint = new THREE.Color(), rock = new THREE.Color("#8b7f96"), pale = new THREE.Color("#b5a7ba"), dark = new THREE.Color("#5c516c"), weed = new THREE.Color("#2f3a2c"), wet = new THREE.Color("#17141f"), lichen = new THREE.Color("#a98f55"), shell = new THREE.Color("#b9aebb");
  heap.sheet({ color: "#6d6276", under: "#40354f", of: "stone", rough: 0.86 }, fine * 2, fine, (u, v): V3 => {
    const a = u * TAU, t = v * PI, sx = sin(t) * cos(a), sy = cos(t), sz = sin(t) * sin(a);
    const r = reach(planes, sx, sy, sz, 18) * (1 + 0.035 * waves(sx * w, sy * h, sz * d, 6) + 0.02 * waves(sx * w, sy * h, sz * d, 15)), bed = 1 - 0.035 * ramp(sin(sy * r * h * 15 + sx * 2), 0.6, 1) * (1 - ramp(sy, 0.5, 0.75));
    // Nothing under the water: its mirror would show that over it.
    return [x + sx * r * w * bed, max(-0.05, y + sy * r * h), z + sz * r * d * bed];
  }, (px, py, pz) => [px, py, pz], true, (_u, v, px, py, pz) => {
    const n = waves(px, py, pz, 4.1), high = py;
    tint.copy(dark).lerp(rock, ramp(high, 0.1, 0.7)).lerp(pale, 0.6 * ramp(v, 0.42, 0.2) + 0.2 * n);
    tint.lerp(lichen, 0.6 * ramp(waves(px, py, pz, 5.3), 0.4, 0.62) * ramp(high, 0.45, 0.8));
    tint.lerp(weed, ramp(high + 0.09 * n, 0.44, 0.22)).lerp(shell, 0.75 * ramp(sin(px * 37) * sin(pz * 33 + py * 41), 0.62, 0.85) * ramp(high, 0.14, 0.24) * ramp(high, 0.5, 0.36)).lerp(wet, 0.85 * ramp(high + 0.05 * n, 0.14, 0.02));
    return tint.multiplyScalar(1 - 0.4 * ramp(sin(high * 15 + px * 2), 0.75, 0.98) * ramp(v, 0.3, 0.42));
  });
}
function rock({ far, near, stuff, light, onFrame, maps }: Making): void {
  const heap = new Heap();
  crag(heap, [HIS[0] - 0.22, TOP - 0.98, HIS[2] + 0.02], [0.98, 1.22, 0.86], 41, 46);
  crag(heap, [HIS[0] - 1.35, -0.06, HIS[2] - 0.45], [0.95, 0.86, 0.8], 7, 26);
  crag(heap, [HIS[0] + 0.86, -0.22, HIS[2] + 0.55], [0.42, 0.44, 0.38], 19, 20);
  crag(heap, [HIS[0] + 0.62, -0.2, HIS[2] - 0.75], [0.36, 0.36, 0.3], 23, 16);
  far.add(heap.mesh(stuff(), 0.24));
  // A post for whoever makes fast there, and what is left of the rope of the last who did.
  const post = new Heap(), [px, py, pz] = [HIS[0] - 1.02, TOP - 0.3, HIS[2] - 0.32];
  post.within([px, py, pz], [0.03, 0, 0.09]).turned(THINGS.iron, [[0.1, 0], [0.085, 0.05], [0.066, 0.1], [0.062, 0.52], [0.1, 0.56], [0.108, 0.61], [0.09, 0.66], [0.001, 0.69]], 0, 0, 0, 18).limb(THINGS.iron, [[-0.14, 0.44, 0], [0.14, 0.44, 0]], 0.022, 3, 8);
  post.rope(THINGS.rope, Array.from({ length: 34 }, (_, i): V3 => { const a = (i / 33) * TAU * 3.2; return [0.083 * cos(a), 0.2 + 0.05 * (i / 11), 0.083 * sin(a)]; }), 0.026, 150).rope(THINGS.rope, [[0.08, 0.22, 0.03], [0.2, 0.1, 0.12], [0.34, 0.31 - 0.3, 0.3], [0.44, -0.02, 0.5], [0.47, -0.3, 0.62], [0.45, -0.62, 0.66]], 0.024, 60);
  far.add(post.mesh(stuff()));
  // The white where the swell comes up against it.
  const lap = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 4.2).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: { clouds: { value: maps.clouds }, ripples: { value: maps.ripples }, clock: light.clock, lampAt: light.lamp, power: light.power, warmth: light.warm, moon: light.moon }, transparent: true, depthWrite: false,
    vertexShader: "varying vec3 p; void main() { vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `uniform sampler2D clouds, ripples; uniform vec3 lampAt, warmth, moon; uniform float clock, power; varying vec3 p;
      float off(vec2 at, vec2 size) { vec2 q = (p.xz - at) / size; return (length(q) - 1.) * min(size.x, size.y); }
      void main() {
        float n = texture2D(clouds, p.xz * .7 + vec2(clock * .01, 0.)).r, f = texture2D(ripples, p.xz * 1.5 + vec2(-clock * .02, clock * .015)).b;
        float d = min(min(off(vec2(${(HIS[0] - 0.22).toFixed(2)}, ${HIS[2].toFixed(2)}), vec2(.95, .84)), off(vec2(${(HIS[0] - 1.35).toFixed(2)}, ${(HIS[2] - 0.45).toFixed(2)}), vec2(.92, .78))), min(off(vec2(${(HIS[0] + 0.86).toFixed(2)}, ${(HIS[2] + 0.55).toFixed(2)}), vec2(.36, .32)), off(vec2(${(HIS[0] + 0.62).toFixed(2)}, ${(HIS[2] - 0.75).toFixed(2)}), vec2(.3, .25))));
        d += (n - .5) * .16; float come = .5 + .5 * sin(clock * .9 + p.x * 1.4);
        float foam = smoothstep(.10 + .08 * come, .0, d) * smoothstep(.25, .7, f * .7 + n * .5) + .55 * exp(-pow((d - .16 - .16 * come) / .03, 2.)) * smoothstep(.45, .7, f * .6 + n * .4);
        vec3 to = lampAt - p; float lamp = power * 2.6 / (1. + dot(to, to));
        gl_FragColor = vec4(vec3(.10, .08, .17) + moon * .22 + warmth * lamp * .36, clamp(foam, 0., 1.) * .8);
        #include <colorspace_fragment>
      }`,
  }));
  lap.position.set(HIS[0] + 0.1, 0.014, HIS[2] + 0.1);
  lap.renderOrder = 13;
  near.add(lap);
  onFrame((now) => { lap.visible = now.dark < 0.98; });
}

// ---- The road she left.
/** Its middle, from her stern (0) toward us and by; and how far out its arms are there. */
const COURSE = [[3.35, -18.6], [1.9, -10.5], [0.75, -3.4], [0.7, 4.4]] as const;
const on = (u: number, i: 0 | 1): number => { const v = 1 - u; return v * v * v * COURSE[0][i] + 3 * v * v * u * COURSE[1][i] + 3 * v * u * u * COURSE[2][i] + u * u * u * COURSE[3][i]; };
const ROWS = 96, WIDE = 22, BEHIND = 23.2;
function road({ near, light, maps, onFrame }: Making): void {
  const g = new THREE.BufferGeometry(), at: number[] = [], told: number[] = [], index: number[] = [];
  for (let i = 0; i <= ROWS; i++) {
    const u = i / ROWS, x = on(u, 0), z = on(u, 1), dx = on(u + 0.004, 0) - on(u - 0.004, 0), dz = on(u + 0.004, 1) - on(u - 0.004, 1), l = Math.hypot(dx, dz), far = BEHIND * u, w = 0.42 + 0.105 * far;
    for (let j = 0; j <= WIDE; j++) {
      const k = (j / WIDE) * 2 - 1, out = k * (w + 0.5 + 0.075 * far);
      // The arms stand up a little out of the water.
      const crest = exp(-(((abs(out) - w) / (0.12 + 0.012 * far)) ** 2)) * (0.05 + 0.02 * sin(far * 5 + 3 * abs(out)));
      at.push(x - (dz / l) * out, 0.014 + crest, z + (dx / l) * out);
      told.push(out, far, w);
    }
  }
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < WIDE; j++) { const a = i * (WIDE + 1) + j, b = a + WIDE + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)).setAttribute("told", new THREE.Float32BufferAttribute(told, 3)).setIndex(index);
  const u = { clouds: { value: maps.clouds }, ripples: { value: maps.ripples }, clock: light.clock, lampAt: light.lamp, power: light.power, warmth: light.warm, moon: light.moon, lit: { value: 0 }, dark: { value: 0 }, hers: { value: new THREE.Vector3(SHE[0], 1.3, SHE[2]) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: "attribute vec3 told; varying vec3 of, p; varying float away; void main() { of = told; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; vec4 v = viewMatrix * w; away = -v.z; gl_Position = projectionMatrix * v; }",
    // of: out from its middle; how far behind her; how far out its arms are there.
    fragmentShader: /* glsl */ `uniform sampler2D clouds, ripples; uniform vec3 lampAt, warmth, moon, hers; uniform float clock, power, lit, dark; varying vec3 of, p; varying float away;
      void main() {
        float d = of.y, x = abs(of.x), w = of.z, side = sign(of.x), grow = .3 + .075 * d;
        float n = texture2D(clouds, p.xz * .33 + vec2(0., clock * .008)).r, f = texture2D(ripples, p.xz * .8 + vec2(clock * .03, clock * .02)).b, s = texture2D(ripples, p.xz * vec2(1.1, 2.6) + vec2(-clock * .02, clock * .05)).b;
        // Each arm is many short waves, one behind the other, that lean out from her way: steep and white at the front, thin after.
        float out_ = (x - w) / grow, lane = d * (2.3 - .035 * d) - (x - w) * 1.9 + side * .7 + (n - .5) * 1.1, one = fract(lane), id = floor(lane), some = fract(sin(id * 12.9 + side) * 437.5);
        float feather = smoothstep(.0, .10, one) * exp(-one * (3.2 + 2. * some)), over = smoothstep(-.75 - .3 * some, -.1, out_) * smoothstep(1.15 + .4 * some, .15, out_);
        float arm = feather * over * (.12 + 1.0 * smoothstep(.40, .70, f * .6 + n * .5)) + .8 * exp(-pow(out_ / .17, 2.)) * smoothstep(.36, .72, f * .55 + s * .3 + n * .3);
        // Her screw's water in the middle, laced and going flat.
        float mid = smoothstep(1., .25, x / (w * .62)), lace = smoothstep(.50, .74, s * .55 + f * .25 + n * .3) * mid * exp(-d * .05) * (.45 + .9 * exp(-d * .5));
        float ages = exp(-d * .028), foam = clamp((arm * .95 + lace * .5) * ages, 0., 1.); foam *= .35 + .65 * foam;
        vec3 to = lampAt - p; float lamp = power * 3.2 / (1. + dot(to, to) * .55);
        // His light runs out along it to her.
        float front = lit * 27., runs = smoothstep(0., 3.5, front - (${BEHIND.toFixed(1)} - d)) * lit, crest = exp(-pow((front - (${BEHIND.toFixed(1)} - d)) / 1.8, 2.)) * smoothstep(0., .1, lit) * smoothstep(1., .85, lit);
        float near_ = exp(-d * .22);
        vec3 white = vec3(.075, .065, .14) + moon * .34 + warmth * (lamp * .42 + near_ * .55 + runs * .95 + crest * 1.6);
        // Her windows lie on the smooth water in long broken bars, straight from her to whoever looks.
        vec2 e = cameraPosition.xz, h = hers.xz, along = normalize(e - h); float off = dot(p.xz - h, vec2(-along.y, along.x)), gone = dot(p.xz - h, along);
        float bars = smoothstep(.52, .78, texture2D(ripples, vec2(p.x * .22, p.z * .85 + clock * .035)).b * .62 + texture2D(ripples, vec2(p.x * .5 + .3, p.z * 1.9 - clock * .05)).b * .42);
        float street = exp(-pow(off / (.75 + .012 * gone), 2.)) * smoothstep(-.5, 1.2, gone) * exp(-gone * .052);
        vec3 c = white * foam + vec3(1., .50, .17) * street * (bars * 1.15 + .04) * (1. - .55 * foam);
        c += warmth * (runs * .10 + crest * .30) * smoothstep(1.25, .8, x / w) * (.35 + bars);
        // Between its arms the sea is smoothed, and darker for it.
        float flat_ = smoothstep(1.02, .7, x / w) * .42, haze = exp(-max(away - 9., 0.) * .026), ends = smoothstep(${BEHIND.toFixed(1)}, ${(BEHIND - 2).toFixed(1)}, d) * smoothstep(-.1, .5, d);
        gl_FragColor = vec4(c * haze * (1. - .85 * dark), max(flat_ * haze, foam * .75)) ;
        #include <colorspace_fragment>
        gl_FragColor *= ends;
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 12;
  near.add(m);
  onFrame((now) => { u.lit.value = now.did("light", 380, 1250); u.dark.value = now.dark; });
}

// ---- She.
function ferry({ far, near, maps, onFrame }: Making): () => boolean {
  const her = makeFerry(), small = new THREE.Group(), smoke = makeSmoke(maps.fog), funnel = new THREE.Vector3();
  her.root.scale.setScalar(SIZE);
  // What is too fine to be seen in the water stays out of it.
  small.scale.setScalar(SIZE);
  small.add(her.small);
  far.add(her.root);
  // Blown to the left, across the sky toward the moon.
  smoke.mesh.scale.set(-0.95, 0.8, 0.8);
  smoke.mesh.material.side = THREE.DoubleSide;
  near.add(small, smoke.mesh);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color: "#ffab52", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  glow.scale.set(11, 6.4, 1);
  glow.position.set(SHE[0], 1.25, SHE[2] + 1.6);
  glow.renderOrder = 34;
  near.add(glow);
  onFrame((now) => {
    const { time, dark } = now, back = now.did("light", 900, 1300);
    her.root.position.set(SHE[0], -0.02 + 0.03 * sin(time * 0.9), SHE[2]);
    her.root.rotation.set(0.012 * sin(time * 0.8 + 1), TURN, 0.012 * sin(time * 0.6));
    small.position.copy(her.root.position);
    small.quaternion.copy(her.root.quaternion);
    her.set(time, 1 - dark, back);
    funnel.copy(her.funnel).multiplyScalar(SIZE).applyQuaternion(her.root.quaternion).add(her.root.position);
    smoke.mesh.position.copy(funnel);
    smoke.set(Infinity, time, () => [0, 0, 0], 1);
    glow.material.opacity = (0.30 + 0.16 * back) * (1 - dark) * (1 + 0.04 * sin(time * 2.1));
  });
  return () => her.grows();
}
/** Put together a part at a time. */
const she = () => { let grows: (() => boolean) | null = null; return (it: Making): boolean => (grows ??= ferry(it))(); };

// ---- What fell off her.
function lost({ far, stuff, onFrame, maps, near }: Making): void {
  const board: Stuff = { color: "#a5544f", under: "#43202e", of: "cloth", rough: 0.7 }, band: Stuff = { color: "#e6c98f", under: "#8a6a3c", of: "cloth", rough: 0.6 }, wood: Stuff = { color: "#8d6246", under: "#3a2430", of: "wood", rough: 0.6 };
  const things: { readonly m: THREE.Object3D; readonly at: V3; readonly turn: V3; readonly heavy: number }[] = [];
  const drop = (heap: Heap, at: V3, turn: V3, heavy: number): THREE.Mesh => { const m = heap.mesh(stuff()); m.rotation.order = "YXZ"; far.add(m); things.push({ m, at, turn, heavy }); return m; };
  // The hat box, its ribbon tied over it.
  const box = new Heap(), lid = new Heap(), R = 0.25;
  box.turned(board, [[0.001, -0.16], [R, -0.16], [R + 0.004, 0.1], [R - 0.012, 0.1], [R - 0.012, 0.0], [0.001, 0.0]], 0, 0, 0, 34);
  for (const y of [-0.13, 0.0]) box.add(new THREE.CylinderGeometry(R + 0.006, R + 0.006, 0.016, 34, 1, true).translate(0, y, 0), band);
  for (const a of [0, PI / 2]) box.sheet(band, 1, 3, (u, v): V3 => { const w = (u - 0.5) * 0.06; return [(R + 0.007) * cos(a) - w * sin(a), mix(0.1, -0.16, v), (R + 0.007) * sin(a) + w * cos(a)]; }).sheet(band, 1, 3, (u, v): V3 => { const w = (0.5 - u) * 0.06; return [-(R + 0.007) * cos(a) - w * sin(a), mix(0.1, -0.16, v), -(R + 0.007) * sin(a) + w * cos(a)]; });
  lid.turned(board, [[R + 0.018, 0], [R + 0.02, 0.066], [R + 0.008, 0.08], [0.001, 0.088]], 0, 0, 0, 34).add(new THREE.CylinderGeometry(R + 0.023, R + 0.023, 0.014, 34, 1, true).translate(0, 0.012, 0), band);
  for (const a of [0, PI / 2]) lid.sheet(band, 2, 16, (u, v): V3 => { const w = (u - 0.5) * 0.06, s = v * 2 - 1, r = (R + 0.022) * clamp(abs(s) * 1.16) * (s < 0 ? -1 : 1), y = abs(s) > 0.86 ? mix(0.084, 0, (abs(s) - 0.86) / 0.14) : 0.092; return [r * cos(a) - w * sin(a), y, r * sin(a) + w * cos(a)]; });
  for (const s of [-1, 1]) lid.sheet(band, 3, 14, (u, v): V3 => { const t = v * TAU, w = (u - 0.5) * 0.05; return [s * (0.075 - 0.075 * cos(t)), 0.1 + 0.052 * sin(t) * (1 - 0.3 * cos(t)) + 0.03 * v * (1 - v), w + 0.02 * s]; }).sheet(band, 2, 8, (u, v): V3 => [s * (0.02 + 0.13 * v), 0.1 + 0.012 * sin(v * 9), (u - 0.5) * 0.04 + 0.1 * v * v + 0.02]);
  lid.ball(band, [0, 0.106, 0], 0.03, 0.022, 0.03, 10);
  const top = lid.mesh(stuff());
  drop(box, [BOX[0], 0.05, BOX[2]], [0.2, 0.5, -0.16], 1).add(top);
  top.position.y = 0.1;
  // A deck chair, on its side.
  const chair = new Heap();
  for (const s of [-1, 1]) {
    chair.limb(wood, [[s * 0.2, -0.24, 0.2], [s * 0.2, 0, 0.19], [s * 0.2, 0.24, 0.17]], 0.019, 8, 7).limb(wood, [[s * 0.2, -0.24, -0.18], [s * 0.2, 0.06, -0.19], [s * 0.2, 0.36, -0.25], [s * 0.19, 0.6, -0.33]], 0.019, 12, 7);
    chair.limb(wood, [[s * 0.2, -0.1, 0.2], [s * 0.2, -0.1, -0.18]], 0.013, 4, 6);
  }
  times(6, (i) => chair.within([0, 0.0, 0.17 - 0.066 * i], [PI / 2, 0, 0]).board(wood, 0.42, 0.056, 0.018, i + 3));
  chair.within([0, 0, 0]);
  times(4, (i) => { const u = i / 3; chair.within([0, mix(0.22, 0.52, u), mix(-0.215, -0.3, u)], [-0.26, 0, 0]).board(wood, 0.4, 0.05, 0.016, i + 11); });
  drop(chair, [0.02, 0.1, 1.02], [1.02, 0.7, 0.62], 0.7);
  // A ring off her rail.
  const ring = new Heap();
  ring.add(new THREE.TorusGeometry(0.21, 0.062, 12, 40).rotateX(PI / 2), { color: "#e9dfd0", under: "#7b6b74", of: "cloth", rough: 0.75 }, (x, y, z) => [Math.atan2(z, x) * 0.2, y, 0], (u) => ((u * 4 + 0.125) % 1 < 0.28 ? "#c1423a" : "#e9dfd0"));
  ring.rope(THINGS.rope, Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * TAU, r = 0.285 + 0.03 * abs(sin(a * 2)); return [r * cos(a), 0.012 - 0.03 * abs(sin(a * 2)), r * sin(a)]; }), 0.011, 90);
  drop(ring, [1.72, 0.015, -1.75], [0.12, 0.3, 0.1], 1.3);
  // Coal, and two of the captain's leaves.
  const coal = new Heap();
  for (const [x, z, r, s] of [[0.42, 0.58, 0.06, 3], [0.55, 0.71, 0.04, 8], [0.36, 0.78, 0.035, 5], [1.36, -0.5, 0.05, 9], [1.5, -0.42, 0.035, 2]] as const) coal.stone({ color: "#3a3342", under: "#0c0a12", rough: 0.35, metal: 0.2 }, [x, 0.012, z], r, r * 0.8, r, s, 1);
  for (const [x, z, a] of [[1.28, 0.62, 0.4], [-0.32, -1.5, 1.2]] as const) coal.sheet({ color: "#e4d8c0", under: "#8f8394", of: "cloth", rough: 0.9 }, 5, 6, (u, v): V3 => { const px = (u - 0.5) * 0.2, pz = (v - 0.5) * 0.27; return [x + px * cos(a) - pz * sin(a), 0.03 + 0.012 * sin(u * 5 + v * 4), z + px * sin(a) + pz * cos(a)]; }, undefined, false, (u, v) => (v > 0.12 && v < 0.9 && u > 0.1 && u < 0.9 && Math.round(v * 6) % 2 === 0 ? "#b9a98f" : "#e4d8c0"));
  const lumps = coal.mesh(stuff(), false);
  near.add(lumps);
  // What shines in the box when it is opened.
  const shine = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color: "#ffcf7a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  shine.scale.setScalar(0.9);
  shine.renderOrder = 33;
  near.add(shine);
  onFrame((now) => {
    const { time } = now, open = now.did("search", 480, 760);
    for (const { m, at: [x, y, z], turn, heavy } of things) {
      m.position.set(x, y + 0.028 * sin(time * 1.15 / heavy + x * 3), z);
      m.rotation.set(turn[0] + 0.07 * sin(time * 0.9 / heavy + z), turn[1] + 0.06 * sin(time * 0.23 + x), turn[2] + 0.08 * sin(time * 1.05 / heavy + x * 2));
    }
    lumps.position.y = 0.012 * sin(time * 1.3);
    top.position.set(-0.27 * open, 0.1 + 0.16 * sin(open * PI * 0.8), 0);
    top.rotation.z = 1.9 * open;
    shine.position.set(BOX[0], 0.2, BOX[2]);
    shine.material.opacity = 0.75 * open * (1 - now.dark) * (1 + 0.1 * sin(time * 9));
    shine.visible = open > 0;
    // He lets himself down to it, and his wings ruffle the water.
    const down = now.since("search");
    if (down > 420 && down < 1700) { const u = (down - 420) / 1280; now.rings.push({ x: BOX[0], z: BOX[2] + 0.1, r: 0.3 + 1.1 * sqrt(u), power: 0.8 * (1 - u) }); }
  });
}

/** Land far off, and the mist she left on the water. */
const air = (it: Making): void => {
  ridges(it, [[-62, 3.4, "#38244c", -62, -12], [-76, 4.4, "#301f45", -20, 60]]);
  it.mist([0.8, 0.5, -15], 20, 1.5, "#8a5f98", 0.24);
  it.mist([-3, 0.25, -7], 11, 0.7, "#6f528c", 0.2);
};

/** Held out after her, as far as his arm goes. */
const AFTER: Pose = { ...POSES.turns, arm: [0.97, 0.5, 0.12], wings: [0.86, 0.62, 0.2], lean: [0.1, 0] };
const HIGH: Pose = { ...POSES.turns, arm: [0.62, 0.95, 0.1], hand: [-0.6, -0.4, 0.5], wings: [0.5, 0.4, 0.5], lean: [0.05, 0] };
const FLIES: Pose = { arm: [0.92, 0.3, 0.45], hand: [-0.6, -0.5, 0.5], wings: [0.4, 0.4, 0.2], legs: [[0.5, 0.18], [0.2, 0.18]], lean: [0.34, 0] };
const PEERS: Pose = { ...POSES.leans, arm: [0.85, -0.3, 0.4], hand: [-0.3, -0.8, 0.6], lean: [0.55, 0], wings: [0.35, 0.3, 0.4] };

export const wake = (): Scene => ({
  eye: { at: [0.2, 2.0, 5.5], to: [0.05, 1.24, 0], up: -0.24, upright: true },
  moon: { at: [-1.7, 1.62, 0.36], shine: 0.95 },
  over: "#8468c0", under: "#2c1a36", dim: 0.85, bounce: 0.3,
  skies: { cloud: [0.56, 0.92], swell: 0.11 }, afar: false,
  air: [12, 95],
  lamp: { power: 0.85, spill: [3.4, 0.5] },
  pip: { at: HIS, tall: 0.92, as: AFTER, look: [112, 6] },
  marks: { gives: [-0.25, 0.03, 0.9], from: [BOX[0], 0.2, BOX[2]], flame: [SHE[0], 1.4, SHE[2]] },
  answers: {
    after: [{ from: 40, ms: 420, to: { at: [-0.75, 1.62, -0.5], as: FLIES, look: [150, 8], beats: 1 }, over: 0.12 }, { from: 440, ms: 1300, to: { at: [2.2, 1.75, -10.5] } }],
    light: [{ from: 0, ms: 340, to: { as: HIGH, look: [140, 16] } }],
    search: [{ from: 0, ms: 620, to: { at: [BOX[0] - 0.42, 0.42, BOX[2] + 0.1], as: PEERS, look: [66, -20], beats: 0.8 }, over: 0.25 }],
  },
  pieces: [rock, road, lost, air, she()],
});
