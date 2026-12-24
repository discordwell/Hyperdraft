// The Gap in the Wall: the harbour's wall has fallen in, and the sea comes through it white, with the moon low behind.
// Pip stands on what fell, before the stones that still stand.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, abs, max, min, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { ridges } from "./cove-things.ts";
import type { Making, Scene } from "./scene.ts";

/** The wall: how high a course is and how many there are, how thick it all is; and where it is broken off on each side of the gap, course by course from the water up. */
const COURSE = 0.3, THICK = 1.05;
const LEFT = [-0.5, -0.46, -0.58, -0.56, -0.74, -0.86, -0.84, -1.12], RIGHT = [0.5, 0.56, 0.52, 0.68, 0.72, 0.92, 0.9, 1.16];
const TOP = LEFT.length * COURSE;
/** Where the sea comes over what is left of the wall, and how high; where it is down. */
const LIP = { z: -0.55, y: 0.34 }, FOOT = 1.5;

const stone: Stuff = { color: "#76808f", under: "#3a4150", of: "stone", rough: 0.86 };
const TONES = ["#76808f", "#6a7484", "#828a94", "#6f7b86", "#7d7f8a", "#646f80"] as const;

/** A hewn stone, its edges worn; `broke`: which end of it has broken off, -1 the left. */
export function hewn(heap: Heap, at: V3, [w, h, d]: V3, seed: number, tint: string, broke: -1 | 0 | 1 = 0, turn: V3 = [0, 0, 0], cuts: V3 = [6, 5, 4]): void {
  const g = new THREE.BoxGeometry(1, 1, 1, ...cuts), p = g.getAttribute("position"), r = 0.035;
  times(p.count, (i) => {
    let x = p.getX(i) * w, y = p.getY(i) * h, z = p.getZ(i) * d;
    const cx = max(-w / 2 + r, min(w / 2 - r, x)), cy = max(-h / 2 + r, min(h / 2 - r, y)), cz = max(-d / 2 + r, min(d / 2 - r, z)), ox = x - cx, oy = y - cy, oz = z - cz, away = Math.hypot(ox, oy, oz) || 1;
    [x, y, z] = [cx + (ox / away) * r, cy + (oy / away) * r, cz + (oz / away) * r];
    const n = 0.012 * sin(x * 9 + seed * 3.1) * sin(y * 13 + seed * 1.7) + 0.009 * sin(z * 15 + seed * 5 + x * 6);
    const end = broke === 0 ? 0 : ramp((x * broke) / w, 0.12, 0.5);
    x -= broke * end * (0.05 + 0.09 * abs(sin(y * 11 + seed * 2.3 + z * 5)) + 0.06 * sin(z * 9 + seed * 4));
    y += end * 0.03 * sin(z * 8 + seed * 6);
    p.setXYZ(i, x + n * 0.6, y + n, z + n * 1.3);
  });
  g.computeVertexNormals();
  heap.within(at, turn).add(g, { ...stone, color: tint }, (x, y, z) => [x + seed * 1.7, y + seed * 0.9, z + seed]);
}

