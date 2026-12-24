// The fire in the iron basket at the trading boat's stern: the one great light of the place. The flames are drawn by a
// rule of their own, tongue over tongue, and its sparks go up with the wind.

import * as THREE from "three";
import { FIRE } from "../../road/lighter.ts";
import type { Making } from "./shop.ts";
import type { Light, Stuff, V3 } from "./cove-stuff.ts";
import { Heap, TAU, cos, sin, times } from "./cove-stuff.ts";
import { THINGS } from "./cove-things.ts";
import { deckHigh, long, on } from "./shop-plan.ts";

const Z = -1.1, R = long(52, Z);
/** The rim of the basket, the middle of it. */
export const RIM = on(FIRE.x, FIRE.y - 14, Z);
/** Where its light comes from. */
export const FLAME: V3 = [RIM[0], RIM[1] + 0.34, Z];

export function basket({ she, stuff }: Making): void {
  const heap = new Heap(), iron: Stuff = { ...THINGS.iron, color: "#2c262b", rough: 0.55 }, [x, y, z] = RIM, deep = 0.44, low = deckHigh(x, z);
  const round = (r: number, at: number, thick: number): Heap => heap.add(new THREE.TorusGeometry(r, thick, 6, 34).rotateX(Math.PI / 2).translate(x, at, z), iron);
  const bowl = (t: number): number => R * Math.sqrt(Math.max(0, 1 - (t * 0.94) ** 2.4));
  round(R * 1.02, y, 0.022); round(bowl(0.4), y - deep * 0.4, 0.014); round(bowl(0.75), y - deep * 0.75, 0.014);
  times(11, (i) => { const a = (i / 11) * TAU + 0.2; heap.limb(iron, Array.from({ length: 7 }, (_, k): V3 => { const t = k / 6, r = bowl(t); return [x + r * cos(a), y + 0.05 * (1 - t) ** 6 - deep * t, z + r * sin(a)]; }), 0.0145, 9, 5); });
  heap.limb(iron, [[x, y - deep + 0.02, z], [x, low, z]], 0.034, 4, 8);
  times(3, (i) => { const a = (i / 3) * TAU + 0.5; heap.limb(iron, [[x, low + 0.24, z], [x + 0.17 * cos(a), low + 0.12, z + 0.17 * sin(a)], [x + 0.3 * cos(a), low + 0.01, z + 0.3 * sin(a)]], 0.018, 6, 6); });
  // Coals to its brim, and two billets laid over them.
  times(26, (i) => { const a = i * 2.4, r = R * 0.82 * Math.sqrt(i / 26); heap.stone({ color: i % 3 === 0 ? "#ff7a26" : i % 3 === 1 ? "#e2441a" : "#3a1712", glow: [1.5, 0.9, 0.1][i % 3]!, rough: 1 }, [x + r * cos(a), y - 0.09 + 0.03 * sin(i * 3), z + r * sin(a)], 0.085, 0.065, 0.08, i + 2, 1); });
  heap.limb({ color: "#3b1f17", under: "#ff6a22", of: "wood", rough: 1, glow: 0.35 }, [[x - 0.26, y + 0.02, z + 0.1], [x + 0.02, y + 0.11, z], [x + 0.24, y + 0.2, z - 0.08]], 0.045, 8, 7, 0.15);
  heap.limb({ color: "#3b1f17", under: "#ff6a22", of: "wood", rough: 1, glow: 0.35 }, [[x + 0.25, y + 0.0, z + 0.12], [x, y + 0.1, z + 0.05], [x - 0.2, y + 0.22, z - 0.1]], 0.04, 8, 7, 0.15);
  she.add(heap.mesh(stuff.plain, false));
}

