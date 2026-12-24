// Slack Water: the sea has stopped. A wave stands as it curled and will not fall, its drops hang over it, a gull and a
// fish hang where they were, and the water is a glass with the night in it. Only Pip and his light still move.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, TAU, abs, clamp, cos, exp, floor, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Light, Stuff } from "./cove-stuff.ts";
import { boat } from "./cove-things.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** When the tide turns, `wait` has all of it go on: 0 still, 1 as any sea. */
const turned = ({ did }: Pick<Now, "did">): number => did("wait", 520, 1500);

/** The boat's middle, and how large she is. */
const HERS: V3 = [0.4, 0.11, -0.5], SIZE = 0.6;

// ---- The wave.
/** Its line, from the back of it over the top to its lip and down inside to its foot: across, and up, at its full height. */
const LINE: readonly (readonly [number, number])[] = [[-3.4, -0.06], [-2.7, 0.12], [-2.0, 0.62], [-1.42, 1.28], [-0.86, 1.72], [-0.28, 1.88], [0.24, 1.78], [0.6, 1.5], [0.76, 1.16], [0.70, 1.02], [0.54, 1.18], [0.26, 1.4], [-0.12, 1.42], [-0.44, 1.2], [-0.66, 0.84], [-0.68, 0.46], [-0.58, 0.16], [-0.44, -0.06], [-0.3, -0.24]];
/** Where the lip is in it, in shares of its way. */
const LIP = 8.4 / 18;
/** A point of it: `u` along its crest, from us (0) away (1), and `v` along its line. It comes round from the left, and is lower the further off. */
function waveAt(line: THREE.CatmullRomCurve3, u: number, v: number, into: THREE.Vector3): THREE.Vector3 {
  line.getPoint(v, into);
  const near = 1 - u, high = 0.3 + 0.82 * sin(min(1, near * 1.15 + 0.08) * PI * 0.62) ** 1.2, curls = ramp(near, 0.05, 0.55), lip = exp(-(((v - LIP) / 0.09) ** 2));
  // Where it has not broken yet its lip still stands up.
  const x = into.x * mix(0.8, 1, curls) - lip * (1 - curls) * 0.7, y = into.y * high + lip * (1 - curls) * 0.25 * high;
  const wild = lip * (0.06 * sin(u * 41) + 0.045 * sin(u * 83 + 1)) * curls, turn = mix(0.42, -0.5, u);
  const px = x * high + wild, far = mix(1.7, -4.6, u);
  return into.set(-1.72 - 0.55 * u * u + 0.25 * sin(u * 5) + px * cos(turn), y + wild * 0.6, far + px * sin(turn));
}
function wave({ far, light, maps, onFrame }: Making): void {
  const line = new THREE.CatmullRomCurve3(LINE.map(([x, y]) => new THREE.Vector3(x, y, 0))), U = 60, V = 84, g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], index: number[] = [], p = new THREE.Vector3();
  for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { waveAt(line, i / U, j / V, p); at.push(p.x, p.y, p.z); of.push(i / U, j / V); }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(of, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const glass = new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, power: light.power, warmth: light.warm, moon: light.moon, moonWay: light.moonWay, clock: light.clock, ripples: { value: maps.ripples }, clouds: { value: maps.clouds }, goes: { value: 0 } },
    side: THREE.DoubleSide, transparent: true,
    vertexShader: /* glsl */ `uniform float goes, clock; varying vec2 of; varying vec3 p, n;
      void main() { of = uv; vec3 q = position; float over = smoothstep(.18, .47, uv.y) * (1. - smoothstep(.47, .8, uv.y));
        // As the tide turns it comes down, its lip first.
        q.y *= 1. - goes * mix(.55, .95, over); q.x += goes * (.5 + .9 * over); vec4 w = modelMatrix * vec4(q, 1.); p = w.xyz; n = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `uniform vec3 lampAt, warmth, moon, moonWay; uniform float power, clock, goes; uniform sampler2D ripples, clouds; varying vec2 of; varying vec3 p, n;
      void main() {
        float lip = ${LIP.toFixed(4)}, along = of.x, down = of.y, run = goes * clock * .8, away = abs(down - lip);
        // The long threads it was drawn into as it rose, finer toward the lip.
        vec3 a = texture2D(ripples, vec2(along * 5.5 + .1 * sin(down * 9.), down * .7 - run * .4)).rgb, b = texture2D(ripples, vec2(along * 13., down * 1.3 - run)).rgb, c = texture2D(ripples, vec2(along * 27., down * 2.6 - run)).rgb;
        vec3 v = normalize(cameraPosition - p), m = normalize(n); if (dot(m, v) < 0.) m = -m;
        vec2 rough_ = (a.rg - .5) * .55 + (b.rg - .5) * .5 + (c.rg - .5) * .3; m = normalize(m + vec3(rough_.x, rough_.y * .5, rough_.x * .4) * .42);
        vec3 to = lampAt - p; float d2 = dot(to, to); to = normalize(to);
        float face = dot(m, v), rim = pow(1. - max(face, 0.), 4.5), thin = exp(-away * away * 46.) * .9 + .12 + .25 * smoothstep(.5, .95, down) * (1. - smoothstep(.93, 1., down)), lamp = power * 5.2 / (1. + d2 * .55);
        // Water has the light that goes through it: green where it is thin, and near to black where it is deep.
        float through = pow(max(0., dot(-v, to)), 3.) * .8 + .35 * max(0., -dot(m, to)) + .25, thread = b.b * .6 + c.b * .4, fine = thread * thread * (3. - 2. * thread);
        vec3 c0 = vec3(.0035, .006, .022) + vec3(.004, .014, .030) * thin * (.4 + fine);
        c0 += vec3(.10, .34, .24) * lamp * thin * through * (.12 + .75 * fine) * .34 + warmth * lamp * lamp * thin * thin * through * (.2 + fine) * .22;
        c0 += warmth * lamp * (.004 + .42 * pow(max(0., dot(reflect(-v, m), to)), 60.));
        float back = max(0., dot(normalize(moonWay), -v));
        c0 += moon * (rim * .03 + thin * .10 * pow(back, 6.) * fine + pow(max(0., dot(reflect(-v, m), normalize(moonWay))), 120.) * .32);
        c0 += vec3(.030, .022, .070) * rim * (.5 + fine);
        // White along the lip, and in lace where it was thrown up the face of it.
        float lace = texture2D(clouds, vec2(along * 3.1, down * 2.4 - run * .2)).r * .6 + c.b * .4, foam = smoothstep(.026, .0, away + .10 * (lace - .5)) + .55 * smoothstep(.66, .84, lace) * smoothstep(.10, .015, away) + .4 * smoothstep(.93, .99, down + .2 * (lace - .5)) * smoothstep(.6, .78, lace);
        foam += goes * smoothstep(.42, .7, lace);
        foam = clamp(foam, 0., 1.);
        vec3 white = vec3(.10, .09, .19) * (.3 + .9 * lace) + moon * .12 * (.3 + back) + warmth * lamp * (.16 + .34 * max(0., dot(m, to)));
        c0 = mix(c0, white, foam * .86);
        c0 /= 1. + .35 * max(c0.r, max(c0.g, c0.b));
        float alpha = mix(.97, .55, clamp(thin * (1. - rim), 0., 1.)) * smoothstep(0., .05, down) * smoothstep(1., .955, down + .03 * lace) * smoothstep(1., .9, along);
        gl_FragColor = vec4(c0, max(alpha, foam * smoothstep(1., .97, down)) * (1. - .85 * smoothstep(.75, 1., goes)));
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(g, glass);
  m.frustumCulled = false;
  m.renderOrder = 24;
  far.add(m);
  onFrame((now) => { glass.uniforms["goes"]!.value = turned(now); });
}