/** One side of the wall, course over course, from the gap outward to `out`. */
function wall(side: -1 | 1, out: number, low: number, high: number) {
  return ({ put, roll }: Making): void => {
    const heap = new Heap(), edge = side < 0 ? LEFT : RIGHT;
    for (let c = low; c < high; c++) for (const layer of [0, 1]) {
      let x = edge[c]! + side * (layer === 0 ? 0.02 : -0.14 + 0.2 * roll()), first = true;
      while (x * side < out) {
        // Under the boards nothing is seen of the back of it.
        if (layer === 1 && x * side > 1.9) break;
        const w = 0.42 + 0.42 * roll(), wet = c === 0 ? 0.5 : c === 1 ? 0.72 : 1, tint = new THREE.Color(TONES[Math.floor(roll() * TONES.length)]!).multiplyScalar(wet * (0.86 + 0.24 * roll()));
        if (c < 2) tint.lerp(new THREE.Color("#33473a"), 0.45);
        hewn(heap, [x + (side * w) / 2, (c + 0.5) * COURSE - 0.02, -THICK * (0.25 + 0.5 * layer) + 0.02 * (roll() - 0.5)], [w - 0.012, COURSE - 0.012, THICK / 2 - 0.01], c * 7.3 + x * 3.1 + layer, `#${tint.getHexString()}`, first ? (side < 0 ? 1 : -1) : 0, [0, 0, 0], first ? [6, 5, 4] : layer === 0 && x * side < 2.6 ? [5, 3, 2] : [3, 2, 1]);
        first = false;
        x += side * w;
      }
    }
    // Between the stones it is filled up, and dark.
    heap.within([0, 0, 0]);
    for (let c = low; c < high; c++) { const from = max(edge[c]! * side, edge[min(edge.length - 1, c + 1)]! * side) + 0.24; heap.add(new THREE.BoxGeometry(out - from, COURSE, THICK - 0.12).translate(side * (from + out) / 2, (c + 0.5) * COURSE, -THICK / 2), { color: "#1a1d25", of: "stone", rough: 1 }); }
    // What it would throw its shadow on is behind it.
    put(heap, { casts: false });
  };
}
/** The stones it is capped with, standing out over it; the last ones have gone down with the rest. */
function cap({ put, roll }: Making): void {
  const heap = new Heap();
  for (const [side, from, to] of [[-1, 1.3, 3.6], [1, 1.36, 8.3]] as const) for (let x = from; x < to;) { const w = 0.62 + 0.3 * roll(); hewn(heap, [side * (x + w / 2), TOP + 0.05, -THICK / 2], [w - 0.015, 0.13, THICK + 0.16], x * 5 + side, "#8b949f", x === from ? (side < 0 ? 1 : -1) : 0, [0, 0, x === from ? side * -0.03 : 0], x === from ? [6, 3, 4] : [4, 2, 2]); x += w; }
  put(heap);
}

/** What fell: great stones on one another, each side of the way the sea takes; Pip has the highest of them. */
const FELL: readonly (readonly [at: V3, size: V3, turn: V3])[] = [
  [[-1.24, 0.2, 1.2], [0.98, 0.42, 0.72], [0.06, 0.2, -0.05]], [[-1.95, 0.06, 1.42], [0.8, 0.36, 0.6], [0.1, -0.35, 0.12]], [[-0.84, 0.02, 1.44], [0.62, 0.32, 0.5], [0.2, 0.7, -0.2]],
  [[-1.0, 0.1, 0.62], [0.6, 0.34, 0.5], [-0.15, 0.4, 0.22]], [[-0.62, 0.02, 0.4], [0.46, 0.3, 0.42], [0.3, 0.9, 0.12]], [[-1.7, 0.12, 0.5], [0.7, 0.36, 0.5], [0, -0.2, 0.04]],
  [[0.72, 0.06, 0.52], [0.6, 0.34, 0.46], [0.14, -0.5, 0.16]], [[1.12, 0.08, 0.86], [0.72, 0.36, 0.54], [-0.1, 0.3, -0.14]], [[1.75, 0.04, 0.6], [0.66, 0.34, 0.5], [0.08, -0.3, 0.1]], [[1.5, 0.02, 1.5], [0.6, 0.34, 0.5], [0.2, 0.8, 0.12]],
  [[0.12, 0.05, -0.2], [0.5, 0.3, 0.4], [0.2, 0.5, -0.1]], [[-0.24, 0.02, 0.0], [0.42, 0.28, 0.4], [0.1, -0.7, 0.2]],
];
function fallen({ put, roll }: Making): void {
  const heap = new Heap();
  FELL.forEach(([at, size, turn], i) => { const wet = i === 0 ? 0.85 : 0.5 + 0.1 * roll(), c = new THREE.Color(TONES[i % TONES.length]!).multiplyScalar(wet); hewn(heap, at, size, i * 3.7 + 1, `#${c.getHexString()}`, i % 3 === 0 ? 1 : i % 3 === 1 ? -1 : 0, turn); });
  heap.within([0, 0, 0]);
  times(26, (i) => { const a = roll() * PI * 2, r = 0.05 + 0.08 * roll(), side = i % 2 ? 1 : -1; heap.stone({ ...stone, color: TONES[i % TONES.length]! }, [side * (0.7 + 1.5 * roll()), 0.02, 0.3 + 1.4 * roll() + 0.1 * sin(a)], r * 1.3, r, r, i + 2, 1); });
  put(heap);
}

