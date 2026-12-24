import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import { Spring, clock } from '../fodder/coats.ts';
import { type Bead, type Flat, Forge, type Hold, TAU, V, type Vec, bar, box, dice, hull, mix, nut, plate, rivet, set, skin, step, turned } from './forge.ts';

// SCP-079 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-079, and the painter's picture of it): a home computer
// of 1978 that has pulled the cables out of a building and walks on them. The case hangs forward among them as a head does
// between shoulders, and it stays where it is while one bundle goes out with the lock of a cell in it. On its picture tube is
// one thin line, and under it the three places of its memory (mechanics/cage/foes/scp_079.ts): the rule is what one sees.
const { sin, cos, abs, max, min, PI, sqrt, floor } = Math;

const RUBBER = 0, PLASTIC = 1, KEYS = 2, SCREEN = 3, IRON = 4, COPPER = 5, DARK = 6, STEEL = 7;

const MADE = `
  float up = 0.;
  if (kind == ${RUBBER}) {
    float dirt = lumps(p * .16, px * .16), fine = lumps(p * 1.7, px * 1.7), id = fract(w.z);
    float braid = sin(6.2832 * (w.x * 7. + w.y * 1.1)) * sin(6.2832 * (w.x * 7. - w.y * 1.1)) * (1. - smoothstep(.12, .4, px)) * step(.62, id);
    float bands = smoothstep(.96, .99, sin(w.y * (.18 + .1 * id) + id * 40.)) * step(id, .5);
    m.c *= (.30 + .62 * dirt + .25 * (fine - .5) + braid * .10);
    m.c = mix(m.c, vec3(.120, .066, .034), smoothstep(.50, .80, dirt) * .75);
    m.c = mix(m.c, m.c * .35, bands * .8);
    // The wear on the side one sees from above.
    m.c += vec3(.050, .040, .032) * smoothstep(.2, 1., vTop) * (.3 + fine);
    m.rough = .27 + .36 * dirt - .06 * braid;
    m.high = braid * .045 + fine * .10 - bands * .16;
    m.rim = .55;
  } else if (kind == ${PLASTIC}) {
    float dirt = lumps(p * .11 + 3., px * .11), fine = lumps(p * .9, px * .9), grain = lumps(p * 5., px * 5.);
    float low = smoothstep(6., -26., w.y), split = veins(p * .085 + 1.7, px * .085, .012) * smoothstep(.40, .62, lumps(p * .05 + 9., px * .05));
    // The slits it breathes through, at its side and on its back.
    float slits = 0.;
    if (abs(w.x) > 22. && w.y > -13. && w.y < 13. && w.z > -9.5 && w.z < -0.5) slits = smoothstep(.18, .34, abs(fract(w.y / 3.7) - .5));
    if (abs(w.x) > 26. && w.y < -21.5 && w.y > -28.5 && w.z > -19. && w.z < 3.) slits = smoothstep(.2, .34, abs(fract(w.z / 3.1) - .5));
    float hole = 1. - slits; hole = (slits > 0. || (abs(w.x) > 22. && w.y > -13. && w.y < 13. && w.z > -9.5 && w.z < -0.5) || (abs(w.x) > 26. && w.y < -21.5 && w.y > -28.5 && w.z > -19. && w.z < 3.)) ? hole : 0.;
    float runs = lumps(vec3(p.x * .55, p.y * .05, p.z * .55), px * .5), top = smoothstep(.3, .95, vTop) * step(-15., w.y);
    m.c *= .74 + .46 * dirt;
    m.c = mix(m.c, vec3(.230, .105, .035), smoothstep(.40, .68, dirt * .60 + low * .20 + runs * .32 + top * .20) * .9);
    m.c = mix(m.c, vec3(.062, .032, .018), smoothstep(.50, .74, dirt * .42 + low * .26 + fine * .22 + runs * .26 + top * .26) * .94);
    m.c = mix(m.c, vec3(.030, .018, .012), (1. - smoothstep(.20, .80, sunk.x)) * .8);
    m.c *= (1. - .85 * split) * (1. - .93 * hole);
    m.rough = .52 + .3 * dirt + .1 * grain;
    m.high = grain * .05 + fine * .12 - split * .35 - hole * .9;
    m.rim = .55;
  } else if (kind == ${KEYS}) {
    float worn = lumps(p * .8, px * .8), dirt = lumps(p * .2, px * .2);
    m.c *= .7 + .7 * dirt; m.c = mix(m.c, vec3(.16,.11,.07), smoothstep(.55, .8, worn) * .5);
    m.rough = .5; m.high = worn * .06; m.rim = .4;
  } else if (kind == ${SCREEN}) {
    w.x /= 19.6; w.y = (w.y - 1.) / 14.2;
    vec2 s = w.xy; float t = tube.x, wide = fwidth(s.x) + .004;
    vec3 on = mix(vec3(.10, 1., .20), vec3(1., .46, .04), over);
    float wob = tube.z > 0. ? (thrown(vec3(floor(s.y * 34.), floor(t * 24.), 3.)) - .5) * .16 * tube.z : 0.; s.x += wob;
    // One thin line, a lid that is nearly shut; it writes what it does to you as it strikes.
    float wave = .44 + .055 * (1. - s.x * s.x * 2.4) + tube.y * .30 * sin(s.x * 17. + t * 31.) * sin(s.x * 5.3 - t * 13.) * (1. - s.x * s.x);
    float slope = abs(dFdx(wave)) / max(1e-5, fwidth(s.x));
    float line = smoothstep(.030 + .02 * tube.y + wide, .010, abs(s.y - wave) / sqrt(1. + slope * slope)) * smoothstep(.62, .50, abs(s.x)) * (1. - over * .0);
    float glowing = exp(-abs(s.y - wave) * 9.) * smoothstep(.95, .3, abs(s.x)) * .22;
    float boxes = 0., within = 0.;
    for (int i = 0; i < 3; i++) {
      float k = i == 0 ? kept.x : i == 1 ? kept.y : kept.z;
      vec2 q = s - vec2(float(i - 1) * .47, -.33 - over * .03 * sin(t * 38. + float(i) * 2.1));
      vec2 d = abs(q) - vec2(.175, .29);
      float e = max(d.x, d.y);
      boxes = max(boxes, smoothstep(.030 + wide, .016, abs(e)));
      float full = smoothstep(0., -.02, max(max(abs(q.x) - .115, abs(q.y) - .225), q.y - mix(-.24, .24, k)));
      within = max(within, full);
      glowing += .16 * k * exp(-max(e, 0.) * 7.);
    }
    float lit = max(max(line, boxes), within * .82);
    // A blow: it is all snow, with a great cross in it.
    float snow = thrown(vec3(floor(w.xy * vec2(70., 52.)), floor(t * 30.)));
    float cross_ = smoothstep(.10 + wide, .05, min(abs(w.x * .86 - w.y), abs(w.x * .86 + w.y)) * .75) * smoothstep(.86, .80, max(abs(w.x), abs(w.y)));
    lit = mix(lit, max(cross_, snow * .42), tube.z);
    float dot_ = smoothstep(.05 + wide, .02, length(w.xy * vec2(1.35, 1.))) * (.35 + .25 * sin(t * 1.7));
    lit = mix(lit, dot_, tube.w); glowing *= 1. - tube.w;
    float lines = 1. - .28 * (.5 + .5 * sin(w.y * 190.)) * (1. - smoothstep(.004, .02, fwidth(w.y)));
    float roll = .10 * smoothstep(.25, 0., abs(fract(w.y * .5 + .5 + t * .11) - .5));
    float edge_ = smoothstep(1.12, .60, max(abs(w.x), abs(w.y)));
    m.c = vec3(.006, .012, .010); m.rough = .10; m.metal = 0.;
    m.lit = on * (lit * lines * 1.2 + (glowing + roll * .25 + .030) * (1. - .7 * tube.w)) * edge_ + vec3(.30) * lit * lit * lines;
    m.rim = .3;
  } else if (kind == ${IRON}) {
    float rust = lumps(p * .33 + 5., px * .33), fine = lumps(p * 1.6, px * 1.6), eaten = smoothstep(.40, .64, rust * .75 + fine * .3);
    m.c = mix(vec3(.15, .14, .13) * (.6 + .7 * fine), mix(vec3(.17, .075, .032), vec3(.33, .15, .055), fine), eaten);
    m.metal = .85 * (1. - eaten); m.rough = mix(.38, .85, eaten) + .1 * fine; m.high = eaten * .10 + fine * .10; m.rim = .5;
  } else if (kind == ${COPPER}) {
    float dull = lumps(p * .8, px * .8);
    m.c = mix(vec3(.78, .34, .15), vec3(.22, .10, .06), smoothstep(.45, .75, dull)); m.metal = .9; m.rough = .34 + .4 * dull; m.rim = .5;
  } else if (kind == ${STEEL}) {
    float dull = lumps(p * .7, px * .7);
    m.c *= .55 + .7 * dull; m.metal = .9; m.rough = .3 + .35 * dull; m.high = dull * .08; m.rim = .6;
  } else {
    m.c *= .3 + .5 * lumps(p * .4, px * .4); m.rough = 1.; m.rim = -1.;
  }`;

