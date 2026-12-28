// One of the small moths (dark-moths.ts has a hundred of them) as it is seen from close by: the same two pale wings to a
// side with their darker edge, now with their veins and their dust, and a body in fur.

import * as THREE from "three";
import { Heap, PI, abs, clamp, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Light, Stuff, V3 } from "./cove-stuff.ts";

type Lobe = { readonly line: readonly (readonly [number, number])[]; readonly root: readonly [number, number]; readonly back: number; readonly veins: number };
/** Her right wings, 1 from the root to the tip; the head is up, and what we see is her back. */
const FORE: Lobe = { line: [[0.02, 0.5], [0.45, 0.86], [0.86, 0.98], [1.0, 0.82], [0.86, 0.42], [0.6, 0.12], [0.02, 0.04]], root: [0, 0.26], back: 0.02, veins: 9 };
const HIND: Lobe = { line: [[0.02, 0.2], [0.56, 0.16], [0.78, -0.12], [0.7, -0.44], [0.42, -0.6], [0.16, -0.36], [0.02, -0.1]], root: [0, 0.05], back: 0, veins: 7 };

const PALE = new THREE.Color("#eef0ff"), DUST = new THREE.Color("#c2bddb"), EDGE = new THREE.Color("#8d86ad"), BAND = new THREE.Color("#a39cc2");
/** The wings of one side, `fine` 1 for one that is seen as large as Pip's face, less for one far off. */
export function wing(fine: number, heap = new Heap()): Heap {
  const s: Stuff = { color: "#eef0ff", under: "#c9cbe6", of: "wool", rough: 0.8, thin: 0.45 }, across = max(8, Math.round(54 * fine)), down = max(3, Math.round(12 * fine));
  for (const { line, root, back, veins } of [HIND, FORE]) {
    const edge = new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal").getPoints(across);
    heap.sheet(s, across, down, (u, v): V3 => {
      const p = edge[Math.round(u * across)]!, k = fine > 0.4 ? v * (1 - 0.018 * (0.5 + 0.5 * cos(u * veins * 2 * PI)) * v) : v, x = mix(root[0], p.x, k), y = mix(root[1], p.y, k);
      return [x, y, back + 0.1 * k * k * x + (fine > 0.4 ? 0.012 * k * sin(u * veins * 2 * PI) : 0)];
    }, (x, y) => [x * 0.2, y * 0.2, 0], false, (u, v) => {
      const c = PALE.clone().lerp(DUST, 0.75 * ramp(v, 0.3, 0.02)), vein = 1 - abs(((u * veins + 0.5) % 1) - 0.5) * 2;
      if (fine > 0.4) c.lerp(BAND, 0.55 * ramp(abs(v - 0.7 - 0.03 * sin(u * veins * 2 * PI)), 0.05, 0.015)).lerp(EDGE, 0.6 * ramp(vein, 0.82, 0.98) * ramp(v, 0.05, 0.3));
      return c.lerp(EDGE, ramp(v, 0.86, 0.95));
    });
  }
  return heap;
}

/** Her body, head up, about the same 0 as the wings. */
export function body(fine: number, roll: () => number = () => 0.5, heap = new Heap()): Heap {
  const fur: Stuff = { color: "#cfcbe4", under: "#8b84a6", of: "wool", rough: 0.95 }, brown: Stuff = { color: "#7d5f4a", rough: 0.9 }, n = max(6, Math.round(18 * fine));
  if (fine <= 0.4) {
    heap.ball(fur, [0, 0.06, 0.03], 0.11, 0.42, 0.11, n);
    for (const s of [-1, 1]) heap.limb(brown, [[0, 0.42, 0.04], [s * 0.12, 0.66, 0.08], [s * 0.26, 0.8, 0.06]], 0.018, 3, 3);
    return heap;
  }
  // Behind, ring on ring to its point; before, the collar of fur her head sits in.
  heap.sheet(fur, n, 26, (u, v): V3 => { const a = u * 2 * PI, t = v, r = 0.125 * sin(PI * clamp(0.16 + 0.8 * t)) ** 0.8 * (1 - 0.25 * t) * (1 + 0.06 * sin(t * 44)); return [r * cos(a), mix(0.16, -0.5, t), 0.03 + r * 0.95 * sin(a)]; }, undefined, true, (_u, v) => (sin(v * 44) > 0.2 ? "#d6d2ea" : "#aba4c6"));
  heap.ball(fur, [0, 0.2, 0.045], 0.15, 0.19, 0.14, n).ball({ ...fur, color: "#dedaf0" }, [0, 0.4, 0.05], 0.092, 0.085, 0.09, n);
  const hair = (at: V3, to: V3, r: number, color: string) => heap.limb({ ...fur, color }, [at, [mix(at[0], to[0], 0.5), mix(at[1], to[1], 0.5), mix(at[2], to[2], 0.5) + 0.01], to], (t) => r * (1 - 0.9 * t), 3, 3);
  times(Math.round(150 * fine), (i) => { const a = i * 2.4, k = (i * 0.618) % 1, y = mix(0.06, 0.36, k), r = 0.15 * sin(PI * mix(0.24, 0.86, k)), l = 0.05 + 0.05 * roll(); hair([r * cos(a), y, 0.045 + r * sin(a) * 0.95], [(r + l) * cos(a), y - 0.05 - 0.03 * roll(), 0.045 + (r + l) * sin(a) * 0.95], 0.008, i % 3 === 0 ? "#efecff" : "#c3bdda"); });
  for (const s of [-1, 1]) {
    heap.ball({ color: "#17131f", rough: 0.12 }, [s * 0.075, 0.425, 0.05], 0.032, 0.036, 0.036, 12);
    // Feelers like small feathers.
    const stalk: V3[] = [[s * 0.03, 0.47, 0.06], [s * 0.12, 0.64, 0.1], [s * 0.25, 0.78, 0.1], [s * 0.37, 0.84, 0.06]];
    heap.limb(brown, stalk, (t) => 0.011 * (1 - 0.6 * t), 12, 5);
    const curve = new THREE.CatmullRomCurve3(stalk.map((p) => new THREE.Vector3(...p)));
    times(13, (i) => { const t = 0.2 + 0.78 * (i / 12), p = curve.getPoint(t), w = curve.getTangent(t), l = 0.075 * sin(PI * mix(0.2, 0.92, i / 12)); for (const q of [-1, 1]) heap.limb(brown, [[p.x, p.y, p.z], [p.x + l * (0.5 * w.x - q * w.y), p.y + l * (0.5 * w.y + q * w.x), p.z + 0.01]], 0.0035, 1, 3); });
    // Three legs to a side, held under her.
    times(3, (i) => heap.limb(brown, [[s * 0.07, 0.24 - 0.1 * i, -0.06], [s * (0.2 + 0.03 * i), 0.3 - 0.2 * i, -0.13], [s * (0.24 + 0.03 * i), 0.36 - 0.3 * i, -0.24]], (t) => 0.011 * (1 - 0.5 * t), 6, 4));
  }
  return heap;
}

