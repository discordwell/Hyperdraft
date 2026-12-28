import * as THREE from 'three';
import type { Kit } from '../kit.ts';
import { coated, lumps, painted } from '../fodder/coats.ts';
import { type Cut, type Hangs, type V3, along, clamp, dice, mix, step } from './flesh.ts';

// What SCP-3125 and the pieces of it have in common (2026-12-24): one old pale skin, hands with five fingers, and the opening with five
// sides that goes in and in (the one on the sleeping computer's screen: ../scp_3125.ts).
const { sin, cos, abs, max, min, exp, PI } = Math;
export const FIFTH = 2 * PI / 5;

/** Its skin until the photograph of it is here: where it lies on the bone, and what shows in its hollows. */
const IVORY = [.66, .575, .50] as const, HOLLOW = [.36, .29, .24] as const, VEIN = [.42, .43, .46] as const;
/** How the bones take the light: a little of their own, and less of the cold rim than the kit gives, which is white on them. */
export const BONE: V3 = [0, .07, -.55];
/** Which piece of it a place is, by where its picture is laid on it: over the arm's own the hand's, the fingers' and their nails'. */
export const OWN_UV = { hand: 1.86, finger: 2, nail: 3 } as const;
const FLESH = Object.values(import.meta.glob<string>("./skin_3125.webp", { query: "?inline", import: "default", eager: true }))[0];
let worn: { readonly map: THREE.Texture; readonly here: { value: number } } | null = null;
/** Its skin as it was filmed, which joins itself round a limb and along it; it comes with the page's code, and is here some frames after it is asked for. */
function fleshOf(): NonNullable<typeof worn> {
  if (worn !== null) return worn;
  const map = Object.assign(new THREE.Texture(), { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, colorSpace: THREE.SRGBColorSpace, anisotropy: 4 }), here = { value: 0 };
  if (FLESH !== undefined && typeof Image !== "undefined") {
    const image = new Image();
    image.onload = () => { map.image = image; map.needsUpdate = true; here.value = 1; };
    image.src = FLESH;
  }
  return (worn = { map, here });
}
let drawn: THREE.DataTexture | null = null;
/** The skin of a limb, once round it across and once along it: grain that runs the way the bone does, stains, a few veins. Its last tenth is a hand's. */
function skin(): THREE.DataTexture {
  if (drawn !== null) return drawn;
  // A few veins, each a line that wanders down the limb.
  const veins = Array.from({ length: 5 }, (_, k) => ({ at: dice(k, 3), sways: .05 + .08 * dice(k, 4), slow: 2 + 3 * dice(k, 5), from: dice(k, 6) * .7, long: .2 + .3 * dice(k, 7) }));
  drawn = painted(128, 512, (u, v) => {
    const grain = lumps(u * 40, v * 26, 40), long = lumps(u * 14, v * 7 + 40, 14), stain = lumps(u * 4, v * 22 + 7, 4), fine = lumps(u * 64, v * 240, 64), cracks = lumps(u * 20, v * 12 + 90, 20), wide = lumps(u * 3, v * 9 + 20, 3);
    // Cords under the skin: light along their backs, dark beside them.
    const cords = step(.50, .80, long) - 1.1 * step(.42, .16, long);
    let dark = .30 * step(.40, .95, stain) + .24 * step(.35, .9, wide) + .16 * (grain - .5) + .10 * (fine - .5) + .55 * step(.03, 0, abs(cracks - .5)) * step(.5, .85, stain) - .20 * cords;
    let vein = 0;
    for (const { at, sways, slow, from, long: l } of veins) {
      if (v < from || v > from + l) continue;
      let d = abs(u - at - sways * sin(v * slow * 2 * PI + at * 9)); d -= Math.floor(d); d = min(d, 1 - d);
      vein = max(vein, step(.034, .006, d) * step(0, .05, v - from) * step(0, .05, from + l - v));
    }
    dark = clamp(dark);
    const c = (k: 0 | 1 | 2): number => mix(mix(IVORY[k], HOLLOW[k], dark), VEIN[k], .5 * vein);
    return [c(0), c(1), c(2), .13 - .14 * dark + .05 * grain];
  });
  drawn.wrapT = THREE.RepeatWrapping;
  return drawn;
}