/** The middle of what its cables are heaped round, and how far that goes to each side. */
const HEAP = V(0, 71, -10), HALF = V(34, 35, 37);
const onHeap = (d: Vec, k = 1): Vec => V(HEAP.x + d.x * HALF.x * k, HEAP.y + d.y * HALF.y * k, HEAP.z + d.z * HALF.z * k);

/** A leg, or the arm: its joints as it stands, how many cables are in it, how thick it is, and which way over the heap they come from. */
type Limb = { readonly hip: Vec; readonly knee: Vec; readonly ankle: Vec; readonly many: number; readonly thick: number; readonly from: Vec; readonly arm?: true };
const LIMBS: readonly Limb[] = [
  { hip: V(24, 80, 15), knee: V(42, 56, 29), ankle: V(37, 19, 36), many: 24, thick: 1.12, from: V(-.75, .7, .45) },
  { hip: V(-22, 78, 12), knee: V(-43, 54, 18), ankle: V(-38, 18, 22), many: 20, thick: .96, from: V(.6, .8, .4) },
  { hip: V(30, 82, -12), knee: V(51, 59, -10), ankle: V(50, 19, -8), many: 22, thick: 1, from: V(-.6, .85, .4) },
  { hip: V(-28, 78, -14), knee: V(-50, 54, -17), ankle: V(-48, 18, -16), many: 16, thick: .88, from: V(.6, .9, .1) },
  { hip: V(20, 76, -32), knee: V(36, 53, -44), ankle: V(35, 18, -45), many: 16, thick: .88, from: V(-.4, .9, .5) },
  { hip: V(-18, 76, -32), knee: V(-30, 52, -44), ankle: V(-29, 17, -46), many: 14, thick: .84, from: V(.5, .95, .1) },
  { hip: V(-27, 70, 16), knee: V(-47, 45, 33), ankle: V(-60, 55, 47), many: 18, thick: .84, from: V(.5, .75, .5), arm: true },
];
const ARM = 6;

/** What holds the ropes: the heap, the case, and three bones to a limb. */
type Bones = { readonly heap: THREE.Bone; readonly head: THREE.Bone; /** What hangs out under the case. */ readonly loops: THREE.Bone; readonly limbs: readonly (readonly [upper: THREE.Bone, lower: THREE.Bone, foot: THREE.Bone])[] };

const CHARCOAL = [0x35302d, 0x2a2827, 0x403a35, 0x33291f, 0x454445, 0x26262a, 0x4b3d33] as const;

