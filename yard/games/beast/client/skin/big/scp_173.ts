import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { type Bead, Forge, type Hold, V, dice, set, skin, step } from './forge.ts';
import { type Field, ball, joined, lump, sculpted, taper, without } from './sculpt.ts';
import { shard } from './scp_2317.ts';

// SCP-173 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-173, and after the painter's own picture of it, never after
// the photograph that was on that page once): concrete that somebody poured round iron rods and called a sculpture. A round head
// too low on its shoulders, one of them higher than the other, two blocks for arms that are broken off, two for legs. A face is
// sprayed on it, green round two holes, and red under them that has run down its chest.
//
// Nobody sees it move: it is so, and then it is otherwise. Looked at, it is caught in the middle of a step (mechanics/cage/foes/scp_173.ts).
const { sin, cos, abs, max, min, floor, hypot } = Math;

const CONCRETE = 0, ROD = 1, HOLE = 2, DUST = 3;
/** Where its head turns, and where its arms and its legs hang. */
const HEAD: Point = [-5, 83, 9], ARMS = [[-23.5, 76, 0], [23, 84, -2]] as const, LEGS = [[-12, 37, 0], [13, 37, -1]] as const;
/** Its rods: from where, to where, and on what. */
const RODS: readonly (readonly ['arm' | 'other' | 'trunk', Point, Point])[] = [
  ['trunk', [13, 86, 1], [8.5, 103, 4]], ['other', [21, 88, 1], [27, 102, 3]], ['other', [24, 87, -3], [31, 95.5, -4]], ['arm', [-24, 76, 0], [-32, 87, 3]], ['arm', [-21, 78, 0], [-24, 90, 1]],
  ['other', [25, 61, 2], [36.5, 64, 5]], ['arm', [-26, 57, 1], [-36, 56.5, 3]], ['arm', [-26, 62, 1], [-33, 64.5, 4]], ['other', [22, 50, 2], [23, 41.5, 6]],
];

/** Its cracks as they branch, each stretch from one place to another on its front, and how wide it is. */
const CRACKS: readonly (readonly [number, number, number, number, number])[] = [
  [-3, 57, -9, 51, .42], [-9, 51, -14, 48, .34], [-9, 51, -10, 43, .30], [-14, 48, -19, 47, .20], [-14, 48, -16, 42, .18], [-10, 43, -6, 38, .20],
  [17, 74, 13, 66, .44], [13, 66, 15, 58, .36], [13, 66, 7, 62, .24], [15, 58, 11, 50, .28], [15, 58, 20, 53, .24], [11, 50, 13, 44, .18],
  [16, 27, 11, 21, .38], [11, 21, 13, 13, .30], [11, 21, 6, 18, .22], [-15, 26, -10, 20, .36], [-10, 20, -13, 12, .26], [-10, 20, -6, 15, .20],
  [2, 100, 4, 93, .30], [4, 93, 1, 89, .22], [4, 93, 8, 90, .20],
];
const BEFORE = `
  float cracked(vec2 p, float px) {
    float on = 0.;
    ${CRACKS.map(([a, b, c, d, wide]) => `{ vec2 a = vec2(${a.toFixed(1)}, ${b.toFixed(1)}), l = vec2(${(c - a).toFixed(1)}, ${(d - b).toFixed(1)}), q = p - a; float t = clamp(dot(q, l) / dot(l, l), 0., 1.); on = max(on, 1. - smoothstep(${(wide * .25).toFixed(2)}, ${(wide * .75).toFixed(2)} + px * .7, length(q - l * t))); }`).join('\n    ')}
    return on * (1. - smoothstep(.3, 1.0, px) * .8);
  }`;