/** Alight: gold from her body out, her veins and her edge dark in it. `burns`: how bright. */
export const alight = (burns: THREE.IUniform<number>): THREE.ShaderMaterial => new THREE.ShaderMaterial({
  uniforms: { burns }, side: THREE.DoubleSide, transparent: true,
  vertexShader: "attribute vec3 color; varying vec3 tone, n, v; varying vec2 at; void main() { tone = color; at = position.xy; vec4 e = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -e.xyz; gl_Position = projectionMatrix * e; }",
  fragmentShader: `uniform float burns; varying vec3 tone, n, v; varying vec2 at; void main() {
    float r = length(at * vec2(1., .9) - vec2(0., .06)), pale = smoothstep(.16, .86, tone.g), face = abs(dot(normalize(n), normalize(v)));
    vec3 c = mix(vec3(2.4, 1.55, .62), vec3(1.25, .56, .12), smoothstep(.05, .58, r)); c = mix(c, vec3(.86, .27, .045), smoothstep(.58, 1.1, r));
    c *= mix(.20, 1., pale) * (.62 + .38 * face); c += vec3(1.6, 1.2, .6) * exp(-r * r * 26.) * .7;
    c *= burns; float top = max(c.r, c.g); if (top > .8) c = mix(c * (.8 + .2 * (1. - exp(-(top - .8) / .2))) / top, vec3(1.), .25 * smoothstep(1., 2.6, top));
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`,
});

/** One of them by itself, 1 from her middle to the tip of a wing. `fine`: less than 1, and over .4, where so much of her body is enough: small on the glass. */
export type Moth = { readonly root: THREE.Group; /** How far her wings are up, in radians from flat: past a right angle they meet over her back. */ wings(up: number): void };
export function oneMoth(stuff: THREE.Material, roll: () => number, fine = 1): Moth {
  const root = new THREE.Group(), right = wing(1).mesh(stuff), left = new THREE.Mesh(right.geometry, stuff), b = body(fine, roll).mesh(stuff, false);
  left.castShadow = true;
  // The other side is the same one, turned over.
  left.scale.x = -1;
  root.add(right, left, b);
  return { root, wings(up) { const a = min(1.5, up); right.rotation.y = -a; left.rotation.y = a; } };
}