/** What the wave threw, and the fish and the gull: drops that hang in the air, each with the lantern and the moon in it. */
function drops({ near, light, roll, onFrame }: Making): void {
  const line = new THREE.CatmullRomCurve3(LINE.map(([x, y]) => new THREE.Vector3(x, y, 0))), at: THREE.Matrix4[] = [], q = new THREE.Quaternion(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
  const drop = (x: number, y: number, z: number, r: number, vx: number, vy: number) => { way.set(vx, vy, 0.2 * (roll() - 0.5)); const long = 1 + 0.9 * min(1, way.length()); at.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.setFromUnitVectors(up, way.normalize()).clone(), new THREE.Vector3(r, r * long, r))); };
  times(190, () => { waveAt(line, 0.02 + 0.8 * roll() ** 1.4, LIP - 0.05 + 0.08 * roll(), p); const a = -0.5 + 1.7 * roll(), r = 0.95 * roll() ** 1.7; drop(p.x + r * cos(a), p.y + r * sin(a) * 0.75 + 0.03, p.z + 0.5 * (roll() - 0.5), 0.007 + 0.021 * roll() ** 3, cos(a), sin(a) - 0.4); });
  // The crown the fish came out of, and what fell from him; the drops off the gull's feet.
  times(34, (i) => { const a = (i / 34) * TAU, k = i % 2; drop(FISH[0] + 0.3 + (0.13 + 0.05 * k) * cos(a), 0.05 + (0.09 + 0.12 * k) * (0.7 + 0.5 * roll()), FISH[2] + (0.12 + 0.05 * k) * sin(a), 0.009 + 0.008 * roll(), 0.5 * cos(a), 0.7); });
  times(16, (i) => drop(FISH[0] + 0.22 + 0.06 * (roll() - 0.5), 0.2 + 0.36 * (i / 16) * (0.8 + 0.4 * roll()), FISH[2] + 0.05 * (roll() - 0.5), 0.007 + 0.011 * roll(), 0.1, 0.8));
  times(7, (i) => drop(GULL[0] + 0.06 + 0.03 * i * roll(), GULL[1] - 0.08 - 0.05 * i, GULL[2] + 0.06 * (roll() - 0.5), 0.005 + 0.006 * roll(), 0.1, 0.8));
  const g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, power: light.power, warmth: light.warm, moon: light.moon, moonWay: light.moonWay, clock: light.clock, goes: { value: 0 } }, transparent: true,
    vertexShader: /* glsl */ `uniform float goes; varying vec3 p, n; void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); w.y -= goes * (.3 + 3. * goes); p = w.xyz; n = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    // A drop has the night upside down in it, bright at its rim, and the light beyond it gathered on the side away from that.
    fragmentShader: /* glsl */ `uniform vec3 lampAt, warmth, moon, moonWay; uniform float power, goes; varying vec3 p, n; void main() { if (p.y < 0.) discard; vec3 v = normalize(cameraPosition - p), m = normalize(n), to = lampAt - p; float d2 = dot(to, to); to = normalize(to); float rim = pow(1. - max(0., dot(m, v)), 2.2), lamp = power * 3.4 / (1. + d2 * .4);
      vec3 c = vec3(.05, .035, .10) + vec3(.34, .26, .46) * rim + warmth * lamp * (.10 + 2.2 * pow(max(0., dot(reflect(-v, m), to)), 24.) + .9 * pow(max(0., dot(refract(-v, m, .75), to)), 6.)) + moon * (1.5 * pow(max(0., dot(reflect(-v, m), normalize(moonWay))), 18.) + .25 * rim);
      gl_FragColor = vec4(c / (1. + .3 * max(c.r, c.g)), (.45 + .55 * rim)); 
      #include <colorspace_fragment>
    }`,
  }), at.length);
  at.forEach((a, i) => m.setMatrixAt(i, a));
  m.frustumCulled = false;
  m.renderOrder = 26;
  near.add(m);
  onFrame((now) => { const k = turned(now); (m.material as THREE.ShaderMaterial).uniforms["goes"]!.value = k; m.visible = k < 0.9; });
}

// ---- Who hangs in the air.
const FISH: V3 = [1.62, 0.78, 0.3], GULL: V3 = [-0.78, 1.06, -0.3];
function fish({ far, stuff, onFrame }: Making): void {
  const heap = new Heap(), skin: Stuff = { color: "#8f8aa8", rough: 0.2, metal: 0.55 }, fin: Stuff = { color: "#6d5f86", under: "#3a2f50", of: "cloth", rough: 0.4, thin: 0.8 };
  // Bent as he leaps, from his nose at the left.
  const mid = (t: number): readonly [number, number] => [mix(-0.26, 0.24, t), 0.07 * sin(t * PI) - 0.03 * t], high = (t: number) => 0.082 * sin(min(1, t * 1.02 + 0.03) * PI) ** 0.75 * (1 - 0.35 * t) + 0.012;
  heap.sheet(skin, 18, 26, (u, v): V3 => { const a = u * TAU, [x, y] = mid(v), h = high(v) * (v === 0 ? 0.1 : 1); return [x, y + h * cos(a), 0.46 * h * sin(a)]; }, undefined, true, (u, v) => { const back = 0.5 + 0.5 * cos(u * TAU), c = new THREE.Color("#d9cfe0").lerp(new THREE.Color("#34405f"), ramp(back, 0.35, 0.75)); if (sin(v * 74 + (floor(u * 18) % 2) * PI) > 0.4 && v > 0.22) c.multiplyScalar(0.86); return c; });
  heap.sheet(fin, 8, 10, (u, v): V3 => { const s = u * 2 - 1; return [0.23 + 0.17 * v * (0.65 + 0.5 * abs(s)), -0.03 + s * 0.15 * v + 0.01, 0.012 * sin(v * 5 + u * 9)]; }, (_x, _y, _z, u, v) => [v * 0.3, u, 0]);
  heap.sheet(fin, 10, 6, (u, v): V3 => [mix(-0.07, 0.11, u) + 0.05 * v, 0.055 + high(mix(0.38, 0.74, u)) + 0.075 * v * sin(u * PI * 0.8 + 0.35) + 0.01, 0.006 * sin(u * 30)], (_x, _y, _z, u, v) => [v * 0.2, u, 0]);
  for (const s of [-1, 1]) { heap.sheet(fin, 6, 6, (u, v): V3 => [-0.11 + 0.1 * v + 0.035 * u, 0.0 - 0.07 * v - 0.03 * u, s * (0.035 + 0.06 * v)], (_x, _y, _z, u, v) => [v * 0.2, u, 0]); heap.ball({ color: "#f3e6c2", rough: 0.15 }, [-0.2, 0.052, s * 0.026], 0.013, 0.013, 0.007, 10); heap.ball({ color: "#0c0a14", rough: 0.1 }, [-0.202, 0.052, s * 0.031], 0.007, 0.007, 0.005, 8); }
  const m = heap.mesh(stuff(), false);
  m.position.set(...FISH);
  m.rotation.set(0.1, 0.35, 0.42);
  m.scale.setScalar(1.15);
  far.add(m);
  onFrame((now) => { const k = turned(now); m.position.set(FISH[0] - 0.55 * k, FISH[1] + 0.1 * sin(k * PI) - 1.3 * k * k, FISH[2]); m.rotation.z = 0.42 + 1.7 * k; m.visible = m.position.y > -0.4; });
}
/** Gulls, each held in the beat it was in: how far its wings are up. */
const FLOCK: readonly (readonly [at: V3, size: number, turn: number, up: number, bank: number])[] = [[[-0.36, 2.02, -2.2], 1.0, 0.5, 0.5, 0.12], [[1.72, 1.98, -1.8], 0.95, -0.7, -0.35, -0.2], [[2.3, 1.62, -4.4], 0.9, -0.4, 0.75, 0.1], [[-0.95, 1.7, -5.2], 0.9, 0.3, -0.1, 0], [GULL, 0.8, -1.0, 0.85, 0.12]];
function gulls({ far, stuff, onFrame }: Making): void {
  const white: Stuff = { color: "#b9b0c4", under: "#7a6f8c", of: "cloth", rough: 0.8, thin: 0.35 }, all = FLOCK.map(([at, size, turn, up, bank]) => {
    const body = new Heap(), wings = [-1, 1].map((s) => {
      const w = new Heap();
      w.sheet(white, 12, 5, (u, v): V3 => { const out = u * 0.62, bend = u < 0.42 ? u * 0.5 : 0.21 - (u - 0.42) * 0.62; return [s * out, bend * 0.42 + 0.014 * sin(v * PI), mix(-0.075, 0.1 - 0.045 * u, v) + 0.16 * u * u - 0.05 * sin(u * PI) + (v > 0.7 ? 0.014 * sin(u * 44) : 0)]; }, (_x, _y, _z, u, v) => [u, v * 0.3, 0], false, (u) => (u > 0.86 ? "#2a2436" : u > 0.5 ? "#a79fb6" : "#c4bccd"));
      return w;
    });
    body.sheet(white, 12, 14, (u, v): V3 => { const a = u * TAU, r = 0.062 * sin(min(1, v * 0.9 + 0.08) * PI) ** 0.7 * (v > 0.75 ? 1 - (v - 0.75) * 1.4 : 1); return [r * cos(a), r * 0.9 * sin(a) + 0.02 * v, mix(-0.24, 0.2, v)]; }, undefined, true, (u) => (sin(u * TAU) > 0.2 ? "#8f86a2" : "#d6cedb"));
    body.limb({ color: "#c98a3c", rough: 0.5 }, [[0, -0.008, -0.235], [0, -0.012, -0.3]], (t) => 0.014 * (1 - 0.8 * t), 3, 6);
    body.sheet(white, 6, 3, (u, v): V3 => [(u - 0.5) * (0.05 + 0.11 * v), 0.02, 0.18 + 0.1 * v]);
    for (const s of [-1, 1]) body.ball({ color: "#0c0a14", rough: 0.2 }, [s * 0.028, 0.02, -0.2], 0.008, 0.008, 0.008, 6);
    const g = new THREE.Group(), mat = stuff(), blades = wings.map((w) => { const m = w.mesh(mat, false); g.add(m); return m; });
    g.add(body.mesh(mat, false));
    g.position.set(...at);
    g.scale.setScalar(size);
    g.rotation.set(0.1, turn + PI, bank, "YXZ");
    far.add(g);
    return { g, blades, at, up, turn };
  });
  onFrame((now) => {
    const k = turned(now);
    all.forEach(({ g, blades, at, up, turn }, i) => {
      const beat = mix(up, 0.7 * sin(now.time * 7 + i * 2), ramp(k, 0, 0.3));
      blades.forEach((b, s) => { b.rotation.z = (s === 0 ? -1 : 1) * beat; });
      g.position.set(at[0] + 3 * k * k * sin(turn), at[1] + 0.9 * k * k, at[2] - 3 * k * k * cos(turn));
    });
  });
}

/** Her: his skiff on her own picture in the water, an oar shipped along her, and one laid out. */
function skiff({ far, stuff, onFrame }: Making): void {
  const heap = new Heap(), oars = new Heap(), all = new THREE.Group();
  boat(heap, "#7c3f3a");
  // Nets and a coil of rope in her bow, and the thwart he sits on.
  heap.within([0, 0, 0]);
  heap.sheet({ color: "#a87a4c", under: "#5e3d22", of: "wood", rough: 0.7 }, 6, 8, (u, v): V3 => [mix(0.12, 0.42, u), 0.2 + 0.015 * sin(u * PI), mix(-0.58, 0.58, v)], (x, _y, z) => [z, x, 0]);
  times(5, (i) => heap.add(new THREE.TorusGeometry(0.2 - 0.012 * i, 0.034, 6, 26).rotateX(PI / 2).translate(-0.86 + 0.01 * i, 0.12 + 0.05 * i, 0.02), { color: "#c2a878", under: "#6d5434", of: "wool", rough: 0.95 }));
  const wood: Stuff = { color: "#b98a58", under: "#6a4526", of: "wood", rough: 0.6 };
  for (const [z, x, lie] of [[0.74, 0.3, 0.24], [-0.74, 0.3, 0.24]] as const) {
    const s = z > 0 ? 1 : -1, end: V3 = [x + 0.95, -0.12, s * 1.72];
    oars.limb(wood, [[x - 0.42, 0.62, s * 0.16], [x, 0.47, z], end], 0.026, 14, 7);
    oars.sheet(wood, 5, 10, (u, v): V3 => { const k = 0.93 + 0.32 * v, w = 0.085 * ramp(v, -0.1, 0.4); return [mix(x, end[0], k) + mix(-w, w, u) * 0.8, mix(0.47, end[1], k) + lie * 0.05, mix(z, end[2], k) - mix(-w, w, u) * 0.6 * s]; }, (_x, _y, _z, u, v) => [v * 0.4, u * 0.1, 0]);
  }
  const hull = heap.mesh(stuff(), false), blades = oars.mesh(stuff(), false);
  all.add(hull, blades);
  all.position.set(...HERS);
  all.scale.setScalar(SIZE);
  all.rotation.y = 0.14;
  far.add(all);
  onFrame((now) => {
    const { did, since, rings, time } = now, k = turned(now), ms = since("row"), stroke = ms < 0 ? 0 : sin(clamp(ms / 1500) * PI * 3) * (1 - ramp(ms, 1350, 1500));
    all.position.set(HERS[0] + goes(did("row", 60, 1500)), HERS[1] + 0.05 * k * sin(time * 1.6), HERS[2] - 0.5 * did("row", 60, 1500));
    all.rotation.z = 0.05 * k * sin(time * 1.3) + 0.02 * stroke;
    all.rotation.x = 0.04 * k * sin(time * 1.1 + 1);
    blades.rotation.y = 0.22 * stroke;
    blades.position.y = -0.05 * abs(stroke);
    // Each stroke leaves its rings; they are the only ones.
    if (ms > 0) for (const from of [220, 720, 1200]) if (ms > from && ms < from + 1300) { const u = (ms - from) / 1300, x = HERS[0] + goes(did("row", 60, 1500) * 0.6) + 0.4; rings.push({ x, z: HERS[2] + (from === 720 ? -0.9 : 0.85), r: 0.08 + 0.9 * sqrt(u), power: 1.2 * (1 - u) }); }
  });
}
/** How far she has gone. */
const goes = (k: number): number => -1.0 * k;

/** The thread of mist that lies on still water. */
const air = ({ mist }: Making): void => { mist([0.6, 0.22, -5.5], 12, 0.7, "#8a5f98", 0.3); mist([-0.5, 0.12, -3.2], 7, 0.34, "#7a5a90", 0.22); };

const LOOKS: Pose = { ...POSES.sits, arm: [0.86, 0.12, 0.42], tilt: 0.02 };
const LAIN: Pose = { ...POSES.sits, arm: [0.8, -0.2, 0.55], lean: [-0.5, -0.32], eyes: 0, wings: [0.95, 0.85, -0.2] };
const ROWS: Pose = { ...POSES.sits, arm: [0.8, -0.05, 0.55], hand: [0.1, -0.2, 0.95], lean: [0.32, 0] };
const SEAT: V3 = [HERS[0] + 0.1, 0.22, HERS[2] + 0.03];

export const slack = (): Scene => ({
  eye: { at: [0.1, 1.0, 4.6], to: [0, 1.02, 0], up: -0.12, upright: true },
  moon: { at: [0.12, 1.36, 0.46], shine: 0.8 },
  over: "#8a6cc4", under: "#2b1a34", dim: 0.55, bounce: 0.3,
  skies: { cloud: [0.6, 0.94], swell: 0.13 }, shore: true, afar: false,
  still: (now) => 1 - turned(now),
  lamp: { power: 0.8, spill: [2.2, 0.5] },
  pip: { at: SEAT, tall: 0.7, as: LOOKS, look: [24, 14] },
  marks: { gives: [0.95, 0.03, -0.2], from: [-0.1, 0.9, 0.2] },
  answers: {
    stay: [{ from: 60, ms: 700, to: { as: LAIN, look: [30, 40] } }],
    row: [{ from: 0, ms: 420, to: { as: ROWS, at: [SEAT[0] + goes(0.18), SEAT[1], SEAT[2] - 0.05] } }, { from: 420, ms: 1000, to: { at: [SEAT[0] + goes(1), SEAT[1], SEAT[2] - 0.5] } }],
    wait: [{ from: 420, ms: 500, to: { look: [-6, 26] } }],
  },
  pieces: [wave, drops, fish, gulls, skiff, air],
});
