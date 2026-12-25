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
const { sin, cos, abs, max, min, floor } = Math;

const CONCRETE = 0, ROD = 1, HOLE = 2, DUST = 3;
/** Where its head turns, and where its arms and its legs hang. */
const HEAD: Point = [-5, 83, 9], ARMS = [[-23.5, 76, 0], [23, 84, -2]] as const, LEGS = [[-12, 37, 0], [13, 37, -1]] as const;
/** Its rods: from where, to where, and on what. */
const RODS: readonly (readonly ['arm' | 'other' | 'trunk', Point, Point])[] = [
  ['trunk', [13, 86, 1], [8.5, 103, 4]], ['other', [21, 88, 1], [27, 102, 3]], ['other', [24, 87, -3], [31, 95.5, -4]], ['arm', [-24, 76, 0], [-32, 87, 3]], ['arm', [-21, 78, 0], [-24, 90, 1]],
  ['other', [25, 61, 2], [36.5, 64, 5]], ['arm', [-26, 57, 1], [-36, 56.5, 3]], ['arm', [-26, 62, 1], [-33, 64.5, 4]], ['other', [22, 50, 2], [23, 41.5, 6]],
];

const MADE = `
  float fine = lumps(p * 1.5, px * 1.5), dirt = lumps(p * .085 + 7., px * .085), rough_ = lumps(p * .42 + 2., px * 1.2);
  if (kind == ${CONCRETE}) {
    // Poured: a grey skin with bubbles in it, stones where it has broken away, and cracks that go from hole to hole.
    vec2 pore = cells(p * .30 + 5.), small = cells(p * .85 + 1.);
    float pits = smoothstep(.62, .80, pore.x) * step(.45, pore.y) + .7 * smoothstep(.60, .78, small.x) * step(.62, small.y) * (1. - smoothstep(.35, 1., px)), bare = smoothstep(.50, .66, dirt * .55 + rough_ * .5), torn = smoothstep(.44, .62, lumps(p * .04 + 3., px * .04));
    float crack = veins(p * .075 + (rough_ - .5) * .30 + 4., px * .075, .005 + .012 * torn) * torn;
    m.c = mix(vec3(.370, .405, .430), vec3(.150, .163, .170), smoothstep(.26, .72, dirt * .5 + fine * .5)) * (.66 + .68 * rough_);
    m.c = mix(m.c, vec3(.175, .178, .176) * (.5 + 1. * fine), bare * .6);
    m.c *= 1.5 * (1. - .70 * pits) * (1. - .75 * crack) * mix(.34, 1.08, sunk.x);
    // Damp at its feet; rust that has run down from every rod.
    m.c = mix(m.c, m.c * vec3(.55, .53, .50), smoothstep(13. + 9. * dirt, 1., p.y));
    float rust = 0.;
    ${RODS.map(([, [x, y, z]]) => `{ vec3 d = p - vec3(${[x, y, z].map(n => n.toFixed(1)).join()}); float run = step(d.y, 3.) * smoothstep(${(2.4).toFixed(1)}, .2, abs(d.x + (rough_ - .5) * 2.)) * smoothstep(-19., 1., d.y) * smoothstep(9., 5., abs(d.z)); rust = max(rust, max(run * (.35 + .65 * fine), smoothstep(5.2, 1.8, length(d)))); }`).join('\n    ')}
    m.c = mix(m.c, mix(vec3(.180, .062, .022), vec3(.090, .032, .014), fine), rust * .80);
    m.rough = .86 - .14 * smoothstep(13., 1., p.y); m.high = fine * .42 + rough_ * 1.7 - pits * 1.0 - crack * .5 + bare * lumps(p * .8 + 11., px * 1.6) * .8; m.rim = .5;
    // Its face, out of two cans: how far each place is over the paint.
    vec3 h = p - vec3(${HEAD.map(n => n.toFixed(1)).join()});
    if (faces.z > -.15 && p.z > 2.) {
      float mist = fine * .55 + rough_ * .45;
      vec2 e1 = (h.xy - vec2(-6.6, 2.9)) / vec2(6.4, 6.9), e2 = (h.xy - vec2(5.6, 3.2)) / vec2(3.7, 4.2);
      float over_ = step(-18., h.y), green = max(smoothstep(1.10, .66, length(e1) + (mist - .5) * .75), smoothstep(1.12, .66, length(e2) + (mist - .5) * .75)) * over_;
      // Each thread of the red has run as far as there was paint in it, over its chin and down its chest.
      float runs = max(lump(vec3(h.x * 1.55, h.y * .035, 1.)) * .92, lump(vec3(h.x * 3.1, h.y * .05, 6.))), long_ = 9. + 30. * pow(lump(vec3(h.x * .75 + 9., 1., 5.)), 1.3) + 8. * lump(vec3(h.x * 2.6, 8., 2.)), thread = smoothstep(.46, .60, runs) * smoothstep(-5. - long_, -5. - long_ * .45, h.y) * smoothstep(8.4, 6., abs(h.x + .2)) * step(h.y, -5.);
      float mouth = smoothstep(1.10, .62, length((h.xy - vec2(-.6, -5.6)) / vec2(7.8, 4.8)) + (mist - .5) * .8) * over_;
      m.c = mix(m.c, vec3(.075, .165, .050) * (.55 + .9 * mist) * mix(.6, 1., sunk.x), green * .92);
      float red = max(mouth, thread * (.72 + .28 * mist)); m.c = mix(m.c, vec3(.300, .018, .010) * (.45 + 1.1 * mist) * mix(.65, 1., sunk.x), red * .96);
      m.rough = mix(m.rough, .55, max(green, red) * .7);
    }
  } else if (kind == ${ROD}) {
    // Its ribs run round it.
    float ribs = smoothstep(.35, .9, sin(6.2832 * (w.y * .62 + w.x))) * (1. - smoothstep(.2, .7, px));
    m.c = mix(vec3(.155, .058, .024), vec3(.066, .030, .018), fine * .7 + dirt * .4) * (.75 + .5 * ribs); m.metal = .35; m.rough = .72; m.high = ribs * .22 + fine * .2; m.rim = .6;
  } else if (kind == ${DUST}) {
    m.c = mix(vec3(.27, .255, .235), vec3(.13, .122, .112), fine) * (.7 + .6 * rough_); m.rough = .95; m.high = fine * .5; m.rim = .3;
  } else { m.c = vec3(.012, .011, .010); m.rough = 1.; m.rim = -1.; }`;