/** The sea on its way through: a dark slide over the lip, that breaks white as it comes down and goes out over the harbour's water. */
function race({ near, light, onFrame, maps }: Making): void {
  const g = new THREE.PlaneGeometry(1, 1, 44, 72), water = new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, power: light.power, warmth: light.warm, moon: light.moon, clock: light.clock, ripples: { value: maps.ripples }, stood: { value: new THREE.Vector3(0, 0, 0) } },
    transparent: true, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float clock; uniform vec3 stood; uniform sampler2D ripples; varying vec2 at; varying vec3 p;
      vec3 lies(vec2 q) {
        float z = mix(-1.5, 2.9, q.y), k = q.x * 2. - 1., x = k * (mix(.60, 1.02, smoothstep(-.4, 1.2, z)) + .75 * smoothstep(1.0, 2.7, z)) + .08 * smoothstep(0., 2., z);
        float falls = smoothstep(${LIP.z.toFixed(2)}, ${FOOT.toFixed(2)}, z), rush = smoothstep(-.8, .1, z) * (1. - smoothstep(1.3, 2.5, z));
        float y = mix(${LIP.y.toFixed(2)}, .012, falls) * (1. - .30 * k * k) - .05 * exp(-pow((z - .35) * 3., 2.));
        // What it heaps up stands where it is; what is small runs down with it.
        float big = texture2D(ripples, vec2(k * .16 + .3, z * .20 - clock * .035)).b, small = texture2D(ripples, vec2(k * .5, z * .42 - clock * .30)).b;
        y += rush * (.17 * (big - .5) + .10 * (small - .5));
        vec2 o = vec2(x, z) - stood.xy; float d = length(o * vec2(1., .8)); y += stood.z * (.15 * exp(-pow((d - .27) * 7., 2.)) * smoothstep(.35, -.3, o.y) - .16 * exp(-d * d * 22.));
        return vec3(x, y, z);
      }
      void main() { at = vec2(uv.x * 2. - 1., 1. - uv.y); vec4 w = modelMatrix * vec4(lies(vec2(uv.x, 1. - uv.y)), 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 lampAt, warmth, moon, stood; uniform float power, clock; uniform sampler2D ripples; varying vec2 at; varying vec3 p;
      vec3 rip(float x, float y) { return texture2D(ripples, vec2(x, y)).rgb; }
      void main() {
        float k = at.x, z = p.z, down = smoothstep(-.62, .35, z), foot = smoothstep(.55, 1.25, z), t = clock * .5;
        vec2 bend = (rip(k * .35, z * .3 - clock * .10).rg - .5) * vec2(.10, .16), q = vec2(k * (1. + .35 * foot) + bend.x, z + bend.y);
        // The way it goes is drawn out in it: long threads on the slide, lace where it lies down again.
        vec3 one = rip(q.x * .9, q.y * .15 - t * .33), two = rip(q.x * 2.3 + .4, q.y * .34 - t * .62), three = rip(q.x * 5.2 + .1, q.y * .85 - t * 1.25), slow = rip(p.x * .55 + .2, z * .55 - t * .16), fine = rip(p.x * 1.5, z * 1.5 - t * .25);
        float threads = one.b * .30 + two.b * .38 + three.b * .32, sides = smoothstep(.40, 1., abs(k + bend.x));
        float lace = pow(max(0., 1. - 3.4 * abs(slow.b * .55 + fine.b * .45 - .5)), 2.5) * smoothstep(.25, .6, one.b + .2);
        float white = smoothstep(.62 - .22 * down - .10 * sides * down, .84 - .20 * down, threads), rough = foot * (1. - smoothstep(1.35, 2.1, z));
        white = mix(white, max(white * (1. - .7 * foot), max(lace, rough * smoothstep(.32, .58, fine.b * .5 + two.b * .5))), foot);
        vec2 o = p.xz - stood.xy; white = max(white, stood.z * smoothstep(.55, .2, length(o)) * (.6 + .5 * two.b));
        vec3 n = normalize(cross(dFdx(p), dFdy(p))); if (n.y < 0.) n = -n;
        vec2 small = (two.rg - .5) * .30 + (three.rg - .5) * .22 + (fine.rg - .5) * .3 * foot; n = normalize(n + vec3(small.x, 0., small.y));
        vec3 v = normalize(cameraPosition - p), to = lampAt - p, back = normalize(vec3(.12, .30, -1.)); float d2 = dot(to, to), lamp = power * 2.4 / (1. + d2 * 1.5); to = normalize(to);
        float gone = smoothstep(1.35, 2.75, z + .8 * (slow.b - .5) + .35 * abs(k)), mirror = pow(1. - max(0., dot(n, v)), 4.), shine = pow(max(0., dot(reflect(-v, n), back)), 40.);
        vec3 body = vec3(.006, .032, .048) + vec3(.03, .16, .18) * (1. - down) + vec3(.05, .14, .19) * mirror + moon * shine * .7 + warmth * lamp * (.04 + .6 * pow(max(0., dot(reflect(-v, n), to)), 30.));
        // White water has light in it from all sides: the moon's from behind, and the lantern's where that is near.
        vec3 foam = vec3(.34, .52, .62) * (.52 + .40 * (1. - down) + .30 * three.b) + warmth * lamp * (.45 + .55 * max(0., dot(n, to)));
        vec3 c = mix(body, foam, clamp(white, 0., 1.) * (1. - .35 * foot));
        c = c / (1. + .35 * max(c.r, max(c.g, c.b)));
        float side = smoothstep(1., .78, abs(k) + .25 * (one.b - .5) + .12 * (three.b - .5));
        gl_FragColor = vec4(c, side * smoothstep(-1.5, -1.15, z) * mix(1., clamp(white, 0., 1.), smoothstep(.7, 1.4, z)) * (1. - gone));
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(g, water);
  m.frustumCulled = false;
  m.renderOrder = 12;
  near.add(m);
  onFrame(({ did }) => { water.uniforms["stood"]!.value.set(0, -0.12, did("stand", 300, 620)); });
}

/** The stone he carries off, from beside the water: he has it against his coat. */
const TAKEN: V3 = [-0.52, 0.2, 1.62];
function taken({ far, stuff, onFrame }: Making): void {
  const heap = new Heap();
  hewn(heap, [0, 0, 0], [0.29, 0.19, 0.2], 4.2, "#b9c3cc", 1);
  const m = heap.mesh(stuff()), at = new THREE.Vector3(), rests = new THREE.Vector3(...TAKEN);
  far.add(m);
  onFrame(({ did, pip }) => {
    const up = did("stone", 330, 520);
    m.position.lerpVectors(rests, at.set(pip.x - 0.01, pip.y - 0.16, pip.z + 0.19), up);
    m.rotation.set(0.1 * (1 - up), 0.5 - 0.5 * up, 0.12 - 0.2 * up);
  });
}

/** What the water throws up where it comes down on the stones: drops, each thrown again and again. */
function spray({ near, light, onFrame }: Making): void {
  const N = 150, g = new THREE.BufferGeometry(), seeds = new Float32Array(N * 3);
  times(N, (i) => seeds.set([(i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.56984) % 1], i * 3));
  g.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, power: light.power, warmth: light.warm, clock: light.clock, high: { value: 900 }, stood: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `uniform vec3 lampAt; uniform float clock, high, stood, power; varying float lit, near;
      void main() { vec3 q = position; float t = fract(clock * (.55 + .5 * q.z) + q.x * 7.), side = q.y < .5 ? -1. : 1., z = mix(-.2, 1.5, q.x), foot = mix(.26, .03, smoothstep(-.4, 1.2, z));
        vec3 p = vec3(side * mix(.25, .75, fract(q.y * 2.)) * (1. + .3 * z), foot, z), v = vec3(side * .16 * q.z, 1.0 + .75 * q.z, .30 + .3 * q.y);
        if (q.z < stood * .45) { p = vec3(side * .22, .22, -.28); v = vec3(side * (.5 + q.x), .8 + 1.1 * q.y, .1 + .5 * q.x); }
        p += v * t * .55; p.y -= 1.55 * t * t * .55; lit = (1. - t) * smoothstep(0., .1, t) * step(0., p.y); vec3 to = lampAt - p; near = power * 1.6 / (1. + dot(to, to) * 1.8);
        vec4 e = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = high * (.010 + .016 * fract(q.z * 13.)) / -e.z; }`,
    fragmentShader: /* glsl */ `uniform vec3 warmth; varying float lit, near; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.42, .60, .70) + warmth * near, lit * .75 * smoothstep(1., .2, r));
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { m.material.uniforms["high"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 45;
  near.add(m);
  onFrame(({ did }) => { m.material.uniforms["stood"]!.value = did("stand", 300, 620); });
}

/** Weed in tufts from between the lower stones, where the tide comes to. */
function weed({ near, stuff, roll }: Making): void {
  const heap = new Heap();
  times(26, (i) => {
    const side = i % 3 === 0 ? 1 : -1, x = side * (0.66 + 2.0 * roll() ** 1.4), y = COURSE * (1 + (i % 4 === 0 ? 1 : 0)) + 0.02, long = 0.13 + 0.17 * roll(), wide = 0.05 + 0.08 * roll(), color = ["#22382a", "#2b3d25", "#1d3530"][i % 3]!;
    times(9, (n) => { const a = (n - 4) / 4, down = long * (1 - 0.45 * a * a) * (0.75 + 0.5 * roll()), w = 0.016 + 0.012 * roll(); heap.sheet({ color, under: "#0c1712", of: "cloth", rough: 0.5, thin: 0.25 }, 1, 6, (u, v): V3 => [x + a * wide * (0.6 + 0.5 * v) + (u - 0.5) * w * (1.1 - v) + 0.01 * sin(v * 6 + n * 2 + i), y - down * v, 0.015 + 0.028 * sin(min(1, v * 3) * PI * 0.5) + 0.006 * (n % 3)], (_x, _y, _z, u, v) => [u * 0.03, v * down, v * 0.6]); });
  });
  near.add(heap.mesh(stuff({ sways: true }), false));
}

/** The rings he leaves on the water, swimming. */
function wake({ onFrame }: Making): void {
  onFrame(({ since, pip, rings }) => {
    const ms = since("swim");
    for (const from of [420, 700, 980]) if (ms > from && ms < from + 1100) { const u = (ms - from) / 1100, z = from === 420 ? -1.5 : pip.z + 0.4 + 2.4 * u; rings.push({ x: 0.05, z, r: 0.25 + 1.2 * u, power: 1.3 * (1 - u) }); }
  });
}

/** An old mooring ring, and what is left of its chain. */
function ring({ put, far, stuff, onFrame }: Making): void {
  const iron: Stuff = { color: "#4d4244", rough: 0.5, metal: 0.7 }, held = new Heap(), hung = new Heap(), at: V3 = [-1.72, 1.78, 0.05];
  held.add(new THREE.BoxGeometry(0.13, 0.13, 0.05).translate(...at), iron);
  put(held);
  hung.add(new THREE.TorusGeometry(0.105, 0.017, 8, 28).translate(0, -0.1, 0.03), iron);
  times(9, (i) => hung.within([0, -0.235 - i * 0.068, 0.035], [0, (i % 2) * (PI / 2) + 0.3, 0]).add(new THREE.TorusGeometry(0.03, 0.0095, 6, 14).scale(0.8, 1.35, 1), iron));
  const m = hung.mesh(stuff());
  m.position.set(...at);
  far.add(m);
  onFrame(({ time }) => { m.rotation.z = 0.05 * sin(time * 1.13) + 0.02 * sin(time * 2.3); m.rotation.x = 0.03 * sin(time * 0.9 + 1); });
}

const hills = ({ far, light, roll }: Making): void => ridges({ far, light, roll }, [[-60, 3.6, "#2d5663", -40, 40], [-74, 5.2, "#2a5060", -30, 60]]);

/** As in the painting, but the lantern held out to us as well, so that it is he who is lit by it. */
const RAISED: Pose = { ...POSES.lifts, arm: [0.86, 0.52, 0.52] };
/** With his back to us, and the lantern up beside him, where the stones have it. */
const HELD: Pose = { ...POSES.turns, arm: [-0.94, 0.62, 0.24], wings: [0.75, 0.6, 0.2], legs: [[0.16, 0.16], [-0.12, 0.16]] };
/** To his chest in it: the lantern over the water, his wings laid up. */
const SWIMS: Pose = { ...POSES.sails, arm: [0.7, 0.72, 0.1], hand: [-0.95, 0.1, 0.1], wings: [0.8, 0.5, 0.5], lean: [0.3, 0] };

export const gap = (): Scene => ({
  eye: { at: [0.05, 1.2, 4.7], to: [0, 1.2, 0], up: -0.1, upright: true },
  moon: { at: [0.06, 0.42, 0.42], way: [0.28, 0.42, -0.86], color: "#cfe3f2", shine: 0.7 },
  over: "#5f93d8", under: "#122038", dim: 0.8,
  skies: { cloud: [0.5, 0.86], swell: 0.035 },
  lamp: { power: 0.62, spill: [3.6, 0.5] },
  pip: { at: [-0.98, 0.41, 1.16], tall: 0.72, as: RAISED, look: [40, 8] },
  marks: { gives: [-0.3, 0.05, 1.5], from: [0.1, 0.3, 0.6] },
  answers: {
    stand: [{ from: 0, ms: 460, to: { at: [-0.04, 0.16, -0.1], look: [212, 6], as: HELD }, over: 0.35 }],
    stone: [{ from: 0, ms: 340, to: { at: [-0.62, 0.36, 1.5], as: "reaches", look: [62, -14] }, over: 0.12 }, { from: 430, ms: 620, to: { at: [-1.02, 0.86, 1.3], as: "sails", look: [30, 4], beats: 1 } }],
    swim: [{ from: 0, ms: 420, to: { at: [0.02, -0.02, -1.5], as: SWIMS, look: [160, 0] }, over: 0.5 }, { from: 420, ms: 1100, to: { at: [0.16, -0.36, -6.5] } }],
  },
  pieces: [wall(-1, 3.5, 0, 4), wall(-1, 3.5, 4, 8), wall(1, 8.2, 0, 4), wall(1, 8.2, 4, 8), cap, fallen, race, taken, spray, weed, ring, wake, hills, ({ mist }) => { mist([0, 0.7, -3], 7, 1.6, "#4f8a9c", 0.35); }],
});
