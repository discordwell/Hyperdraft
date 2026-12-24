// The old shark himself: put together straight, from his snout at 0 along x to his tail, his back up; and bent by how he
// swims as he is drawn, fins, jaw, iron and all. The place he swims in is shark.ts.

import * as THREE from "three";
import type { V3 } from "../poses.ts";
import { dice } from "../paint.ts";
import { Heap, PI, TAU, abs, clamp, cos, exp, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { THINGS } from "./cove-things.ts";
import type { Making } from "./scene.ts";

const LONG = 6.7;
/** Half his breadth, from the snout back, in shares of his length. */
const BROAD: readonly (readonly [number, number])[] = [[0, 0], [0.004, 0.05], [0.015, 0.12], [0.035, 0.2], [0.065, 0.3], [0.1, 0.4], [0.16, 0.53], [0.24, 0.65], [0.32, 0.7], [0.4, 0.69], [0.5, 0.61], [0.6, 0.49], [0.7, 0.35], [0.8, 0.21], [0.88, 0.125], [0.94, 0.09], [1, 0.07]];
function broad(x: number): number {
  const s = clamp(x / LONG), i = max(1, BROAD.findIndex(([at]) => at >= s)), at = (k: number) => BROAD[clamp(k, 0, BROAD.length - 1)]!, [a, b] = [at(i - 1), at(i)], u = (s - a[0]) / (b[0] - a[0]);
  const slope = (k: number) => { const p = at(k - 1), q = at(k + 1); return (q[1] - p[1]) / max(1e-6, q[0] - p[0]); }, w = b[0] - a[0], m = i === 1 ? 2.4 * (b[1] / w) : slope(i - 1), n = slope(i);
  return max(0, (2 * u ** 3 - 3 * u * u + 1) * a[1] + (u ** 3 - 2 * u * u + u) * w * m + (3 * u * u - 2 * u ** 3) * b[1] + (u ** 3 - u * u) * w * n);
}
const above = (x: number): number => 0.94 * broad(x) * (1 - 0.18 * exp(-(((x - 0.5) / 0.6) ** 2))), below = (x: number): number => 0.82 * broad(x) * (1 - 0.12 * exp(-(((x - 0.3) / 0.4) ** 2)));
/** A point of his skin: how far along, how far round (0 his back, PI his belly, PI / 2 the side toward us), and how far out of it. */
function skinAt(x: number, a: number, out = 0): V3 {
  const c = cos(a), s = sin(a), w = broad(x), h = c > 0 ? above(x) : below(x);
  return [x, c * (h + out), s * (w + out)];
}

// ---- His mouth: a bow across his underside.
const REACH = 0.42, HINGE = 1.12;
const bow = (t: number): number => 0.47 + 0.46 * abs(t) ** 2.1;
const under = (x: number, z: number): number => -below(x) * sqrt(max(0, 1 - (z / max(0.001, broad(x))) ** 2));

/** What bends him, in the shader of any stuff he is made of: his own curve, his stroke, and for his jaw how far it hangs open. */
const BENDS = /* glsl */ `uniform float stroke, drops, turns; varying vec3 inWorld, outward; varying float far_;
  vec3 bent(vec3 q) { if (drops != 0.) { vec2 h = q.xy - vec2(${HINGE.toFixed(2)}, -.16); float c = cos(drops), s = sin(drops); q.xy = vec2(${HINGE.toFixed(2)}, -.16) + vec2(h.x * c - h.y * s, h.x * s + h.y * c); }
    float x = q.x, k = max(0., x - .6); q.z += (.018 + .030 * k) * sin(stroke - x * 1.05) * smoothstep(0., 1.6, k + .4) + turns * k * k * .10; q.y -= .46 * sin(clamp(x / 6.2, 0., 1.) * 2.7); return q; }`;
export type Moves = { readonly stroke: THREE.IUniform<number>; readonly turns: THREE.IUniform<number>; readonly drops: THREE.IUniform<number> };
/** `it.stuff`, bent; and with the net of light the waves throw down on what is under them. */
function flesh(it: Making, moves: Moves, jaw: boolean): THREE.Material {
  const m = it.stuff() as THREE.MeshStandardMaterial, made = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => `${key} shark`;
  m.onBeforeCompile = (shader, renderer) => {
    made(shader, renderer);
    Object.assign(shader.uniforms, { stroke: moves.stroke, turns: moves.turns, drops: jaw ? moves.drops : { value: 0 }, waves: { value: it.maps.ripples } });
    shader.vertexShader = `${BENDS}\n${shader.vertexShader}`
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n { vec3 a = bent(position), dx = bent(position + vec3(.02, 0., 0.)) - a, dy = bent(position + vec3(0., .02, 0.)) - a, dz = bent(position + vec3(0., 0., .02)) - a; objectNormal = normalize(objectNormal.x * cross(dy, dz) + objectNormal.y * cross(dz, dx) + objectNormal.z * cross(dx, dy)); outward = mat3(modelMatrix) * objectNormal; }")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n far_ = position.x; transformed = bent(transformed); inWorld = (modelMatrix * vec4(transformed, 1.)).xyz;");
    shader.fragmentShader = `uniform sampler2D waves; varying vec3 inWorld, outward; varying float far_;\n${shader.fragmentShader}`
      .replace("#include <opaque_fragment>", `{ vec2 q = inWorld.xz + inWorld.y * vec2(.35, .2); float a = texture2D(waves, q * .33 + vec2(clock * .021, clock * .013)).b, b = texture2D(waves, q * .41 + vec2(-clock * .017, clock * .024)).b, net = pow(max(0., 1. - 4.2 * abs(a - b)), 5.);
        vec3 out_ = normalize(outward) * (gl_FrontFacing ? 1. : -1.); outgoingLight *= mix(1., .30, smoothstep(.6, 5., far_));
        outgoingLight += moonTint * diffuseColor.rgb * net * smoothstep(-.35, .55, out_.y) * 1.9;
        // Water carries a light round to what is turned away from it.
        vec3 to = lampAt - inWorld; float d = length(to); outgoingLight += warmth * lampPower * diffuseColor.rgb * exp(-d * .95) * (.60 + .40 * dot(out_, to / d)) * 5.; }
        #include <opaque_fragment>`);
  };
  return m;
}