/** What a coat is told every frame, beside its light. */
export type Torn = { /** How much of its picture is gone, 0 to 1. */ readonly gone: { value: number }; /** Which bands of it are, another number for others. */ readonly beat: { value: number }; /** How dark a limb is toward its root, 0 to 1: it hangs from somewhere no lamp reaches (limb.ts). */ readonly hides: { value: number }; /** How much of its colour is gone, 0 to 1: bone, in a place with no lamps (own-place.ts). */ readonly drains: { value: number }; /** 1 in a small picture of it, where its arm is lost in the dark under the elbow. */ readonly ends: { value: number } };
/**
 * Its skin, torn across as a bad picture is where some of it is gone (the script's last turn;
 * `goesOut`): bands as wide as they like, and what is left of them ends in flecks.
 */
export function bones(kit: Kit): Torn & { readonly material: THREE.Material } {
  const material = coated(kit, 'polished', { map: skin() }), base = material.onBeforeCompile, gone = { value: 0 }, beat = { value: 0 }, hides = { value: 0 }, drains = { value: 0 }, ends = { value: 0 };
  material.userData['torn'] = { gone, beat };
  material.customProgramCacheKey = () => 'five bones';
  material.onBeforeCompile = (shader, renderer) => {
    base.call(material, shader, renderer);
    Object.assign(shader.uniforms, { tornGone: gone, tornBeat: beat, rootHides: hides, boneDrains: drains, armEnds: ends, flesh: { value: fleshOf().map }, fleshHere: fleshOf().here });
    shader.fragmentShader = `uniform float tornGone, tornBeat, rootHides, boneDrains, armEnds, fleshHere;\n uniform sampler2D flesh;\n float tornDice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n${shader.fragmentShader}`
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (tornGone > 0.) {
          float band = tornDice(vec2(floor(gl_FragCoord.y / 9.), tornBeat)) * .7 + tornDice(vec2(floor(gl_FragCoord.y / 31.), tornBeat + 3.)) * .3;
          if (band < tornGone * 1.02 || tornDice(floor(gl_FragCoord.xy / 3.) + tornBeat) < tornGone * tornGone) discard;
        }
        // Its root goes over into the dark, and has no end there.
        if (rootHides > .5 && fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > smoothstep(.035, .19, vMapUv.y)) discard;
        // So has its forearm, where a small picture of it ends.
        if (armEnds > .5 && fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) > smoothstep(.44, .60, vMapUv.y)) discard;`)
      // Its skin is the skin of the whole of it, as it was filmed (art-runs' `whole.scene.a3-whole`, tools: skin_3125.webp): wrinkles across it, and they are deep.
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (fleshHere > .5 && vMapUv.y < ${OWN_UV.nail.toFixed(1)}) {
          float part = floor(vMapUv.y);
          vec2 at_ = part < .5 ? vec2(vMapUv.x, vMapUv.y * 3.7) : part < 1.5 ? vec2(vMapUv.x * 2., (vMapUv.y - ${OWN_UV.hand.toFixed(2)}) / .08 * .75) : vec2(vMapUv.x, (vMapUv.y - ${OWN_UV.finger.toFixed(1)}) / .09 * 1.7);
          at_.x += .5;
          vec2 dx_ = dFdx(at_), dy_ = dFdy(at_);
          vec3 photo = texture2D(flesh, at_).rgb, weighs = vec3(.3, .5, .2);
          float high = dot(photo, weighs), hx = dot(texture2D(flesh, at_ + dx_).rgb, weighs) - high, hy = dot(texture2D(flesh, at_ + dy_).rgb, weighs) - high;
          diffuseColor.rgb = photo * vColor.rgb;
          vec3 p_ = -vViewPosition, sx = dFdx(p_), sy = dFdy(p_), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
          normal = normalize(abs(det) * normal - .07 * sign(det) * (hx * r1 + hy * r2));
        }`)
      .replace('outgoingLight *= diffuse;', 'outgoingLight *= diffuse;\n if (vMapUv.y < 1.) outgoingLight *= mix(1.0, .04 + .96 * smoothstep(.47, .80, vMapUv.y), armEnds);\n outgoingLight *= mix(vec3(1.0), mix(vec3(.17, .10, .09), vec3(1.0), smoothstep(.08, .36, vMapUv.y)), rootHides);\n outgoingLight = mix(outgoingLight, vec3(.92, .95, 1.0) * dot(outgoingLight, vec3(.26, .55, .19)) * 1.15 + vec3(.10, .004, .0) * outgoingLight.r, boneDrains);');
  };
  return { material, gone, beat, hides, drains, ends };
}

/** A bone of a limb: how far along it, how wide to its sides (the way it hinges) and how thick from front to back. */
export type Girth = readonly [along: number, wide: number, thick: number];
/**
 * A limb straight down from its root, its front at +z: a skin over long bones, each thin in the middle, a little three-sided,
 * with two heads at each joint and the kneecap before them. `joints`: how far along each is.
 */
