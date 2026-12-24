// What stands in the sea of the dark water and what the sea does there: rocks, the shells and the weed on them, and the white
// it makes round whatever comes up through it.

import * as THREE from "three";
import { nightOf } from "../night.ts";
import type { Light, V3 } from "./cove-stuff.ts";
import type { Making } from "./scene.ts";
import { Heap, PI, TAU, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";

/** A rock as the sea leaves it: split along flat faces, its edges worn round. The same for the same seed; dark and green where the tide comes to. What comes back are points of its skin near the water, with the way out from it at each. */
export function rock(heap: Heap, at: V3, size: V3, seed: number, fine = 7, tint = "#59616f"): (readonly [at: V3, out: V3])[] {
  const h = (n: number) => { const x = sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); }, faces = Array.from({ length: 15 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 15, a = i * 2.39996 + seed + 0.6 * h(i), r = Math.sqrt(1 - y * y); return [r * cos(a), y + 0.25 * (h(i + 40) - 0.5), r * sin(a), 0.70 + 0.3 * h(i + 80)] as const; });
  const g = new THREE.IcosahedronGeometry(1, fine), p = g.getAttribute("position"), v = new THREE.Vector3(), known = new Map<string, number>(), points: number[] = [], index: number[] = [];
  times(p.count, (i) => {
    v.fromBufferAttribute(p, i).normalize();
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`, had = known.get(key);
    if (had !== undefined) { index.push(had); return; }
    // How far out its nearest faces let it come; soft where two of them meet.
    let sum = 0;
    for (const [x, y, z, d] of faces) { const k = (x * v.x + y * v.y + z * v.z) / d; if (k > 0) sum += k ** 14; }
    const out = min(1.25, sum ** (-1 / 14)) * (1 + 0.035 * sin(v.x * 9 + seed) * sin(v.y * 11 + seed * 2) + 0.02 * sin(v.z * 23 + v.y * 17 + seed));
    known.set(key, points.length / 3); index.push(points.length / 3);
    points.push(at[0] + v.x * out * size[0], at[1] + v.y * out * size[1], at[2] + v.z * out * size[2]);
  });
  g.dispose();
  const whole = new THREE.BufferGeometry(); whole.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); whole.setIndex(index); whole.computeVertexNormals();
  const n = whole.getAttribute("normal"), low: (readonly [V3, V3])[] = [];
  times(points.length / 3, (i) => { const y = points[i * 3 + 1]!; if (y > 0.015 && y < 0.2) low.push([[points[i * 3]!, y, points[i * 3 + 2]!], [n.getX(i), n.getY(i), n.getZ(i)]]); });
  const dry = new THREE.Color(tint).multiplyScalar(0.86 + 0.28 * h(7)), wet = new THREE.Color("#232b2a"), c = new THREE.Color();
  heap.add(whole, { color: tint, under: "#20252f", of: "stone", rough: 0.88 }, (x, y, z) => [x * 1.3 + seed, y * 1.3, z * 1.3], (_u, _v, x, y, z) => c.copy(wet).lerp(dry, ramp(y + 0.04 * sin(x * 7 + z * 5), 0.03, 0.24)).clone());
  return low;
}

/** Shells close together on what the tide comes to. */
export function shells(heap: Heap, low: readonly (readonly [at: V3, out: V3])[], n: number, roll: () => number, to = 0.17): void {
  if (low.length > 0) times(n, (i) => {
    const [at, out] = low[Math.floor(roll() * low.length)]!, r = 0.013 + 0.013 * roll() ** 2;
    if (at[1] > to) return;
    heap.within([at[0] + 0.03 * (roll() - 0.5), at[1] + 0.02 * (roll() - 0.5), at[2]], [Math.atan2(Math.hypot(out[0], out[2]), out[1]), Math.atan2(out[0], out[2]), 0]).turned({ color: ["#b9b2a2", "#9d998d", "#c7c0ad"][i % 3]!, under: "#5d5a50", of: "stone", rough: 0.9 }, [[r, -0.006], [r * 0.8, r * 0.5], [r * 0.42, r * 0.95], [r * 0.3, r * 0.7]], 0, 0, 0, 7);
  });
  heap.within([0, 0, 0]);
}
/** Weed that hangs down over it, in tufts; drawn with a stuff that sways. */
export function weed(heap: Heap, low: readonly (readonly [at: V3, out: V3])[], n: number, long: number, roll: () => number): void {
  const high = low.filter(([at, out]) => at[1] > 0.1 && out[1] < 0.75);
  if (high.length > 0) times(n, (i) => {
    const [at, out] = high[Math.floor(roll() * high.length)]!, side = Math.atan2(out[0], out[2]), down = min(at[1] + 0.06, long * (0.7 + 0.6 * roll())), color = ["#34503a", "#4a5c30", "#2c4c44"][i % 3]!;
    times(11, (k) => { const a = (k - 5) / 5, l = down * (0.35 + 0.85 * roll()), w = 0.008 + 0.009 * roll(), turns = 0.05 * (roll() - 0.5), shade = new THREE.Color(color).multiplyScalar(0.7 + 0.9 * roll()); heap.within(at, [0, side, 0]).sheet({ color: shade, under: "#0c1712", of: "cloth", rough: 0.4, thin: 0.2 }, 1, 5, (u, v): V3 => [a * 0.05 * (0.5 + 0.7 * v) + (u - 0.5) * w * (1.3 - v) + turns * v * v + 0.006 * sin(v * 8 + k * 2), 0.01 - l * v, 0.006 + 0.004 * (k % 3) + 0.03 * sin(min(1, v * 2.4) * PI * 0.5) + max(0, out[1]) * 0.12 * v], (_x, _y, _z, u, v) => [u * 0.03, v * l, v * 0.5]); });
  });
  heap.within([0, 0, 0]);
}

/** Where something comes up through the water: its middle, how far it reaches there along and across, and how it is turned. */
export type Stands = { readonly at: readonly [x: number, z: number]; readonly wide: number; readonly deep: number; readonly turn?: number; /** How much white there is, 1 as round a rock. */ readonly much?: number };
/** The white water round them, that comes and goes with each swell. */
export function wash(l: Light, all: readonly Stands[], high = 0.012): THREE.Mesh {
  const g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], index: number[] = [], N = 40, R = 3;
  all.forEach(({ at: [x, z], wide, deep, turn = 0, much = 1 }, i) => {
    const from = at.length / 3, c = cos(turn), s = sin(turn);
    times(R + 1, (r) => times(N + 1, (k) => { const a = (k / N) * TAU, out = mix(-0.12, 0.42, r / R), px = (wide + out) * cos(a), pz = (deep + out) * sin(a); at.push(x + c * px + s * pz, high, z - s * px + c * pz); of.push(r / R, i * 7.3, much); }));
    times(R, (r) => times(N, (k) => { const a = from + r * (N + 1) + k, b = a + N + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }));
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("of", new THREE.Float32BufferAttribute(of, 3)); g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { clock: l.clock, lampAt: l.lamp, warmth: l.warm, power: l.power, moon: l.moon }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "attribute vec3 of; varying vec3 q, p; void main() { q = of; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform float clock, power; uniform vec3 lampAt, warmth, moon; varying vec3 q, p;
      float h1(vec2 a) { a = fract(a * vec2(.1031, .1030)); a += dot(a, a.yx + 33.33); return fract((a.x + a.y) * a.x); }
      float n2(vec2 a) { vec2 i = floor(a), f = fract(a); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
      void main() { float comes = .5 + .5 * sin(clock * .8 + q.y + p.x * .6), r = q.x; vec2 a = p.xz + .06 * vec2(sin(clock * .5 + p.z * 5.), cos(clock * .43 + p.x * 5.));
        float lace = 1. - abs(2. * n2(a * 9. + q.y) - 1.), fine = 1. - abs(2. * n2(a * 23. - clock * .12) - 1.), lips = smoothstep(.10, .0, abs(r - .28 - .42 * comes - .16 * (n2(a * 4.) - .5)));
        float white = max(smoothstep(.62, .95, lace * .6 + fine * .4 + .32 * (1. - r)) * (1. - smoothstep(.25, .3 + .6 * comes, r)), lips * smoothstep(.35, .8, fine + .3 * lace) * .8);
        vec3 to = lampAt - p; vec3 c = vec3(.26, .40, .50) + moon * .16 + warmth * power * 1.5 / (1. + dot(to, to) * .9);
        gl_FragColor = vec4(c / (1. + .3 * max(c.r, c.b)), white * q.z * smoothstep(0., .08, r) * (1. - smoothstep(.8, 1., r)) * .8);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 13;
  return m;
}

/** Its long waves: which way each goes, how long and how high it is. */
const WAVES = [[0.30, 0.95, 6.2, 0.20], [-0.52, 0.85, 3.9, 0.115], [0.86, 0.5, 2.7, 0.07], [0.1, 1, 1.55, 0.036], [-0.8, 0.6, 1.05, 0.02]] as const;
const HEAVES = /* glsl */ `
  // Where a point of it is, which way it faces there, and how near it is to breaking.
  vec3 heaves(vec2 q, out vec3 n, out float breaks) { vec3 p = vec3(q.x, 0., q.y); n = vec3(0., 1., 0.); breaks = 0.; float sets = .78 + .34 * sin(q.x * .23 + q.y * .31 - clock * .17) * sin(q.y * .19 - clock * .11);
    ${WAVES.map(([x, z, long, high]) => { const l = Math.hypot(x, z), k = TAU / long; return `{ vec2 d = vec2(${(x / l).toFixed(4)}, ${(z / l).toFixed(4)}); float f = ${k.toFixed(4)} * dot(d, q) - ${(Math.sqrt(3.2 * k)).toFixed(4)} * clock, a = ${high.toFixed(4)} * sets * rough, s = sin(f), c = cos(f);
      p += vec3(d.x * c * .9, s, d.y * c * .9) * a; n -= vec3(d.x * c, s * .9, d.y * c) * a * ${k.toFixed(4)}; breaks += a * ${k.toFixed(4)} * s; }`; }).join("\n")}
    return p; }`;
/** The open sea with a swell on it, in place of the flat water: white where it breaks and round what stands in it, with a road of light on it from the fire. From the eye out to where the sky begins. */
export function ocean({ near, light, maps, act, onFrame }: Making, eye: V3, stands: readonly (readonly [x: number, z: number, r: number])[], rough = 1): void {
  const night = nightOf(act), N = [150, 120] as const, at: number[] = [], index: number[] = [], hue = (c: string, k = 1) => new THREE.Color(c).multiplyScalar(k);
  for (let j = 0; j <= N[1]; j++) for (let i = 0; i <= N[0]; i++) { const d = 0.75 + 66 * (j / N[1]) ** 2.5, u = i / N[0]; at.push(eye[0] + mix(-0.78, 1.5, u) * (d + 0.6), 0, eye[2] - d); }
  for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) { const a = j * (N[0] + 1) + i, b = a + N[0] + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index);
  const rings = Array.from({ length: 4 }, () => new THREE.Vector4()), m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, lampAt: light.lamp, warmth: light.warm, power: light.power, moon: light.moon, moonWay: light.moonWay, ripples: { value: maps.ripples }, rough: { value: rough }, haze: { value: hue(night.haze) }, upper: { value: hue(night.upper) }, deep: { value: hue(night.deep) }, stand: { value: Array.from({ length: 8 }, (_, i) => new THREE.Vector3(...(stands[i] ?? [0, 0, 0]))) }, ring: { value: rings }, dark: { value: 0 } },
    vertexShader: `uniform float clock, rough; varying vec2 q; varying vec3 p; ${HEAVES} void main() { q = position.xz; vec3 n; float b; vec4 w = modelMatrix * vec4(heaves(q, n, b), 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float clock, rough, power, dark; uniform vec3 lampAt, warmth, moon, moonWay, haze, upper, deep, stand[8]; uniform vec4 ring[4]; uniform sampler2D ripples; varying vec2 q; varying vec3 p; ${HEAVES}
      void main() { vec3 n; float breaks; heaves(q, n, breaks); vec3 to = cameraPosition - p; float away = length(to); vec3 v = to / away;
        vec3 a = texture2D(ripples, q * vec2(.21, .33) + vec2(clock * .022, clock * .035)).rgb, b = texture2D(ripples, q * vec2(.52, .8) + vec2(-clock * .034, clock * .05)).rgb, s = texture2D(ripples, q * vec2(1.5, 2.2) + vec2(clock * .06, clock * .07)).rgb;
        float close = exp(-away * .10); vec2 lean = (a.rg - .5) * .75 + (b.rg - .5) * .55 + (s.rg - .5) * .55 * close; float rung = 0.;
        for (int i = 0; i < 4; i++) if (ring[i].w > 0.) { vec2 o = p.xz - ring[i].xy; float d = length(o), k = exp(-pow((d - ring[i].z) * 9., 2.)) * ring[i].w; lean += o / max(d, .01) * k * 1.1 * sin((d - ring[i].z) * 24.); rung += k; }
        n = normalize(normalize(n) + vec3(lean.x, 0., lean.y));
        vec3 r = reflect(-v, n); r.y = abs(r.y); float graze = pow(1. - max(0., dot(n, v)), 4.6);
        vec3 sky = mix(haze * .95, upper, smoothstep(0., .34, r.y)); sky = mix(sky, upper * .35, smoothstep(.3, .9, r.y));
        float top = smoothstep(-.12, .34, p.y);
        vec3 c = deep * .7 + vec3(.001, .007, .013) + haze * vec3(.5, .9, 1.) * (.008 + .10 * top * top * top) + sky * vec3(.7, .92, 1.) * (.02 + .30 * graze);
        // The moon on the backs that lean to it.
        c += moon * pow(max(0., dot(r, moonWay)), 34.) * .30;
        vec3 fire = lampAt; fire.y *= .52; vec3 l = normalize(fire - p); float glint = max(0., dot(r, l)), much = smoothstep(.90, .995, glint + .05 * (s.b - .5)), road = much * smoothstep(.60 - .14 * much, .66 - .08 * much, s.b * .5 + b.b * .5);
        c = mix(c, warmth * mix(vec3(.80, .62, .35), vec3(1.2, 1.35, 1.3), smoothstep(.35, 1., road)), min(1., power) * road * .95 / (1. + away * .015)) + warmth * power * .022 * pow(glint, 9.);
        // White: on what breaks, drawn out behind it, and round what the sea runs against.
        float lace = 1. - abs(2. * b.b - 1.), fine = 1. - abs(2. * s.b - 1.), crest = smoothstep(.40, .74, breaks / rough + .55 * (a.b - .5) + .10 * (fine - .5)), foam = crest * smoothstep(.48, .86, fine * .55 + lace * .45 + .30 * crest) + .26 * smoothstep(.16, .44, breaks / rough) * smoothstep(.86, .98, lace * .6 + fine * .4);
        for (int i = 0; i < 8; i++) if (stand[i].z > 0.) { vec2 o = (p.xz - stand[i].xy) / stand[i].z; o.y *= o.y > 0. ? .55 : 1.; float d = length(o) + .5 * (b.b - .5); foam = max(foam, smoothstep(2.1 + .5 * sin(clock * 1.1 + float(i)), 1.0, d) * smoothstep(.48, .86, fine * .6 + lace * .4 + .42 * smoothstep(1.5, .9, d))); }
        foam = clamp(foam + rung * smoothstep(.42, .80, fine * .6 + lace * .4), 0., 1.);
        vec3 white = haze * .40 + vec3(.13, .21, .28) + moon * (.08 + .30 * max(0., dot(n, moonWay))) + warmth * power * (.10 + .8 * pow(max(0., dot(n, normalize(lampAt - p))), 2.)) * smoothstep(.55, .95, glint);
        c = mix(c, white, foam * .85 * exp(-away * .018));
        c = mix(c, haze * .95, smoothstep(7., 58., away) * .92 + .08 * smoothstep(40., 62., away));
        c *= 1. - .86 * dark; gl_FragColor = vec4(c / (1. + .22 * max(c.r, max(c.g, c.b))), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  near.add(m);
  onFrame(({ rings: now, dark }) => { rings.forEach((o, i) => { const k = now[i]; o.set(k?.x ?? 0, k?.z ?? 0, k?.r ?? 0, k?.power ?? 0); }); m.material.uniforms["dark"]!.value = dark; });
}