/** Many of them, each with a small lantern under it on a thread. Each is lit by its own. */
export type Swarm = {
  readonly moths: THREE.InstancedMesh; readonly lamps: THREE.InstancedMesh;
  /** The `i`th: where, how long a wing of hers is, turned from us and leaning over to a side by so much; and where the middle of her lantern is, and what of its light it has; `left`: how large her lantern still is. */
  set(i: number, at: THREE.Vector3, size: number, turn: number, over: number, lamp: THREE.Vector3, has?: number, left?: number): void;
  /** Once all are set. */
  done(): void;
};
const SEEN = /* glsl */ `attribute vec3 color; attribute vec4 make; attribute vec4 own; varying vec3 shade, p, n, lampOf; varying float shines, size, has;`;
/** How large the lanterns are for them: their wing is 1. `beats`: how far their wings go up, in radians. */
const LAMP = 1.45;
export function swarm(l: Light, many: number, fine: number, beats: number): Swarm {
  const one = wing(fine), lantern = new Heap();
  one.place.makeScale(-1, 1, 1);
  wing(fine, one);
  one.place.identity();
  body(fine, undefined, one);
  const n = max(8, Math.round(26 * fine)), brass: Stuff = { color: "#8a5a2c", rough: 0.4 }, clear: Stuff = { color: "#ffc164", glow: 1 };
  lantern.turned(brass, [[0, -0.17], [0.115, -0.17], [0.12, -0.14], [0.1, -0.125]], 0, 0, 0, n).turned(clear, [[0.1, -0.125], [0.122, -0.06], [0.122, 0.03], [0.1, 0.1]], 0, 0, 0, n).turned(brass, [[0.13, 0.095], [0.12, 0.12], [0.05, 0.175], [0.02, 0.18]], 0, 0, 0, n);
  if (fine > 0.4) { lantern.add(new THREE.TorusGeometry(0.035, 0.009, 5, 14).translate(0, 0.21, 0), brass); times(4, (i) => { const a = (i / 4) * 2 * PI + 0.5; lantern.limb(brass, [[0.12 * cos(a), -0.14, 0.12 * sin(a)], [0.133 * cos(a), -0.02, 0.133 * sin(a)], [0.12 * cos(a), 0.1, 0.12 * sin(a)]], 0.009, 4, 4); }); }
  lantern.limb({ color: "#c9a06a", rough: 0.9 }, [[0, 0.2, 0], [0, 0.72, 0]], 0.007, 1, 3);
  const uniforms = { clock: l.clock, lampAt: l.lamp, power: l.power }, make = (heap: Heap, vertex: string, fragment: string): THREE.InstancedMesh => {
    const g = heap.mesh(new THREE.MeshBasicMaterial(), false).geometry, m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, vertexShader: `${SEEN} uniform float clock; void main() { vec3 q = position, m = normal; shade = color; shines = make.z; lampOf = own.xyz; has = own.w; size = length(instanceMatrix[0].xyz); ${vertex} vec4 w = modelMatrix * instanceMatrix * vec4(q, 1.); lampOf = (modelMatrix * vec4(lampOf, 1.)).xyz; p = w.xyz; n = mat3(modelMatrix) * mat3(instanceMatrix) * m; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 lampAt; uniform float clock, power; varying vec3 shade, p, n, lampOf; varying float shines, size, has; void main() { vec3 m = normalize(n), v = normalize(cameraPosition - p); float face = abs(dot(m, v)); vec3 c, tone = shade; ${fragment} gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }), many);
    g.setAttribute("own", new THREE.InstancedBufferAttribute(new Float32Array(many * 4), 4));
    m.frustumCulled = false;
    return m;
  };
  // Her wings go up over her back, each beat its own.
  const moths = make(one, `if (make.w > .01) { float id = float(gl_InstanceID), a = .10 + ${beats.toFixed(2)} * (.5 + .5 * sin(clock * (13. + 5. * fract(id * .754)) + id * 2.1)), x = abs(q.x), s = sign(q.x); q.x = s * x * cos(a); q.z += x * sin(a); m = normalize(vec3(m.x * cos(a) - s * m.z * sin(a), m.y, m.z * cos(a) + s * m.x * sin(a))); }`,
    `vec3 to = (lampOf - p) / size, his = lampAt - p; float d2 = dot(to, to), side = .5 + .5 * abs(dot(m, normalize(to))); tone = tone * tone * 1.12; c = tone * (vec3(.034, .038, .10) + vec3(1., .50, .16) * has * side * 1.5 / (.18 + d2 * .72) * smoothstep(5.5, .4, d2) + vec3(1., .60, .26) * power * .22 / (.25 + dot(his, his))); c = c / (1. + .35 * max(c.r, c.g));`);
  const lamps = make(lantern, "", `if (shines > .5) { float w = .92 + .08 * sin(clock * 11. + lampOf.x * 40.); c = mix(vec3(.80, .22, .03), vec3(1., .66, .24), pow(face, 2.2)) * w * mix(.12, 1., has); } else c = tone * (.10 + .9 * has * (.35 + .65 * (1. - face)));`);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), turned = new THREE.Euler(0, 0, 0, "YXZ"), s = new THREE.Vector3();
  return {
    moths, lamps,
    set(i, at, size, turn, over, lamp, has = 1, left = 1) {
      moths.setMatrixAt(i, m4.compose(at, q.setFromEuler(turned.set(-0.5, turn, over)), s.setScalar(max(1e-4, size))));
      lamps.setMatrixAt(i, m4.compose(lamp, q.setFromEuler(turned.set(0, turn + i, 0.5 * over)), s.setScalar(max(1e-4, size * LAMP * left))));
      for (const o of [moths, lamps]) (o.geometry.getAttribute("own") as THREE.InstancedBufferAttribute).setXYZW(i, lamp.x, lamp.y, lamp.z, has);
    },
    done() { for (const o of [moths, lamps]) { o.instanceMatrix.needsUpdate = true; o.geometry.getAttribute("own").needsUpdate = true; } },
  };
}
