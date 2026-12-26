import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { gloss } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import { Clock } from '../fodder/nap.ts';
import { chance, lensOf, mix, plain, smooth, worn } from './flesh.ts';

// SCP-2303 (2026-12-24): printer's ink that got up and walked, four of them that never quite mix. It is not a skin but a field: a
// few dozen strokes of a brush that run into one another wherever they are near (`strokes`), reckoned point by point on one pane
// that looks at the lens, as round as they are thick and as bright as wet ink is. So it is the front half of something, runs back
// into its puddle, climbs the wall and lies there folded like a sheet, and is something else, and nothing of it is ever a joint.
const { sin, cos, PI, max, min, abs, floor, hypot } = Math;

/** A place a stroke goes through, and how thick it is there. Its feet at 0, a hundred high, its front to the left. */
type Dab = readonly [x: number, y: number, thick: number];
/** What it is the front half of: a line down from its head, two limbs, what trails behind it, what it stands on, a loop and a middle. */
type Shape = { readonly spine: readonly Dab[]; readonly reach: readonly Dab[]; readonly foot: readonly Dab[]; readonly trail: readonly Dab[]; readonly stem: readonly Dab[]; readonly loop: readonly Dab[]; readonly heart: readonly Dab[]; /** How wide and how deep its puddle is, and where its middle. */ readonly pool: readonly [x: number, wide: number, deep: number]; /** How flat it lies, on a wall or a floor, 0 to 1. */ readonly flat: number; /** How far each stroke is of one ink, and not of ribbons, 0 to 1. */ readonly parts: number; /** How black it is, 0 to 1. */ readonly black: number };
const ROLES = { spine: 9, heart: 1, trail: 5, reach: 6, foot: 5, stem: 3, loop: 3 } as const;
type Role = keyof typeof ROLES;
/** Which of its strokes each of them begins with. */
const FROM = Object.fromEntries((Object.keys(ROLES) as Role[]).map((role, n, all) => [role, all.slice(0, n).reduce((sum, r) => sum + ROLES[r], 0)])) as Record<Role, number>;
/** What is one limb: from its head down its back to what trails behind it, and each of the others. */
const STARTS: ReadonlySet<number> = new Set([FROM.spine, FROM.reach, FROM.foot, FROM.stem, FROM.loop]);
/** The strokes of a shape, and the drops that hang from it or fall. */
const DROPS = 6, BODY = 32, MANY = BODY + DROPS;

