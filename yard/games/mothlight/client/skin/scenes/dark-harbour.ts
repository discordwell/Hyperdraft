// What stands along the water of Glass Harbour, in more than one place of it: a quay of planks on piles, a bollard, and the town
// over the water with a light on here and there.

import * as THREE from "three";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, cos, min, mix, sin, times } from "./cove-stuff.ts";
import { THINGS } from "./cove-things.ts";
import type { Making } from "./scene.ts";

const TIMBER = ["#6a5342", "#5c4839", "#765c49", "#624c3d", "#6e5644"] as const;

/** A quay along x: how high its top is, from where to where it runs, and its front and its back edge. */
export type Quay = { readonly top: number; readonly from: number; readonly to: number; readonly front: number; readonly back: number };
export function quay({ put, near, stuff, roll }: Making, q: Quay): void {
  const heap = new Heap(), deep = q.front - q.back;
  for (let x = q.from, i = 0; x < q.to; i++) {
    const w = 0.17 + 0.09 * roll(), long = deep * (0.985 + 0.03 * roll());
    heap.within([x + w / 2, q.top - 0.032 + 0.012 * roll(), (q.front + q.back) / 2 + 0.03 * (roll() - 0.5)], [PI / 2 + 0.008 * (roll() - 0.5), 0.012 * (roll() - 0.5), PI / 2]).board({ color: TIMBER[i % 5]!, under: "#2a1d18", of: "wood", rough: 0.86 }, long, w - 0.012, 0.055, i * 1.7, 0);
    // Two nails to each beam.
    heap.within([0, 0, 0]);
    if (x > -3.4 && x < 2.6) for (const z of [q.front - 0.13, q.back + 0.13]) for (const s of [0.3, 0.7]) heap.ball({ color: "#4a3f3e", rough: 0.5, metal: 0.7 }, [x + s * w, q.top + 0.004, z], 0.011, 0.006, 0.011, 6);
    x += w;
  }
  // What it would throw its shadow on is under it.
  put(heap, { of: stuff({ rim: 0.12 }), casts: false });
  const under = new Heap(), beam: Stuff = { color: "#4a382d", under: "#1c1311", of: "wood", rough: 0.78 };
  for (const z of [q.front - 0.12, q.back + 0.12]) for (let x = q.from; x < q.to; x += 2.1) { const long = min(2.1, q.to - x + 0.04); under.within([x + long / 2, q.top - 0.14, z]).board(beam, long - 0.01, 0.15, 0.12, x + z); }
  under.within([0, 0, 0]);
  for (let x = q.from + 0.5, i = 0; x < q.to; x += 1.18, i++) for (const z of [q.front - 0.14, q.back + 0.16]) {
    const lean = 0.05 * sin(i * 2.3 + z), r = 0.085 + 0.015 * sin(i * 3.7);
    under.limb({ color: "#43332a", under: "#17100e", of: "wood", rough: 0.8 }, [[x + lean, -0.7, z], [x + lean * 0.4, q.top * 0.4, z], [x, q.top - 0.07, z]], r, 6, 10, 0.06);
    // Where the tide comes to they are green, and set with shells.
    under.limb({ color: "#24382c", under: "#0f1b16", of: "wool", rough: 0.6 }, [[x + lean, -0.7, z], [x + lean * 0.7, 0.02, z], [x + lean * 0.6, 0.1 + 0.03 * sin(i * 5), z]], (t) => r + 0.008 * (1 - t), 4, 10, 0.12);
    if (z > 0) times(7, (n) => { const a = n * 1.9 + i, y = 0.03 + 0.12 * ((n * 0.618) % 1); under.ball({ color: "#a9a493", under: "#5d5a50", of: "stone", rough: 0.9 }, [x + lean * 0.6 + r * sin(a), y, z + r * cos(a)], 0.014, 0.018, 0.012, 6); });
  }
  put(under, { casts: false });
  // The glow in the air over it does not go on beneath it.
  const shut = new THREE.Mesh(new THREE.PlaneGeometry(q.to - q.from, q.top + 0.9).translate((q.from + q.to) / 2, (q.top - 1.1) / 2, q.front - 0.4), new THREE.MeshBasicMaterial({ colorWrite: false }));
  shut.renderOrder = 55;
  near.add(shut);
}