/** The cables of one limb: they come over the heap, wind down round one another through the clamps, and come apart at the floor. */
function bundle(it: Forge, bones: Bones, n: number): void {
  const { hip, knee, ankle, many, thick, from, arm } = LIMBS[n]!, throwOf = dice(31 + n * 7), [upper, lower, foot] = bones.limbs[n]!, { heap } = bones;
  const line = new THREE.CatmullRomCurve3([hip.clone().lerp(HEAP, .25), hip, hip.clone().lerp(knee, .55).add(V(0, 2.5, 0)), knee, knee.clone().lerp(ankle, .5), ankle], false, 'centripetal');
  const STOPS = [.2, .32, .44, .56, .68, .8, .9, 1], round = STOPS.map(() => V()), side = STOPS.map(() => V()), at = STOPS.map(s => line.getPoint(s)), way = STOPS.map(s => line.getTangent(s));
  let out = V(0, 0, 1);
  STOPS.forEach((_, k) => { out = out.addScaledVector(way[k]!, -out.dot(way[k]!)).normalize(); round[k]!.copy(out); side[k]!.crossVectors(way[k]!, out); });
  const on: readonly Hold[] = [[[heap, .55], [upper, .45]], [[upper, .85], [heap, .15]], [[upper, 1]], [[upper, .55], [lower, .45]], [[lower, .8], [upper, .2]], [[lower, 1]], [[lower, .75], [foot, .25]], [[foot, .7], [lower, .3]]];
  const wide = [8.6, 8.2, 7.5, 7.8, 6.9, 6.2, 5.6, 5.4].map(r => r * thick), down = way[7]!;
  const start = V((hip.x - HEAP.x) / HALF.x, (hip.y - HEAP.y) / HALF.y, (hip.z - HEAP.z) / HALF.z).normalize(), q = new THREE.Quaternion(), turn = new THREE.Quaternion();
  for (let j = 0; j < many; j++) {
    const a0 = j * 2.39996 + throwOf(), far = sqrt((j + .6) / many), winds = 2.1 + .9 * throwOf(), r = (j < 5 ? 1.9 : j < 10 ? 1.5 : .8 + .55 * throwOf()) * (.8 + .2 * thick), color = CHARCOAL[floor(throwOf() * CHARCOAL.length)]!, id = throwOf();
    const beads: Bead[] = [], end = from.clone().add(V(throwOf() - .5, (throwOf() - .5) * .5, throwOf() - .5).multiplyScalar(.75)).normalize();
    q.setFromUnitVectors(start, end);
    // Over the heap beside its neighbours, a little closer or further off, and in under the others at the far end.
    const lies = j < 5 ? 1.03 : .9 + .13 * throwOf(), arcs = 7, across = V().crossVectors(start, end).normalize(), spread = (((j * .618) % 1) - .5) * .85;
    for (let k = 0; k < arcs; k++) {
      const s = 1.12 - (k + .15) / arcs * 1.12, d = start.clone().applyQuaternion(turn.identity().slerp(q, s)).addScaledVector(across, spread * sin(PI * min(1, s * .8 + .04))).normalize();
      beads.push({ at: onHeap(d, k === 0 ? .66 : k === 1 ? .9 : lies + .04 * sin(k * 1.3 + j * 2)), r, on: [[heap, 1]] });
    }
    STOPS.forEach((s, k) => {
      const a = a0 + winds * s * 2.6, w = wide[k]! * far * (1 + .1 * sin(j * 3.1 + s * 9));
      beads.push({ at: at[k]!.clone().addScaledVector(round[k]!, cos(a) * w).addScaledVector(side[k]!, sin(a) * w), r, on: on[k]! });
    });
    // At the end they come apart: the thick ones are its toes on the floor, or are round what the arm holds, and the others stop between them.
    const last = beads[beads.length - 1]!.at, toe = j < 10, a = arm ? a0 + winds * 2.6 : (j * .7 + n * .31) % 1 * TAU, flat = arm ? V().addScaledVector(round[7]!, cos(a)).addScaledVector(side[7]!, sin(a)) : V(cos(a), 0, sin(a));
    const reach = arm ? 3.5 + 3 * throwOf() : toe ? (10.5 + 4 * throwOf()) * thick : 5 * throwOf(), tip = arm ? ankle.clone().addScaledVector(down, 8.5).addScaledVector(flat, reach) : V(ankle.x + flat.x * reach, toe ? 1.3 : 5 + 5 * throwOf(), ankle.z + flat.z * reach + 1);
    if (arm) beads.push({ at: last.clone().lerp(tip, .5).addScaledVector(flat, 1.4), r, on: [[foot, 1]] });
    else if (toe) beads.push({ at: V(mix(ankle.x, tip.x, .62), 13.5 * thick, mix(ankle.z, tip.z, .62)), r, on: [[foot, 1]] }, { at: V(mix(ankle.x, tip.x, .93), 6.4, mix(ankle.z, tip.z, .93)), r: r * .95, on: [[foot, 1]] });
    beads.push({ at: tip, r: r * .8, on: [[foot, 1]] });
    it.rope(RUBBER, color, beads, r > 1.4 ? 7 : 6, 3, id * .998 + .001);
    // Bare wire where it was torn off.
    if (arm || toe) for (let k = 0; k < 4; k++) {
      const b = k * 1.7 + j, g = arm ? down : V(flat.x, -.25, flat.z).normalize(), o = V(sin(b), arm ? cos(b) : abs(cos(b)) * .5, sin(b * 1.7)).multiplyScalar(r * .45);
      it.rope(COPPER, 0xffffff, [{ at: tip.clone().addScaledVector(g, -.6).add(o), r: .5, on: [[foot, 1]] }, { at: tip.clone().addScaledVector(g, 1.6 + throwOf()).addScaledVector(o, 1.3), r: .42, on: [[foot, 1]] }, { at: tip.clone().addScaledVector(g, 3 + 2 * throwOf()).addScaledVector(o, 2.2 + throwOf()).setY(arm ? tip.y + o.y * 3 : .5), r: .16, on: [[foot, 1]] }], 4, 1);
    }
  }
}

/** A clamp round a bundle, `s` of the way from one joint to the next, on that bone. */
function clamp(it: Forge, on: THREE.Bone, n: number, a: Vec, b: Vec, s: number, r: number): void {
  const way = b.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), way), at = a.clone().lerp(b, s).sub(on.position), wide = 2.1;
  const band = turned([[r - .5, wide], [r + .75, wide], [r + 1.05, wide - .4], [r + 1.05, -wide + .4], [r + .75, -wide], [r - .5, -wide]], 20, .5);
  it.put(on, IRON, 0xffffff, band.applyQuaternion(q).translate(at.x, at.y, at.z));
  // Its two ears with the bolt through them, on the side one sees.
  const face = V(sin(n * 2.3) * .5, 0, 1).addScaledVector(way, -way.z).normalize(), lug = new THREE.Matrix4().makeBasis(way.clone().cross(face), way, face).setPosition(at.clone().addScaledVector(face, r + 1.6));
  for (const x of [-1.1, 1.1]) it.put(on, IRON, 0xffffff, set(box(1, 3.6, 3.4, .25), [x, 0, 0]).applyMatrix4(lug));
  it.put(on, STEEL, 0xb0aaa0, bar(.65, [-2.4, 0, .3], [2.4, 0, .3], 6).applyMatrix4(lug));
}

