import * as THREE from 'three';
import type { Build, Kit, Piece } from '../kit.ts';
import { coat } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import { block, loft, rod, shown } from '../man.ts';
import { Clock } from '../fodder/nap.ts';
import type { BoneOf, Lump, Rgb, Stand, V3 } from './flesh.ts';
import { Air, Bones, Spring, between, chance, cloud, hairy, knee, lensOf, lin, locks, lump, mix, mixed, moved, plain, sculpt, shifted, smooth, worn } from './flesh.ts';

// SCP-9404 (2026-12-24): bigger than a bear, and nobody has ever seen all of it, for it is always behind something, and what it is
// behind is always far too small. A hill of brown-black fur, two arms with long claws, a row of teeth under the fringe and never a
// face. It holds on to an office chair; once somebody has aimed at it, it is behind a potted plant; asleep, behind a waste-paper
// basket; and in the cage behind one bar.
const { sin, cos, PI, max, min, abs, hypot } = Math;

type P = 'base' | 'sole' | 'mid' | 'crown' | 'shL' | 'elL' | 'wrL' | 'fiL' | 'shR' | 'elR' | 'wrR' | 'fiR';
/** Shaped with its arms held out, so that they are its own all round. L is the one on the left of the picture. */
const REST: Stand<P> = { base: [5, 0, -16], sole: [5, 10, -16], mid: [5, 44, -16], crown: [0, 86, -12], shL: [-32, 54, -4], elL: [-64, 46, 4], wrL: [-93, 36, 10], fiL: [-101.4, 33, 11.6], shR: [42, 54, -4], elR: [74, 46, 4], wrR: [103, 36, 10], fiR: [111.4, 33, 11.6] };
const BONES: readonly BoneOf<P>[] = [{ from: 'base', to: 'mid' }, { from: 'mid', to: 'crown' }, { from: 'shL', to: 'elL' }, { from: 'elL', to: 'wrL' }, { from: 'wrL', to: 'fiL' }, { from: 'shR', to: 'elR' }, { from: 'elR', to: 'wrR' }, { from: 'wrR', to: 'fiR' }, { from: 'base', to: 'sole' }];
const TRUNK = 1, FLOOR = 8, HAND = { L: 4, R: 7 } as const;

