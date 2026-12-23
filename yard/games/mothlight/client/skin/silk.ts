// The silk round Pip: as long as there is Block, a shell of wound thread stands round Pip, more thread the more of it.
// A blow it holds pushes it in where it lands, and it swings back and hums; a blow that is too much for it tears it open
// from there. `makeSilk` keeps what happens to it and when, `makeShell` draws one moment of it.

import * as THREE from "three";
import type { Pen } from "./pen.ts";
import type { Spot, Weather } from "./show.ts";
import { C, fade, out, rnd } from "./strikes.ts";

/** How long it is wound, hums after a blow, tears, and comes loose once the Block is gone, in ms. */
export const SILK = { wound: 460, hums: 620, tears: 640, loose: 520 } as const;
/** Blows seen in it at once. */
const MOST = 4;
const NEVER = -1e9;

/** One moment of it. */
export type Silk = {
  /** 0 to 1: how much thread there is. */
  readonly thick: number;
  /** 0 to 1: how far up it is wound. */
  readonly wound: number;
  /** 0 to 1: how far it has come loose. */
  readonly loose: number;
  /** Ms since a blow tore it, or -1; and which blow that was. */
  readonly torn: number; readonly tornBy: number;
  /** The blows it has held of late: ms since each, how hard (0 to 1), and which of the turn it was. */
  readonly held: readonly { readonly ms: number; readonly force: number; readonly k: number }[];
};

/** How much thread there is for so much Block: 5 is a few turns, 30 nearly hides Pip. */
export const thickOf = (block: number): number => (block <= 0 ? 0 : 0.2 + 0.8 * (1 - Math.exp(-block / 16)));

export function makeSilk() {
  let said = 0, thick = 0, was = 0, thickAt = NEVER, woundAt = NEVER, looseAt = NEVER, tornAt = NEVER, k = 0;
  let held: { readonly t: number; readonly force: number; readonly k: number }[] = [];
  const thickNow = (t: number): number => { const u = Math.min(1, Math.max(0, (t - thickAt) / 260)); return was + (thick - was) * u * (2 - u); };
  return {
    /** The page says how much Block there is. `still`: it is simply so. */
    set(t: number, next: number, still: boolean) {
      if (next === said && !still) return;
      if (next > said && (said <= 0 || tornAt !== NEVER)) [was, woundAt, tornAt, looseAt, held] = [thickOf(next), still ? NEVER : t, NEVER, NEVER, []];
      else was = still ? thickOf(next) : thickNow(t);
      // Torn, it is gone already; spent or run out, it comes loose once the last blow has stopped humming in it.
      if (next <= 0 && said > 0 && tornAt === NEVER) looseAt = still ? NEVER : t + (t - (held.at(-1)?.t ?? NEVER) < SILK.hums ? 260 : 0);
      if (still) { held = []; tornAt = looseAt = NEVER; }
      if (next > 0) [thick, thickAt] = [thickOf(next), still ? NEVER : t];
      said = next;
    },
    /** A blow lands on it at `t`: what it holds, and what goes through. */
    struck(t: number, holds: number, through: number) {
      if (holds <= 0) return;
      if (through > 0) tornAt = t;
      else held = [...held.slice(1 - MOST), { t, force: Math.min(1, 0.35 + holds / 24), k }];
      k++;
    },
    at(t: number): Silk | null {
      const torn = t - tornAt, loose = t - looseAt, wound = Math.min(1, (t - woundAt) / SILK.wound);
      if (tornAt !== NEVER ? torn >= SILK.tears : looseAt !== NEVER ? loose >= SILK.loose : said <= 0) return null;
      return {
        thick: thickNow(t), wound, loose: looseAt === NEVER ? 0 : Math.max(0, loose / SILK.loose), torn: tornAt === NEVER || torn < 0 ? -1 : torn, tornBy: k - 1,
        held: held.filter((h) => t >= h.t && t - h.t < SILK.hums).map((h) => ({ ms: t - h.t, force: h.force, k: h.k })),
      };
    },
    moving: (t: number) => t - woundAt < SILK.wound || t - thickAt < 260 || t - tornAt < SILK.tears || t < looseAt + SILK.loose || held.some((h) => t - h.t < SILK.hums),
  };
}