const PALE = new THREE.Color("#cfc0c8"), DARK = new THREE.Color("#4a4263"), GUM = new THREE.Color("#7a2434"), THROAT = new THREE.Color("#22070f");
const rough_ = (x: number, a: number): number => sin(x * 9.1 + 3 * sin(a * 2.3)) * 0.5 + sin(x * 23 + a * 11) * 0.3 + sin(x * 51 - a * 29) * 0.2;
function hide(x: number, a: number): THREE.Color {
  const c = cos(a), line = 0.02 + 0.13 * rough_(x * 0.8, a) - 0.16 * exp(-(((x - 1.6) / 0.7) ** 2));
  return PALE.clone().lerp(DARK, ramp(c, line - 0.13, line + 0.13)).multiplyScalar(0.9 + 0.12 * rough_(x * 2.3, a * 3) - 0.12 * ramp(c, -0.2, -0.9) * ramp(rough_(x * 1.1 + 4, a), 0.2, 0.8));
}

function trunk(heap: Heap): void {
  const row = (v: number) => LONG * (0.3 * v + 0.7 * v ** 2.4);
  heap.sheet({ color: "#ffffff", under: "#2a2140", rough: 0.42, metal: 0.05 }, 72, 132, (u, v): V3 => {
    const x = row(v), a = u * TAU, [, y, z] = skinAt(x, a), t = z / REACH;
    // Where his mouth is he is hollow.
    const hollow = cos(a) < 0 && abs(t) < 1 ? ramp(x, bow(t), bow(t) + 0.05) * ramp(x, 1.24, 1.05) * ramp(abs(t), 1, 0.88) : 0;
    return [x, y + hollow * (0.10 + 0.5 * below(x)), z];
  }, undefined, true, (u, v) => {
    const x = row(v), a = u * TAU, z = skinAt(x, a)[2], t = z / REACH, c = hide(x, a);
    if (cos(a) < 0 && abs(t) < 1.06) { const lip = x - bow(t); c.lerp(GUM, ramp(lip, -0.035, 0.0) * ramp(x, 1.26, 1.12)).lerp(THROAT, ramp(lip, 0.05, 0.16) * ramp(x, 1.24, 1.1)); }
    return c;
  });
}