/** The plug with its two rows of pins that some cables end in. */
function plug(it: Forge, on: THREE.Bone, at: Point, turn: number, size = 1): void {
  const at_ = new THREE.Matrix4().makeRotationY(turn).setPosition(...at).scale(V(size, size, size));
  const shell: Flat = [[-5, 1.9], [-4.2, -1.9], [4.2, -1.9], [5, 1.9]], hood: Flat = [[-5.4, 2.6], [-5.4, -2.6], [5.4, -2.6], [5.4, 2.6]];
  it.put(on, STEEL, 0x8a8178, set(plate(hood, 6, 1), [0, 0, -3]).applyMatrix4(at_));
  it.put(on, IRON, 0xffffff, set(plate([[-7.2, 2.4], [-7.2, -2.4], [7.2, -2.4], [7.2, 2.4]], .9, .2), [0, 0, .4]).applyMatrix4(at_));
  it.put(on, STEEL, 0xc8bfb2, set(plate(shell, 2.6, .3), [0, 0, 1.9]).applyMatrix4(at_));
  it.put(on, DARK, 0x15120f, set(plate(shell.map(([x, y]) => [x * .86, y * .76] as const), .5, .1), [0, 0, 3.15]).applyMatrix4(at_));
  for (const y of [.62, -.62]) for (let k = 0; k < 5; k++) it.put(on, COPPER, 0xffffff, set(box(.36, .36, .7, .1, 1), [(k - 2) * 1.45 + (y > 0 ? 0 : .5), y, 3.5]).applyMatrix4(at_));
  for (const x of [-6.2, 6.2]) it.put(on, STEEL, 0xb0a8a0, set(nut(.9), [x, 0, .9]).applyMatrix4(at_));
}

/** The case: a picture tube and a keyboard in one, of a plastic that was white once. */
function casework(it: Forge, on: THREE.Bone): void {
  const COVER = 0xe0c795, KEY = 0x2c2119;
  it.put(on, PLASTIC, COVER, hull([[9, 0, 1, 38, 27, 3.5], [14.6, 0, 1, 41.5, 30.5, 5], [16, 0, 1, 43.5, 32.5, 5.6], [16, 0, .6, 47, 36.4, 6], [15.4, 0, .5, 49, 38.2, 6.6], [13.8, 0, .4, 50, 39.2, 7], [4.6, 0, .4, 50, 39.2, 7], [4, 0, .4, 49, 38.2, 6.6], [3.2, 0, .4, 49, 38.2, 6.6], [2.6, 0, .4, 49.8, 39, 7], [-10, 0, .2, 48.6, 37.8, 7], [-12.4, 0, 0, 46.6, 35.8, 7.6], [-24, 0, -1.8, 39, 29, 8.6], [-26.6, 0, -2, 35.6, 25.6, 8.6], [-27.4, 0, -2, 31, 21, 7]], 5));
  it.put(on, PLASTIC, 0x7a6748, set(box(30, 20, 1, .4), [0, -2, -27]));
  // The glass, bowed out of its frame. Its places are told from -1 to 1 for the picture on it.
  const glass = skin(18, 14, (u, v) => { const x = 2 * u - 1, y = 2 * v - 1; return [x, y, 9.4 + 2.7 * (1 - .55 * x * x - .45 * y * y)]; }, false), bent = glass.getAttribute('position').array as Float32Array, says = Float32Array.from(bent);
  for (let k = 0; k < bent.length; k += 3) { bent[k] = says[k]! * 19.6; bent[k + 1] = 1 + says[k + 1]! * 14.2; }
  glass.computeVertexNormals();
  it.put(on, SCREEN, 0xffffff, glass);
  // The keyboard in front of it, down a slope.
  const wedge: Flat = [[-25, -20], [-25, -30.5], [-23, -31.5], [29, -31.5], [32.4, -29.4], [32.8, -26.8], [30.6, -25.4], [11.5, -19.4], [10.4, -17.6], [-20, -17.6]];
  it.put(on, PLASTIC, COVER, plate(wedge, 55, 1.5).rotateY(-PI / 2));
  const slope = Math.atan2(6, 19.1), deck = new THREE.Matrix4().makeRotationX(slope).setPosition(0, -22.1, 21), throwOf = dice(5);
  it.put(on, DARK, 0x100c09, set(box(49, 1.2, 18.4, .4), [0, .15, 0]).applyMatrix4(deck));
  it.put(on, PLASTIC, 0xa88c62, set(plate([[-26, 10.2], [-26, -10.2], [26, -10.2], [26, 10.2]], 1.2, .4, [[[-24.2, 8.9], [24.2, 8.9], [24.2, -8.9], [-24.2, -8.9]]]).rotateX(-PI / 2), [0, .9, 0]).applyMatrix4(deck));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) {
    const gone = (r === 1 && k === 9) || (r === 2 && k === 3), off = r * .9 - 1.2, end = k === 12 ? 1.5 : 0;
    if (gone) continue;
    it.put(on, KEYS, r === 0 && k > 10 ? 0x4a2a1c : KEY, set(set(box(2.9 + end, 2.3, 2.9, .5, 1), [0, 0, 0], (throwOf() - .5) * .14, 0, (throwOf() - .5) * .14), [(k - 6) * 3.45 + off + end / 2, 1.9 - (throwOf() < .1 ? .8 : 0), r * 3.55 - 6.6]).applyMatrix4(deck));
  }
  it.put(on, KEYS, KEY, set(box(24, 2.1, 2.8, .5, 1), [-3, 1.8, 7.4]).applyMatrix4(deck));
  // Its plate with the maker's name long gone, its lamp, and four screws.
  it.put(on, STEEL, 0x7d7468, set(box(9, 2, .6, .2), [-15.5, -16.3, 16.1]));
  for (const [x, y] of [[-21.4, 16.4], [21.4, 16.4], [21.4, -15], [-21.4, -15]] as const) it.put(on, STEEL, 0x8a7f70, set(rivet(.9), [x, y, 15.8]));
}

