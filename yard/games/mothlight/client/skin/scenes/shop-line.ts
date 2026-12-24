// What hangs on the trading boat's line, and what burns on her: five pieces of sailcloth with a lamp behind each, three
// small lamps in the straw, and Pip's own lights along her rail once she has bought them.

import * as THREE from "three";
import { RAIL, railAt } from "../../road/lighter.ts";
import type { Making, Now } from "./shop.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, abs, cos, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import { THINGS } from "./cove-things.ts";
import { PEG, PX, WICKS, on } from "./shop-plan.ts";

const WIDE = 230 / PX, HIGH = 376 / PX;
/** A cloth's own cut and folds: `u` across and `v` down, about the point of the line it is pegged at. */
const cloth = (i: number) => (u: number, v: number): V3 => {
  const x = (u - 0.5) * WIDE, from = (at: number): number => abs(u - at), pegged = min(from(0.3), from(0.7)), drop = (0.05 * ramp(pegged, 0, 0.3) + 0.012 * sin(u * 9 + i)) * (1 - v) ** 3;
  const pulls = Math.exp(-((pegged / 0.07) ** 2)) * Math.exp(-v * 5), side = max(0, abs(u - 0.5) * 2 - 0.86) / 0.14;
  const folds = 0.035 * sin(u * 21 + i * 2.1 + 1.6 * sin(v * 3 + i)) * (0.35 + 0.65 * v) + 0.03 * sin(u * 8 + i) * v, hem = 0.04 + 0.024 * sin(u * 13 + i * 1.9) + 0.016 * sin(u * 29 + i);
  return [x * (1 + 0.012 * sin(v * 7 + i * 1.3) * (u < 0.5 ? 1 : 0.7)) + 0.012 * sin(v * 11 + i * 2) * side, 0.022 - drop - v * HIGH * (1 + (hem / HIGH) * v ** 6), folds + 0.05 * pulls + 0.05 * v - 0.03 * side];
};
const LINEN: Stuff = { color: "#e6c08a", under: "#8a5a34", of: "cloth", rough: 0.92, thin: 1 };
const DYES = ["#f2d698", "#eed092", "#f4d892", "#ebcc90", "#f1d49a"] as const;
const PATCHED = ["#a8623c", "#5b6a86", "#94503c"] as const;