/** Teeth in a row along his bow, some of them gone. `up`: they stand on his jaw. */
function teeth(heap: Heap, n: number, high: number, up: boolean, back: number, seed: number): void {
  const roll = dice(seed), ivory: Stuff = { color: "#f3e6cf", under: "#a58a78", rough: 0.24 };
  for (let i = -n; i <= n; i++) {
    const t = i / (n + 0.7), h = high * (1 - 0.5 * abs(t)) * (0.85 + 0.3 * roll()), x = bow(t) + back, z = t * (REACH - 0.02), y = under(x, z) + (up ? 0.035 : 0.045), lost = roll() < 0.1 && abs(i) > 1;
    if (lost) continue;
    const g = new THREE.ConeGeometry(0.5, 1, 5, 2).scale(h * 0.52, h, h * 0.24).translate(0, h / 2, 0);
    heap.within([x, y, z], [up ? 0 : PI, (up ? 1 : -1) * (PI / 2 - t * 1.15), 0]);
    heap.add(g.rotateX(up ? -0.32 : 0.22), ivory);
  }
  heap.within([0, 0, 0]);
}

/** A fin: from its root's front and back, the way it goes, how long, how far its tip is swept back, how thick. */
function fin(heap: Heap, front: V3, back: V3, way: V3, long: number, sweep: number, thick: number, edge: THREE.Color): void {
  const chord = new THREE.Vector3(back[0] - front[0], back[1] - front[1], back[2] - front[2]), root = chord.length(), along = chord.clone().normalize(), out = new THREE.Vector3(...way).normalize(), up = new THREE.Vector3().crossVectors(along, out).normalize(), p = new THREE.Vector3();
  heap.sheet({ color: "#ffffff", under: "#2a2140", rough: 0.45, thin: 0 }, 26, 22, (u, v): V3 => {
    const a = u * TAU, k = 0.5 - 0.5 * cos(a), wide = root * (1 - v) ** 0.75 * (1 - 0.34 * sin(v * PI)), lead = sweep * v ** 1.7, t = thick * (1 - 0.75 * v) * sin(a) * (1 - 0.55 * k) * min(1, 12 * (1 - v));
    p.set(...front).addScaledVector(along, lead + wide * k).addScaledVector(out, long * v).addScaledVector(up, t - 0.05 * long * v * v);
    return [p.x, p.y, p.z];
  }, undefined, true, (u, v) => { const k = 0.5 - 0.5 * cos(u * TAU); return PALE.clone().lerp(DARK, 0.45).lerp(edge, ramp(v, 0.55, 1) * 0.75 + 0.3 * ramp(k, 0.7, 1)).multiplyScalar(0.86 + 0.14 * sin(k * 40 + v * 6)); });
}

/** Where on him a hurt lies, from point to point of his skin: [along, round]. */
function scar(heap: Heap, points: readonly (readonly [number, number])[], r: number): void {
  const line = (out: number): V3[] => points.map(([x, a]) => skinAt(x, a, out));
  heap.limb({ color: "#3b2f4c", rough: 0.8 }, line(-0.004).map(([x, y, z]): V3 => [x + 0.014, y, z]), (t) => r * 1.05 * sin(PI * clamp(t, 0.04, 0.96)) ** 0.6, points.length * 8, 6);
  heap.limb({ color: "#f0d9da", under: "#b796a4", rough: 0.6 }, line(0.004), (t) => r * sin(PI * clamp(t, 0.04, 0.96)) ** 0.6, points.length * 8, 6);
}