const MADE = `
  float fine = lumps(p * 1.5, px * 1.5), dirt = lumps(p * .085 + 7., px * .085), rough_ = lumps(p * .42 + 2., px * 1.2);
  if (kind == ${CONCRETE}) {
    // Poured, and broken since: dry pale grey, stones and bubbles where its skin is gone, dust in the hollows.
    vec2 pore = cells(p * .85 + 1.);
    float pits = smoothstep(.60, .78, pore.x) * step(.58, pore.y) * (1. - smoothstep(.35, 1., px)), broken = smoothstep(.50, .62, dirt * .6 + rough_ * .42), stones = lumps(p * .55 + 11., px * .55);
    m.c = mix(vec3(.405, .455, .405), vec3(.215, .240, .212), smoothstep(.30, .70, dirt * .5 + rough_ * .2 + fine * .3)) * (.74 + .52 * fine);
    m.c = mix(m.c, mix(vec3(.235, .255, .225), vec3(.480, .530, .470), smoothstep(.35, .65, stones)), broken * .8);
    m.c *= (1. - .55 * pits) * mix(.30, 1.06, sunk.x);
    // Cracks: they run on and branch, and none of them closes.
    vec2 at = p.xy + 2.6 * (vec2(lump(p * .42), lump(p * .42 + 31.)) - .5) + .9 * (vec2(lump(p * 1.3 + 5.), lump(p * 1.3 + 47.)) - .5);
    float crack = p.z > -3. ? cracked(at, px) : 0.;
    m.c *= 1. - .62 * crack;
    // Damp at its feet; and rust that has run down from every rod.
    m.c = mix(m.c, m.c * vec3(.52, .50, .47), smoothstep(13. + 9. * dirt, 1., p.y));
    float rust = 0.;
    ${RODS.map(([, [x, y, z]]) => `{ vec3 d = p - vec3(${[x, y, z].map(n => n.toFixed(1)).join()}); float run = step(d.y, 2.) * smoothstep(2.9, .3, abs(d.x + (rough_ - .5) * 3.) - .035 * abs(d.y)) * smoothstep(.25, .55, lump(vec3(d.x * 1.7, d.y * .05, 3.))) * smoothstep(-26. + 12. * lump(vec3(d.x * 1.4, 2., 5.)), -2., d.y) * smoothstep(15., 8., abs(d.z)); rust = max(rust, max(run * 1.1, smoothstep(6.4, 2.2, length(d)))); }`).join('\n    ')}
    m.c = mix(m.c, mix(vec3(.185, .062, .018), vec3(.085, .030, .010), fine) * mix(.6, 1.1, sunk.x), rust * .86);
    m.rough = .93 - .20 * smoothstep(13., 1., p.y); m.high = fine * .55 + rough_ * .9 + broken * stones * 2.0 - pits * 1.1; m.rim = .16;
    // Its face, out of two cans: how far each place is over the paint. Regression (judged, 2026-12-25): the red was a round spot in its middle, a clown's nose.
    vec3 h = p - vec3(${HEAD.map(n => n.toFixed(1)).join()});
    if (faces.z > -.25 && p.z > 1.) {
      float mist = fine * .55 + rough_ * .45;
      vec2 e1 = (h.xy - vec2(-6.6, 3.4)) / vec2(6.0, 5.8), e2 = (h.xy - vec2(5.6, 4.0)) / vec2(3.6, 4.0);
      float over_ = step(-18., h.y), green = max(smoothstep(1.10, .66, length(e1) + (mist - .5) * .75), smoothstep(1.12, .66, length(e2) + (mist - .5) * .75)) * over_;
      // The whole lower third of its head, from cheek to cheek, and from there thin threads over its chin and down to where its legs begin.
      float brim = -3.2 - .020 * h.x * h.x + 5. * (rough_ - .5), mouth = smoothstep(3.2, -3.4, h.y - brim + 5. * (mist - .5)) * smoothstep(-19.5, -12., h.y) * smoothstep(15., 8.5, abs(h.x + .4) + 5. * (mist - .5));
      float runs = max(smoothstep(.60, .74, lump(vec3(h.x * 1.9 + .25 * sin(h.y * .21), h.y * .018, 1.))), .8 * smoothstep(.60, .74, lump(vec3(h.x * 3.3 + .3 * sin(h.y * .17), h.y * .030, 6.)))), far = 18. + 30. * lump(vec3(h.x * .62 + 9., 1., 5.));
      float thread = runs * smoothstep(-12. - far, -12. - far * .7, h.y) * smoothstep(10.5, 5., abs(h.x + .2) + 3. * (rough_ - .5)) * step(h.y, -9.) * smoothstep(35., 39., p.y);
      m.c = mix(m.c, vec3(.070, .140, .052) * (.55 + .9 * mist) * mix(.6, 1., sunk.x), green * .9);
      float red = max(mouth * (.80 + .20 * smoothstep(.3, .55, mist)), thread * (.78 + .22 * mist)); m.c = mix(m.c, vec3(.205, .030, .016) * (.45 + 1.0 * mist) * mix(.7, 1., sunk.x), red * .95);
      m.rough = mix(m.rough, .66, max(green, red) * .7);
    }
  } else if (kind == ${ROD}) {
    // Its ribs run round it.
    float ribs = smoothstep(.35, .9, sin(6.2832 * (w.y * .62 + w.x))) * (1. - smoothstep(.2, .7, px));
    m.c = mix(vec3(.155, .058, .024), vec3(.066, .030, .018), fine * .7 + dirt * .4) * (.75 + .5 * ribs); m.metal = .35; m.rough = .72; m.high = ribs * .22 + fine * .2; m.rim = .6;
  } else if (kind == ${DUST}) {
    m.c = mix(vec3(.27, .255, .235), vec3(.13, .122, .112), fine) * (.7 + .6 * rough_); m.rough = .95; m.high = fine * .5; m.rim = .3;
  } else { m.c = vec3(.012, .011, .010); m.rough = 1.; m.rim = -1.; }`;

