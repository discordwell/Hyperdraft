// The way the ferry comes, and what she leaves on it: smoke over her and a wake behind her. Both are worked out from
// where she was when they were made, so a page that has her in at once has them too.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { P3 } from "./end-kit.ts";
import { exp, max, min, ramp, sin, sqrt } from "./end-kit.ts";

/** Her course over the water, from far out between the first two beacons round to the left, close by: across and away, as a picture 4.63 to each side sees it. */
const WAY = [[3.4, -35], [5.6, -21], [5.7, -9.0], [0.62, -6.6]] as const;
/** How fast she comes, for how long, and in how long her way runs out of her; then she only drifts. */
const SPEED = 5.2, STEAMS = 4.2, SLOWS = 1.35, DRIFTS = 0.2;
const curve = (u: number, i: 0 | 1): number => { const v = 1 - u; return v * v * v * WAY[0][i] + 3 * v * v * u * WAY[1][i] + 3 * v * u * u * WAY[2][i] + u * u * u * WAY[3][i]; };
const N = 80, LONG = Array.from({ length: N + 1 }, () => 0);
for (let i = 1; i <= N; i++) LONG[i] = LONG[i - 1]! + Math.hypot(curve(i / N, 0) - curve((i - 1) / N, 0), curve(i / N, 1) - curve((i - 1) / N, 1));
const WHOLE = LONG[N]!;

/** How far along it she is `t` seconds after the page came, and how fast she goes, 0 to 1. */
export const gone = (t: number): number => WHOLE - (t < STEAMS ? SPEED * (STEAMS - t) + SPEED * SLOWS : SPEED * SLOWS * exp(-(t - STEAMS) / SLOWS)) + DRIFTS * (1 - exp(-max(0, t - STEAMS) / 22));
export const pace = (t: number): number => (t < STEAMS ? 1 : exp(-(t - STEAMS) / SLOWS));
/** Where that is. Before its first point and past its last the course runs straight on. */
export function along(s: number): readonly [x: number, z: number] {
  if (s <= 0 || s >= WHOLE) {
    const [a, b, from, over] = s <= 0 ? [WAY[0], WAY[1], WAY[0], s] : [WAY[2], WAY[3], WAY[3], s - WHOLE], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [from[0] + ((b[0] - a[0]) / l) * over, from[1] + ((b[1] - a[1]) / l) * over];
  }
  let i = 1;
  while (LONG[i]! < s) i++;
  const u = (i - 1 + (s - LONG[i - 1]!) / (LONG[i]! - LONG[i - 1]!)) / N;
  return [curve(u, 0), curve(u, 1)];
}

/** From the course's own measures to the sea's. */
export type Lay = (x: number, z: number) => readonly [x: number, z: number];