export function limb(cut: Cut, long: number, girths: readonly Girth[], joints: readonly number[], hangs: (down: number) => Hangs, { rows = 60, cols = 14, uv = [0, 0, 1, .9] as readonly [number, number, number, number], bow = .55, salt = 0, cuts = [] as readonly number[] } = {}): void {
  const here: number[] = [];
  // More rows where it bends.
  const at = (u: number): number => { let sum = 0, all = 0; const n = 48; const w = (x: number): number => .5 + 1.1 * joints.reduce((s, j) => s + exp(-(((x * long - j) / (long * .055)) ** 2)), 0); for (let i = 0; i < n; i++) { const x = (i + .5) / n; all += w(x); if (x < u) sum += w(x) * min(1, (u - i / n) * n); } return sum / all; };
  // `at` says how many of the rows are above a place: turned round here by looking it up.
  const table = Array.from({ length: 97 }, (_, k) => at(k / 96));
  const place = (u: number): number => { let k = 0; while (k < 95 && table[k + 1]! < u) k++; return (k + clamp((u - table[k]!) / ((table[k + 1]! - table[k]!) || 1))) / 96; };
  const downs = Array.from({ length: rows + 1 }, (_, i) => place(i / rows) * long);
  // Where it can be cut through, two rows lie on one another.
  for (const c of cuts) { const i = downs.findIndex(d => d > c); downs[i - 1] = c - .02; downs[i] = c + .02; }
  cut.sheet(rows, cols, (u, v) => {
    const down = downs[Math.round(u * rows)]!, a = v * 2 * PI, s = sin(a), c = cos(a);
    along(girths, down, here);
    let near = 0, seg = 0;
    for (const [k, j] of joints.entries()) { const d = (down - j) / (long * .028); near = max(near, exp(-d * d)); if (down > j) seg = k + 1; }
    const shaft = 1 - near;
    // Three-sided in the shaft with its edge in front; two heads and a kneecap at a joint, a hollow behind it.
    const crest = 1 + shaft * .05 * cos(3 * a) + near * (.05 * abs(s) ** 2 + .11 * max(0, c) ** 2 - .06 * max(0, -c) ** 2) + .07 * (lumps(v * 5, down * .32 + salt, 5) - .5);
    // Each bone is bowed a little its own way.
    const from = seg === 0 ? 0 : joints[seg - 1]!, to = seg < joints.length ? joints[seg]! : long, t = clamp((down - from) / max(.01, to - from)), bends = bow * sin(PI * t) * (seg % 2 === 0 ? 1 : -.8);
    const end = u === 0 || u === 1 ? 0 : 1;
    return [s * here[0]! * crest * end, -down, c * here[1]! * crest * end + bends];
  }, (_u, _v, p) => hangs(-p[1]), {
    uv, coat: BONE, tint: (_u, v, p) => {
      const down = -p[1], back = max(0, -cos(v * 2 * PI));
      let near = 0;
      for (const j of joints) { const d = (down - j) / (long * .03); near = max(near, exp(-d * d)); }
      // Warmer and a little darker round a joint, dark in the hollow behind it.
      const k = 1 - .55 * near * back - .16 * near;
      return [k, k * (1 - .10 * near), k * (1 - .17 * near)];
    },
  });
}

/** A hand's fingers: which way each goes out of it, where on its edge it grows, how long it is and how thick. The first is its thumb. */
export const FINGERS = [
  { turn: 1.02, at: [1.25, -3.1], long: 8.8, thick: 1.22 }, { turn: .42, at: [2.2, -6.5], long: 10.6, thick: 1.08 }, { turn: .07, at: [.76, -7.3], long: 11.6, thick: 1.1 }, { turn: -.29, at: [-.76, -7.1], long: 10.8, thick: 1.06 }, { turn: -.70, at: [-2.15, -6.1], long: 8.8, thick: .94 },
] as const;
/** Where a finger's two bones are, in its hand. */
export const fingerAt = (k: number, side: number): { readonly root: V3; readonly turn: number; readonly half: number } => { const f = FINGERS[k]!; return { root: [side * f.at[0], f.at[1], 0], turn: side * f.turn, half: f.long * .5 }; };
/**
 * A hand down from its wrist, the back of it at +z, `side` 1 with its thumb at +x: the wrist, the fan of its bones under the
 * skin, the knuckles, five fingers with three joints each and a nail. `hand`, `wrist` and `fingers` are the bones it hangs on; `full`: how much thicker than bones it is, as a glove, in the colour `tone`.
 */