/** The lock of a cell, torn out of its door with what held it. It looks along +z, and is held from behind. */
function cellLock(it: Forge, on: THREE.Bone, way: Vec): void {
  const up = V(0, 1, 0).addScaledVector(way, -way.y).normalize(), at = new THREE.Matrix4().makeBasis(up.clone().cross(way), up, way).setPosition(way.clone().multiplyScalar(12));
  const put = (kind: number, color: number, g: THREE.BufferGeometry): void => it.put(on, kind, color, g.applyMatrix4(at));
  const hole = (x: number, y: number, r: number): Flat => Array.from({ length: 10 }, (_, k) => [x + r * cos(k / 10 * TAU), y + r * sin(k / 10 * TAU)] as const);
  put(IRON, 0xffffff, set(plate([[-4.6, 19], [-4.6, -13], [-2.8, -14.8], [.4, -13.6], [2.2, -15.4], [4.6, -13.4], [4.6, 19]], 2, .35, [hole(0, 16, 1.1), hole(0, -10.6, 1.1)]), [0, 0, 0]));
  put(IRON, 0xffffff, set(box(13.5, 15.5, 7.5, 1.4), [1.4, 2.6, -4.2]));
  put(STEEL, 0xb8afa2, set(turned([[0, 2.4], [2.9, 2.4], [3.3, 2], [3.3, 1.2], [4.9, 1.2], [5.3, .8], [5.3, 0]], 22, .3).rotateX(PI / 2), [0, 2.6, .9]));
  put(DARK, 0x070605, set(box(.8, 3.2, .4, .15), [0, 2.2, 3.35]));
  put(DARK, 0x070605, set(turned([[0, .3], [.85, .3], [.85, 0]], 10).rotateX(PI / 2), [0, 3.6, 3.2]));
  put(STEEL, 0xaaa196, set(box(3.6, 5, 4.4, .6), [0, -6.8, 1.6]));
  for (const y of [13, 9.6, -3.2]) put(STEEL, 0x8a8178, set(nut(1), [2.6, y, 1]));
  const throwOf = dice(77);
  // What it hung by in its door: torn wire at both its ends.
  for (let k = 0; k < 11; k++) {
    const y = k < 6 ? -13.5 - throwOf() : 18, a = throwOf() * TAU, x = (throwOf() - .5) * 7, l = 3.5 + 5 * throwOf(), s = y < 0 ? -1 : 1, spot = (g: Vec): Vec => g.applyMatrix4(at).add(on.position);
    it.rope(k % 3 === 0 ? COPPER : RUBBER, 0x3a2f28, [{ at: spot(V(x, y + 2 * -s, -.6)), r: .62, on: [[on, 1]] }, { at: spot(V(x + cos(a), y + s * l * .5, sin(a) - .5)), r: .55, on: [[on, 1]] }, { at: spot(V(x + 2.4 * cos(a), y + s * l, 2.2 * sin(a))), r: .3, on: [[on, 1]] }], 5, 2, throwOf());
  }
}

/** Everything of it, on its bones. */
function shapes(it: Forge, bones: Bones): void {
  const { heap, head, loops, limbs } = bones, throwOf = dice(404);
  LIMBS.forEach((_, n) => bundle(it, bones, n));
  // The dark that is in the heap, so that nothing is seen through it.
  it.put(heap, DARK, 0x040303, skin(18, 12, (u, v) => { const a = u * TAU, b = (v - .5) * PI; return [cos(a) * cos(b) * HALF.x * .84, sin(b) * HALF.y * .84, sin(a) * cos(b) * HALF.z * .84]; }));
  // Under it they run from end to end.
  for (let k = 0; k < 22; k++) {
    const a = (k / 22 - .5) * 2.5, d = V(sin(a) * .9, -.42 - .3 * throwOf(), .75).normalize(), to = V(sin(a + .5 * (throwOf() - .5)) * .9, -.35 - .3 * throwOf(), -.8).normalize(), beads: Bead[] = [];
    for (let s = 0; s <= 6; s++) { const e = d.clone().lerp(to, s / 6).add(V(0, -.55 * sin(s / 6 * PI), 0)).normalize(); beads.push({ at: onHeap(e, s === 0 || s === 6 ? .85 : .95 + .05 * sin(s * 2.2 + k)), r: 1.2 + .8 * throwOf(), on: [[heap, 1]] }); }
    it.rope(RUBBER, CHARCOAL[k % CHARCOAL.length]!, beads, 6, 3, throwOf());
  }
  // The thick ones that hold it together, from one shoulder over to the other flank.
  for (const [k, [ax, ay, az, bx, by, bz]] of ([[.75, .3, .7, -.7, .35, -.6], [-.6, .2, .8, .75, .4, -.5], [.95, .1, .2, -.45, .5, .75], [-.95, .15, .1, .6, .55, .6], [.5, .2, .85, .25, .3, -.95], [-.3, .35, .9, -.6, .2, -.8], [.9, .2, -.4, -.8, .3, .5]] as const).entries()) {
    const q = new THREE.Quaternion().setFromUnitVectors(V(ax, ay, az).normalize(), V(bx, by, bz).normalize()), t = new THREE.Quaternion(), beads: Bead[] = [];
    for (let s = 0; s <= 8; s++) beads.push({ at: onHeap(V(ax, ay, az).normalize().applyQuaternion(t.identity().slerp(q, s / 8)), s === 0 || s === 8 ? .72 : 1.05 + .05 * sin(s * 1.7 + k)), r: 2.5 + .35 * sin(k * 2.2), on: [[heap, 1]] });
    it.rope(RUBBER, CHARCOAL[k % 3]!, beads, 9, 3, .05 + .07 * k);
  }
  // Thin ones that lie over all of it anyhow, some of them well off it.
  for (let k = 0; k < 46; k++) {
    const a = throwOf() * TAU, d = V(cos(a), -.25 + .6 * throwOf(), sin(a)).normalize(), to = V(-d.x + (throwOf() - .5) * 1.7, .2 + .5 * throwOf(), -d.z + (throwOf() - .5) * 1.7).normalize(), thin = .5 + .75 * throwOf(), out = (k % 5 === 0 ? 1.12 : 1.03) + .06 * throwOf(), beads: Bead[] = [];
    const q = new THREE.Quaternion().setFromUnitVectors(d, to), t = new THREE.Quaternion(), long = .55 + .45 * throwOf(), bows = .3 * (throwOf() - .5), across = V().crossVectors(d, to).normalize();
    for (let s = 0; s <= 8; s++) { const u = s / 8, e = d.clone().applyQuaternion(t.identity().slerp(q, u * long)).addScaledVector(across, bows * sin(u * PI) + .07 * sin(u * 9 + k)).normalize(); beads.push({ at: onHeap(e, s === 0 || s === 8 ? .75 : s === 1 || s === 7 ? .98 : out + .03 * sin(s * 2 + k)), r: thin, on: [[heap, 1]] }); }
    it.rope(RUBBER, CHARCOAL[k % CHARCOAL.length]!, beads, thin > 1 ? 6 : 5, 3, throwOf());
  }
  // And loops that hang out of it: at its sides and under the case. What hangs lower follows the heap less.
  for (let k = 0; k < 22; k++) {
    const under = k < 8, x = under ? (throwOf() - .5) * 46 : (throwOf() < .5 ? -1 : 1) * (30 + 8 * throwOf()), z = under ? 22 + 12 * throwOf() : -46 * throwOf() + 8, y = under ? 36 : 56 + 12 * throwOf(), wide = 8 + 12 * throwOf(), deep = 9 + 15 * throwOf(), thin = .5 + .75 * throwOf(), ends: Hold = under ? [[loops, 1]] : [[heap, 1]];
    const [dx, dz] = under ? [1, .2] : [.15, 1], low = max(5, y - deep);
    it.rope(RUBBER, CHARCOAL[(k * 3) % CHARCOAL.length]!, [{ at: V(x - dx * wide * .5, y + 6, z - dz * wide * .5), r: thin, on: ends }, { at: V(x - dx * wide * .52, y - deep * .35, z - dz * wide * .5 + 2), r: thin, on: ends }, { at: V(x, low, z + 3), r: thin, on: [[loops, under ? .8 : .1], [heap, under ? .2 : .9]] }, { at: V(x + dx * wide * .5, y - deep * .4, z + dz * wide * .5 + 2), r: thin, on: ends }, { at: V(x + dx * wide * .45, y + 7, z + dz * wide * .45), r: thin, on: ends }], 6, 4, throwOf());
  }
  casework(it, head);
  // What the case hangs by: thick ones out of its back and over it into the heap, as a neck.
  for (let k = 0; k < 15; k++) {
    const a = -.35 + k / 14 * (PI + .7), r = k % 3 === 0 ? 2.5 : 1.5 + throwOf(), c = V(cos(a) * 17, sin(a) * 12 - 2, -25), p = head.localToWorld(c.clone()), over = onHeap(V(cos(a) * .75, .55 + .4 * sin(a), .55).normalize(), 1.03);
    it.rope(RUBBER, CHARCOAL[k % CHARCOAL.length]!, [{ at: p.clone().add(V(0, -1, 4)), r, on: [[head, 1]] }, { at: p.clone().add(V(cos(a) * 3, sin(a) * 5, -6)), r, on: [[head, .8], [heap, .2]] }, { at: p.clone().lerp(over, .55).add(V(cos(a) * 5, 7 * max(0, sin(a)), 0)), r, on: [[head, .35], [heap, .65]] }, { at: over, r, on: [[heap, 1]] }, { at: onHeap(V(cos(a) * .8, .7, -.1).normalize(), .95), r, on: [[heap, 1]] }, { at: onHeap(V(cos(a) * .5, .5, -.6).normalize(), .75), r, on: [[heap, 1]] }], 8, 3, throwOf());
  }
  LIMBS.forEach(({ hip, knee, ankle, thick, arm }, n) => {
    const [upper, lower, foot] = limbs[n]!;
    clamp(it, upper, n, hip, knee, .52, 8.4 * thick);
    clamp(it, lower, n + 1, knee, ankle, .3, 7.4 * thick);
    clamp(it, lower, n + 2, knee, ankle, arm ? .74 : .82, 6.5 * thick);
    if (arm) { cellLock(it, foot, ankle.clone().sub(knee).normalize().lerp(V(-.5, .1, .85), .35).normalize()); return; }
    plug(it, foot, [2 * thick, 2.9 - ankle.y, 12.5 * thick], .1 * (n % 3 - 1), .92 * thick);
    if (n % 2 === 0) plug(it, foot, [-11 * thick, 2.4 - ankle.y, 6 * thick], -.9, .7 * thick);
  });
}