/** Where a piece has been knocked off: a place on the break, which way that looks, and how far it goes. */
type Break = readonly [x: number, y: number, z: number, nx: number, ny: number, nz: number, far: number];
/**
 * What the weather and a hammer have done to it: `breaks` are flat, with a sharp edge, and elsewhere its skin is in flat pieces that do not quite meet. Regression
 * (judged, 2026-12-25): it was dented all over in soft round hollows, which is what modelling clay looks like.
 */
function worn(shape: Field, seed: number, breaks: readonly Break[], much = 1): Field {
  const flats = breaks.map(([x, y, z, nx, ny, nz, far]) => { const l = hypot(nx, ny, nz); return [x, y, z, nx / l, ny / l, nz / l, far] as const; });
  return (x, y, z) => {
    let d = shape(x, y, z);
    if (d > 5 || d < -9) return d;
    d += much * (1.3 * (lump(x * .085 + seed, y * .07, z * .085) - .5) + pieces(x, y, z, seed)) + 1.5 * (lump(x * .26 + seed, y * .24, z * .26) - .5) + .8 * (lump(x * .55, y * .5 + seed, z * .55) - .5);
    for (const [cx, cy, cz, nx, ny, nz, far] of flats) {
      const px = x - cx, py = y - cy, pz = z - cz;
      d = max(d, px * nx + py * ny + pz * nz - 1.7 * max(0, hypot(px, py, pz) - far) + 1.1 * (lump(x * .42 + seed, y * .42, z * .42) - .5));
    }
    return d;
  };
}
/** Flat pieces a hand wide, each leaning its own way, with a step from one to the next. */
function pieces(x: number, y: number, z: number, seed: number): number {
  const C = 13, i = floor(x / C), j = floor(y / C), k = floor(z / C); let near = 1e9, out = 0;
  for (let c = k - 1; c <= k + 1; c++) for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) {
    const px = x - (a + scatter(a, b, c, seed)) * C, py = y - (b + scatter(b, c, a, seed + 5)) * C, pz = z - (c + scatter(c, a, b, seed + 9)) * C, d = px * px + py * py + pz * pz;
    if (d < near) { near = d; out = .10 * (px * (scatter(a, c, b, seed + 2) - .5) + py * (scatter(b, a, c, seed + 3) - .5) + pz * (scatter(c, b, a, seed + 4) - .5)) + .55 * (scatter(a, b, c, seed + 7) - .5); }
  }
  return 2.6 * out;
}
const scatter = (a: number, b: number, c: number, seed: number): number => { const s = sin(a * 127.1 + b * 311.7 + c * 74.7 + seed * 19.3) * 43758.5453; return s - floor(s); };

type Bones = { readonly trunk: THREE.Bone; readonly head: THREE.Bone; readonly arms: readonly THREE.Bone[]; readonly legs: readonly THREE.Bone[]; readonly chips: readonly THREE.Bone[]; readonly trail: THREE.Bone };