/** Something with a long neck and two front legs. */
const LONG: Shape = {
  spine: [[17, 92.6, 4.4], [26, 94.6, 5.8], [37.4, 89, 6.2], [35.6, 80.4, 5.8], [21, 77, 5.6], [8, 68.4, 7.6], [-3, 52, 11.6]],
  reach: [[-6, 51, 7], [-17.6, 59, 3.8], [-25, 64, 3.8], [-31.4, 53, 3], [-31.6, 43.6, 4.4]], foot: [[-4, 42, 10], [-16, 33, 5.8], [-25.4, 24, 4.2], [-29.4, 14, 3.8], [-32, 6.4, 5.4]],
  trail: [[2, 47, 8], [7, 34, 6.4], [9.6, 20, 7], [16, 9, 6.6], [32, 4.4, 3.4]], stem: [[-2, 40, 7], [0, 22, 5.6], [-3, 6, 7]], loop: [[-6, 26, 1.8], [-9, 14, 2], [-18, 5, 2.6]], heart: [[-2, 48, 11.4], [3, 41, 10.4]], pool: [7, 46, 9], flat: 0, parts: 0, black: 0,
};
/** A hand as big as a dog, up out of the puddle to its wrist: the middle finger down to the wrist, the finger before it and the thumb, the two behind. (An office chair until 2026-12-25: nothing here is a chair that lives.) */
const HAND: Shape = {
  spine: [[-6, 95, 3.4], [-6, 85, 4.4], [-5, 74, 5], [-4, 63, 6.6], [-2, 50, 9.6], [0, 35, 9], [1, 18, 8.4]],
  reach: [[-10, 55, 7], [-17, 67, 4.8], [-21, 76, 4.3], [-24, 85, 3.8], [-26, 91, 3.2]], foot: [[-7, 38, 8], [-18, 42, 5.8], [-27, 48, 4.8], [-33, 55, 4.2], [-37, 62, 3.4]],
  trail: [[4, 55, 7], [10, 67, 4.8], [13, 76, 4.3], [15, 85, 3.7], [17, 91, 3.1]], stem: [[8, 46, 6.8], [19, 58, 4.5], [27, 68, 3.4]], loop: [[-3, 13, 3], [5, 9, 3], [10, 4, 2.6]], heart: [[-4, 47, 11], [4, 41, 10.6]], pool: [2, 45, 9], flat: 0, parts: 0, black: 0,
};
/** A man to his belt, one hand held out. */
const MAN: Shape = {
  spine: [[-3, 90, 5.4], [-2, 83.6, 7.6], [-1, 77, 6], [0, 70, 4.6], [1, 62, 8.6], [1.4, 50, 9.4], [2, 38, 8]],
  reach: [[-6, 65, 5.4], [-15, 57, 4.2], [-22, 52, 3.6], [-31, 56, 3.2], [-38.4, 60, 4.2]], foot: [[-3, 34, 7], [-8, 25, 5.4], [-10, 17, 5], [-13, 9, 5.4], [-22, 4, 4]],
  trail: [[8, 64.6, 5.6], [16, 55, 4.4], [18, 42, 3.8], [17, 26, 4.4], [22, 6, 5.4]], stem: [[5, 34, 6.6], [7, 20, 6], [9, 6, 7.4]], loop: [[-34, 60, 2], [-38, 66, 1.6], [-40, 69.4, 1.7]], heart: [[-5, 63, 6.6], [7, 62, 6.6]], pool: [4, 42, 7], flat: 0, parts: 0, black: 0,
};
/** A stream along the floor, as a run of it. */
const STREAM: Shape = {
  spine: [[-52, 7, 5], [-40, 11, 7.4], [-26, 13, 8.4], [-10, 10, 7.4], [6, 8, 6.4], [22, 6, 5], [40, 4, 3]], reach: [[-44, 5, 4], [-52, 4, 3.6], [-58, 3.4, 3], [-63, 3, 2.4], [-67, 3, 1.6]], foot: [[-30, 5, 4], [-36, 4, 3.4], [-43, 3.6, 3], [-50, 3, 2.4], [-56, 2.6, 1.8]],
  trail: [[10, 5, 5], [24, 4, 4], [36, 3.4, 3.4], [48, 3, 2.6], [60, 2.4, 1.6]], stem: [[-12, 6, 6], [4, 5, 5.4], [18, 4, 4.4]], loop: [[-20, 18, 2.4], [-13, 20.6, 1.8], [-7, 17, 1.6]], heart: [[-20, 8, 7], [0, 6, 6]], pool: [2, 40, 4], flat: 0, parts: 0, black: .75,
};
/** Nothing but its puddle, a hump in it. */
const down = (from: Shape): Shape => {
  const low = (line: readonly Dab[]): readonly Dab[] => line.map(([x, y, r]): Dab => [x * 1.15, min(5, 2 + y * .05), min(5.4, r * .7)]);
  return { ...from, spine: low(from.spine), reach: low(from.reach), foot: low(from.foot), trail: low(from.trail), stem: low(from.stem), loop: low(from.loop), heart: low(from.heart), pool: [4, 52, 9], flat: .2, parts: 0 };
};
const PUDDLE = down(LONG);
/** Flat on the wall, one half the other's mirror: a face, nearly. `t`: one blot folds into the next. */
function folded(t: number): Shape {
  const a = sin(t * .7), b = sin(t * .53 + 1.4), c = sin(t * .9 + 2.6), d = cos(t * .61);
  return {
    // The middle is one stroke down; everything else is there twice.
    spine: [[0, 86 + 3 * a, 5 + b], [0, 78, 7.4], [0, 70, 5], [0, 60 + 2 * b, 3.4], [0, 47, 5.6 + a], [0, 36, 8 + b], [0, 24 + 2 * c, 4.6]],
    reach: [[4, 78, 7], [15, 80 + 3 * b, 6 + a], [25 + 3 * a, 73 + 3 * c, 7 + b], [24, 61, 4.4 + a], [16 + 2 * b, 55, 5]], foot: [[3, 35, 7], [12, 38 + 3 * a, 6], [21, 32 + 4 * b, 5 + c], [25 + 3 * c, 22, 4], [19, 13 + 2 * d, 4.4 + a]],
    trail: [[14, 88 + 2 * c, 3.4 + b], [23, 93 + 2 * a, 3.6], [32 + 2 * b, 90, 3 + c], [37, 82 + 3 * d, 2.6], [36 + 2 * a, 74, 3.4]], stem: [[8, 52 + b, 3.4], [13, 47, 3 + a], [22 + 2 * c, 47, 4]], loop: [[5, 18, 3.6], [8, 11 + a, 3], [6 + b, 5, 2.4]], heart: [[31 + 2 * b, 50 + 3 * a, 2 + c], [36 + 3 * d, 40 + 2 * b, 2.6]],
    pool: [0, 5, .1], flat: 1, parts: 1, black: 0,
  };
}

// ---- its field ---------------------------------------------------------------------------------------------------------
const WIDE = 176, LOW = -7, HIGH = 118;
/** The inks, as a light is reckoned with: cyan, magenta, yellow, black. */
const HEAD = `
  uniform vec4 inkA[${MANY}], inkB[${MANY}]; uniform vec4 inkPool; uniform float inkFlat, inkParts, inkBlack, inkTime, inkOpen; varying vec2 vInk; varying vec3 vRest;
  float inkFar = 1e3, inkHigh = 0., inkRidge = 0., inkUp = 0.; vec2 inkSlope = vec2(0.);`;