/** How its six legs carry it: each foot stays where it is on the floor while the rest goes on, and is put down again further on, never two beside one another at once. */
class Gait {
  readonly feet = LIMBS.slice(0, ARM).map(() => ({ x: 0, z: 0, up: 0, at: -1, fromX: 0, fromZ: 0, toX: 0, toZ: 0, long: .2 }));
  private next = 0; private rests = 1.4;
  /** `vx`, `vz`: how fast it is taken over the floor, in its own measure a second. */
  goes(dt: number, vx: number, vz: number, fidgets: boolean): void {
    if (dt <= 0) return;
    const { feet } = this, fast = Math.hypot(vx, vz), long = fast > 30 ? max(.075, .19 - fast * .0004) : .26, lead = min(24, fast * long * .8), reach = 7 + min(12, fast * .05);
    this.rests -= dt;
    feet.forEach((f, n) => {
      if (f.at >= 0) {
        f.at += dt / f.long;
        const u = min(1, f.at), e = u * u * (3 - 2 * u);
        f.x = mix(f.fromX, f.toX, e); f.z = mix(f.fromZ, f.toZ, e); f.up = sin(PI * u) * (fast > 30 ? 11 : 7);
        if (u === 1) { f.at = -1; f.up = 0; }
        return;
      }
      f.x -= vx * dt; f.z -= vz * dt;
      const toX = fast > 1 ? vx / fast * lead : 0, toZ = fast > 1 ? vz / fast * lead : 0, beside = [[1, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 4]][n]!;
      const taps = fidgets && this.rests <= 0 && [0, 3, 4, 1, 2, 5][this.next % 6] === n;
      if ((taps || Math.hypot(f.x - toX, f.z - toZ) > reach) && beside.every(k => feet[k]!.at < 0 || feet[k]!.at > .7)) {
        Object.assign(f, { at: 0, fromX: f.x, fromZ: f.z, toX: toX + (taps ? 5 * sin(this.next * 2.7) : 0), toZ: toZ + (taps ? 4 * cos(this.next * 1.9) : 0), long });
        if (taps) { this.next++; this.rests = 1.1 + .9 * abs(sin(this.next * 3.3)); }
      }
    });
  }
}