/** An iron bollard with a rope made fast to it, whose end goes over the edge. */
export function bollard({ put }: Making, [x, y, z]: V3, size = 1): void {
  const heap = new Heap().within([x, y, z], [0, 0, 0], size), cast: Stuff = { color: "#4b4a55", rough: 0.55, metal: 0.55 };
  heap.turned(cast, [[0, 0], [0.17, 0], [0.175, 0.03], [0.13, 0.05], [0.1, 0.09], [0.093, 0.22], [0.1, 0.33], [0.15, 0.37], [0.162, 0.41], [0.14, 0.45], [0.07, 0.475], [0, 0.48]], 0, 0, 0, 26);
  for (const k of [0, 1, 2, 3]) heap.rope(THINGS.rope, Array.from({ length: 21 }, (_, i): V3 => { const a = (i / 20) * PI * 2 + k; return [(0.118 + 0.004 * sin(a * 3 + k)) * cos(a), 0.12 + k * 0.042 + 0.008 * sin(a), (0.118 + 0.004 * sin(a * 3 + k)) * sin(a)]; }), 0.022, 34);
  heap.rope(THINGS.rope, [[-0.1, 0.2, 0.06], [-0.18, 0.08, 0.1], [-0.3, 0.025, 0.12], [-0.42, 0.02, 0.2], [-0.44, 0.02, 0.33]], 0.022, 40);
  put(heap);
}

/** The town over the water: houses close together, each with its own roof, and some of their windows lit. */
export function town({ far, light, roll, stuff, onFrame }: Making, z: number, rows: readonly (readonly [from: number, to: number, high: number])[], tint = "#1c3c50"): void {
  const heap = new Heap(), panes: number[] = [], glow: number[] = [], wall = new THREE.Color(tint);
  const face = (points: readonly V3[], color: THREE.Color) => { const g = new THREE.BufferGeometry(), all = points.slice(2).flatMap((_, i) => [points[0]!, points[i + 1]!, points[i + 2]!]); g.setAttribute("position", new THREE.Float32BufferAttribute(all.flat(), 3)); g.computeVertexNormals(); heap.add(g, { color: `#${color.getHexString()}`, rough: 1 }); };
  for (const [from, to, high] of rows) for (let x = from; x < to;) {
    const w = high * (0.42 + 0.3 * roll()), u = (x - from) / (to - from), h = high * (0.4 + 0.34 * roll()) * (0.55 + 0.75 * sin(PI * mix(0.12, 0.88, u))), top = h + w * (0.42 + 0.3 * roll()), d = z + 0.8 * roll(), tone = wall.clone().multiplyScalar(0.75 + 0.5 * roll()), roof = tone.clone().multiplyScalar(0.62);
    face([[x, -0.1, d], [x + w, -0.1, d], [x + w, h, d], [x + w / 2, top, d], [x, h, d]], tone);
    for (const s of [0, 1]) { const a = s * w, out = (s * 2 - 1) * 0.06 * high; face([[x + a + out, h - 0.05 * high, d + 0.05], [x + w / 2, top, d + 0.05], [x + w / 2, top + 0.05 * high, d + 0.05], [x + a + out, h + 0.01 * high, d + 0.05]], roof); }
    if (roll() < 0.6) { const c = x + w * (0.2 + 0.1 * roll()); face([[c, h, d - 0.1], [c + 0.1 * high, h, d - 0.1], [c + 0.1 * high, top + 0.03 * high, d - 0.1], [c, top + 0.03 * high, d - 0.1]], roof); }
    if (roll() < 0.34) { const s = 0.055 * high, c = x + w * (0.3 + 0.4 * roll()), y = h * (0.35 + 0.5 * roll()), a = roll(); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) { panes.push(c + i * s, y + j * s * 1.3, d + 0.02); glow.push(a); } }
    x += w * (0.96 + (roll() < 0.12 ? 0.5 : 0));
  }
  far.add(heap.mesh(stuff(), false));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(panes, 3));
  g.setAttribute("id", new THREE.Float32BufferAttribute(glow, 1));
  const lit = new THREE.ShaderMaterial({ uniforms: { clock: light.clock, dark: { value: 0 } }, vertexShader: "attribute float id; varying float a; void main() { a = id; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform float clock, dark; varying float a; void main() { gl_FragColor = vec4(vec3(1., .62, .24) * (.55 + .4 * a + .05 * sin(clock * (2. + 3. * a) + a * 40.)) * (1. - dark), 1.);
      #include <colorspace_fragment>
    }` });
  far.add(new THREE.Mesh(g, lit));
  onFrame(({ dark }) => { lit.uniforms["dark"]!.value = dark; });
}