const TONE = `
  { vec2 p = vInk; float sum = 0., k = mix(.36, .6, inkFlat); vec2 lean = vec2(0.); float thick = 0., best = -1e3, next = -1e3, mine = 3.;
    // A line of strokes is one limb: its ribbons run on from one to the next, and where two limbs cross, one lies over the other.
    float limb = 0., limbAcross = 0., limbAlong = 0., over = 0., under4 = 0., across = 0., along = 0.;
    vec2 rag = vec2(abs(p.x), p.y); float torn1 = 3.4 * (fleshCloud(vec3(rag * .2, 3.)) - .5) + 1.8 * (fleshCloud(vec3(rag * .55, 8.)) - .5);
    for (int i = 0; i <= ${MANY}; i++) {
      bool ends = i == ${MANY} || inkB[min(i, ${MANY - 1})].w < 0.;
      if (ends && limb > 0.) { if (limb > over) { under4 = over; over = limb; across = limbAcross / limb; along = limbAlong / limb; } else under4 = max(under4, limb); limb = limbAcross = limbAlong = 0.; }
      if (i == ${MANY}) break;
      vec4 a = inkA[i], b = inkB[i];
      if (a.z <= .05 && b.z <= .05) continue;
      vec2 ab = b.xy - a.xy, ap = p - a.xy; float len2 = dot(ab, ab), t = len2 < 1e-4 ? 0. : clamp(dot(ap, ab) / len2, 0., 1.);
      vec2 out1 = ap - ab * t; float l = length(out1), r = mix(a.z, b.z, t), d = l - r, w = exp(-k * d);
      sum += w; lean += w * out1 / max(l, 1e-3); thick += w * r;
      vec2 way = len2 < 1e-4 ? vec2(0., 1.) : ab / sqrt(len2);
      limb += w; limbAcross += w * clamp((way.x * ap.y - way.y * ap.x) / r, -1.5, 1.5) * sign(a.w); limbAlong += w * mix(abs(a.w), abs(b.w), t);
      float j = i < 5 || inkFlat < .5 ? float(i) : 5. + mod(float(i) - 5., 13.), own = -d + torn1 * (fract(j * .37) - .3) * 1.6;
      if (own > best) { next = best; best = own; mine = mod(floor(j * 1.7 + j / 5.), 4.); } else next = max(next, own);
    }
    inkFar = -log(max(sum, 1e-20)) / k; lean /= max(sum, 1e-20); thick /= max(sum, 1e-20);
    float clear = (over - under4) / max(over, 1e-20);
    // Its puddle lies on the floor, seen a little from above.
    vec2 q = vec2(p.x - inkPool.x, p.y - 3.) / max(inkPool.yz, vec2(.1)); float turn = atan(q.y, q.x), far = length(q);
    float rim = 1. + .13 * sin(turn * 3. + 1.2 + .3 * sin(inkTime * .4)) + .09 * sin(turn * 5. + inkTime * .3) + .06 * sin(turn * 8. - inkTime * .21 + 2.);
    float poolFar = inkPool.z < .6 ? 1e3 : (far - rim) * mix(inkPool.z, inkPool.y, pow(abs(cos(turn)), 6.) * .3), h = clamp(.5 + .5 * (poolFar - inkFar) / 5., 0., 1.), puddles = 1. - h;
    float d = mix(poolFar, inkFar, h) - 5. * h * (1. - h);
    inkFar = d;
    float soft = max(fwidth(d), 1e-3), there = clamp(.5 - d / soft, 0., 1.);
    if (there <= 0.) discard;
    float bulk = mix(thick, 2.1, inkFlat), out2 = clamp((bulk + d) / bulk, 0., 1.);
    inkHigh = sqrt(max(0., 1. - out2 * out2));
    // Ribbons along it, each a little proud of the next: blue, red and yellow beside one another, and all the rest of it black.
    float run = along - inkTime * 5., wave = fleshCloud(vec3(run * .04, across * .7, 1.)) - .5, wider = fleshCloud(vec3(run * .06, 3., 7.)) - .5;
    float s = across * .74 + wave * .95, ring = far / rim;
    s = puddles > .5 ? (fract(ring * 1.7 + .3 * sin(turn * 3. + ring * 3.) + 1.1 * fleshCloud(vec3(q * 2.1, inkTime * .05))) * 2. - 1.) * .86 : s;
    float e = max(min(fwidth(s), .3), .012), torn = smoothstep(.12, .4, fwidth(s));
    #define BAND(lo, hi) (smoothstep(lo - e, lo + e, s) * (1. - smoothstep(hi - e, hi + e, s)))
    float a1 = -.52 + .16 * wider, a2 = a1 + .20 + .1 * wider, b1 = a2 + .035, b2 = b1 + .30 - .14 * wider, d1 = b2 + .04 + .1 * wider, d2 = d1 + .22 + .1 * wider;
    float c1 = BAND(a1, a2), m1 = BAND(b1, b2), y1 = BAND(d1, d2), t1 = BAND(d2 + .22, d2 + .28) * .8;
    // Each is round: how steep it is at a place, by where that is across it.
    float steep = c1 * (a1 + a2 - 2. * s) / (a2 - a1) + m1 * (b1 + b2 - 2. * s) / (b2 - b1) + y1 * (d1 + d2 - 2. * s) / (d2 - d1);
    vec3 C = vec3(.016,.35,.62), M = vec3(.70,.011,.20), Y = vec3(.90,.60,.008), K = vec3(.0055,.0055,.0085);
    vec3 tone2 = K; float keep = mix(smoothstep(.05, .7, clear), 1., puddles) * (1. - .75 * torn); keep *= 1. - inkBlack * .8 * smoothstep(.2, .7, fleshCloud(vec3(p * .07, 4. + inkTime * .3)));
    tone2 = mix(tone2, C, (c1 + t1) * keep); tone2 = mix(tone2, M, m1 * keep); tone2 = mix(tone2, Y, y1 * keep);
    vec3 patch2 = mine < .5 ? C : mine < 1.5 ? M : mine < 2.5 ? Y : K;
    patch2 = mix(patch2, K, 1. - smoothstep(.0, .55, best - next)); patch2 = mix(patch2, K, smoothstep(.5, .6, fleshCloud(vec3(abs(p.x) * .1, p.y * .11, 2. + inkTime * .12))) * .9);
    tone2 = mix(tone2, patch2, inkParts * (1. - puddles));
    inkUp = puddles; vec2 up5 = vec2(dFdx(s), dFdy(s)); inkRidge = steep * keep * (1. - inkParts * (1. - puddles)) / max(length(up5), 1e-5); inkSlope = up5 * inkRidge * (1. - torn) * mix(.55, .3, puddles);
    diffuseColor.rgb = tone2; diffuseColor.a = there;
    // Which way it looks: round over its strokes, up where it lies.
    vec2 off = mix(lean * out2, vec2(cos(turn), sin(turn) * .5) * smoothstep(.72, 1., ring) * .8, puddles);
    inkNormal = normalize(vec3(off.x, off.y + .62 * puddles, mix(max(inkHigh, .04), .62, puddles)));
  }`;