const Y = V(0, 1, 0);
/** Lays a limb from its hip to where its ankle is to be, its knee the way it bends as it stands; one that is asked further than it is long is drawn out. */
class Bend {
  private readonly a: number; private readonly b: number; private readonly down: Vec; private readonly on: Vec; private readonly bows: Vec;
  private readonly h = V(); private readonly k = V(); private readonly d = V(); private readonly p = V(); private readonly q = new THREE.Quaternion();
  private readonly bones: readonly [THREE.Bone, THREE.Bone, THREE.Bone];
  constructor(bones: readonly [THREE.Bone, THREE.Bone, THREE.Bone], { hip, knee, ankle }: Limb) {
    this.bones = bones;
    this.down = knee.clone().sub(hip); this.on = ankle.clone().sub(knee);
    this.a = this.down.length(); this.b = this.on.length();
    const way = ankle.clone().sub(hip).normalize();
    this.bows = this.down.clone().addScaledVector(way, -this.down.dot(way)).normalize();
    this.down.normalize(); this.on.normalize();
  }
  /** `lift`: how far the foot hangs from its leg, 0 flat as it stands; `out`: a way the knee leans besides. */
  lay(hip: Vec, ankle: Vec, lift: number, out: Vec | null = null): void {
    const { h, k, d, p, q, a, b } = this, [upper, lower, foot] = this.bones;
    d.copy(ankle).sub(hip); const far = d.length() || 1, long = max(1, far / (a + b) * 1.002), la = a * long, lb = b * long; d.divideScalar(far);
    p.copy(this.bows); if (out !== null) p.add(out);
    p.addScaledVector(d, -p.dot(d)).normalize();
    const along = min(la, max(-la, (la * la - lb * lb + far * far) / (2 * far))), high = sqrt(max(0, la * la - along * along));
    h.copy(hip); k.copy(hip).addScaledVector(d, along).addScaledVector(p, high);
    upper.position.copy(h); upper.quaternion.setFromUnitVectors(this.down, p.copy(k).sub(h).normalize());
    lower.position.copy(k); lower.quaternion.setFromUnitVectors(this.on, p.copy(ankle).sub(k).normalize());
    // Drawn out it is as thick as it was, or a little less.
    laid(upper, this.down, long); laid(lower, this.on, long);
    foot.position.copy(ankle); foot.quaternion.copy(q.identity().slerp(lower.quaternion, lift));
  }
}
const DRAWN = new THREE.Matrix4();
/** Has a bone stand where it was laid, drawn out along a way of its own that need be none of its axes. */
function laid(bone: THREE.Bone, { x, y, z }: Vec, long: number): void {
  const t = 1 / sqrt(long), k = long - t;
  bone.matrixAutoUpdate = false;
  bone.matrix.compose(bone.position, bone.quaternion, bone.scale);
  if (long > 1.001) bone.matrix.multiply(DRAWN.set(t + k * x * x, k * x * y, k * x * z, 0, k * x * y, t + k * y * y, k * y * z, 0, k * x * z, k * y * z, t + k * z * z, 0, 0, 0, 0, 1));
  bone.matrixWorldNeedsUpdate = true;
}