/** The line, and card `i`'s cloth on it with its two pegs: one group for each, about its own point of the line. */
export function lineOf({ she, stuff, onFrame }: Making): void {
  const rope = new Heap(), fore = on(74, 82, -0.42), main = on(1398, 78, -0.46);
  rope.rope(THINGS.rope, [fore, ...PEG.map(({ at }) => at), main], 0.017, 150);
  she.add(rope.mesh(stuff.plain, false));
  PEG.forEach(({ at, lean }, i) => {
    const sways = new THREE.Group(), hangs = new THREE.Group(), pegs: THREE.Object3D[] = [];
    sways.position.set(...at);
    she.add(sways);
    sways.add(hangs);
    const heap = new Heap(), cut = cloth(i), grain = (_x: number, _y: number, _z: number, u: number, v: number): V3 => [u * WIDE + i * 3.3, v * HIGH, v * 0.8];
    heap.sheet({ ...LINEN, color: DYES[i]! }, 26, 22, cut, grain);
    // Its hem, turned over and sewn, below the price wherever it waves, and the seam where two widths meet, beside the price.
    const hem: Stuff = { ...LINEN, color: "#b9824c", thin: 0.55 };
    for (const [n, f] of [[34, (k: number) => cut(k, 0.996)], [22, (k: number) => cut(0.004, k)], [22, (k: number) => cut(0.996, k)], [26, (k: number) => cut(k, 0.004)]] as const) heap.limb(hem, Array.from({ length: n + 1 }, (_, k) => f(k / n)), 0.011, n, 4);
    heap.sheet(hem, 2, 30, (u, v) => { const [x, y, z] = cut(0.33 + (i - 2) * 0.012 + (u - 0.5) * 0.02, v); return [x, y, z + 0.006]; }, grain);
    // Mended at a corner, clear of the price.
    if (i % 2 === 0) {
      const mend = (u: number, v: number): V3 => { const [x, y, z] = cut(0.045 + u * 0.115 + 0.012 * v, 0.915 + v * 0.055 - 0.008 * u); return [x, y, z + 0.024]; };
      heap.sheet({ ...LINEN, color: PATCHED[i / 2]!, thin: 0.6 }, 5, 3, mend, grain);
      times(5, (k) => { for (const v of [0, 1]) { const [x, y, z] = mend((k + 0.5) / 5, v); heap.limb({ color: "#f0ddb5", rough: 0.9 }, [[x - 0.004, y - 0.018, z + 0.004], [x + 0.004, y + 0.018, z + 0.004]], 0.003, 2, 4); } });
    }
    const sheet = heap.mesh(stuff.cloth);
    hangs.add(sheet);
    for (const s of [-1, 1]) {
      const peg = new Heap(), wood: Stuff = { color: "#e0b47c", under: "#8a5f3c", of: "wood", rough: 0.6, glow: 0.2 };
      for (const leg of [-1, 1]) peg.limb(wood, [[leg * 0.012, 0.05, 0.035], [leg * 0.018, 0, 0.045], [leg * 0.028, -0.12, 0.05]], (t) => 0.02 - 0.003 * t, 6, 6);
      peg.ball(wood, [0, 0.055, 0.035], 0.028, 0.026, 0.024, 8);
      const m = peg.mesh(stuff.plain, false);
      m.position.x = s * 0.2 * WIDE;
      sways.add(m);
      pegs.push(m);
    }
    onFrame((now) => {
      sways.rotation.z = -now.sways(i);
      sways.position.y = at[1] - now.sinks(i);
      const { here, x, y, turn, size } = now.cloth(i);
      hangs.visible = here;
      hangs.position.set(x, y, 0);
      hangs.rotation.z = -lean - turn;
      hangs.scale.set(size * now.wide, size * now.high, size);
      pegs.forEach((peg, k) => { peg.rotation.z = -now.pegs(i) * (k === 0 ? 1 : -0.8) - lean; });
    });
  });
}