/** What a stroke of the brush has to say to the field. */
class Field {
  readonly a = Array.from({ length: MANY }, () => new THREE.Vector4(0, 0, 0, 1));
  readonly b = Array.from({ length: MANY }, () => new THREE.Vector4(0, 0, 0, 1));
  put(n: number, ax: number, ay: number, ar: number, bx: number, by: number, br: number, from = 0, to = from, starts = false, mirrored = false): void { this.a[n]!.set(ax, ay, ar, (mirrored ? -1 : 1) * (from + 1)); this.b[n]!.set(bx, by, br, (starts ? -1 : 1) * (to + 1)); }
}

/** A line through its places again as one curve, at so many of them. */
const through = (a: number, b: number, c: number, d: number, u: number): number => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
const along = (line: readonly Dab[], many: number, k: number): Dab => {
  const last = line.length - 1, t = k / many * last, i = min(last - 1, floor(t)), u = t - i, o = line[max(0, i - 1)]!, p = line[i]!, q = line[i + 1]!, r = line[min(last, i + 2)]!;
  return [through(o[0], p[0], q[0], r[0], u), through(o[1], p[1], q[1], r[1], u), max(0, through(o[2], p[2], q[2], r[2], u))];
};
/** Its strokes as numbers, each with its two ends: a wall's stand there twice. */
type Strokes = Float64Array;
function strokes(so: Shape, to: Strokes): Strokes {
  const wall = so.flat > .9 && so.parts > .9;
  let n = 0;
  const lay = (p: Dab, q: Dab): void => { to.set([p[0], p[1], p[2], q[0], q[1], q[2]], n++ * 6); };
  if (!wall) { for (const role of Object.keys(ROLES) as Role[]) { const many = ROLES[role], line = so[role]; for (let k = 0; k < many; k++) lay(along(line, many, k), along(line, many, k + 1)); } }
  else {
    for (let k = 0; k < 5; k++) lay(along(so.spine, 5, k), along(so.spine, 5, k + 1));
    for (const s of [-1, 1]) for (const [line, many] of [[so.reach, 4], [so.foot, 4], [so.trail, 2], [so.stem, 1], [so.loop, 1], [so.heart, 1]] as const) for (let k = 0; k < many; k++) { const p = along(line, many, k), q = along(line, many, k + 1); lay([p[0] * s, p[1], p[2]], [q[0] * s, q[1], q[2]]); }
  }
  while (n < BODY) lay([0, 0, 0], [0, 0, 0]);
  return to;
}