function shapes(it: Forge, { trunk, head, arms, legs, chips, trail }: Bones): void {
  // Trunk and legs in one pour: a chest that leans over a waist, one shoulder up, and the two blocks it stands on.
  const chest = taper(0, 45, 0, -1, 71, -2, 17, 17.6, .74), high = ball(16, 80, -4, 13.5, 12.5, 11), low = ball(-15, 74, -3, 11, 10, 9.5), hips = ball(.5, 40, 0, 16.4, 12, 12.2), left = taper(-11.5, 38, 0, -15.5, 3, 1.5, 10.4, 12.4, .92), right = taper(12, 38, -1, 15.5, 3, .5, 10.8, 12.8, .92);
  const body = worn((x, y, z) => { const top = joined(joined(joined(chest(x, y, z), high(x, y, z), 9), low(x, y, z), 9), hips(x, y, z), 8), foot = min(left(x, y, z), right(x, y, z)); return max(joined(top, foot, 5), -y); }, 3, [[27, 88, 4, .8, .7, .5, 8], [-24, 79, 3, -.8, .7, .4, 7], [21, 74, 10, .5, .1, 1, 8], [-17, 57, 9, -.6, -.1, 1, 8], [17, 45, 9, .7, -.2, .9, 7], [-26, 8, 8, -.8, .1, .7, 8], [-14, 3, 13, -.1, -.5, 1, 7], [28, 6, 7, 1, -.2, .5, 8], [15, 22, 12.6, .3, .1, 1, 7], [-21, 27, 8, -.8, .2, .8, 7], [4, 4, 11, -.6, -.2, 1, 6], [0, 62, 12.8, 0, -.3, 1, 7]]);
  const hold = (x: number, y: number): Hold => { const down = 1 - step(33, 44, y), side = step(-2.5, 2.5, x); return [[trunk, 1 - down], [legs[0]!, down * (1 - side)], [legs[1]!, down * side]]; };
  it.soft(CONCRETE, 0xffffff, sculpted(body, [-34, -2.4, -19], [36, 97, 20], 1.85), (x, y) => hold(x, y));
  // Its head: a ball, heavier under than over, with two holes for eyes.
  const skull = ball(0, 0, 0, 14.6, 16.4, 14), jaw = ball(0, -5, 1, 12.6, 12, 12.4), holes = [ball(-6.2, 2.6, 13.4, 1.9, 2.1, 4), ball(5.6, 3.2, 13.6, 1.6, 1.8, 4)];
  const face = worn((x, y, z) => { let d = joined(skull(x, y, z), jaw(x, y, z), 6); for (const h of holes) d = without(d, h(x, y, z), 1); return d; }, 17, [[9, 11, 5, .7, .8, .5, 7], [-11, 9, 5, -.9, .5, .4, 6], [-12, -9, 5, -.9, -.5, .5, 6], [1, 15.4, 3, 0, 1, .4, 7], [12.6, -5, 5, 1, -.2, .5, 6]], .7);
  it.put(head, CONCRETE, 0xffffff, sculpted(face, [-17.5, -20, -17], [17.5, 19.5, 17.5], 1.55));
  for (const [x, y] of [[-6.2, 2.6], [5.6, 3.2]] as const) it.put(head, HOLE, 0xffffff, set(new THREE.SphereGeometry(2.2, 12, 9), [x, y, 9.6]));
  // Its arms: blocks that were longer once.
  arms.forEach((arm, n) => {
    const s = n === 0 ? -1 : 1, thick = n === 0 ? 6.1 : 8.3, long = n === 0 ? 27 : 35, block = taper(0, 0, 0, s * 1.5, -long, 1.5, thick * 1.06, thick, .98), cap = ball(0, 0, 0, thick * 1.18, thick * 1.05, thick * 1.12), cut = (x: number, y: number, z: number): number => -(y + long + 1 + .22 * x * s - .15 * z + 2.6 * (lump(x * .4, 3 + n, z * .4) - .5));
    const shape = worn((x, y, z) => { const box = max(abs(x - s * .8) - thick * .93, abs(z - .8) - thick * .93); return max(max(joined(block(x, y, z), cap(x, y, z), 4), box), cut(x, y, z)); }, 40 + n * 9, n === 0 ? [[-6, 2, 4, -1, .4, .5, 6], [-4.6, -22, 5, -.7, -.5, .8, 6], [3.6, -13, 5.4, .3, 0, 1, 6]] : [[8.4, 4, 4, .9, .6, .4, 7], [8, -30, 5, .8, -.5, .6, 7], [-3, -20, 7.4, -.4, .1, 1, 7], [6, -14, 6.6, .7, .2, .8, 6]]);
    it.put(arm, CONCRETE, 0xffffff, sculpted(shape, [-13, -long - 6, -12], [13, 12, 13], 1.75));
  });
  for (const [on, a, b] of RODS) {
    const bone = on === 'trunk' ? trunk : arms[on === 'arm' ? 0 : 1]!, from = V(...a), to = V(...b), way = to.clone().sub(from).normalize(), bent = V(way.y, -way.x, .4).multiplyScalar(.6), beads: Bead[] = [{ at: from.clone().addScaledVector(way, -3), r: .92, on: [[bone, 1]] }, { at: from.clone().lerp(to, .4).add(bent), r: .92, on: [[bone, 1]] }, { at: to, r: .88, on: [[bone, 1]] }, { at: to.clone().addScaledVector(way, .15), r: .2, on: [[bone, 1]] }];
    it.rope(ROD, 0xffffff, beads, 9, 4, .3);
  }
  const throwOf = dice(173);
  for (const chip of chips) it.put(chip, CONCRETE, 0xffffff, shard(throwOf, 1.5 + 2.6 * throwOf()), { bare: true });
  // What it leaves in the floor behind it as it comes: a furrow of ground stone.
  // It goes away from one over the floor, and so it is laid as that is seen: higher and narrower the further off.
  const furrow = (v: number, side: number): Point => { const wide = 4.6 * (1 - .72 * v); return [15 + 40 * v + 4 * sin(v * 4.2), .3 + 9.5 * v ** 1.15 + side * wide * .62, -6 - 12 * v]; };
  it.put(trail, DUST, 0xffffff, skin(14, 40, (u, v) => { const x = (.5 - u) * 2, [px, py, pz] = furrow(v, x), bank = 1.5 * Math.exp(-(((abs(x) - .74) / .20) ** 2)) * (1 - v * .7) * (.4 + 1.1 * lump(u * 11, v * 34, 4)); return [px + 1.4 * (lump(u * 7, v * 21, 2) - .5), py + bank, pz + bank * .4]; }, false));
  for (let k = 0; k < 26; k++) { const v = throwOf() ** 1.4, s = throwOf() < .5 ? -1 : 1; it.put(trail, DUST, 0xffffff, set(shard(throwOf, (.6 + 1.3 * throwOf()) * (1 - .6 * v)), furrow(v, s * (.8 + .7 * throwOf())), throwOf() * 3, throwOf() * 3)); }
}