/** Where on it blow `k` lands, seen from its middle: on the side the foes are, a little higher or lower each time. */
const sideOf = (k: number): THREE.Vector3 => new THREE.Vector3(0.86, 0.34 * Math.sin(k * 2.4 + 0.5), 0.42).normalize();
/** Its half width, height and depth, in heights of Pip's. */
const WIDE = 0.71, HIGH = 0.7, DEEP = 0.42;
/** Where a blow it holds is seen to land, beside Pip's middle. */
export const SKIN = 0.66;

const VERTEX = /* glsl */ `
  uniform vec4 blows[${MOST}]; uniform float force[${MOST}]; uniform vec4 rip; uniform float loose, time;
  varying vec3 q; varying vec3 n; varying vec2 glass; varying float humming;
  void main() {
    q = position;
    float push = .012 * sin(time * 1.7 + q.y * 3.), hum = 0.;
    for (int i = 0; i < ${MOST}; i++) {
      float s = blows[i].w;
      if (s < 0.) continue;
      float d = acos(clamp(dot(q, blows[i].xyz), -1., 1.));
      // In at once where it lands, out past its place, and to rest; a shiver runs round the rest of it.
      push -= force[i] * .34 * exp(-d * d * 2.6) * exp(-s * 7.) * cos(s * 21.);
      push += force[i] * .035 * sin(d * 8. - s * 46.) * exp(-s * 6.5);
      hum += force[i] * exp(-pow((d - s * 8.5) * 2.2, 2.)) * exp(-s * 3.);
    }
    if (rip.w >= 0.) push += .5 * rip.w * (1. - .4 * dot(q, rip.xyz));
    push += .16 * loose;
    humming = hum;
    n = normalize(normalMatrix * (q / vec3(${WIDE}, ${HIGH}, ${DEEP})));
    // A cocoon: wide where the wings are, drawn in over the head.
    vec3 egg = vec3(q.x, q.y, q.z) * vec3(1. - .2 * q.y * smoothstep(-.4, 1., q.y), 1., 1.);
    vec4 at = modelMatrix * vec4(egg * (1. + push), 1.);
    glass = at.xy;
    gl_Position = projectionMatrix * viewMatrix * at;
  }`;