export const ink: Build = kit => {
  const TURN = .3, { mood } = kit, stage = kit.joint(kit.body), field = new Field();
  kit.turn(TURN);
  const uniforms = { inkA: { value: field.a }, inkB: { value: field.b }, inkPool: { value: new THREE.Vector4(7, 50, 8, 0) }, inkFlat: { value: 0 }, inkParts: { value: 0 }, inkBlack: { value: 0 }, inkTime: { value: 0 }, inkOpen: { value: 0 } };
  const { material } = worn(kit, 'ink', {
    uniforms, through: true, both: true, head: `${HEAD} vec3 inkNormal = vec3(0., 0., 1.);`,
    place: 'vInk = position.xy; vRest = position;', tone: TONE,
    normal: `normal = inkNormal; { float h1 = .5 * inkUp * fleshCloud(vec3(vInk * vec2(.12, .5), inkTime * .5)); vec2 g = vec2(dFdx(h1), dFdy(h1)) / max(1e-4, fwidth(vInk.x)); normal = normalize(normal - vec3(clamp(g, -.5, .5) + inkSlope, 0.)); }`,
    rough: 'roughnessFactor = .13;',
    // Wet: the lamps are in it, a long soft one down each stroke.
    light: `vec3 seen3 = max(vec3(0.), roomIn(reflect(-geometryViewDir, normal)) - .03); float side3 = pow(1. - facing, 4.), up3 = 1. - inkUp;
      outgoingLight += seen3 * mix(.07 + .5 * side3, .10, inkUp)
        + vec3(.86,.94,1.) * (.5 * up3 * pow(saturate(dot(normal, normalize(vec3(-.34, .66, .66)))), 90.) + .10 * up3 * pow(saturate(dot(normal, normalize(vec3(-.34, .66, .66)))), 14.))
        + vec3(1.,.70,.42) * .3 * up3 * pow(saturate(dot(normal, normalize(vec3(-.86, .1, .5)))), 40.)
        + vec3(.8,.9,1.) * inkUp * .28 * pow(1. - abs(2. * fleshCloud(vec3(vInk.x * .07, vInk.y * .42, 3. + inkTime * .2)) - 1.), 18.);`,
  });
  // The pane is no part of its outline or its measure: it says it is seen through, and the balls behind it say how large it is.
  material.opacity = .49;
  const pane = new THREE.InstancedMesh(plain(new THREE.PlaneGeometry(WIDE, HIGH - LOW).translate(0, (HIGH + LOW) / 2, 0)), material, 1), box = new THREE.Box3(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0));
  pane.setMatrixAt(0, new THREE.Matrix4()); pane.frustumCulled = false; pane.boundingBox = box; pane.position.z = 12; pane.renderOrder = 2;
  stage.add(pane);
  const under = gloss(), dark = new THREE.InstancedMesh(plain(new THREE.SphereGeometry(1, 14, 10), 0x111116, [.2, .01, 0]), under.material, MANY * 3 + 1), one = new THREE.Object3D();
  dark.instanceMatrix.setUsage(THREE.DynamicDrawUsage); dark.frustumCulled = false; dark.boundingBox = new THREE.Box3(new THREE.Vector3(-43, -4, -4), new THREE.Vector3(43, 101, 4)); dark.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500);
  stage.add(dark);
  kit.reaches(-56);

  const clock = new Clock(), now = new Float64Array(MANY * 6), next = new Float64Array(MANY * 6), OF = { flat: 0, parts: 0, black: 0, x: 0, wide: 0, deep: 0 };
  /** Goes over into another shape, `k` of the way. */
  const into = (so: Shape, k: number): void => {
    if (k <= 0) return;
    strokes(so, next);
    for (let i = 0; i < (BODY) * 6; i++) now[i] = mix(now[i]!, next[i]!, k);
    OF.flat = mix(OF.flat, so.flat, k); OF.parts = mix(OF.parts, so.parts, k); OF.black = mix(OF.black, so.black, k); OF.x = mix(OF.x, so.pool[0], k); OF.wide = mix(OF.wide, so.pool[1], k); OF.deep = mix(OF.deep, so.pool[2], k);
  };
  const HALVES = [LONG, HAND, MAN] as const;
  let which = 0, since = 0;
  kit.move((raw, attack, hit) => {
    const time = clock.at(raw), t = time;
    const first = kit.stands('braced', raw), second = kit.stands('braced_2', raw), penned = kit.stands('penned', raw) * (1 - mood.down), shoves = kit.stands('shoves', raw) * (1 - mood.down), sleeps = kit.stands('sleeps', raw), flees = abs(mood.flees);
    const w1 = kit.wears('braced', raw), w2 = kit.wears('braced_2', raw), blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves));
    if (max(w1, w2) > .2) which = w2 > w1 ? 2 : 1;
    under.flinch.value = mood.pale;

    // Left to itself: the front half of something, back into its puddle, up the wall, folded there, and down again as something else.
    const LAP = 15, lap = t % LAP, turn = floor(t / LAP) % 3, half = HALVES[turn]!, after = HALVES[(turn + 1) % 3]!, sways = moving(half, t);
    OF.flat = OF.parts = OF.black = OF.x = OF.wide = OF.deep = 0;
    strokes(sways, now); OF.x = half.pool[0]; OF.wide = half.pool[1]; OF.deep = half.pool[2];
    into(PUDDLE, smooth(lap, 4.6, 5.4)); into(folded(t), smooth(lap, 5.7, 6.9)); into(PUDDLE, smooth(lap, 12.6, 13.5)); into(moving(after, t), smooth(lap, 14, 15));
    // Ready for a blow it is something with an arm to strike with, and every so often something else with one.
    if (first < .01) since = time;
    const ready = (time - since) % 10, other = floor((time - since) / 10) % 2 === 0 ? RAISED : REARED;
    into(coiled(t), first); into(PUDDLE, first * smooth(ready, 5, 5.7)); into(moving(other, t), first * smooth(ready, 5.9, 6.7)); into(PUDDLE, first * smooth(ready, 8.7, 9.2)); into(coiled(t), first * smooth(ready, 9.3, 9.9));
    into(spread(t), second);
    into(which === 2 ? smears(attack) : slaps, blow);
    into(crouched(t), penned);
    const h = heave(raw * 1000);
    into(pressed(h, t), shoves);
    // The blank side of his cards: as low along the floor as it gets, away from him.
    if (mood.across > .02 && attack < .05) into(cowers, smooth(mood.across, .02, .2));
    into({ ...PUDDLE, spine: PUDDLE.spine.map(([x, y, r], i): Dab => [x * .8, y + (i === 3 ? 7 : 0) + sin(t * 1.3 + i), r]), pool: [2, 34, 7] }, mood.down);
    into({ ...PUDDLE, pool: [0, 47 + 1.4 * sin(t * .9), 9 + .5 * sin(t * .9)], flat: 1, black: .3 }, sleeps);
    into(STREAM, flees);
    const lens = lensOf(kit, TURN, raw);
    into({ ...half, spine: [[4, 84, 9.4], [9, 86, 9], [16, 83, 8], [17, 75, 6.4], [11, 68, 6], [4, 60, 7], [-6, 50, 9.4]] }, lens * (1 - blow) * (1 - sleeps) * (1 - mood.down) * (1 - penned));
    // Struck, it flies apart into its four inks, and runs together.
    OF.parts = max(OF.parts, smooth(hit, .2, .7));

    let run = 0;
    for (let n = 0; n < BODY; n++) {
      const i = n * 6, live = 1 - .8 * sleeps, wob = (k: number, much: number): number => much * live * sin(t * (1.1 + .23 * k) + n * 1.7 + k * 2.1) * (OF.flat > .5 ? .5 : 1);
      let [ax, ay, ar, bx, by, br] = [now[i]!, now[i + 1]!, now[i + 2]!, now[i + 3]!, now[i + 4]!, now[i + 5]!];
      const lift = smooth(ay, 6, 30), a = chance(n, 2) * 2 * PI, far = hit * (9 + 13 * chance(n, 5));
      ax += wob(0, .7) * lift + far * cos(a); ay += wob(1, .5) * lift + far * abs(sin(a)) * 1.1; bx += wob(2, .7) * lift + far * cos(a) * .8; by += wob(3, .5) * lift + far * abs(sin(a)) * .9;
      if (flees > .01) { ay += flees * 2.4 * sin(time * 26 + ax * .22); by += flees * 2.4 * sin(time * 26 + bx * .22); }
      const long = hypot(bx - ax, by - ay);
      ar *= 1 - .3 * hit; br *= 1 - .3 * hit;
      field.put(n, ax, ay, ar, bx, by, br, run, run + long, STARTS.has(n), OF.parts > .5 && n >= 5 && n < 18);
      run += long;
    }
    // It drips: from its muzzle, its raised foot and its belly, as strings that let go.
    const at = (n: number, end: 0 | 3): readonly [number, number] => [now[n * 6 + end]!, now[n * 6 + end + 1]! - now[n * 6 + end + 2]!], from = [at(0, 0), at(FROM.reach + 5, 3), at(FROM.heart, 0), at(4, 0), at(FROM.reach + 3, 0), at(FROM.trail, 3)] as const;
    for (let k = 0; k < DROPS; k++) {
      const u = (t * (.34 + .07 * chance(k, 4)) + chance(k, 6)) % 1, [x, y] = from[k]!, there = (1 - OF.flat) * (1 - sleeps) * (1 - flees) * (y > 12 ? 1 : 0) * (1 + .7 * first), hangs = smooth(u, 0, .45) * 7, falls = u < .45 ? 0 : ((u - .45) / .55) ** 2 * (y - 2);
      if (u < .45) field.put(BODY + k, x, y + 1, there * 1.1, x, y - hangs, there * (1.1 + .9 * smooth(u, .1, .45)), k * 31, k * 31 + 6, true);
      else field.put(BODY + k, x, y - hangs - falls, there * 1.9 * (1 - smooth(u, .93, 1)), x, y - hangs - falls + 2.6, there * .5, k * 31, k * 31 + 4, true);
    }
    uniforms.inkPool.value.set(OF.x, OF.wide * (1 + .5 * hit), OF.deep, 0); uniforms.inkFlat.value = OF.flat; uniforms.inkParts.value = OF.parts; uniforms.inkBlack.value = OF.black; uniforms.inkTime.value = t;

    // The balls behind the pane.
    const ball = (n: number, x: number, y: number, r: number, wide = 1): void => { one.position.set(x, y, -6); one.scale.set(max(0, r * .88) * wide, max(0, r * .88), max(.001, r * .3)); one.updateMatrix(); dark.setMatrixAt(n, one.matrix); };
    for (let n = 0; n < MANY; n++) { const a = field.a[n]!, b = field.b[n]!; ball(n * 3, a.x, a.y, a.z); ball(n * 3 + 1, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); ball(n * 3 + 2, b.x, b.y, b.z); }
    ball(MANY * 3, OF.x, 3, OF.deep * .95, OF.wide / max(1, OF.deep) * .95);
    dark.instanceMatrix.needsUpdate = true;
    stage.quaternion.copy(kit.body.quaternion).invert();
    // Out of a cage that burst it runs the other way.
    stage.scale.set(mood.flees < 0 ? -1 : 1, 1, 1);
  });
};