/** How it stands from one time nobody looked to the next: turned, tipped on its soles, its head to one side, its arms forward, and a step on. */
const WAYS = [[-.30, .02, -.10, .05, 0], [-.52, .06, .13, .30, -3], [-.12, -.03, .20, -.04, 2], [-.40, .08, -.16, .18, -5]] as const;

export const sculpture: Build = kit => {
  const TURN = .3;
  kit.turn(TURN);
  const it = new Forge(kit, 'scp_173', TURN, { before: BEFORE, made: MADE }), trunk = it.bone(), at = (list: readonly (readonly [number, number, number])[], of: THREE.Bone): THREE.Bone[] => list.map(p => it.bone([...p], of));
  const head = it.bone(HEAD, trunk), arms = at(ARMS, trunk), legs = at(LEGS, trunk), chips = Array.from({ length: 12 }, () => it.bone()), trail = it.bone();
  it.stands();
  if (it.first) shapes(it, { trunk, head, arms, legs, chips, trail });
  // Its furrow is not its body.
  it.finish(34, [[-32, 0, -14], [33, 103, 24]]);
  it.upright(kit);
  kit.face(head as unknown as Piece, 0);
  kit.move((time, attack, hit) => {
    // Regression (filmed, 2026-12-25): it bent at its waist and lifted a foot as it struck, like dough. It is one block: all of it turns and tips on its soles, by a tenth of a turn
    // at the most, and it is only ever nearer.
    const looked = kit.stands('watched', time) > 0, shut = kit.wears('shut', time) > 0, grabs = attack > .36, n = shut ? 3 : floor((time + 1.9) / 2.7) % 4, [turn, lean, tilt, reach, across] = grabs ? [-.62, .16, -.10, 1.5, -8] as const : looked ? [-.36, .10, -.08, .50, -4] as const : WAYS[n]!;
    kit.body.rotation.y = turn;
    it.root.position.x = across;
    trunk.rotation.set(lean, 0, 0);
    // It tips over the front edge of its soles, and none of it goes into the floor.
    trunk.position.set(0, lean > 0 ? 9 * sin(lean) : 0, 0);
    head.rotation.set(0, -turn * .35 - .12, tilt);
    head.position.set(...HEAD);
    arms.forEach((arm, k) => arm.rotation.set(-(grabs ? 1.62 - .25 * k : max(0, reach) * (k === 0 ? 1.5 : .55) + .06), 0, (k === 0 ? 1 : -1) * (grabs ? .16 : .02)));
    chips.forEach((chip, k) => {
      const u = 1 - hit, s = k % 2 === 0 ? 1 : -1;
      chip.scale.setScalar(hit > 0 && hit < 1 ? min(1, hit * 3) : .001);
      chip.position.set(s * (9 + (26 + 10 * sin(k * 4)) * u), 46 + 4 * k + 34 * u - 78 * u * u, 15 + 8 * cos(k * 3) * u);
      chip.rotation.set(k + u * 7, k * 2 + u * 5, 0);
    });
    // The furrow stays in the floor, from where it stood to where it stands.
    const gone = max(0, -kit.mood.across) / (kit.body.parent?.scale.x || 1);
    trail.scale.set(looked || shut ? .001 : 1 + gone / 40, looked || shut ? .001 : 1, looked || shut ? .001 : 1);
    trail.rotation.y = -turn;
  });
};