function flesh(): Lump[] {
  const l: Lump[] = [
    lump(0, [6, 12, -18], [6, 36, -18], 48, 46, { wide: .56 }), lump(1, [6, 38, -18], [1, 60, -15], 45, 34, { wide: .6, soft: 18 }),
    // Its brow hangs far out over where its mouth is.
    lump(1, [-20, 64, 8], [16, 64, 8], 10, 10, { soft: 18 }),
    // Its feet, two heaps before it.
    lump(0, [40, 8, 6], [50, 5, 11], 14, 9, { soft: 8 }), lump(0, [-33, 7, 4], [-42, 5, 9], 13, 8, { soft: 8 }),
    // It lies out over the floor to both sides, wider the lower.
    lump(0, [38, 20, -14], [62, 3, -10], 20, 9, { soft: 16 }), lump(0, [-28, 20, -14], [-52, 3, -10], 20, 9, { soft: 16 }),
  ];
  for (const [s, up, x] of [['L', 2, -1], ['R', 5, 1]] as const) {
    const sh = REST[`sh${s}`], el = REST[`el${s}`], wr = REST[`wr${s}`];
    l.push(lump(up, [sh[0] - x * 4, sh[1] + 1, sh[2] - 4], el, 17, 13, { soft: 9 }), lump(up + 1, el, wr, 12.6, 5.6, { soft: 5 }));
  }
  l.push(lump(0, [0, -3000, 0], [0, -3000, 0], 3000, 3000, { cut: true, soft: 4 }));
  return l;
}
const DARK = lin(0x170f0b), FUR = lin(0x35261d), TIPS = lin(0x7a5640), RUST = lin(0x4a2a1b);
const skin = (): THREE.BufferGeometry => sculpt('hider', () => ({
  lumps: flesh(), cell: 3.1, stiff: .34, coat: [-.8, .02, -1],
  // However far it leans, its hem stays on the floor.
  holds: ({ x, y }) => [FLOOR, abs(x - 5) > 76 ? 0 : 1 - smooth(y, 5, 36)],
  paint: ({ x, y, z, open }) => mixed(mixed(DARK, [0, 0, 0], .45), DARK, .6 * open * (.5 + .5 * cloud(x * .1, y * .1, z * .1))),
}));
/** Its hair: long, matted into locks, parted over its brow and hanging from there. */
const hair = (part: 'near' | 'under'): THREE.BufferGeometry => locks(`hider ${part}`, skin(), () => {
  /** Which arm a place is on, and how far along that, 0 at its shoulder to 2 at its wrist. */
  const arm = (x: number, y: number, z: number): readonly [side: 'L' | 'R', along: number] | null => {
    for (const s of ['L', 'R'] as const) for (const [k, a, b] of [[1, REST[`el${s}`], REST[`wr${s}`]], [0, REST[`sh${s}`], REST[`el${s}`]]] as const) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, u = ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
      if (u > (k === 0 ? .42 : 0) && u < 1.3 && hypot(x - a[0] - d[0] * u, y - a[1] - d[1] * u, z - a[2] - d[2] * u) < 18) return [s, k + min(1, u)];
    }
    return null;
  }, top = part === 'near';
  return {
    many: top ? 3300 : 1000, wide: top ? 3.7 : 7.6, seed: top ? 0 : 40, steps: top ? 6 : 4, lifts: top ? .34 : .16, falls: [0, -1.5, .12],
    long: ({ x, y, z }) => { const a = arm(x, y, z); return a !== null ? mix(21, 11, smooth(a[1], .6, 2)) : min(top ? 25 : 17, 6 + .6 * y) * (z > 8 && y < 70 && y > 50 && abs(x + 2) < 26 ? .78 : 1); },
    lies: ({ x, y, z, n }) => {
      const a = arm(x, y, z);
      if (a !== null) { const e = REST[`sh${a[0]}`], w = REST[`wr${a[0]}`], l = 1 / 62; return [(w[0] - e[0]) * l + .8 * (cloud(x * .2, y * .2, z * .2) - .5), (w[1] - e[1]) * l - .5, (w[2] - e[2]) * l + .8 * (cloud(x * .2 + 7, y * .2, z * .2) - .5)]; }
      // Out from the top of its head, and down; heaped out over the floor at its foot.
      const from = smooth(y, 60, 90), u = x * .11, v = y * .11, w = z * .11, tousled = 1.5;
      return [(x - 1) * .035 * from + n[0] * .3 + (x < -4 && y > 50 ? -.25 : x > 4 && y > 50 ? .25 : 0) + tousled * (cloud(u, v, w) - .5), -1 + .8 * from + .5 * (1 - smooth(y, 3, 18)) + .5 * tousled * (cloud(u + 9, v, w) - .5), (.3 + .03 * max(0, z + 34)) * from + n[2] * .3];
    },
    paint: ({ x, y, z, own }): Rgb => mixed(mixed(top ? FUR : DARK, TIPS, (top ? .6 : .2) * own * own * smooth(cloud(x * .07, y * .07, z * .07 + 4), .3, .7)), RUST, .4 * smooth(cloud(x * .05 + 9, y * .05, z * .05), .45, .75)),
  };
});

const claw = coat(0x6d6459, .32, .02, .5), hide = coat(0x23170f, .1, .01, -.2), knuckle = coat(0x33241b, .1, .01, -.2), tooth = coat(0xc79a52, .22, .08), pale = coat(0xe6cf98, .2, .1), hollow = coat(0x040305, -.8, 0, -1), gum = coat(0x1d0a0b, -.3, 0, -1);
const plastic = coat(0x2b2b2e, .1, .02, .6), metal = coat(0x82878c, .7, .02), pot = coat(0xa2593a, -.5, .04), soil = coat(0x2a1c14, -.8, .02), stalk = coat(0x5e6b35, -.3, .04), leaf = coat(0x3f6b3a, .12, .04, .5), leaf2 = coat(0x5d8a45, .12, .05, .4), wire = coat(0x8f969c, .62, .03), sheet = coat(0xe9e6db, -.4, .1), steel_ = coat(0xb7c2ca, .72, .03, .4);