/** No shadow falls on him: only Pip would throw one. */
const put = (m: THREE.Mesh, into: THREE.Object3D): void => { m.receiveShadow = false; into.add(m); };
/** Puts him together in `into`, a part at a time: how many parts there are, and which. */
export const PARTS: readonly ((it: Making, into: THREE.Object3D, moves: Moves) => void)[] = [
  (it, into, moves) => { const heap = new Heap(); trunk(heap); put(heap.mesh(flesh(it, moves, false), false), into); },
  (it, into, moves) => {
    const heap = new Heap(), grey = new THREE.Color("#2b2440");
    const flank = (x: number, a: number) => skinAt(x, a, -0.06);
    fin(heap, flank(1.78, 2.02), flank(2.62, 2.16), [0.6, -0.3, 1], 1.7, 1.15, 0.075, grey);
    fin(heap, flank(1.78, TAU - 2.02), flank(2.62, TAU - 2.16), [0.55, -0.12, -1], 1.95, 1.1, 0.075, grey);
    fin(heap, flank(2.55, 0), flank(3.5, 0), [0.35, 1, 0], 1.05, 0.55, 0.06, grey);
    fin(heap, flank(4.1, 2.3), flank(4.55, 2.4), [0.7, -0.4, 0.9], 0.55, 0.32, 0.035, grey);
    fin(heap, flank(4.1, TAU - 2.3), flank(4.55, TAU - 2.4), [0.7, -0.4, -0.9], 0.55, 0.32, 0.035, grey);
    fin(heap, flank(6.3, 0.02), flank(6.72, 0.02), [0.75, 1, 0], 1.25, 0.6, 0.04, grey);
    fin(heap, flank(6.3, PI), flank(6.72, PI), [0.7, -1, 0], 0.95, 0.45, 0.04, grey);
    put(heap.mesh(flesh(it, moves, false), false), into);
  },
  (it, into, moves) => {
    // Gills: five flaps on each side, each open at its back.
    const heap = new Heap(), slit: Stuff = { color: "#1a1024", rough: 1 };
    for (const side of [1, -1]) times(5, (i) => {
      const x = 1.36 + 0.105 * i, from = 1.12 + 0.03 * i, to = 2.62 - 0.08 * i, a = (u: number) => (side > 0 ? mix(from, to, u) : TAU - mix(from, to, u)), lies = (u: number) => x + 0.05 * sin(u * PI) - 0.05 * u;
      heap.sheet({ color: "#ffffff", under: "#2a2140", rough: 0.45 }, 16, 4, (u, v): V3 => skinAt(lies(u) + 0.075 * (v - 0.7), a(u), 0.026 * v ** 1.5 * sin(PI * clamp(u, 0.03, 0.97)) ** 0.5), undefined, false, (u, v) => hide(lies(u), a(u)).multiplyScalar(1.05 - 0.25 * v));
      heap.sheet(slit, 16, 2, (u, v): V3 => skinAt(lies(u) + 0.022 + 0.03 * v * sin(PI * u), a(u), mix(0.022, 0.003, v) * sin(PI * clamp(u, 0.03, 0.97)) ** 0.5));
    });
    // His eyes, small and black, and the lid of an old one half down over each; his nose.
    for (const side of [1, -1]) {
      const at = skinAt(0.62, side > 0 ? 1.84 : TAU - 1.84, -0.012);
      heap.ball({ color: "#07050c", rough: 0.06, metal: 0.3 }, at, 0.05, 0.043, 0.03, 16).limb({ color: "#8a7c96", under: "#3b3052", rough: 0.6 }, Array.from({ length: 7 }, (_, k): V3 => { const b = (k / 6) * PI; return [at[0] + 0.062 * cos(b), at[1] + 0.026 + 0.028 * sin(b), at[2] + 0.02 * side]; }), 0.012, 14, 6);
      heap.limb({ color: "#c9a06a", glow: 0.25, rough: 0.2 }, Array.from({ length: 9 }, (_, k): V3 => { const b = (k / 8) * TAU; return [at[0] + 0.03 * cos(b), at[1] + 0.025 * sin(b), at[2] + 0.024 * side]; }), 0.004, 16, 4);
      heap.limb(slit, [skinAt(0.17, side > 0 ? 2.35 : TAU - 2.35), skinAt(0.215, side > 0 ? 2.2 : TAU - 2.2, 0.002), skinAt(0.27, side > 0 ? 2.3 : TAU - 2.3)], 0.014, 8, 6);
      // The pits he feels with.
      times(12, (i) => { const x = 0.1 + 0.03 * i + 0.01 * sin(i * 5), a = 2.1 + 0.55 * sin(i * 2.4) * (0.4 + 0.04 * i); heap.ball(slit, skinAt(x, side > 0 ? a : TAU - a, -0.002), 0.004, 0.004, 0.004, 5); });
    }
    teeth(heap, 10, 0.175, false, 0.03, 5);
    teeth(heap, 9, 0.1, false, 0.085, 6);
    put(heap.mesh(flesh(it, moves, false), false), into);
  },
  (it, into, moves) => {
    // His jaw: the skin of his chin, and what it is within.
    const heap = new Heap(), at = (u: number, v: number, inn: number): V3 => { const t = (u * 2 - 1) * 0.97, x = mix(bow(t) + 0.045, 1.3, v), z = t * REACH * (1 + 0.1 * v); return [x, under(x, z) - 0.006 + inn * (0.05 + 0.05 * (1 - t * t)), z]; };
    heap.sheet({ color: "#ffffff", under: "#2a2140", rough: 0.42 }, 34, 18, (u, v) => at(u, v, 0), undefined, false, (u, v) => { const [x, , z] = at(u, v, 0); return hide(x, PI - Math.asin(clamp(z / broad(x), -1, 1))).lerp(GUM, 0.7 * ramp(v, 0.07, 0)); });
    heap.sheet({ color: "#5e1c2b", under: "#2a0a14", rough: 0.4 }, 26, 10, (u, v) => at(u, v, 1), undefined, false, (_u, v) => GUM.clone().lerp(THROAT, ramp(v, 0.05, 0.4)));
    heap.sheet({ color: "#8a2f3f", under: "#3a0f1c", rough: 0.35 }, 34, 3, (u, v) => { const a = at(u, 0, v), b = sin(v * PI) * 0.018; return [a[0] - b, a[1], a[2]]; });
    teeth(heap, 9, 0.13, true, 0.07, 8);
    teeth(heap, 8, 0.075, true, 0.12, 9);
    put(heap.mesh(flesh(it, moves, true), false), into);
  },
  (it, into, moves) => {
    // What the years have done to him.
    const heap = new Heap();
    scar(heap, [[1.95, 2.75], [2.3, 3.05], [2.75, 3.2], [3.1, 3.12]], 0.017);
    scar(heap, [[2.05, 2.55], [2.45, 2.86], [2.95, 3.0]], 0.012);
    scar(heap, [[2.2, 2.4], [2.6, 2.66], [3.05, 2.82]], 0.01);
    scar(heap, [[0.3, 1.95], [0.45, 2.15], [0.56, 2.5]], 0.009);
    scar(heap, [[3.3, 1.7], [3.7, 2.1], [3.95, 2.7]], 0.014);
    scar(heap, [[0.92, 1.35], [1.1, 1.6], [1.28, 1.62]], 0.009);
    const roll = dice(31);
    times(22, () => { const x = 1.1 + 0.3 * roll(), a = 3.0 + 0.5 * roll(), r = 0.012 + 0.014 * roll(), [px, py, pz] = skinAt(x, a); heap.turned({ color: "#b9aeb4", under: "#6a5f72", rough: 0.9 }, [[r, 0.006], [r * 0.55, -0.016], [r * 0.3, -0.013], [0.001, -0.004]], px, py, pz, 7); });
    // The iron somebody left in him, where the boards leave it to be seen, and its rope.
    const [hx, hy, hz] = skinAt(1.8, 2.55, -0.015), way = new THREE.Vector3(-0.3, -1.07, -0.2).normalize(), rod = (k: number): V3 => [hx + way.x * k, hy + way.y * k, hz + way.z * k];
    heap.limb({ color: "#c2a98e", under: "#54433f", rough: 0.5, metal: 0.2 }, [rod(0), rod(0.6), rod(1.05)], 0.017, 8, 8).limb(THINGS.iron, [rod(1.0), rod(1.1), rod(1.2)], (t) => 0.022 - 0.006 * t, 6, 8).add(new THREE.TorusGeometry(0.032, 0.009, 6, 14).translate(...rod(1.23)), THINGS.iron);
    heap.limb({ color: "#3a1a28", rough: 0.9 }, [skinAt(1.785, 2.49, 0.0), skinAt(1.795, 2.55, 0.004), skinAt(1.815, 2.6, 0.0)], (t) => 0.004 + 0.034 * sin(t * PI), 10, 8);
    const end = rod(1.25);
    heap.rope(THINGS.rope, [end, [end[0] + 0.3, end[1] - 0.16, end[2] + 0.05], [end[0] + 0.8, end[1] - 0.05, end[2] - 0.1], [end[0] + 1.4, end[1] - 0.24, end[2] + 0.06], [end[0] + 2.0, end[1] - 0.12, end[2] - 0.06]], 0.02, 120);
    put(heap.mesh(flesh(it, moves, false), false), into);
  },
];
/** Where in him the tooth is that Pip pulls. */
export const TOOTH: V3 = [0.5, -0.32, 0.1];