/** What the weather and a hammer have done to it: `bites` out of it, and a skin that is nowhere quite even. */
function worn(shape: Field, seed: number, bites: readonly (readonly [number, number, number, number])[], much = 1): Field {
  const out = bites.map(([x, y, z, r]) => ball(x, y, z, r, r * .8, r));
  return (x, y, z) => {
    let d = shape(x, y, z);
    if (d > 5 || d < -5) return d;
    for (const [n, bite] of out.entries()) d = without(d, bite(x, y, z) + 1.6 * (lump(x * .55 + n, y * .55, z * .55) - .5), .8);
    // Where it has broken there are edges, not hollows.
    return d + much * (2.2 * (lump(x * .10 + seed, y * .085, z * .10) - .5) + 2.3 * (.42 - abs(lump(x * .19, y * .17 + seed, z * .19) - .5) * 2) * lump(x * .06 + 9, y * .06, z * .06) + 1.0 * (lump(x * .52, y * .47 + seed, z * .52) - .5));
  };
}

type Bones = { readonly trunk: THREE.Bone; readonly head: THREE.Bone; readonly arms: readonly THREE.Bone[]; readonly legs: readonly THREE.Bone[]; readonly chips: readonly THREE.Bone[]; readonly trail: THREE.Bone };

function shapes(it: Forge, { trunk, head, arms, legs, chips, trail }: Bones): void {
  // Trunk and legs in one pour: a chest that leans over a waist, one shoulder up, and the two blocks it stands on.
  const chest = taper(0, 45, 0, -1, 71, -2, 17, 17.6, .74), high = ball(16, 80, -4, 13.5, 12.5, 11), low = ball(-15, 74, -3, 11, 10, 9.5), hips = ball(.5, 40, 0, 16.4, 12, 12.2), left = taper(-11.5, 38, 0, -15.5, 3, 1.5, 10.4, 12.4, .92), right = taper(12, 38, -1, 15.5, 3, .5, 10.8, 12.8, .92);
  const body = worn((x, y, z) => { const top = joined(joined(joined(chest(x, y, z), high(x, y, z), 9), low(x, y, z), 9), hips(x, y, z), 8), foot = min(left(x, y, z), right(x, y, z)); return max(joined(top, foot, 5), -y); }, 3, [[-19, 52, 9, 4.6], [13, 58, 13, 3.6], [27, 88, 3, 5], [-7, 47, 13, 2.8], [-27, 9, 8, 5], [-4, 14, 12, 3.4], [28, 22, 8, 4.4], [5, 6, 12, 3.8], [19, 34, 11, 3.6], [-20, 30, 9, 3.2]]);
  const hold = (x: number, y: number): Hold => { const down = 1 - step(33, 44, y), side = step(-2.5, 2.5, x); return [[trunk, 1 - down], [legs[0]!, down * (1 - side)], [legs[1]!, down * side]]; };
  it.soft(CONCRETE, 0xffffff, sculpted(body, [-34, -2.4, -19], [36, 97, 20], 2.15), (x, y) => hold(x, y));
  // Its head: a ball, heavier under than over, with two holes for eyes.
  const skull = ball(0, 0, 0, 14.6, 16.4, 14), jaw = ball(0, -5, 1, 12.6, 12, 12.4), holes = [ball(-6.2, 2.6, 13.4, 1.9, 2.1, 4), ball(5.6, 3.2, 13.6, 1.6, 1.8, 4)];
  const face = worn((x, y, z) => { let d = joined(skull(x, y, z), jaw(x, y, z), 6); for (const h of holes) d = without(d, h(x, y, z), 1); return d; }, 17, [[11, 11, 6, 3.6], [-12, -10, 6, 2.8], [3, 16, 7, 3.2]], .55);
  it.put(head, CONCRETE, 0xffffff, sculpted(face, [-17.5, -20, -17], [17.5, 19.5, 17.5], 1.55));
  for (const [x, y] of [[-6.2, 2.6], [5.6, 3.2]] as const) it.put(head, HOLE, 0xffffff, set(new THREE.SphereGeometry(2.2, 12, 9), [x, y, 9.6]));
  // Its arms: blocks that were longer once.
  arms.forEach((arm, n) => {
    const s = n === 0 ? -1 : 1, thick = n === 0 ? 6.1 : 8.3, long = n === 0 ? 27 : 35, block = taper(0, 0, 0, s * 1.5, -long, 1.5, thick * 1.06, thick, .98), cap = ball(0, 0, 0, thick * 1.18, thick * 1.05, thick * 1.12), cut = (x: number, y: number, z: number): number => -(y + long + 1 + .22 * x * s - .15 * z + 2.6 * (lump(x * .4, 3 + n, z * .4) - .5));
    const shape = worn((x, y, z) => { const box = max(abs(x - s * .8) - thick * .93, abs(z - .8) - thick * .93); return max(max(joined(block(x, y, z), cap(x, y, z), 4), box), cut(x, y, z)); }, 40 + n * 9, n === 0 ? [[-6, -14, 5, 2.8], [3, -23, 6, 3]] : [[9, -21, 5, 4], [-6, -31, 6, 3.4], [7, 5, 6, 3.6]]);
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

/** How it stands from one time nobody looked to the next: turned, leaning, its head to one side, its arms forward, and a step on. */
const WAYS = [[-.30, .02, -.10, .05, 0], [-.52, .07, .13, .34, -3], [-.12, -.03, .20, -.04, 2], [-.40, .10, -.16, .20, -5]] as const;

export const sculpture: Build = kit => {
  const TURN = .3;
  kit.turn(TURN);
  const it = new Forge(kit, 'scp_173', TURN, { made: MADE }), trunk = it.bone(), at = (list: readonly (readonly [number, number, number])[], of: THREE.Bone): THREE.Bone[] => list.map(p => it.bone([...p], of));
  const head = it.bone(HEAD, trunk), arms = at(ARMS, trunk), legs = at(LEGS, it.root), chips = Array.from({ length: 12 }, () => it.bone()), trail = it.bone();
  it.stands();
  if (it.first) shapes(it, { trunk, head, arms, legs, chips, trail });
  // Its furrow is not its body.
  it.finish(34, [[-32, 0, -14], [33, 103, 24]]);
  it.upright(kit);
  kit.face(head as unknown as Piece, 0);
  kit.move((time, attack, hit) => {
    const looked = kit.stands('watched', time) > 0, shut = kit.wears('shut', time) > 0, grabs = attack > .36, n = shut ? 3 : floor((time + 1.9) / 2.7) % 4, [turn, lean, tilt, reach, across] = grabs ? [-.62, .30, -.10, 1.5, -8] as const : looked ? [-.36, .12, -.08, .55, -4] as const : WAYS[n]!;
    kit.body.rotation.y = turn;
    it.root.position.x = across;
    trunk.rotation.set(lean, 0, -.04 * (n % 2));
    trunk.position.set(0, 0, 0);
    head.rotation.set(lean * .4 + (grabs ? .10 : .02), -turn * .35 - .12, tilt);
    head.position.set(HEAD[0], HEAD[1], HEAD[2] + (grabs ? 5 : 0));
    arms.forEach((arm, k) => arm.rotation.set(-(grabs ? 1.62 - .25 * k : max(0, reach) * (k === 0 ? 1.5 : .55) + .06), 0, (k === 0 ? 1 : -1) * (grabs ? .16 : .02)));
    // Looked at, it had one foot off the floor.
    legs.forEach((leg, k) => { const up = (looked || grabs) && k === 0; leg.rotation.set(up ? -.34 : 0, 0, 0); leg.position.set(LEGS[k]![0], LEGS[k]![1] + (up ? 2.6 : 0), LEGS[k]![2] + (up ? 3 : 0)); });
    chips.forEach((chip, k) => {
      const u = 1 - hit, s = k % 2 === 0 ? 1 : -1;
      chip.scale.setScalar(hit > 0 && hit < 1 ? min(1, hit * 3) : .001);
      chip.position.set(s * (9 + (26 + 10 * sin(k * 4)) * u), 46 + 4 * k + 34 * u - 78 * u * u, 15 + 8 * cos(k * 3) * u);
      chip.rotation.set(k + u * 7, k * 2 + u * 5, 0);
    });
    trail.scale.setScalar(looked || shut ? .001 : 1);
    trail.rotation.y = -turn;
  });
};