const FRAGMENT = /* glsl */ `
  uniform vec4 rip; uniform vec2 lamp; uniform float thick, wound, loose, time, mirrored, before, burns;
  varying vec3 q; varying vec3 n; varying vec2 glass; varying float humming;
  float hash(float x) { return fract(sin(x * 127.1 + 3.7) * 43758.5453); }
  float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  // Thread wound round \`axis\`, \`many\` turns of it, each lying a little its own way; more of them are there the thicker it is.
  vec2 thread(vec3 axis, float many, float salt) {
    float c = dot(q, normalize(axis)) * many + .9 * (noise(q * 2.3 + salt) - .5) + salt, turn = floor(c), f = abs(fract(c) - .5), aa = fwidth(c);
    float there = step(hash(turn + salt * 9.), .18 + .82 * thick), w = .05 + .09 * hash(turn * 3. + salt);
    float line = (1. - smoothstep(w, w + max(aa, .02), f)) * there * smoothstep(1.1, .3, aa);
    return vec2(line * (.45 + .55 * hash(turn * 7. + salt)), line * step(.8, hash(turn * 5. + salt)));
  }
  void main() {
    float face = abs(n.z), edge = 1. - face;
    vec2 a = thread(vec3(.18, 1., .1), 12.5, 1.), b = thread(vec3(-.42, 1., .25), 11., 2.), c = thread(vec3(.75, .8, -.2), 9., 3.), d = thread(vec3(-.85, .7, .3), 8., 4.);
    float lines = max(max(a.x, b.x), max(c.x * .8, d.x * .8)), bright = max(max(a.y, b.y), max(c.y, d.y));
    float film = (.05 + .16 * thick) * (.55 + .75 * noise(q * vec3(3., 7., 3.) + 5.));
    // Pip's face stays seen through the front of it.
    float open = mix(1., mix(.34, 1., smoothstep(.12, .62, edge)), before);
    float cover = (film + lines * (.34 + .3 * thick)) * open + pow(edge, 2.) * (.1 + .2 * thick + (.3 + .3 * thick) * lines);
    float white = bright * .3 + humming * (.35 + .65 * lines) + pow(edge, 5.) * .2 * lines;
    cover += humming * (.12 + .5 * lines);
    // It is wound from the feet up, and the end of the thread shines as it goes round.
    float up = q.y * .5 + .5 + .05 * atan(q.z, q.x) / 3.1416, lead = wound * 1.16;
    cover *= 1. - smoothstep(lead - .05, lead, up);
    if (wound < 1.) { float tip = exp(-pow((up - lead + .05) * 16., 2.)); white += tip * .8; cover += tip * lines * .7; }
    if (rip.w >= 0.) {
      float far = acos(clamp(dot(q, rip.xyz), -1., 1.)) / 3.1416, s = rip.w / ${(SILK.tears / 1000).toFixed(2)}, hole = 1.25 * (1. - pow(1. - min(1., s * 1.25), 2.4));
      float ragged = far + .34 * (noise(q * vec3(2., 9., 2.) + 1.) - .5) + .12 * (noise(q * 17.) - .5);
      cover *= smoothstep(hole, hole + .02, ragged);
      float lip = exp(-pow((ragged - hole) * 13., 2.)) * (1. - s);
      white += lip; cover = cover * (1. - .75 * s) + lip * cover * 1.6;
    }
    if (loose > 0.) cover *= smoothstep(loose * 1.3 - .3, loose * 1.3, noise(q * vec3(3., 8., 3.) + 2.)) * (1. - loose);
    // Lit by the lantern beside it, by the moon elsewhere.
    float warm = exp(-dot(glass - lamp, glass - lamp) * 1.5) * burns;
    vec3 dye = mix(vec3(.70, .80, .95), vec3(1., .89, .68), clamp(warm * 1.3, 0., 1.)) * (.62 + .55 * warm);
    dye = mix(dye, vec3(1., .985, .94), clamp(white, 0., 1.));
    float al = clamp(cover, 0., .96);
    if (al < .004) discard;
    dye = mix(dye, pow(dye, vec3(2.2)), mirrored);
    gl_FragColor = vec4(dye * al, al * .62);
  }`;

/** The shell itself, its far side behind Pip and its near side before. */
export function makeShell() {
  const root = new THREE.Group(), ball = new THREE.SphereGeometry(1, 56, 40);
  const shared = {
    blows: { value: Array.from({ length: MOST }, () => new THREE.Vector4(0, 0, 1, -1)) }, force: { value: Array.from({ length: MOST }, () => 0) },
    rip: { value: new THREE.Vector4(0, 0, 1, -1) }, lamp: { value: new THREE.Vector2() }, thick: { value: 0 }, wound: { value: 1 }, loose: { value: 0 }, time: { value: 0 }, mirrored: { value: 0 }, burns: { value: 1 },
  };
  for (const [before, side, order] of [[0, THREE.BackSide, 40], [1, THREE.FrontSide, 58]] as const) {
    const half = new THREE.Mesh(ball, new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, side, uniforms: { ...shared, before: { value: before } },
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    }));
    half.frustumCulled = false;
    half.renderOrder = order;
    root.add(half);
  }
  root.visible = false;
  return {
    root,
    mirror(on: boolean) { shared.mirrored.value = on ? 1 : 0; },
    /** Puts it round Pip as `silk` says it is, or away. */
    draw(silk: Silk | null, pip: Spot, lamp: { readonly x: number; readonly y: number }, burns: number, time: number) {
      root.visible = silk !== null;
      if (silk === null) return;
      root.position.set(pip.x + 0.03 * pip.size, pip.y + 0.03 * pip.size, 0);
      root.scale.set(WIDE * pip.size, HIGH * pip.size, DEEP * pip.size);
      for (let i = 0; i < MOST; i++) {
        const h = silk.held[i], v = shared.blows.value[i]!;
        if (h === undefined) { v.w = -1; continue; }
        const side = sideOf(h.k);
        v.set(side.x, side.y, side.z, h.ms / 1000);
        shared.force.value[i] = h.force;
      }
      const side = sideOf(silk.tornBy);
      shared.rip.value.set(side.x, side.y, side.z, silk.torn < 0 ? -1 : silk.torn / 1000);
      shared.lamp.value.set(lamp.x, lamp.y);
      [shared.thick.value, shared.wound.value, shared.loose.value, shared.time.value, shared.burns.value] = [silk.thick, silk.wound, silk.loose, time, Math.min(1.2, burns)];
    },
  };
}