export function hand(cut: Cut, side: number, hand_: number, wrist: number, fingers: readonly (readonly [root: number, half: number])[], { rows = 9, cols = 16, ring = 7, fine = 13, uv = [0, .9, 1, .1] as readonly [number, number, number, number], full = 1, tone = [1, 1, 1] as V3, coat = BONE } = {}): void {
  const palm = [[-2.6, .84, .82], [-.6, 1.12, 1.04], [1.2, 1.5, 1.22], [3.2, 2.3, 1.18], [5.2, 3.05, 1.12], [7, 3.25, 1.0], [8.5, 2.6, .7]] as const, here: number[] = [];
  cut.sheet(rows + 2, cols, (u, v) => {
    const t = clamp((u * (rows + 2) - 1) / rows), end = u === 0 || u === 1, y = 2.6 - 11.1 * t, a = v * 2 * PI, s = sin(a), c = cos(a);
    along(palm, -y, here);
    const x = s * here[0]! * (.5 + .5 * full), fan = step(1.5, 6, -y);
    // The bones of the hand stand out on its back like the ribs of a fan.
    let ribs = 0;
    for (const f of FINGERS.slice(1)) ribs = max(ribs, exp(-(((x - side * f.at[0] * (.35 + .65 * step(0, 7, -y))) / .42) ** 2)));
    const k = end ? 0 : 1;
    return [k * x + side * .5 * step(.5, 3, -y) * (1 - step(4, 8, -y)), y, k * (c * here[1]! * full * (c < 0 ? .72 : 1) + max(0, c) * fan * (.62 * ribs - .24) / full)];
  }, (_u, _v, p) => { const k = step(1.8, -1, -p[1]); return [[hand_, 1 - k], [wrist, k]]; }, { uv, coat, tint: (_u, v, p) => { const back = cos(v * 2 * PI), k = 1 - .16 * step(5, 8, -p[1]) - (back < 0 ? .22 * -back : 0); return [k * tone[0], k * .97 * tone[1], k * .95 * tone[2]]; } });
  FINGERS.forEach((f, n) => {
    const from = cut.points, [root, half] = fingers[n]!, l = f.long, girth = [[-.17 * l, .25, .25], [-.09 * l, .86, .8], [0, 1.2, 1.16], [.09 * l, 1.0, .96], [.27 * l, .76, .74], [.44 * l, .9, .86], [.5 * l, 1.02, .98], [.57 * l, .84, .8], [.68 * l, .68, .64], [.76 * l, .8, .72], [.83 * l, .72, .62], [.93 * l, .62, .5], [l, .3, .26]] as const;
    cut.sheet(fine, ring, (u, v) => {
      const down = mix(-.17 * l, l, u), a = v * 2 * PI, end = u === 0 || u === 1 ? 0 : 1;
      along(girth, down, here);
      const c = cos(a), pad = c < 0 ? .12 * step(.74 * l, .9 * l, down) : 0;
      return [sin(a) * here[0]! * f.thick * full * end, -down, (c * here[1]! * (1 + pad) + (c > 0 ? .1 * step(.8 * l, .95 * l, down) : 0)) * f.thick * full * end];
    }, (_u, _v, p) => { const k = step(-.06 * l, .06 * l, -p[1] - .5 * l); return [[root, 1 - k], [half, k]]; }, {
      uv, coat, tint: (_u, v, p) => { const down = -p[1] / l, back = cos(v * 2 * PI), nail = full === 1 && back > .5 && down > .84 ? 1 : 0, crease = exp(-(((down - .5) / .03) ** 2)) + exp(-(((down - .76) / .025) ** 2)), k = 1 - .2 * crease * max(0, back) - .3 * step(.08, -.08, down) - .2 * max(0, -back) - .25 * nail; return [k * tone[0], k * (nail > 0 ? .86 : .96) * tone[1], k * (nail > 0 ? .8 : .93) * tone[2]]; },
    });
    const { root: at, turn } = fingerAt(n, side);
    cut.moved(from, new THREE.Matrix4().makeRotationZ(turn).setPosition(...at));
  });
}

/** The corner `k` of five, `r` from the middle, the first straight up. */
export const corner = (k: number, r: number, turn = 0): readonly [number, number] => [sin(k * FIFTH + turn) * r, cos(k * FIFTH + turn) * r];
/**
 * The opening: five sides, and in it the same again, smaller and further in, `steps` times over, each with an edge that
 * glows, to what burns at its end. `deep` how far in it goes, its front at +z. It shines by itself, and its light goes with
 * the light it stands in as the rest of it does. `at`, every frame: how far it is open, how hot it burns, how far each is
 * turned in the one round it, and how many of them have run in so far.
 */