/** The air about each lit cloth has a little of its lamp too. */
export function halos({ she, onFrame }: Making): void {
  const at: number[] = [], corner: number[] = [], index: number[] = [], power = new Float32Array(PEG.length * 4);
  PEG.forEach(({ at: [x, y, z] }, i) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { at.push(x + a * WIDE * 0.98, y - HIGH * 0.54 + b * HIGH * 0.82, z - 0.22); corner.push(a, b); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new THREE.BufferGeometry(), burn = new THREE.BufferAttribute(power, 1);
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("corner", new THREE.Float32BufferAttribute(corner, 2)); g.setAttribute("burn", burn); g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "attribute vec2 corner; attribute float burn; varying vec2 q; varying float much; void main() { q = corner; much = burn; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: /* glsl */ `varying vec2 q; varying float much; void main() { vec2 d = max(abs(q) - vec2(.40, .46), 0.) / vec2(.60, .54); float r = min(1., length(d)); gl_FragColor = vec4(vec3(.50, .20, .045), .42) * pow(1. - r, 2.4) * .33 * much;
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = 40;
  onFrame((now) => { PEG.forEach((_, i) => power.fill(now.lamp(i), i * 4, i * 4 + 4)); burn.needsUpdate = true; });
  she.add(m);
}

/**
 * The three lights of the hold: each burns in a scallop shell that stands open behind it. They were clay lamps with a spout and a
 * handle, and those were teapots at a glance (the owner, 2026-12-24: no kettle and no teapot in any game).
 */
export function holdLamps({ she, stuff }: Making): void {
  const heap = new Heap(), shell: Stuff = { color: "#eab99a", under: "#8c4f49", of: "stone", rough: 0.5 }, tallow: Stuff = { color: "#f1e2c0", under: "#a08a66", of: "stone", rough: 0.7 };
  const R = 0.118, RIBS = 9;
  WICKS.forEach(([x, y, z], i) => {
    // The hinge, and the fan from it: ribs that run out to a rim of as many small arches.
    const fan = (u: number, v: number): readonly [number, number, number] => { const a = PI * mix(0.06, 0.94, u), rib = abs(sin(RIBS * PI * u)), r = R * v * (0.93 + 0.07 * rib); return [cos(a) * r, sin(a) * r, 0.011 * v * rib]; };
    heap.within([x, y - 0.062, z - 0.035], [0, i === 1 ? 0.18 : -0.18, 0]);
    heap.sheet(shell, 72, 8, (u, v) => { const [p, q, rib] = fan(u, v); return [p, 0.012 + q, -0.012 - 0.034 * sin(PI * 0.62 * v) + 0.03 * v * v + rib]; });
    heap.sheet(shell, 72, 6, (u, v) => { const [p, q, rib] = fan(1 - u, v); return [p * 0.94, 0.03 * v * v + rib * 0.7, q * 0.72]; });
    heap.turned(tallow, [[0, 0.004], [0.027, 0.004], [0.026, 0.05], [0.018, 0.054], [0, 0.052]], 0, 0, 0.036, 14);
  });
  heap.within([0, 0, 0]);
  she.add(heap.mesh(stuff.plain, false));
}

/** Small flames, each as high as its lamp burns: on the wicks of the hold and in the lights on her rail. */
export function smallFlames({ she, light, onFrame }: Making, spots: readonly V3[], size: number, burns: (now: Now, i: number) => number, goes?: (now: Now, i: number) => V3): void {
  const g = new THREE.BufferGeometry(), at: number[] = [], corner: number[] = [], index: number[] = [], power = new Float32Array(spots.length * 4);
  spots.forEach((p, i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { at.push(...p); corner.push(x, y, i); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const stands = new THREE.Float32BufferAttribute(at, 3);
  g.setAttribute("position", stands);
  g.setAttribute("corner", new THREE.Float32BufferAttribute(corner, 3));
  const burn = new THREE.BufferAttribute(power, 1);
  g.setAttribute("burn", burn);
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { clock: light.clock, size: { value: size } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: "attribute vec3 corner; attribute float burn; uniform float size; varying vec3 q; varying float much; void main() { q = corner; much = burn; vec4 e = modelViewMatrix * vec4(position, 1.); e.xy += corner.xy * size; e.z += .03; gl_Position = projectionMatrix * e; }",
    fragmentShader: /* glsl */ `uniform float clock; varying vec3 q; varying float much;
      void main() {
        if (much < .004) discard;
        float w = clock * (6. + 1.7 * fract(q.z * .37)) + q.z * 9., high = .52 * (.55 + .45 * much) + .03 * sin(w), y = (q.y + .06) / high, u = clamp(y, 0., 1.), lean = .05 * sin(w * .7) * u * u;
        float body = .155 * pow(sin(3.14159 * pow(u, .58)), .85) + .001, in_ = smoothstep(body * 1.12, body * .72, abs(q.x - lean)) * step(0., y) * step(y, 1.);
        vec3 c = mix(vec3(1., .93, .68), vec3(1., .56, .13), smoothstep(.35, 1., u)); c = mix(c, vec3(1., .52, .16), smoothstep(.45, 1., abs(q.x - lean) / body) * .7);
        float r = length(q.xy - vec2(0., .14)), g = (.55 * exp(-r * r * 22.) + .2 * exp(-r * r * 5.)) * max(0., 1. - r) * much;
        gl_FragColor = vec4(c * in_ * min(1., much * 1.5) + vec3(1., .55, .20) * g, in_ * min(1., much * 1.5));
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 59;
  onFrame((now) => {
    spots.forEach((_, i) => { const much = burns(now, i); power.fill(much, i * 4, i * 4 + 4); if (goes !== undefined && much > 0) { const p = goes(now, i); times(4, (k) => { stands.setXYZ(i * 4 + k, ...p); }); } });
    burn.needsUpdate = true;
    stands.needsUpdate = goes !== undefined;
  });
  she.add(m);
}

const MOST = RAIL.most + 1;
/** The lights she has bought hang along her rail from the bow, small ones, and a bare hook waits for the next. */
export function railLights(it: Making): void {
  const { she, stuff, onFrame } = it;
  const { iron, brass } = THINGS, hookOf = (heap: Heap): Heap => heap.limb(brass, [[0, 0.02, -0.03], [0, 0.025, 0.05], [0, -0.05, 0.07], [0.03, -0.09, 0.07], [0.035, -0.13, 0.07], [0, -0.15, 0.07], [-0.03, -0.12, 0.07]], 0.0095, 18, 6);
  const lamp = new Heap();
  lamp.limb(iron, [[0, 0.02, -0.03], [0, 0.025, 0.04], [0, -0.1, 0.05]], 0.008, 8, 5);
  lamp.turned(iron, [[0, -0.08], [0.02, -0.09], [0.075, -0.145], [0.078, -0.155], [0.055, -0.155]], 0, 0, 0.05, 6).turned(iron, [[0.06, -0.29], [0.078, -0.295], [0.078, -0.315], [0, -0.32]], 0, 0, 0.05, 6);
  times(6, (i) => { const a = (i / 6) * TAU; lamp.limb(iron, [[0.055 * cos(a), -0.15, 0.05 + 0.055 * sin(a)], [0.066 * cos(a), -0.295, 0.05 + 0.066 * sin(a)]], 0.005, 2, 4); });
  const glass = new THREE.CylinderGeometry(0.05, 0.06, 0.138, 12, 1, true).translate(0, -0.222, 0.05);
  const all = Array.from({ length: MOST }, () => { const g = new THREE.Group(); she.add(g); return g; });
  const shape = lamp.mesh(stuff.plain, false), hook = hookOf(new Heap()).mesh(stuff.plain, false), pane = new THREE.MeshBasicMaterial({ color: "#ffae4a", transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const g of all) g.add(new THREE.Mesh(shape.geometry, stuff.plain), new THREE.Mesh(glass, pane));
  she.add(hook);
  /** Where the `i`th hangs. */
  const spot = (now: Now, i: number): V3 => {
    const { lights, hook: next, form } = now.stall, rail = RAIL[form], n = min(RAIL.most, lights), step = min(44, rail.long / max(1, n + (next ? 1 : 0) - 1)), x = rail.x + 15 + i * step;
    return on(x, railAt(x) + 3, 0.02 - 1.15 * ramp(x, 210, 20) ** 2);
  };
  onFrame((now) => {
    const n = min(RAIL.most, now.stall.lights);
    all.forEach((g, i) => { g.visible = i < n; if (i < n) { const [x, y, z] = spot(now, i), hung = i === n - 1 ? now.hung : null; g.position.set(x, y + (hung?.y ?? 0), z); g.rotation.z = (hung?.turn ?? 0) + 0.03 * sin(now.time * 1.3 + i * 1.7); g.scale.setScalar(hung?.size ?? 1); } });
    hook.visible = now.stall.hook;
    if (now.stall.hook) hook.position.set(...spot(now, n));
  });
  smallFlames(it, all.map((): V3 => [0, 0, 0]), 0.3, (now, i) => (i < min(RAIL.most, now.stall.lights) ? 0.8 : 0), (now, i) => { const [x, y, z] = spot(now, i); return [x, y - 0.27 + (i === now.stall.lights - 1 ? now.hung?.y ?? 0 : 0), z + 0.05]; });
}