export const oldAI: Build = kit => {
  const TURN = .5, HIGH = 107, HANGS = .2;
  kit.turn(TURN);
  const kept = { value: new THREE.Vector3() }, tube = { value: new THREE.Vector4() }, over = { value: 0 };
  const it = new Forge(kit, 'scp_079', TURN, { before: 'uniform vec3 kept; uniform vec4 tube; uniform float over;', made: MADE, uniforms: { kept, tube, over } });
  const heap = it.bone([HEAP.x, HEAP.y, HEAP.z]), HEAD: Point = [0, -7, 49], head = it.bone(HEAD, heap);
  const loops = it.bone([0, HEAP.y + HEAD[1] - 27, HEAP.z + HEAD[2] - 16]);
  const limbs = LIMBS.map(({ hip, knee, ankle }) => [it.bone([hip.x, hip.y, hip.z]), it.bone([knee.x, knee.y, knee.z]), it.bone([ankle.x, ankle.y, ankle.z])] as const);
  // It hangs its head: one looks down on the keys.
  head.scale.setScalar(.92); head.rotation.x = HANGS;
  it.stands();
  if (it.first) shapes(it, { heap, head, loops, limbs });
  it.finish();
  kit.face(head as unknown as Piece);
  // It strikes from where it stands: what goes out to him is the one bundle.
  kit.reaches(-150);

  const tick = clock(), gait = new Gait(), bends = LIMBS.map((limb, n) => new Bend(limbs[n]!, limb)), hips = LIMBS.map(({ hip }) => hip.clone().sub(HEAP)), hip = V(), ankle = V(), out = V(), lag = V(), hand = V();
  const nods = new Spring(), swings = new Spring(), shows = [new Spring(), new Spring(), new Spring()] as const;
  /** Which of its three moves it stands ready for, and whether that blow has landed. */
  let which = 1, landed = false, seen = 0;
  const RIGHT = V(cos(TURN), 0, -sin(TURN));
  kit.move((time, attack, hit) => {
    const dt = tick(time), { mood } = kit, down = mood.down, own = max(0, mood.own), runs = max(0, mood.flees), leaps = max(0, -mood.flees), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), push = shoves * heave(time * 1000);
    const blow = min(1.1, max(0, attack)) * (1 - shoves), ready = [kit.stands('braced', time), kit.stands('braced_2', time), kit.stands('braced_3', time)] as const;
    if (blow < .04) { landed = false; const n = ready.findIndex(r => r > .3); if (n >= 0) which = n + 1; }
    if (blow > .9) landed = true;
    const slams = which === 3, goes = slams ? 0 : blow, rears = slams ? (landed ? 0 : step(0, .5, blow) * (1 - step(.62, .96, blow))) + ready[2] * .72 : 0, falls = slams ? (landed ? step(.1, .9, blow) : step(.62, .96, blow)) : 0;
    // Its feet stay on the floor: what leans is the heap over them.
    kit.body.rotation.x = kit.body.rotation.z = 0;
    const shakes = own * sin(time * 71) + .5 * hit * sin(time * 63), wakes = 1 - sleeps;
    // The floor goes by under it as the stage takes it over there, and as it runs.
    const pace = mood.goes * HIGH - 330 * runs + 260 * leaps;
    gait.goes(dt, RIGHT.x * pace, RIGHT.z * pace, wakes * (1 - down) > .9 && blow < .05 && own === 0);
    const hurry = min(1, abs(pace) / 160);

    // The heap: it breathes, sinks, rears, and is thrown back by a blow.
    heap.position.set(
      HEAP.x + 1.4 * sin(time * .7) * wakes + 5 * hit + 1.5 * shakes - 4 * goes - 5 * push,
      HEAP.y + 1.1 * sin(time * 1.55) * wakes + .5 * sin(time * .8) * sleeps - 14 * down - 28 * sleeps - 15 * runs + 13 * rears - 9 * falls - 4 * ready[0] - 3 * ready[1] + 9 * own - 5 * hit + 2 * hurry * sin(time * 38) + 4 * push,
      HEAP.z - 5 * hit + 6 * goes - 9 * rears + 9 * falls - 5 * ready[0] - 6 * runs + 6 * push);
    heap.rotation.set(-.34 * rears + .17 * falls + .05 * goes - .10 * hit - .10 * push + .012 * sin(time * 1.55) - .10 * sleeps, .05 * sin(time * .43) * wakes + .10 * goes, .035 * sin(time * .9) * wakes - .05 * hit + .05 * shakes);
    // The case hangs from it: it follows late, looks from side to side, and stays where it was while it strikes.
    const nod = nods.to(heap.position.y - HEAP.y, dt, 9, .55) - (heap.position.y - HEAP.y), swing = swings.to(heap.rotation.z * 60 + heap.position.x, dt, 8, .6) - (heap.rotation.z * 60 + heap.position.x);
    lag.set(swing * .5, nod * .8, 0);
    const back = min(1, runs + leaps * .6 + .25 * hit), looks = sin(time * .37) + .5 * sin(time * .83 + 1);
    head.position.set(HEAD[0] + lag.x - heap.position.x + HEAP.x + 1.5 * shakes, HEAD[1] + lag.y + 11 * back + 5 * down - 1.5 * sleeps - 6 * ready[2] - 3 * ready[0] + 12 * own - 7 * push, HEAD[2] - 21 * back - 10 * down - 6 * sleeps - (heap.position.z - HEAP.z) * .7 + 3 * ready[0] + 6 * falls + 5 * push);
    head.rotation.set(HANGS - heap.rotation.x + .03 * sin(time * 1.1) * wakes + .22 * sleeps - .18 * own + .10 * ready[0] + .07 * ready[1] - .12 * hit + .10 * back - .05 * down, .10 * looks * wakes * (1 - down) - .04 * goes, -heap.rotation.z * .6 + .02 * swing + .035 * sin(time * .61) * wakes + .16 * hit + .06 * shakes - .10 * sleeps);

    // What hangs under it swings after it, and lies in folds once that is near the floor.
    loops.position.set(head.position.x + heap.position.x, heap.position.y + head.position.y - 27, heap.position.z + head.position.z - 16);
    loops.rotation.set(-.03 * nod, 0, .05 * swing + .04 * sin(time * 1.1));
    loops.scale.y = min(1.15, max(.12, (loops.position.y - 6) / 32));

    LIMBS.forEach((limb, n) => {
      hip.copy(hips[n]!).applyQuaternion(heap.quaternion).add(heap.position);
      if (n === ARM) return;
      const f = gait.feet[n]!, front = n < 2 ? 1 : 0, side = Math.sign(limb.ankle.x), near = 1 - .20 * down - .06 * runs;
      // Behind a door its feet are drawn in under it; asleep they have slid out from under it; and before it slams both of its front ones are over its head.
      ankle.set(limb.ankle.x * near + f.x + side * 9 * sleeps + side * 2 * own, limb.ankle.y + f.up, limb.ankle.z * near + f.z + (n < 2 ? 6 : 2) * sleeps);
      const high = front * (rears * (n === 0 ? 1 : .86)), hits = front * falls;
      ankle.x += side * (n === 0 ? 17 : 6) * high - 16 * hits; ankle.y += 60 * high + 30 * front * shoves * (n === 0 ? 1 : .8) + 5 * front * push; ankle.z += (n === 0 ? -4 : 10) * high + 15 * hits + 13 * front * shoves;
      ankle.y = max(limb.ankle.y - 6 * sleeps, ankle.y);
      out.set(side * (.55 * sleeps + .35 * runs + .35 * down), .5 * down + .3 * runs - .4 * sleeps, 0);
      bends[n]!.lay(hip, ankle, min(1, f.up / 26 + .85 * high + .8 * front * shoves), out);
    });
    // The arm with the lock in it.
    hip.copy(hips[ARM]!).applyQuaternion(heap.quaternion).add(heap.position);
    const rest = LIMBS[ARM]!.ankle, lash = goes, feels = down * (1 - shoves);
    hand.set(rest.x + 2.5 * sin(time * .9), rest.y + 2.5 * sin(time * 1.2 + .7), rest.z + 1.5 * sin(time * .7));
    hand.lerp(out.set(-47 + 2 * sin(time * 2.1), 84, 34), max(0, ready[0] * (1 - 1.6 * lash)));
    hand.lerp(out.set(-84 + 1.5 * sin(time * 9), 66 + 1.5 * cos(time * 7), 62), max(0, ready[1] * (1 - 1.6 * lash)));
    hand.lerp(out.set(-58, 50, 34), ready[2] * .8);
    // Behind bars it feels for the lock that is on this one.
    hand.lerp(out.set(-58 + 4 * sin(time * .8), 66 + 15 * sin(time * .55) + 1.2 * sin(time * 11) * max(0, sin(time * .55)), 58), feels);
    hand.lerp(out.set(-40, 48, 46), runs); hand.lerp(out.set(-68, 27, 46), sleeps); hand.lerp(out.set(-66 + 5 * shakes, 112, 30), own); hand.lerp(out.set(-60, 74, 62), shoves);
    // Back a little, and out along the shortest way.
    const winds = landed ? 0 : step(0, .22, blow) * (1 - step(.2, .5, blow)) * (slams ? 0 : 1), far = landed ? step(0, 1, lash) : step(.3, .95, lash);
    hand.lerp(out.set(-34, 78, 26), winds * .7);
    hand.lerp(out.set(-172, 58, 78), far);
    hand.x += 9 * hit; hand.y += 6 * hit + 4 * shakes;
    bends[ARM]!.lay(hip, hand, 1, out.set(-.2, -.5 * (1 - far) - .5 * down, .2));

    // Its picture tube: the places of its memory, and with all three full the whole of it turns.
    const places = ([1, 2, 3] as const).map((n, k) => shows[k]!.to(kit.wears(`mem_${n}`, time), dt, 16, .5));
    kept.value.set(places[0]!, places[1]!, places[2]!);
    const full = min(1, max(0, places[2]! * 1.6 - .5));
    over.value = max(full, own);
    seen = max(hit > .05 ? 1 : 0, seen - dt * 5);
    tube.value.set(time % 100, min(1, .9 * blow + .16 * max(...ready) + .9 * own + .10 * full + .7 * back), max(time === 0 ? min(1, hit * 3) : seen, .3 * runs), sleeps);
    return;
  });
};