/** What flies off it: light off a blow it holds, and its shreds as it tears. */
export function frays(silk: Silk, pip: Spot, ground: number, pen: Pen, sky: Weather) {
  const spot = (k: number): readonly [number, number] => { const s = sideOf(k); return [pip.x + s.x * WIDE * pip.size, pip.y + s.y * HIGH * pip.size]; };
  const glow = (x: number, y: number, reach: number, power: number) => { if (power > 0.02) sky.glows.push({ x, y, z: 0.6, reach, power, color: new THREE.Color().setRGB(C.silk[0], C.silk[1], C.silk[2], THREE.SRGBColorSpace) }); };
  for (const h of silk.held) {
    const [x, y] = spot(h.k), p = h.ms / 300;
    pen.put("star", x, y, 0.95 * (0.6 + h.force) * (1 - 0.5 * p), 0.6 * (0.6 + h.force), 0.4, C.foam, 0.8 * fade(p), 1, 0, 3);
    glow(x, y, 1.7, 0.8 * h.force * fade(h.ms / 420));
  }
  if (silk.torn < 0) return;
  const ms = silk.torn, [x, y] = spot(silk.tornBy), n = 14 + Math.round(20 * silk.thick), size = pip.size;
  pen.put("burst", x, y, size * (0.5 + 0.6 * out(ms / 200)), size * (0.5 + 0.6 * out(ms / 200)), 0.6, C.foam, 0.7 * fade(ms / 220), 1, 0.3, 3);
  glow(x, y, 2, 1.1 * fade(ms / 360));
  for (let i = 0; i < n; i++) {
    // Threads of it and torn bits, thrown back past Pip and to both sides; the bits sink to the water, the threads float.
    const born = 200 * rnd(i, 1) * rnd(i, 9), p = (ms - born) / (SILK.tears - born), bit = i % 3 === 0;
    if (p < 0 || p >= 1) continue;
    const a = Math.PI * (0.25 + 1.45 * rnd(i, 2)) - 0.9, far = size * (0.3 + 0.75 * rnd(i, 3)) * out(p * 1.2), s = p * 0.64;
    const at: readonly [number, number] = [x - size * 0.35 * rnd(i, 4) + Math.cos(a) * far, Math.max(ground, y + size * 0.55 * (rnd(i, 5) - 0.45) + Math.sin(a) * far * 0.8 - (bit ? 1.9 : 0.5) * s * s)];
    const long = size * (bit ? 0.1 + 0.12 * rnd(i, 6) : 0.3 + 0.45 * rnd(i, 6)), turn = a + (bit ? 7 : 2) * p * (rnd(i, 7) - 0.5), curl = (bit ? 1.2 : 2.4) * (rnd(i, 8) - 0.5) * (1 + p), wave = size * (bit ? 0.01 : 0.03);
    const strip = Array.from({ length: 14 }, (_, j) => {
      const u = j / 13 - 0.5, b = turn + curl * u;
      return [at[0] + Math.cos(b) * long * u - Math.sin(turn) * wave * Math.sin(u * 8 + ms / 70 + i), at[1] + Math.sin(b) * long * u + Math.cos(turn) * wave * Math.sin(u * 8 + ms / 70 + i)] as const;
    });
    const seen = Math.min(1, (1 - p) * 2);
    if (bit) pen.band(strip, (u) => size * 0.045 * Math.sin(Math.PI * (0.06 + 0.88 * u)) * (0.6 + 0.4 * Math.cos(ms / 90 + i)), C.silk, () => 0.55 * seen, "solid", 0.3, i % 2 ? 3 : -1);
    pen.band(strip, () => size * 0.011, C.foam, (u) => 0.95 * seen * Math.sin(Math.PI * (0.1 + 0.8 * u)), "light", 0.7, i % 4 ? 3 : -1);
  }
}