/** How one of its shapes lives: its head goes from side to side and its raised foot paws. */
function moving(so: Shape, t: number): Shape {
  const a = sin(t * 1.1), b = sin(t * 1.7 + 1), paws = sin(t * 2.3) * .5 + .5;
  return {
    ...so, spine: so.spine.map(([x, y, r], i): Dab => { const k = (6 - i) / 6; return [x + 3.4 * a * k * k, y + 1.8 * b * k, r]; }),
    reach: so.reach.map(([x, y, r], i): Dab => { const k = i / 4; return [x - 3 * paws * k * k, y + 4 * paws * k * k, r]; }),
  };
}
/** Before it slaps him: its neck right back, the raised foot drawn up and heavy at the end. */
const coiled = (t: number): Shape => {
  const q = sin(t * 11) * .5;
  return { ...LONG, spine: [[30, 78, 5.2], [38, 86, 6.6], [43, 93, 6.4], [36, 99, 6], [24, 94, 5.4], [11, 80, 6.4], [-1, 58, 9.6]], reach: [[-3, 58, 6], [-4, 73, 4.6], [-1 + q, 87, 4], [-9 + q, 96, 5], [-18 + q, 92, 7.4]], heart: [[0, 54, 9.6], [4, 45, 9]], trail: [[5, 52, 8], [11, 36, 6.4], [13, 20, 7], [19, 9, 6.6], [35, 4.4, 3.4]] };
};
/** The man with his hand up over his head, and the hand bent back at its wrist. */
const RAISED: Shape = { ...MAN, reach: [[-6, 65, 5.6], [-21, 66, 4.6], [-32, 74, 3.8], [-35, 87, 3.6], [-31, 97, 5.4]], loop: [[-31, 98, 2.2], [-26, 104, 1.8], [-20, 106, 1.9]] };
const REARED: Shape = {
  ...HAND, spine: [[31, 88, 3.4], [25, 81, 4.6], [17, 73, 5.2], [10, 64, 6.8], [5, 51, 9.8], [2, 35, 9], [1, 18, 8.4]],
  reach: [[-1, 58, 7], [1, 72, 4.8], [5, 82, 4.3], [11, 90, 3.8], [16, 95, 3.2]], foot: [[-4, 42, 8], [-14, 50, 5.8], [-19, 60, 4.8], [-19, 70, 4.2], [-16, 78, 3.4]],
  trail: [[13, 55, 7], [23, 63, 4.8], [31, 69, 4.3], [38, 74, 3.7], [43, 77, 3.1]], stem: [[13, 45, 6.8], [26, 51, 4.5], [37, 57, 3.4]], heart: [[2, 49, 11], [8, 42, 10.6]],
};
/** The slap: that foot out to him, flat. */
const slaps: Shape = { ...LONG, spine: [[-15, 78, 5], [-9, 84, 6.4], [0, 85, 6.6], [6, 78, 6], [5, 69, 5.6], [-1, 60, 6.6], [-11, 47, 9.4]], reach: [[-13, 50, 6.4], [-29, 53, 5], [-43, 54, 4.4], [-56, 52, 5.4], [-66, 47, 8.4]], foot: [[-9, 40, 8], [-22, 31, 5], [-30, 22, 4.4], [-34, 13, 4], [-37, 6, 5]], pool: [2, 52, 8], flat: 0, parts: 0, black: 0 };
/** Before the two smears: up and wide, a limb to either side of it. */
const spread = (t: number): Shape => {
  const q = sin(t * 9) * .8;
  return { ...LONG, spine: [[-8, 90 + q, 4.4], [-2, 95, 6], [7, 93, 6.4], [11, 85, 6], [8, 75, 6], [3, 64, 8], [0, 50, 10]], reach: [[-7, 62, 6], [-19, 70, 4.8], [-28, 81, 4.4], [-33, 90 + q, 5.6], [-38, 95 + q, 6.4]], trail: [[8, 62, 6], [21, 70, 4.8], [31, 80, 4.4], [37, 88 - q, 5.6], [42, 92 - q, 6.4]], foot: [[-5, 40, 8], [-12, 28, 6], [-14, 18, 5.4], [-18, 10, 5.4], [-27, 5, 4.4]], stem: [[4, 40, 8.6], [7, 22, 7], [9, 6, 8]], heart: [[-3, 50, 10], [5, 46, 10]], pool: [2, 46, 8] };
};
/** One smear and then the other: which, by how far it is into them. */
const smears = (attack: number): Shape => ({ ...slaps, spine: [[-22, 70, 5], [-17, 77, 6], [-8, 79, 6.6], [-1, 73, 6], [-2, 64, 6], [-6, 55, 7], [-13, 45, 9.6]], trail: [[-8, 48, 7], [-26, 38, 5.4], [-42, 34, 4.8], [-57, 34, 5.6], [-68, 37 + 4 * attack, 7.6]], reach: [[-12, 52, 6.4], [-29, 60, 5], [-44, 63, 4.4], [-57, 62, 5.4], [-67, 58, 7.6]], pool: [-2, 54, 8] });
/** In the cage: folded together, its neck bent back under the top, two feet at a bar. */
const crouched = (t: number): Shape => {
  const a = sin(t * 1.3), b = sin(t * .9 + 2);
  return { ...LONG, spine: [[-14 + 2 * a, 57, 4.8], [-8 + 2 * a, 64 + b, 6.2], [3 + a, 68 + b, 6.4], [13, 64, 6.2], [15, 54, 6], [9, 45, 7], [0, 37, 9.4]], reach: [[-6, 40, 5.6], [-15, 43, 4], [-23, 44 + a, 3.4], [-29, 47 + a, 3.4], [-31, 53 + a, 3.8]], foot: [[-5, 33, 7], [-15, 28, 4.8], [-23, 26, 4], [-29, 30 - a, 3.6], [-31, 36 - a, 4]], trail: [[5, 35, 8], [10, 25, 7], [12, 15, 7], [18, 8, 6], [28, 4, 3.4]], stem: [[-1, 30, 8], [0, 18, 7], [-3, 6, 8]], loop: [[-10, 20, 2], [-15, 12, 2.2], [-20, 5, 2.6]], heart: [[-3, 38, 9.4], [3, 32, 9.4]], pool: [0, 34, 7] };
};
/** Against the bars: a sheet of it pressed to them from top to bottom, and it heaves. */
const pressed = (h: number, t: number): Shape => ({
  ...LONG, spine: [[-21 - 5 * h, 72, 5.4], [-23 - 5 * h, 62, 7], [-23 - 6 * h, 50, 8], [-22 - 6 * h, 38, 8.4], [-20 - 5 * h, 26, 8], [-17 - 4 * h, 16, 7.4], [-14, 6, 7]], reach: [[-12, 60, 7], [-18 - 3 * h, 70, 5], [-24 - 5 * h, 78 + 2 * h, 4.4], [-28 - 5 * h, 82 + 3 * h, 4.4], [-31 - 5 * h, 85 + 3 * h, 4.4]], foot: [[-8, 26, 7], [-16 - 3 * h, 20, 5.4], [-23 - 4 * h, 16, 5], [-28 - 5 * h, 13, 4.6], [-32 - 5 * h, 11, 4.4]],
  trail: [[2 + 3 * h, 44, 9], [11, 30, 8], [16, 17, 7], [22, 8, 6], [33, 4, 3.4]], stem: [[-2, 34, 9], [2, 18, 8], [0, 6, 8]], loop: [[-14, 50, 4], [-6, 52, 4], [2, 48, 4]], heart: [[-12 - 4 * h, 48 + sin(t), 9.4], [-3, 40, 9.6]], pool: [0, 38, 7],
});
/** From the blank side of his cards: low, and as far back as it goes. */
const cowers: Shape = { ...LONG, spine: [[34, 40, 4.4], [40, 46, 5.4], [44, 42, 5.6], [38, 33, 5.6], [30, 28, 6], [20, 22, 7], [9, 16, 8]], reach: [[2, 17, 5], [-7, 24, 3.6], [-14, 28, 3.2], [-19, 23, 3.2], [-21, 17, 3.6]], foot: [[4, 13, 6], [-5, 9, 4.4], [-12, 7, 3.8], [-19, 5, 3.4], [-26, 4, 3.4]], trail: [[14, 15, 7], [24, 11, 6], [33, 8, 5], [42, 5, 4], [52, 3.6, 3]], stem: [[8, 12, 7], [12, 8, 6.4], [10, 5, 6.4]], loop: [[-1, 9, 2], [-6, 6, 2], [-14, 4, 2.4]], heart: [[8, 17, 8], [16, 16, 8]], pool: [8, 52, 8], flat: 0, parts: 0, black: .2 };