export function opening(on: THREE.Object3D, r: number, deep: number, steps = 5): { readonly root: THREE.Group; readonly at: (open: number, hot: number, turn: number, runs: number) => void } {
  // Four corners' rings to a step: its outer edge, the line that glows, the edge's inner side, and the wall's end; and one point for the heart.
  const RINGS = 4, many = steps * RINGS * 5 + 6, place = new Float32Array(many * 3), tint = new Float32Array(many * 3), index: number[] = [];
  for (let s = 0; s < steps; s++) for (let q = 0; q < RINGS - 1; q++) for (let k = 0; k < 5; k++) { const a = (s * RINGS + q) * 5, b = a + 5, j = (k + 1) % 5; index.push(a + k, a + j, b + k, a + j, b + j, b + k); }
  const heart = steps * RINGS * 5;
  for (let k = 0; k < 5; k++) index.push(heart + 5, heart + k, heart + (k + 1) % 5);
  const shape = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(place, 3), color = new THREE.BufferAttribute(tint, 3);
  shape.setIndex(index);
  shape.setAttribute('position', at.setUsage(THREE.DynamicDrawUsage)); shape.setAttribute('color', color.setUsage(THREE.DynamicDrawUsage));
  shape.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from({ length: many * 3 }, (_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  const root = new THREE.Group(), inner = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  const halo = new THREE.Mesh(glowing(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  inner.frustumCulled = false;
  root.add(inner, halo);
  on.add(root);
  const EACH = .78;
  const put = (n: number, k: number, size: number, z: number, turn: number, light: number): void => {
    const [x, y] = corner(k, size, turn), i = n * 3;
    place[i] = x; place[i + 1] = y; place[i + 2] = z;
    tint[i] = .007 + light; tint[i + 1] = .004 + light * light * .10; tint[i + 2] = .006 + light * light * .07;
  };
  return {
    root,
    at(open, hot, turn, runs) {
      const by = runs - Math.floor(runs);
      for (let s = 0; s < steps; s++) {
        // They run in, one after another, without an end; the first stays where the edge of it is.
        const n = s === 0 ? 0 : s - 1 + by, next = s + by, size = r * open * EACH ** n, after = r * open * EACH ** next, light = hot * (.015 + .95 * (n / (steps - 1)) ** 4.5);
        for (let k = 0; k < 5; k++) {
          const g = s * RINGS * 5;
          put(g + k, k, size, -deep * n / steps, turn * n, 0);
          put(g + 5 + k, k, size * .955, -deep * n / steps, turn * n, light);
          put(g + 10 + k, k, size * .90, -deep * n / steps, turn * n, light * .12);
          put(g + 15 + k, k, max(after, .001), -deep * next / steps, turn * next, light * .05);
        }
      }
      const n = steps - 1 + by, size = r * open * EACH ** n;
      for (let k = 0; k < 5; k++) put(heart + k, k, size, -deep * n / steps, turn * n, .55 * hot);
      put(heart + 5, 0, 0, -deep, 0, 0);
      tint[(heart + 5) * 3] = 1.25 * hot; tint[(heart + 5) * 3 + 1] = .30 * hot * hot; tint[(heart + 5) * 3 + 2] = .20 * hot * hot;
      at.needsUpdate = color.needsUpdate = true;
      halo.scale.setScalar(max(.001, r * open * (.72 + .16 * hot))); halo.position.z = -deep * .3; halo.rotation.z = turn * 2;
      halo.material.opacity = clamp(.5 * hot);
      root.visible = open > .01;
    },
  };
}
/** A soft light with five sides, brightest in its middle. */
function glowing(): THREE.BufferGeometry {
  const position: number[] = [0, 0, 0], color: number[] = [.95, .10, .06], index: number[] = [];
  const falls = [[.22, .42], [.5, .13], [.8, .03], [1, 0]] as const;
  for (const [far, light] of falls) for (let k = 0; k < 20; k++) { const a = k / 20 * 2 * PI, edge = cos(PI / 5) / cos(((a % FIFTH) + FIFTH) % FIFTH - PI / 5), q = mix(1, edge, .7) * far; position.push(sin(a) * q, cos(a) * q, 0); color.push(light, light * .07, light * .05); }
  for (let k = 0; k < 20; k++) index.push(0, 1 + (k + 1) % 20, 1 + k);
  for (let f = 0; f < falls.length - 1; f++) for (let k = 0; k < 20; k++) { const a = 1 + f * 20 + k, b = 1 + f * 20 + (k + 1) % 20; index.push(a, b, a + 20, b, b + 20, a + 20); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(position.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  return g;
}