/** Three long fingers and a thumb: a palm at 0, its fingers up (+y) and hooked to the lens (+z) over what it holds. */
function paw(kit: Kit, on: Piece, side: number): (grips: number, spread: number) => void {
  on.scale.setScalar(1.3);
  on.ball(hide, 0, 1.6, 0, 5.2, 5, 3.4); on.ball(hide, 0, -2.6, .2, 3, 4.8, 2.7);
  const fingers = [-1, 0, 1, 2].map(k => {
    const thumb = k === 2, root = kit.joint(on, thumb ? side * 4.6 : k * 3.5, thumb ? .6 : 5 - abs(k), .6), tip = kit.joint(root, 0, thumb ? 5 : 8.4 - abs(k), 0);
    const l = thumb ? 5 : 8.4 - abs(k);
    root.cord(hide, 1.75, [0, -1, 0], [0, l * .5, -.7], [0, l, 0]); root.ball(knuckle, 0, 0, -.5, 2.1, 1.9, 1.9);
    tip.ball(knuckle, 0, 0, -.3, 1.9, 1.7, 1.8); tip.cord(hide, 1.5, [0, 0, 0], [0, 2.8, -.2], [0, 5, .2]);
    // The claw, as long as the finger, thick at its root and bent.
    const long = thumb ? 8 : 12.4 - abs(k) * 1.2;
    for (let i = 0; i < 9; i++) { const u = i / 9, v = (i + 1) / 9, at = (t: number): V3 => [0, 4.4 + long * t * (1 - .12 * t), 4.6 * t * t - .1]; const a = at(u), b = at(v); tip.shape(claw, new THREE.CylinderGeometry(1.5 * (1 - v) ** .75 + .04, 1.5 * (1 - u) ** .75 + .04, hypot(b[1] - a[1], b[2] - a[2]) * 1.06, 10).rotateX(Math.atan2(b[2] - a[2], b[1] - a[1])), 0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }
    return { root, tip, k, thumb };
  });
  return (grips, spread) => { for (const { root, tip, k, thumb } of fingers) { root.rotation.set(.1 + .8 * grips, 0, thumb ? -side * (.75 + .3 * spread) : -k * (.09 + .24 * spread)); tip.rotation.set(.12 + 1.15 * grips, 0, 0); } };
}

/** A weave, for what is covered in cloth. */
const woven = (kit: Kit): THREE.Material => worn(kit, 'woven', {
  head: 'varying vec3 vRest;', place: 'vRest = position;',
  tone: 'float w1 = sin(vRest.x * 9.) * sin(vRest.y * 9. + vRest.z * 9.), w2 = 1. - smoothstep(.1, .5, fwidth(vRest.x * 9.)); diffuseColor.rgb *= .92 + .16 * w1 * w2 + .3 * (fleshCloud(vRest * vec3(.5, 1.4, .5)) - .5) + .24 * (fleshCloud(vRest * 4.) - .5);',
  rough: 'roughnessFactor = .95;',
}).material;

/** The four things it is behind, their feet at 0. */
function props(kit: Kit, on: Piece) {
  const chair = kit.joint(on), plant = kit.joint(on), basket = kit.joint(on), bar = kit.joint(on), cloth = woven(kit), seat = kit.joint(chair, 0, 0, 0);
  const put = (parent: THREE.Object3D, g: THREE.BufferGeometry, color: number): void => { const n = g.getAttribute('color'); if (n !== undefined) g.deleteAttribute('color'); parent.add(new THREE.Mesh(plain(g, color, [-.8, .03, .2]), cloth)); };
  put(seat, loft([[24, 8, 1.6, -1.4, 3], [25, 11, 2.6, -1.4, 3.4], [29, 13.6, 2.9, -.9, 3.6], [36, 14.6, 3, 0, 3.8], [44, 14, 2.9, 0, 3.6], [49, 12.4, 2.6, -.8, 3.2], [51.4, 9.4, 1.8, -1.4, 2.8], [52, 6, .6, -1.6, 2.4]], { round: 40, steps: 5 }), 0x77716b);
  put(seat, loft([[14.6, 11, 9, 3, 3], [15.4, 14.6, 12.4, 3, 3.4], [17.6, 15.6, 13.6, 3, 3.6], [19.6, 14.8, 12.8, 3, 3.4], [20.6, 11, 9.4, 3, 3]], { round: 44, steps: 4 }), 0x6f6963);
  seat.shape(plastic, block(8.4, 16, 1.6, .5), 0, 22, -3.6); seat.shape(plastic, block(7, 1.6, 12, .5), 0, 13.6, 1.4); seat.cord(plastic, .8, [6, 13.4, 3], [11, 13, 6], [14, 12.6, 7]);
  chair.shape(plastic, new THREE.CylinderGeometry(1.9, 1.9, 7, 18), 0, 7.4, 2); chair.shape(metal, new THREE.CylinderGeometry(1.1, 1.1, 6, 14), 0, 11.4, 2); chair.shape(plastic, new THREE.CylinderGeometry(2.6, 3, 2.6, 18), 0, 4.8, 2);
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * 2 * PI + .5, x = cos(a) * 13, z = 2 + sin(a) * 13;
    rod(chair, plastic, [cos(a) * 1.5, 5, 2 + sin(a) * 1.5], [x, 3.4, z], 1.7, 1.05);
    for (const s of [-1, 1]) chair.shape(plastic, new THREE.CylinderGeometry(1.75, 1.75, .95, 16).rotateZ(PI / 2).rotateY(.7 * k), x + cos(.7 * k) * s * .9, 1.7, z - sin(.7 * k) * s * .9);
  }
  // A plant that nobody waters, in a pot.
  plant.shape(pot, new THREE.CylinderGeometry(7.4, 5.4, 12, 26), 0, 6, 0); plant.shape(pot, new THREE.CylinderGeometry(8.4, 8.2, 2.4, 26), 0, 12, 0); plant.shape(soil, new THREE.CylinderGeometry(7.4, 7.4, .6, 20), 0, 13, 0);
  for (let k = 0; k < 11; k++) {
    const a = k * 2.4, tall = 18 + 13 * chance(k, 2), out = 6 + 9 * chance(k, 3), top: V3 = [cos(a) * out, 13 + tall, sin(a) * out * .6];
    plant.cord(stalk, .5, [cos(a) * 1.5, 13, sin(a)], [top[0] * .35, 13 + tall * .6, top[2] * .35], [...top]);
    // A long leaf that hangs over at its end.
    const g = new THREE.PlaneGeometry(1, 1, 4, 8), p = g.getAttribute('position'), long = 13 + 5 * chance(k, 4);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + .5, w = 3.1 * sin(PI * min(1, v * .94 + .05)) ** .8; p.setXYZ(i, u * w, long * (v - .55 * v * v), -long * .62 * v * v + 1.1 * abs(u) * w * .3); }
    g.rotateX(-.35).rotateY(PI / 2 - a + PI); const back = g.clone().scale(1, 1, 1); back.setIndex([...back.index!.array].reverse());
    g.computeVertexNormals(); back.computeVertexNormals();
    plant.shape(k % 3 === 0 ? leaf2 : leaf, g, ...top); plant.shape(leaf, back, ...top);
  }
  // A waste-paper basket: rings, wires, and what somebody wrote and did not like.
  for (let k = 0; k < 26; k++) { const a = k / 26 * 2 * PI; rod(basket, wire, [cos(a) * 6.4, .6, sin(a) * 6.4], [cos(a) * 8.6, 17, sin(a) * 8.6], .26, .26, 5); }
  for (const [y, r, thick] of [[.6, 6.4, .6], [6, 7.1, .3], [11.6, 7.9, .3], [17, 8.6, .7]] as const) basket.ring(wire, 0, y, 0, r, thick, PI / 2);
  for (let k = 0; k < 8; k++) { const g = new THREE.IcosahedronGeometry(3.1 + chance(k, 3), 1), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const j = .82 + .36 * cloud(p.getX(i) * .7 + k * 9, p.getY(i) * .7, p.getZ(i) * .7); p.setXYZ(i, p.getX(i) * j, p.getY(i) * j, p.getZ(i) * j); } g.computeVertexNormals(); g.setIndex(Array.from({ length: p.count }, (_, i) => i)); basket.shape(sheet, g, 3.6 * cos(k * 2.3) * (k < 5 ? 1 : .7), k < 5 ? 5 + 2.6 * (k % 3) : 15 + 2.4 * (k % 3), 3.6 * sin(k * 2.3)); }
  // One bar.
  bar.shape(steel_, new THREE.CylinderGeometry(2.5, 2.5, 82, 20), 0, 41, 0); bar.shape(metal, new THREE.CylinderGeometry(4.4, 4.4, 2, 20), 0, 1, 0); bar.shape(metal, new THREE.CylinderGeometry(4.4, 4.4, 2, 20), 0, 81, 0);
  return { chair, seat, plant, basket, bar };
}