/** What burns in it. It leaps when a card is given to it. */
export function flamesOf({ she, light, onFrame }: Making): void {
  const leaps = { value: 0 }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).translate(0, 0.78, 0), new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, leaps }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "uniform float leaps; varying vec2 q; void main() { q = vec2(position.x, position.y + .22); vec4 e = modelViewMatrix * vec4(0., 0., 0., 1.); e.xy += position.xy * vec2(1.0 + .12 * leaps, .92 + .5 * leaps); gl_Position = projectionMatrix * e; }",
    fragmentShader: /* glsl */ `uniform float clock, leaps; varying vec2 q;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      float f(vec2 p) { return n(p) * .62 + n(p * 2.1 + 9.) * .38; }
      void main() {
        vec2 p = q - vec2(0., .27); float t = clock * 1.25, y = max(0., p.y), high = 1.52 + .12 * sin(clock * 3.1) + .08 * sin(clock * 7.7 + 1.);
        // It is one body over the coals; the air it goes up through bends it, eats into it from both sides, and tears its tips off.
        float bend = (f(vec2(p.y * 1.1 - t * 1.1, 3.)) - .5) * .75 * smoothstep(.1, 1.3, y), x = p.x + bend;
        float u = y / high, wide = .40 * pow(max(0., 1. - u), .72) * (.84 + .50 * sin(3.14159 * pow(min(1., u * 1.35), .75))) * sqrt(max(0., 1. - pow(min(0., p.y) / .30, 2.)));
        float licks = f(vec2(x * 4.6 + 5., p.y * 1.35 - t * 2.2)), fine = f(vec2(x * 9., p.y * 3. - t * 3.7));
        float v = (wide - abs(x)) / .36 - (licks * 2.5 - .80) * smoothstep(.02, .75, y) * (.55 + .75 * u) - (fine - .5) * .30 * smoothstep(.05, .5, y);
        float foot = smoothstep(-.29, -.12, p.y); v = min(v, 1.2);
        float s1 = smoothstep(.0, .055, v), s2 = smoothstep(.17, .25, v), s3 = smoothstep(.40, .52, v), s4 = smoothstep(.64, .84, v);
        vec3 col = mix(vec3(.93, .27, .05), vec3(.70, .11, .04), u) * s1;
        col = mix(col, mix(vec3(1., .50, .10), vec3(1., .36, .06), u), s2);
        col = mix(col, mix(vec3(1., .76, .28), vec3(1., .62, .16), u), s3);
        col = mix(col, vec3(1., .94, .70), s4);
        float al = s1 * .96 * foot; col *= foot;
        float r = length((p - vec2(0., .36)) * vec2(1., .74)); vec3 air = vec3(1., .30, .06) * .40 * exp(-r * r * 3.4) * max(0., 1. - r * .9) * (1. - al);
        gl_FragColor = vec4(col * (1. + .25 * leaps) + air * (1. + leaps), al);
        #include <colorspace_fragment>
      }`,
  }));
  m.position.set(RIM[0], RIM[1] - 0.12, Z + 0.05);
  m.frustumCulled = false;
  m.renderOrder = 62;
  she.add(m, sparks(light));
  onFrame((now) => { leaps.value = now.leaps; });
}

function sparks(l: Light): THREE.Points {
  const N = 44, g = new THREE.BufferGeometry(), seeds: number[] = [];
  times(N, (i) => seeds.push((i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.56984) % 1));
  g.setAttribute("position", new THREE.Float32BufferAttribute(seeds, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: l.clock, power: l.power, scale: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float clock, scale, power; varying float hot; void main() {
      float age = fract(position.y + clock * (.16 + .14 * position.x)), up = age * (1.5 + 1.9 * position.z); vec3 p = vec3((position.x - .5) * .5 * (1. - .4 * age) - .62 * age * age * (1. + position.z) + .10 * sin(clock * 1.9 + position.x * 40. + age * 7.) * age, up, (position.z - .5) * .4);
      hot = (1. - age) * smoothstep(0., .06, age) * (.55 + .45 * sin(clock * 13. + position.x * 90.)) * power; vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = scale * (.030 + .034 * fract(position.x * 19.)) * (1. - .45 * age) / -e.z; }`,
    fragmentShader: `varying float hot; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(vec3(1., .36, .08), vec3(1., .84, .5), hot) * exp(-r * r * 4.) * max(0., 1. - r * r) * hot * 2.4, 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { m.material.uniforms["scale"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.position.set(RIM[0], RIM[1] + 0.1, Z);
  m.frustumCulled = false;
  m.renderOrder = 63;
  return m;
}