const PUFFS = 46, EVERY = 0.17;
/** Her smoke: puffs that rise, swell and are blown aft, lit from below where they leave her and by the moon after. */
export function makeSmoke(fog: THREE.Texture) {
  const g = new THREE.BufferGeometry(), at = new Float32Array(PUFFS * 12), corner = new Float32Array(PUFFS * 8), told = new Float32Array(PUFFS * 16), index: number[] = [];
  for (let i = 0; i < PUFFS; i++) { corner.set([-1, -1, 1, -1, 1, 1, -1, 1], i * 8); index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  const place = new THREE.BufferAttribute(at, 3), tells = new THREE.BufferAttribute(told, 4);
  g.setAttribute("position", place).setAttribute("corner", new THREE.BufferAttribute(corner, 2)).setAttribute("told", tells).setIndex(index);
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { fog: { value: fog }, moon: { value: new THREE.Vector2(-0.6, 0.8) } }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec2 corner; attribute vec4 told; varying vec2 at, turned; varying vec3 is;
      void main() {
        vec4 v = modelViewMatrix * vec4(position, 1.);
        float c = cos(told.y), s = sin(told.y);
        at = corner; turned = vec2(corner.x * c - corner.y * s, corner.x * s + corner.y * c) * .5 + .5; is = vec3(told.z, told.w, -v.z);
        v.xy += corner * told.x;
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 at, turned; varying vec3 is; uniform sampler2D fog; uniform vec2 moon;
      void main() {
        float thick = texture2D(fog, turned).a, r = dot(at, at);
        float a = smoothstep(.06, .62, thick * 1.15) * smoothstep(1., .25, r) * is.x;
        float lit = clamp(.42 + .5 * dot(at, moon) + .35 * (thick - .5), 0., 1.);
        vec3 c = mix(vec3(.022, .032, .075), vec3(.24, .31, .50), lit * lit) + vec3(1., .42, .12) * is.y * (.75 - .5 * at.y);
        gl_FragColor = vec4(mix(c, vec3(.03, .055, .12), 1. - exp(-is.z * .016)), a);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 36;
  return {
    mesh,
    /** `from` is where a puff left her when she was `s` along, and `k` her size there. */
    set(go: number, time: number, from: (s: number) => P3, k: number) {
      const clock = Number.isFinite(go) ? go : time, first = Math.floor(clock / EVERY);
      for (let i = 0; i < PUFFS; i++) {
        // The oldest are drawn first: they lie behind.
        const n = first - (PUFFS - 1 - i), age = clock - n * EVERY, life = age / (PUFFS * EVERY), seed = Math.abs(sin(n * 12.9898) * 43758.5453) % 1, [x, y, z] = from(gone(go - age));
        const drift = age * (0.62 + 0.25 * seed) + 0.05 * age * age, rise = 1.05 * (1 - exp(-age * 0.9)) + age * 0.11 + 0.12 * sin(n * 1.7) * life, r = (0.17 + 0.95 * life ** 0.75 * (0.75 + 0.5 * seed)) * k;
        const p = [x + drift * k, y + rise * k, z - 0.35 * age * k + 0.2 * (seed - 0.5)] as const;
        for (let q = 0; q < 4; q++) { at.set(p, (i * 4 + q) * 3); told.set([r, seed * 6.28 + age * (seed - 0.5) * 0.5, ramp(age, 0, 0.35) * (1 - life) ** 1.25 * 0.78, 0.42 * exp(-age * 2.1)], (i * 4 + q) * 4); }
      }
      place.needsUpdate = tells.needsUpdate = true;
    },
  };
}

const ROWS = 72, LENGTH = 30;
/** What her bow turns over and her screw leaves: two arms of foam that open behind her, and broken water between them. */
export function makeWake(clouds: THREE.Texture, ripples: THREE.Texture) {
  const g = new THREE.BufferGeometry(), at = new Float32Array(ROWS * 6), told = new Float32Array(ROWS * 6), index: number[] = [];
  for (let i = 1; i < ROWS; i++) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  const place = new THREE.BufferAttribute(at, 3), tells = new THREE.BufferAttribute(told, 3);
  g.setAttribute("position", place).setAttribute("told", tells).setIndex(index);
  const u = { clouds: { value: clouds }, ripples: { value: ripples }, clock: { value: 0 }, power: { value: 1 }, bow: { value: 3.5 }, ship: { value: 7 } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, ...LIGHT, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    // told: across, -1 to 1; how far behind her bow; how far out that is.
    vertexShader: "attribute vec3 told; varying vec3 at, lies; varying float away; void main() { at = told; lies = position; vec4 v = modelViewMatrix * vec4(position, 1.); away = -v.z; gl_Position = projectionMatrix * v; }",
    fragmentShader: /* glsl */ `
      varying vec3 at, lies; varying float away; uniform sampler2D clouds, ripples; uniform float clock, power, ship;
      void main() {
        float d = at.y, w = at.z, x = abs(at.x) * w, n = texture2D(clouds, lies.xz * .23 + vec2(0., clock * .012)).r, f = texture2D(ripples, lies.xz * .9 + vec2(clock * .05, -clock * .03)).b, r = texture2D(ripples, lies.xz * .37).b;
        // The arms: bright at the bow, broken after.
        float arm = w - .34 - x + (n - .5) * .35, crest = exp(-pow(arm / (.10 + .012 * d), 2.)) * exp(-d * .105) * smoothstep(-.1, .5, d);
        float curl = exp(-pow((arm - .35) / (.22 + .02 * d), 2.)) * exp(-d * .13) * .45;
        float churn = smoothstep(.95 + .05 * d, .1, x + (n - .5) * .8) * smoothstep(ship - .4, ship + .6, d) * exp(-(d - ship) * .13) * .9;
        float foam = (crest * (.4 + 1.2 * f) + curl * smoothstep(.35, .75, f * .6 + r * .5) + churn * smoothstep(.3, .8, f * .55 + n * .55)) * (.25 + .75 * power);
        // Her windows light it beside her, the moon the rest.
        float by = exp(-pow((d - ship * .5) / (ship * .42), 2.)) * exp(-max(0., x - 1.) * .8);
        vec3 c = (vec3(.30, .40, .62) * .62 + vec3(1., .56, .2) * .85 * by) * foam;
        gl_FragColor = vec4(c * exp(-max(away - 8., 0.) * .035), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 12;
  return {
    mesh,
    set(go: number, time: number, lay: Lay, k: number) {
      const s = gone(go), bow = 3.55 * k;
      for (let i = 0; i < ROWS; i++) {
        const d = LENGTH * (i / (ROWS - 1)) ** 1.6, [ax, az] = lay(...along(s + bow - d + 0.05)), [bx, bz] = lay(...along(s + bow - d - 0.05)), l = Math.hypot(ax - bx, az - bz) || 1, nx = (az - bz) / l, nz = -(ax - bx) / l;
        // Along her side the foam lies close to her; from there it opens.
        const w = 0.34 + 1.02 * k * sqrt(min(1, d / (2.6 * k))) + 0.2 * max(0, d - 2 * k) + 0.02 * sin(d * 1.3 - time * 1.7);
        for (const q of [0, 1]) { const side = q === 0 ? -1 : 1; at.set([(ax + bx) / 2 + nx * w * side, 0.015, (az + bz) / 2 + nz * w * side], (i * 2 + q) * 3); told.set([side, d, w], (i * 2 + q) * 3); }
      }
      place.needsUpdate = tells.needsUpdate = true;
      u.clock.value = time;
      u.power.value = pace(go);
      u.ship.value = 7.2 * k;
    },
  };
}