/** From the shoulders to where the hands are: its elbows hang out and down. */
const armed = (so: Stand<P>, side: 'L' | 'R', wrist: V3, way: V3, out: V3): Stand<P> => {
  const sh = so[`sh${side}`], l = hypot(...way), far = hypot(wrist[0] - sh[0], wrist[1] - sh[1], wrist[2] - sh[2]), k = max(1, far / 62);
  return { ...so, [`el${side}`]: knee(sh, wrist, 35 * k, 30 * k, out), [`wr${side}`]: wrist, [`fi${side}`]: [wrist[0] + way[0] / l * 9, wrist[1] + way[1] / l * 9, wrist[2] + way[2] / l * 9] };
};
/** Risen by so much, and leant over to the left. */
const risen = (so: Stand<P>, up: number, lean: number): Stand<P> => moved(so, { mid: [lean * .35, up * .5, 0], crown: [lean, up, 0], shL: [lean * .6, up * .7, 0], shR: [lean * .6, up * .7, 0] });

export const hider: Build = kit => {
  const { mood } = kit, TURN = .2, bones = new Bones(kit, REST, BONES), { stage } = bones, geometry = skin(), body = worn(kit, 'under', { rough: 'roughnessFactor = 1.;' }).material, coat_ = hairy(kit, { strands: 6, sways: .035, gleam: .4 });
  kit.turn(TURN);
  bones.hang(geometry, body);
  for (const part of ['under', 'near'] as const) bones.hang(hair(part), coat_.material);
  const thing = kit.joint(stage), has = props(kit, thing);

  // A dark place under its fringe, and the teeth in it.
  const maw = bones.piece(TRUNK), low = kit.joint(maw, -2, 45, 18);
  maw.ball(hollow, -2, 48, 8, 20, 12, 12);
  for (let k = 0; k < 9; k++) { const x = (k - 4) * 4.3 + 1.6 * (chance(k, 1) - .5), big = 1 - ((k - 4) / 5.4) ** 2, long = 8 + 7 * big + 4 * chance(k, 2); maw.shape(k % 3 === 1 ? pale : tooth, new THREE.ConeGeometry(1.95 * (.55 + .5 * big), long, 14).rotateX(PI - .1).rotateZ((k - 4) * .05), -2 + x, 58.4 - long / 2 - 1.4 * (1 - big), 20.4 - .3 * (k - 4) ** 2); }
  maw.cord(gum, 3, [-21, 55, 14], [-12, 58.6, 19.6], [-2, 59.4, 21], [8, 58.6, 19.6], [17, 55, 14]); low.cord(gum, 2.4, [-17, -2.4, -4], [-8, -4, 1], [0, -4.4, 2], [8, -4, 1], [17, -2.4, -4]);
  for (let k = 0; k < 8; k++) { const x = (k - 3.5) * 4 + chance(k, 5), big = 1 - ((k - 3.5) / 5) ** 2; low.shape(k % 3 === 0 ? pale : tooth, new THREE.ConeGeometry(1.5 * (.6 + .5 * big), 4 + 5 * big, 11), x, -2 + 1.6 * big, 1.4 - .2 * (k - 3.5) ** 2); }
  low.ball(hollow, 0, -5, -5, 16, 5, 6);
  const hands = { L: kit.joint(bones.bones[HAND.L] as unknown as THREE.Group, ...REST.wrL), R: kit.joint(bones.bones[HAND.R] as unknown as THREE.Group, ...REST.wrR) }, curl = { L: paw(kit, hands.L, 1), R: paw(kit, hands.R, -1) };
  // A hand is shaped with its fingers up; at rest they go the way its bone does.
  for (const s of ['L', 'R'] as const) { const w = REST[`wr${s}`], f = REST[`fi${s}`]; hands[s].quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(f[0] - w[0], f[1] - w[1], f[2] - w[2]).normalize()); }
  const breath = new Air(stage, 10);
  kit.reaches(-84);

  const clock = new Clock(), aside = new Spring();
  type Thing = 'chair' | 'plant' | 'basket' | 'bar';
  let was = 0, behind = 'chair' as Thing, wants = 'chair' as Thing, swaps = -9;
  kit.move((raw, attack, hit) => {
    const time = clock.at(raw), dt = max(0, min(.1, time - was)); was = time;
    const first = kit.stands('braced', raw), second = kit.stands('braced_2', raw), penned = kit.stands('penned', raw) * (1 - mood.down), shoves = kit.stands('shoves', raw) * (1 - mood.down), sleeps = kit.stands('sleeps', raw), down = mood.down, lost = kit.wears('order', raw);
    const both = kit.wears('braced_2', raw) > .3, blow = min(1, max(0, attack)) * (1 - min(1, 3 * shoves)), flees = max(0, mood.flees), out = max(0, -mood.flees), fright = max(flees, out), lens = lensOf(kit, TURN, raw), t = time;

    // What it is behind: it goes down behind the one thing, and comes up behind the other.
    const next = sleeps > .5 || down > .5 ? 'basket' : max(penned, shoves) > .5 ? 'bar' : lost > .5 ? 'plant' : 'chair';
    if (time === 0) { behind = wants = next; swaps = -9; }
    if (next !== wants) { wants = next; swaps = time; }
    const since = time - swaps, ducks = since < .5 ? smooth(since, 0, .16) * (1 - smooth(since, .24, .5)) : 0;
    if (since > .2) behind = wants;

    // Left to itself it leans a little further out, and back again, faster, as if somebody had turned round.
    const lap = (t % 7.4) / 7.4, leans = smooth(lap, .12, .62) * (1 - smooth(lap, .68, .74)), peers = smooth(lap, .4, .6) * (1 - smooth(lap, .68, .74)), heaves = sin(t * 1.5), shakes = sin(time * 34);
    const at: Record<Thing, V3> = { chair: [-10, 0, 46], plant: [16, 0, 46], basket: [-6, 0, 46], bar: [-26, 0, 44] }, [px, , pz] = at[behind], over = behind === 'plant' ? 1 : -1;
    const hold = (so: Stand<P>, y: number, wide: number, grip: V3 = [0, 0, -5]): Stand<P> => armed(armed(so, 'L', [px - wide + grip[0], y, pz + grip[2]], [.3, 1, .1], [-1, -.75, .5]), 'R', [px + wide + 2, y, pz + grip[2]], [-.3, 1, .1], [1, -.75, .5]);
    let so = hold(risen(REST, 1.4 * heaves + 5 * peers, over * (3 + 13 * leans)), behind === 'plant' ? 9 : 42, behind === 'plant' ? 9 : 13);
    const to = (goal: Stand<P>, k: number): void => { if (k > 0) so = between(so, goal, k); };
    // Its fur goes up over whatever it is behind; a hand lets go, and hangs there open.
    to(armed(hold(risen(REST, 19 + .5 * shakes, -13), 43, 15), 'L', [-44, 92 + .6 * shakes, 30], [-.35, 1, .15], [-1, -.5, .2]), first);
    to(armed(armed(risen(REST, 40 + .6 * shakes, -8), 'L', [-56, 112 + .6 * shakes, 26], [-.4, 1, .2], [-1, -.3, .1]), 'R', [58, 116 - .6 * shakes, 26], [.4, 1, .2], [1, -.3, .1]), second);
    to(both ? armed(armed(risen(REST, 24, -40), 'L', [-92, 40, 44], [-.8, -.7, .2], [-.4, 1, .3]), 'R', [-64, 26, 52], [-.8, -.8, .2], [.3, 1, .4]) : armed(hold(risen(REST, 8, -26), 43, 15), 'L', [-96, 50, 46], [-1, -.25, .2], [-.2, 1, .2]), blow);
    to(hold(risen(REST, -14 + heaves, -14), 40, 3.4), penned);
    const h = heave(raw * 1000);
    to(armed(armed(risen(shifted(REST, [-6 * h, 0, 0]), 6 + 5 * h, -14 - 10 * h), 'L', [-46 - 4 * h, 60, 34], [-.3, 1, .1], [-.6, -1, .4]), 'R', [-30 - 4 * h, 34, 42], [-.5, .9, .2], [.8, -.8, .4]), shoves);
    // Behind a shut door it holds both hands before its teeth.
    to(armed(armed(risen(REST, -26 + .6 * heaves, -4), 'L', [-17, 24, 34], [.6, .8, .4], [-1, -.8, .2]), 'R', [13, 24, 34], [-.6, .8, .4], [1, -.8, .2]), down);
    to(armed(armed(risen(moved(REST, { crown: [-8, 0, 6] }), -46 + 2.4 * sin(t * .9), 0), 'L', [-34, 5, 38], [-1, -.1, .6], [-1, .2, .4]), 'R', [20, 5, 40], [-.8, -.1, .6], [1, .2, .4]), sleeps);
    const beat = time * 13, u = sin(beat), v = cos(beat), way = flees > 0 ? -1 : 1;
    to(armed(armed(risen(shifted(REST, [0, 5 + 5 * v, 0]), -30 + 6 * v, way * 34), 'L', [way * 34 - 34 * u, 16 + 12 * max(0, v), 30], [way, -.4, .2], [0, 1, .4]), 'R', [way * 26 + 34 * u, 16 + 12 * max(0, -v), 30], [way, -.4, .2], [0, 1, .4]), fright);
    to(hold(risen(REST, -24, 10), 39, 14), hit * (1 - fright) * (1 - sleeps));
    // Nobody looks at it: whoever does sees two hands and a chair.
    const sinks = max(ducks, .75 * lens * (1 - blow) * (1 - fright) * (1 - sleeps) * (1 - down));
    if (sinks > 0) to(hold(risen(moved(REST, { mid: [0, -14, 0] }), -52, 4), behind === 'plant' ? 6 : 39, behind === 'plant' ? 9 : 13), sinks);
    bones.stand(so, n => (n < 2 ? 1 + .012 * heaves + .05 * hit : 1));
    bones.steady(TURN * .4 * (1 - lens), .13);
    // A step behind whoever stands in the row with it.
    stage.position.set(aside.to(over > 0 ? 6 : 0, dt, 12, .3), 0, -66 + 60 * max(blow, fright));
    stage.scale.setScalar(1 + .12 * fright);

    const grips = 1 - max(first, second, .8 * blow, fright, .4 * hit);
    curl.L(min(grips, 1) * (sleeps > .5 ? .35 : 1), max(first, second, blow)); curl.R((both || second > 0 ? grips : 1 - max(.8 * fright, both ? blow : 0)) * (sleeps > .5 ? .35 : 1), max(second, both ? blow : 0));
    const opens = max(.5 * second, both ? blow : .7 * blow, .25 * first, .4 * hit) + .05 * heaves * (1 - sleeps), chatters = first + second > .5 ? .5 * abs(sin(time * 23)) : 0;
    low.position.y = 45 - 1 - 11 * opens + 2.4 * chatters; low.visible = opens > .12;
    maw.visible = sleeps < .9 && down < .9 && sinks < .5;
    coat_.uniforms['hairTime']!.value = t; coat_.uniforms['hairRises']!.value = .16 * hit + .05 * max(first, second) + .02 * shakes * second; coat_.uniforms['hairWind']!.value = flees * .34 - out * .34;

    for (const word of ['chair', 'plant', 'basket', 'bar'] as const) {
      const it = has[word], there = shown(it, behind === word && fright < .5);
      if (!there) continue;
      const [x, , z] = at[word], pops = since < .5 && since > .2 ? 1 + .1 * sin((since - .2) / .3 * PI) : 1;
      it.scale.setScalar(pops); it.position.set(x, 0, z); it.rotation.set(0, 0, 0);
    }
    // The chair turns under its hands, and is knocked aside.
    if (behind === 'chair') { has.seat.rotation.y = .32 + .14 * sin(t * .8) * leans + .5 * blow; has.chair.position.x += 5 * blow * (both ? 1 : 0); has.chair.rotation.z = .12 * (both ? blow : 0) + .05 * hit * sin(time * 40); }
    if (behind === 'plant') has.plant.rotation.z = .03 * sin(t * 2.6);

    // Its breath, to the side one does not look at.
    breath.begin();
    const mouth = bones.at(TRUNK, [-20, 45, 30]);
    for (let k = 0; k < 10; k++) { const q = ((t * .42 + k / 10) % 1), puffs = smooth(sin((t * .42 + k / 10 - q) * 0 + t * 1.5 - q * 2.2), -.2, .5) * (1 - fright) * (1 - sleeps) * (1 - down); breath.put(k, mouth.x - 46 * q, mouth.y + 9 * q * q + 2 * sin(k * 4), mouth.z + 4, 7 + 22 * q, .3 * puffs * (1 - q) * smooth(q, 0, .12), 0x9aa3a8, k + q); }
    breath.end();
  });
};
