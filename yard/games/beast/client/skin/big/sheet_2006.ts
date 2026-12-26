import * as THREE from 'three';
import { gloss, sides } from '../kit.ts';
import { Drape, Folds, type Pin, type Solid } from './drape.ts';
import { LIES } from './sheet-2006-lies.ts';
import type { Bead } from './strands.ts';

// The hospital sheet of SCP-2006 (2026-12-24, after its painting): how it is cut, what holds it, what is torn out of it, and how
// it lies. Its folds as it stands with both arms up are worked out once, finely, and kept (sheet-2006-lies.ts); from there on
// it is a cloth that comes after whatever is under it (drape.ts).
const { sin, cos, PI, min, max, abs, sqrt, floor, hypot } = Math;
const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
const smooth = (from: number, to: number, x: number): number => { const k = clamp((x - from) / (to - from)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
type Three = readonly [x: number, y: number, z: number];
/** The lines its limbs lie along (scp_2006.ts). */
export type Held = Readonly<Record<'trunk' | 'tail' | 'arm0' | 'arm1' | 'leg0' | 'leg1', readonly Bead[]>>;


/** Half its width, how far it hangs down in front and behind from its crown, and its points. */
const SHEET = { half: 27, front: 47, back: 32, across: 53, along: 73 } as const;
const MID = floor(SHEET.along * SHEET.back / (SHEET.front + SHEET.back));
/** Its lower edge is no straight one: it is lowest a little left of its middle, and one corner is torn away. */
const hemOf = (a: number): number => 1 - .47 * (abs(a - .8) / SHEET.half) ** 1.7 - .05 * smooth(7, 12, a) + .025 * sin(a * .7 + 1);
/** Where a point of it is in the cloth as it lies flat: `along` is 0 at its crown, up to its front edge and below 0 to its back one. */
const flat = (i: number, j: number): readonly [number, number] => {
  const a = -SHEET.half + 2 * SHEET.half * i / (SHEET.across - 1);
  return [a, j >= MID ? (j - MID) / (SHEET.along - 1 - MID) * SHEET.front * hemOf(a) : -(MID - j) / MID * SHEET.back];
};
/** What the head is under it, from the middle of the head: how high it is at its sides, how deep, and where its horns come out of it. */
export const DOME = { high: 8, deep: 7.4, wide: 10.4 } as const, HORN = { x: 8.3, y: 3.1, r: 3 } as const;
/** How hard it is drawn apart to its two sides: it is stiff with dirt. */
const WIDE = 2.4;
/** Its two holes, in the cloth as it lies flat. */
export const HOLES = [{ x: -3.5, y: 10.6, wide: 2.65, high: 2.2 }, { x: 3.5, y: 10.8, wide: 1.72, high: 1.4 }] as const;
/** Where a point of the cloth lies on the head, in the head's own room. */
function onHead(a: number, d: number): Three {
  const side = Math.sign(a) || 1, w = abs(a), e = hypot(w - HORN.x - .6, d);
  const top = DOME.high * sqrt(max(.05, 1 - (min(w, 9.6) / DOME.wide) ** 2)), turn = min(PI / 2, abs(d) / (.5 * (top + DOME.deep)) * .98), over = max(0, abs(d) - turn * (.5 * (top + DOME.deep)) / .98);
  const dome: Three = [a * .95, top * cos(turn) - over, Math.sign(d) * DOME.deep * sin(turn) * (1 - .4 * (w / 10) ** 2)];
  if (e > HORN.r + 2.4) return dome;
  // Round the root of a horn it stands upright.
  const out = max(e, HORN.r * .98) / max(e, .01), ring: Three = [side * (HORN.x + .5 + .1 * e), HORN.y - (w - HORN.x - .6) * out, d * out], k = 1 - smooth(HORN.r - .3, HORN.r + 2.4, e);
  return [mix(dome[0], ring[0], k), mix(dome[1], ring[1], k), mix(dome[2], ring[2], k)];
}
/** The coat of the cloth: seen from both sides, its stripes, its weave, its stains, its stitches, and what is torn out of it. */
export function linen() {
  const own = gloss(), base = own.material.onBeforeCompile, unit = { value: .013 };
  own.material.side = THREE.DoubleSide;
  own.material.userData['linen'] = true;
  own.material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.uniforms['unit'] = unit;
    shader.vertexShader = `attribute vec2 lies; attribute float fold; varying vec2 cut; varying float deep;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n cut = lies; deep = fold;');
    shader.fragmentShader = `varying vec2 cut; varying float deep;
      float cChance(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float cCloud(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(cChance(i), cChance(i + vec2(1, 0)), f.x), mix(cChance(i + vec2(0, 1)), cChance(i + 1.), f.x), f.y); }
      // The small folds between those that are reckoned: how high the cloth stands there, 0 to 1.
      float pleat(vec2 c) {
        float x = c.x + 3.4 * (cCloud(vec2(c.x * .13 + 3., c.y * .045)) - .5), far = smoothstep(4., 18., abs(c.y)), how = cCloud(vec2(c.x * .21, c.y * .06 + 9.));
        return .5 + (.36 * sin(x * 2.1 + 2. * cCloud(vec2(c.y * .08, 2.))) * smoothstep(.25, .7, how) + .2 * sin(x * 4.3 + 1.) * smoothstep(.45, .8, 1. - how)) * far + .16 * (cCloud(c * vec2(.8, .6)) - .5);
      }
      uniform float unit;
      float hem(float a) { return 1. - .47 * pow(abs(a - .8) / ${SHEET.half.toFixed(2)}, 1.7) - .05 * smoothstep(7., 12., a) + .025 * sin(a * .7 + 1.); }
      ${shader.fragmentShader}`
      .replace('#include <color_fragment>', `
        float low = cut.y > 0. ? ${SHEET.front.toFixed(2)} * hem(cut.x) - cut.y : ${SHEET.back.toFixed(2)} + cut.y, edge2 = min(low, ${SHEET.half.toFixed(2)} - abs(cut.x));
        float ragged = .35 + .55 * cCloud(vec2(cut.x * 1.3, 3.)) + .5 * cCloud(cut * 3.1);
        // Its threads hang out of its edge.
        float thread = step(.62, cChance(vec2(floor(cut.x * 5.), 7.))) * step(abs(fract(cut.x * 5.) - .5), .2);
        if (edge2 < ragged * .8 && !(thread > 0. && low < ragged && edge2 == low)) discard;
        float torn = 9., rim2 = 0.;
        ${[...HOLES.map((h) => [h.x, h.y, h.wide, h.high] as const), [-HORN.x - .6, 0, HORN.r, HORN.r] as const, [HORN.x + .6, 0, HORN.r, HORN.r] as const].map(([x, y, w, h], k) => `{ vec2 q = (cut - vec2(${x.toFixed(2)}, ${y.toFixed(2)})) / vec2(${w.toFixed(2)}, ${h.toFixed(2)}); float a = atan(q.y, q.x); torn = min(torn, (length(q) - 1. + .16 * (cCloud(vec2(a * 4. + ${k}., 1.)) - .4) + .1 * (cCloud(vec2(a * 14., ${k}.)) - .5)) * ${min(w, h).toFixed(2)}); }`).join('\n        ')}
        if (torn < 0.) discard;
        float fine = 1. - smoothstep(.12, .4, max(fwidth(cut.x), fwidth(cut.y)));
        float weave = (sin(cut.x * 34.) * sin(cut.y * 34.)) * .5 + (cCloud(vec2(cut.x * 2.2, cut.y * 14.)) + cCloud(vec2(cut.x * 14., cut.y * 2.2)) - 1.) * .9;
        // Its stripes are woven in: they are thin, and stay as sharp as they are wherever the cloth is bent.
        float near_ = max(.02, .75 * fwidth(cut.x)), stripe = abs(fract(cut.x / 2.05) - .5) * 2.05, faded = .74 + .26 * cCloud(vec2(cut.x * 1.1, cut.y * .35));
        vec3 cloth = vec3(.66, .60, .455) * (1. + .13 * (cCloud(cut * .42) - .5) + .10 * fine * weave);
        cloth = mix(cloth, vec3(.115, .175, .255), (1. - smoothstep(.13 - near_, .13 + near_, stripe)) * min(1., .16 / near_) * .82 * faded);
        // What it has been dragged through, most of it at its hem.
        float dirt = cCloud(cut * .33 + 7.) * .6 + cCloud(cut * 1.1) * .4, dirty = smoothstep(.56, .86, dirt + .46 * smoothstep(10., 0., low) - .42 * smoothstep(3., 13., low));
        cloth = mix(cloth, vec3(.155, .092, .040), .74 * dirty) * (1. - .24 * smoothstep(9., 0., low));
        cloth *= mix(.45, 1., smoothstep(0., .5, torn));
        // Two rows of stitches along its hem, and where it is turned over.
        float at1 = abs(edge2 - 2.1), at2 = abs(edge2 - 2.5);
        cloth *= 1. - .3 * (1. - smoothstep(.0, .16, abs(edge2 - 2.9)));
        cloth = mix(cloth, vec3(.72, .62, .42), .7 * (1. - smoothstep(.05, .11, at1)) * step(.3, fract((edge2 == low ? cut.x : cut.y) * 1.4)));
        float pleats = pleat(cut);
        float valley = smoothstep(-.08, .62, deep);
        diffuseColor.rgb *= cloth * mix(vec3(1.05), vec3(.46, .415, .35), valley) * (1. + .18 * smoothstep(0., .5, -deep)) * mix(.88, 1.05, pleats);
        if (!gl_FrontFacing) diffuseColor.rgb *= .4;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float h = pleat(cut) * .62 * unit, det = dot(px, r1);
          vec3 bent = normalize(abs(det) * normal + sign(det) * (dFdx(h) * r1 + dFdy(h) * r2));
          // Its folds are drawn a little deeper than they are.
          normal = mix(normal, bent, .8);
          normal = normalize(vec3(normal.xy * 2., normal.z)); }`)
      // The lamp behind it does not shine through it as it does round what is smooth.
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); if (directLight.direction.z < 0.) directLight.color *= .1;'))
      // The cool light of the room has less of it than the lamp: old linen stays yellow in its folds.
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, dot(outgoingLight, vec3(.333)) * vec3(1.07, 1.02, .87), .5);\n#include <opaque_fragment>')
      .replace('0.49 - polish.x * 0.45', '.94').replace('0.49 - polish.x * 0.5', '.94')
      // Cloth takes less of the cool light at its edges than what shines does.
      .replace('* edge *', '* edge * .06 *').replace('diffuse * vColor.rgb * polish.y', 'diffuseColor.rgb * polish.y');
  };
  own.material.customProgramCacheKey = () => 'linen 2006';
  return { ...own, unit };
}

const A = new THREE.Vector3(), B = new THREE.Vector3();
export const NO_WIND: Three = [0, 0, 0];
/** Where it holds: on its head, and at its two elbows. */
const HEAD = 0;
/** What holds the point of the cloth that lies flat at (`a`, `d`), if anything does: on what, where, and how hard. */
function pinOf(a: number, d: number): Omit<Pin, 'point'> | null {
  const w = abs(a), e = hypot(w - HORN.x - .6, d);
  if (e < HORN.r + 1.2) return { on: HEAD, at: onHead(a, d), hard: 1 };
  if (w < 10 && d > -7 && d < 12.6) return { on: HEAD, at: onHead(a, d), hard: .85 * (1 - smooth(8.6, 12.6, d)) * (1 - smooth(3, 7, -d)) * (1 - smooth(8, 10, w)) + .04 };
  if (abs(w - 21) < 1.7 && abs(d) < 2.6) return { on: a < 0 ? 1 : 2, at: [Math.sign(a) * (w - 21 + 1.6) * .9, 3.6 - abs(d) * .5 - max(0, w - 21), d * .9], hard: .8 };
  return null;
}
/** What is under it and what holds it, as the body is held now. */
export class Holds {
  readonly at: Float64Array;
  readonly solids: Solid[] = [];
  private readonly pins: readonly Pin[];
  private readonly frames = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()];
  /** Where each of its pins is in the cloth as it lies flat, for the way it goes over its back. */
  private readonly flats: readonly number[];
  constructor(pins: readonly Pin[], flat: ArrayLike<number>) { this.pins = pins; this.at = new Float64Array(pins.length * 3); this.flats = pins.flatMap(({ point }) => [flat[point * 2]!, flat[point * 2 + 1]!]); }
  /** What each pin holds on to, as the body is held now: its head, and its two elbows. */
  holdsOn(body: Held, head: THREE.Matrix4): readonly THREE.Matrix4[] {
    this.frames[0]!.copy(head);
    for (const k of [0, 1] as const) { const b = body[`arm${k}`][2]!; this.frames[k + 1]!.makeTranslation(b[0], b[1], b[2]); }
    return this.frames;
  }
  /** `off`: how far it is off its head, over its back. */
  by(body: Held, head: THREE.Matrix4, off = 0): this {
    const { solids, at } = this, frames = this.holdsOn(body, head), to = cape(this.flats, body.trunk[4]!, off);
    this.pins.forEach(({ on, at: [x, y, z] }, k) => {
      A.set(x, y, z).applyMatrix4(frames[on]!);
      if (off > 0) A.lerp(B.set(...to(k)), off);
      at[k * 3] = A.x; at[k * 3 + 1] = A.y; at[k * 3 + 2] = A.z;
    });
    solids.length = 0;
    const t = body.trunk, bar = (p: Bead, q: Bead, ra: number, rb: number, side = 0): void => { solids.push({ a: [p[0] + side * (p[3] - p[4]), p[1], p[2]], b: [q[0] + side * (q[3] - q[4]), q[1], q[2]], ra: p[4] + ra, rb: q[4] + rb }); };
    for (let i = 0; i + 1 < t.length; i++) for (const side of sides) bar(t[i]!, t[i + 1]!, i < 2 ? 2.6 : .8, i < 1 ? 2.2 : .8, side);
    for (const k of [0, 1] as const) { const a = body[`arm${k}`], l = body[`leg${k}`]; bar(a[0]!, a[2]!, .7, .9); bar(a[2]!, a[3]!, 1.5, 2); bar(l[0]!, l[2]!, 3.2, 3); bar(l[2]!, l[4]!, 2, 1.8); }
    if (off < .5) {
      const on = (x: number, y: number, z: number): Three => { A.set(x, y, z).applyMatrix4(head); return [A.x, A.y, A.z]; };
      solids.push({ a: on(-6.4, .8, -.2), b: on(0, 1.1, -.2), ra: 4.4, rb: 6.7 }, { a: on(0, 1.1, -.2), b: on(6.4, .8, -.2), ra: 6.7, rb: 4.4 }, { a: on(0, -4, 1), b: on(0, -7.4, 1.6), ra: 6, rb: 5.6 });
    }
    return this;
  }
}
/** Over its back, hung from its shoulders: where each point of the cloth is then. */
export const cape = (flat: ArrayLike<number>, neck: Bead, off: number) => (p: number): Three => { const a = flat[p * 2]!, d = flat[p * 2 + 1]!, far = abs(d); return [neck[0] + a * (.62 + .008 * far) + 5 * off, neck[1] + 3 - far * .8, neck[2] - 11 - (d > 0 ? 1.6 : 0) - .1 * far]; };

/** Lets it fall on the body as it stands there, finely, until it is still. */
export function bake(body: Held, head: THREE.Matrix4): Float64Array {
  const drape = new Drape({ across: SHEET.across, along: SHEET.along, flat }, .07), pins: Pin[] = [];
  for (let p = 0; p < SHEET.across * SHEET.along; p++) { const pin = pinOf(drape.flat[p * 2]!, drape.flat[p * 2 + 1]!); if (pin !== null) pins.push({ ...pin, point: p }); }
  const held = new Holds(pins, drape.flat).by(body, head), arms = [body.arm0, body.arm1] as const;
  drape.put((p) => {
    const a = drape.flat[p * 2]!, d = drape.flat[p * 2 + 1]!, w = abs(a), u = min(1.5, (w - 11) / 10), arm = arms[a < 0 ? 0 : 1], s = arm[0]!, e = arm[2]!, t = min(1, abs(d) / 13) * PI / 2;
    if (w < 11) A.set(...onHead(a, 0)).applyMatrix4(head); else A.set(mix(s[0], e[0], u), mix(s[1], e[1], u) + 6, mix(s[2], e[2], u));
    // It is let fall in folds, or all of what is too wide of it goes into one.
    return [A.x, A.y - 8 * (1 - cos(t)) - max(0, abs(d) - 13), A.z + Math.sign(d) * (10 * sin(t) + 1.7 * sin(a * 1.7 + 1.1 * sin(a * .47)) * smooth(7, 20, abs(d)))];
  });
  for (let k = 0; k < 360; k++) drape.steps(1 / 50, 12, 230, k < 260 ? .95 : .82, pins, held.at, held.solids, .3, NO_WIND, WIDE);
  return drape.at;
}

/** One more sheet, as it lies on `body` while that stands with its arms up: `kept` are its reckoned points then. */
export function sheetOf(body: Held, head: THREE.Matrix4): { readonly folds: Folds; readonly pins: readonly Pin[]; readonly holds: Holds; readonly kept: Float64Array } {
  const folds = new Folds({ across: SHEET.across, along: SHEET.along, flat }, unpacked(LIES)), { drape } = folds, kept = drape.at.slice(), pins: Pin[] = [], frames = new Holds([], []).holdsOn(body, head).map((m) => m.clone().invert());
  for (let point = 0; point < drape.flat.length / 2; point++) {
    const pin = pinOf(drape.flat[point * 2]!, drape.flat[point * 2 + 1]!);
    if (pin === null) continue;
    // It is held where it lies.
    A.set(kept[point * 3]!, kept[point * 3 + 1]!, kept[point * 3 + 2]!).applyMatrix4(frames[pin.on]!);
    pins.push({ ...pin, at: [A.x, A.y, A.z], point });
  }
  return { folds, pins, holds: new Holds(pins, drape.flat), kept };
}
/** How fine its points are kept, in its units, and how: each as its way from the one before it in its row, a byte for each of its three. */
const GRAIN = .055;
export function packed(points: ArrayLike<number>): string {
  let out = '';
  for (let j = 0; j < SHEET.along; j++) { const at = [0, 0, 0]; for (let i = 0; i < SHEET.across; i++) for (let k = 0; k < 3; k++) { const o = (j * SHEET.across + i) * 3 + k; if (i === 0) { const v = Math.round(points[o]! / GRAIN) + 32768; out += String.fromCharCode(v >> 8, v & 255); at[k] = v - 32768; } else { const d = max(-128, min(127, Math.round(points[o]! / GRAIN) - at[k]!)); at[k]! += d; out += String.fromCharCode(d + 128); } } }
  return btoa(out);
}
/** How the sheet lies, as it is kept: every fine point of it. */
export const kept = (): Float64Array => unpacked(LIES);
function unpacked(kept: string): Float64Array {
  const from = atob(kept), points = new Float64Array(SHEET.across * SHEET.along * 3), at = [0, 0, 0];
  let n = 0;
  for (let j = 0; j < SHEET.along; j++) for (let i = 0; i < SHEET.across; i++) for (let k = 0; k < 3; k++) { if (i === 0) { at[k] = (from.charCodeAt(n) << 8 | from.charCodeAt(n + 1)) - 32768; n += 2; } else at[k]! += from.charCodeAt(n++) - 128; points[(j * SHEET.across + i) * 3 + k] = at[k]! * GRAIN; }
  return points;
}
