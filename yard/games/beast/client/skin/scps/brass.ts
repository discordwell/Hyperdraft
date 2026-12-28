import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave } from '../foe-pose.ts';
import { dice, faces } from '../fodder/timber.ts';
import { type Far, Hide, Planted, along, carved, cut, egg, hollows, limb, melt, metal, patch, plain, sheen, tinted, twice, wet } from './carve.ts';

// SCP-531 (2026-12-24): a seated cat of solid brass, 74 cm high and 450 kilos, with eyes of tiger-eye stone and the floor
// cracked under it. All of them are alike to the last scratch. Nobody has seen one move: the film jumps as at a cut, and it
// sits somewhere else, or another way, with a gouge across the floor behind it. So each way it is has a shape of its own
// here, and between two of them there is no picture; and while the stage takes it across the room it is seen where it was.
const { sin, cos, abs, max, min, exp, hypot, sqrt, PI } = Math;

const BRASS = 0xe4a845, KOHL = 0x1c1209, STONE = 0xffffff, HOLE = 0x05070a, RIM = 0x59616b, RINGS = 0xffd98a;
/** Where its neck stands in its shoulders as it sits, as it crouches and as it lies. */
const NECK: Point = [-1.6, 43, 0], CROUCHES: Point = [-10, 14.6, 0], RESTS: Point = [-12, -4.6, 8];
/** Seen from a little above, so that the floor it has cracked is seen too. */
const ABOVE = .25;

/** How much more the floor is turned to us than the cat: a crack that lies flat is not seen from the side. */
const LEANS = .3;
const LUG = { at: [1, 0, 4.5], n: [-.6, .8], w: [.8, .6] } as const;
/** One ear: a cup with a thick edge, open to the front and the side. */
const EAR: Far = (() => {
  const flat = .52, lie = (f: Far, off: number): Far => (x, y, z) => { const p = x - LUG.at[0], q = z - LUG.at[2]; return f(p * LUG.w[0] + q * LUG.w[1], y, (p * LUG.n[0] + q * LUG.n[1] - off - (y - 16) * .03) / flat) * .6; };
  return cut(.3, lie(limb([.3, 16.8, 0], [1.2, 30.6, 0], 5.3, .5), 0), lie(limb([-.1, 17.6, 0], [1.1, 29.4, 0], 4.5, .25), 2.3));
})();
/** Its head and its neck, about where the neck turns: looking to -x. */
const HEAD: Far = melt(3, limb([-.3, 9.6, 0], [-.3, 12, 0], 6.48, 6.2), egg([-.8, 16.4, 0], [7.2, 6.9, 7]), egg([-5.2, 14.4, 0], [5.2, 4.4, 5.6]), melt(1.8, limb([-6, 16.9, 0], [-13.4, 13.8, 0], 2.8, 1.2), twice(egg([-10.8, 12.5, 1.75], [2.9, 2, 1.9])), egg([-9.8, 10.8, 0], [2.4, 1.4, 1.9])));
/** Its neck, as thick at its foot as its breast. */
const THROAT: Far = limb([-.1, -5, 0], [-.3, 12, 0], 8.2, 6.2);
/** The rest of it as it sits, on the ring its tail makes. */
const BODY: Far = (() => {
  // Its neck and its breast are one column, and its shoulders lie over that like a cape: the edge between them runs from the nape down to its legs.
  const slim = (f: Far, k: number): Far => (x, y, z) => f(x, y, z * k) / k, back = melt(8, slim(limb([5.4, 18, 0], [3.4, 38, 0], 11.4, 8.6), 1.14), egg([5.8, 20, 0], [10.8, 17, 8.4])), breast = melt(4, (x, y, z) => THROAT(x - NECK[0], y - NECK[1], z), egg([-3.8, 30, 0], [6.6, 14, 6.6]));
  const fore = twice(limb([-4.4, 35, 3], [-9.3, 6, 3.5], 4.1, 2.45)), hind = twice(melt(1, egg([4.4, 15.6, 7.8], [9.8, 12.4, 4.5], [.1, 0, -.12]), limb([4, 7.2, 9.4], [-5, 5.6, 9.2], 3, 2.2))), ring: Far = (x, y, z) => { const u = x / 14.4, v = z / 13.2, r = sqrt(x * x + z * z) * (1 - 1 / (sqrt(u * u + v * v) || 1e-3)), h = (y - 2.5) * 1.06; return sqrt(r * r + h * h) - 2.65; };
  return melt(.4, ring, melt(.9, melt(3, melt(.25, back, breast), fore), hind));
})();
/** A paw with its four toes, its heel at 0. */
const PAW: Far = melt(.35, egg([-1.6, 1.9, 0], [3.2, 2.1, 2.5]), ...[-1.5, -.5, .5, 1.5].map(k => limb([-1.8, 1.7, k * 1.02], [-4.6 + .5 * abs(k), 1.1, k * 1.2], 1.15, .95)));
/** A tail: round all along, on a line that bends nowhere. */
function rope(line: readonly Point[], from: number, to: number): Far {
  const n = 14, at = Array.from({ length: n + 1 }, (_, k): Point => { const p = along(line, k / n, new THREE.Vector3()); return [p.x, p.y, p.z]; }), thick = (k: number): number => from + (to - from) * k / n;
  return melt(0, ...at.slice(1).map((p, k) => limb(at[k]!, p, thick(k), thick(k + 1))));
}
/** Low in front and high behind, before it is on your foot. */
const LOW: Far = (() => {
  const trunk = melt(6, limb([15, 21, 0], [-6, 14, 0], 9, 7.4), egg([16, 19, 0], [9, 10, 8.4]), egg([-7, 13, 0], [7.4, 7.2, 7])), fore = twice(limb([-9, 10, 5.4], [-20, 2.9, 4.6], 3.4, 2.4)), hind = twice(melt(1.8, egg([17, 14.4, 7.4], [8.4, 10.6, 4.6], [0, 0, .3]), limb([22, 7, 9], [13, 2.6, 9], 3, 2.2))), tail = rope([[22, 23, 0], [28, 28, .6], [32, 35, 1.2], [32.4, 42, 1.8], [29, 48, 2.4], [25, 50, 2.8]], 3.1, 1.9);
  // Its neck, bent as its head is held.
  const neck = limb([-8, 9.8, -.6], [-13.4, 23.4, 1.2], 8.2, 6.4);
  return melt(.7, melt(2.2, trunk, fore, neck), hind, tail);
})();
/** Lying curled up, which nobody has ever seen. */
const CURLED: Far = (() => {
  const trunk = melt(5, egg([5, 9.4, -1], [17.6, 9.8, 12.6]), egg([13, 10, 1], [10.4, 10.4, 11]), egg([-8, 8.6, 1], [9, 7.6, 9])), hind = egg([13.4, 8.6, 9.4], [9, 7.6, 4.4], [0, .3, 0]), fore = limb([-8, 3.4, 11], [-20, 2.4, 9.6], 3, 2.3), tail = rope([[21, 3.4, 4], [19, 3.2, 11], [11, 3, 16.4], [0, 2.9, 18], [-8, 2.7, 17], [-14, 2.6, 14]], 3.1, 1.9);
  return melt(.8, melt(1, trunk, hind), fore, tail);
})();

/** One crack along the floor, thin and jagged, with a paler edge where the light falls in. */
function crack(points: readonly (readonly [number, number])[], wide: number): { readonly dark: Point[][]; readonly pale: Point[][] } {
  const dark: Point[][] = [], pale: Point[][] = [], last = points.length - 1;
  for (let k = 0; k < last; k++) {
    const [ax, az] = points[k]!, [bx, bz] = points[k + 1]!, l = hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l, a = wide * (1 - k / last) ** .8, b = wide * (1 - (k + 1) / last) ** .8;
    const strip = (from: number, to: number, y: number): Point[] => [[ax + nx * a * to, y, az + nz * a * to], [bx + nx * b * to, y, bz + nz * b * to], [bx + nx * b * from, y, bz + nz * b * from], [ax + nx * a * from, y, az + nz * a * from]];
    dark.push(strip(-1, 1, .1)); pale.push(strip(-1.6, -1, .16));
  }
  return { dark, pale };
}

export const brass: Build = kit => {
  kit.turn(0);
  const p = new Hide(kit, sheen(kit)), planted = new Planted(kit), it = p.bone(), rung = p.bone([0, 0, 0], it), sits = p.bone([0, 0, 0], rung), low = p.bone([0, 0, 0], rung), lies = p.bone([0, 0, 0], rung), head = p.bone(NECK, rung), wakes = p.bone([0, 0, 0], head), slept = p.bone([0, 0, 0], head), floor = p.bone([0, 0, 0], it), gouge = p.bone([11, 0, -6], it);
  const crumbs = Array.from({ length: 12 }, () => p.bone([0, 0, 0], it)), tolls = [0, 1].map(() => p.bone([0, 34, 0], it));

  p.skin('brass', put => {
    const roll = dice(531), wear = (x: number, y: number, z: number): number => .94 + .06 * sin(x * .5 + 2 * sin(y * .23 + z * .4)) * sin(y * .37 + 1.3 * sin(z * .3)), old = (d: number): readonly [number, number, number] => [d, d * (.82 + .18 * d), d * (.6 + .4 * d)];
    const solid = (bone: THREE.Bone, far: Far, from: Point, to: Point, size: number, wide: number): void => { const dark = hollows(far, wide, .8); put.rigid(bone, BRASS, metal(.62), carved(far, from, to, size), { shade: (x, y, z, nx, ny, nz) => old(dark(x, y, z, nx, ny, nz) * wear(x, y, z)) }); };
    const paws = (bone: THREE.Bone, all: readonly (readonly [Point, number])[]): void => { for (const [at, turn] of all) put.rigid(bone, BRASS, metal(.62), carved(PAW, [-7, -1, -4], [3, 5, 4], .5).rotateY(turn), { at, shade: (x, y, z) => old((.5 + .5 * min(1, max(0, (y - at[1]) / 2.4))) * wear(x, y, z)) }); };
    solid(sits, BODY, [-19, -1, -17], [20, 63, 17], 1.15, 2); solid(head, HEAD, [-16, 2, -10], [9, 25, 10], .74, 1.4);
    for (const side of sides) {
      const lug = carved((x, y, z) => EAR(x, y, z * side), side > 0 ? [-6, 13, -2] : [-6, 13, -11], side > 0 ? [8, 32, 11] : [8, 32, 2], .52); put.rigid(head, BRASS, metal(.62), lug, { shade: (x, y, z, nx, _ny, nz) => { const p = x - LUG.at[0], q = z * side - LUG.at[2], in_ = p * LUG.n[0] + q * LUG.n[1] - .9 - (y - 16) * .03, w = abs(p * LUG.w[0] + q * LUG.w[1]) / (.3 + 5 * (1 - (y - 16) / 15)); return old(in_ < .7 && nx * LUG.n[0] + nz * side * LUG.n[1] > .1 && w < .82 ? .5 : 1); } });
    }
    solid(low, LOW, [-26, -.5, -14], [36, 53, 14], 1.25, 3); solid(lies, CURLED, [-24, -1, -15], [27, 21, 22], 1.25, 3);
    paws(sits, sides.flatMap(side => [[[-9.2, 3.8, side * 3.5], side * -.06], [[-4.2, 3.4, side * 9.2], side * -.12]] as [Point, number][])); paws(low, sides.flatMap(side => [[[-20.4, .6, side * 4.6], 0], [[12.6, .4, side * 9], 0]] as [Point, number][])); paws(lies, [[[-20.4, .4, 9.5], .1]]);
    for (const side of sides) {
      // An eye is round at the nose and runs out to a point behind: a rim of brass, a dark ground, and the stone let into it.
      const almond = (more: number, close = 1) => (u: number): readonly [number, number] => { const w = u * side, arch = max(0, 1 - w * w) ** .56 * (1 - .24 * w), mid = .8 * w - .1; return [mid - (1.08 * arch + more) * close, mid + (1.34 * arch + more) * close]; }, at: Point = [-8.8, 16.9, side * 4.6], from: Point = [-.7, .1, side * .72], up: Point = [0, 1, 0];
      const edge = (wide: number, more: number, close: number, r: number): THREE.BufferGeometry => { const lid = almond(more, close), [low_, high] = ([0, 1] as const).map(k => patch(HEAD, at, from, up, wide, u => [lid(u)[k], lid(u)[k]], .1, 0, 22, 1).getAttribute('position')), all: THREE.Vector3[] = []; for (let k = 0; k <= 22; k++) all.push(new THREE.Vector3().fromBufferAttribute(high!, k * 2)); for (let k = 21; k > 0; k--) all.push(new THREE.Vector3().fromBufferAttribute(low_!, k * 2)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(all, true), 72, r, 6, true); };
      put.rigid(wakes, BRASS, metal(.8), edge(2.5, .26, 1, .27)); put.rigid(slept, BRASS, metal(.8), edge(2.5, .1, .14, .24));
      put.rigid(wakes, KOHL, wet(.5, 0), patch(HEAD, at, from, up, 2.45, almond(.2), .06, 0, 26, 8)); put.rigid(slept, KOHL, wet(.3, 0), patch(HEAD, at, from, up, 2.4, almond(.1, .1), .2, 0, 20, 2));
      // Tiger-eye: bands of brown and gold, and one of light that runs across them.
      put.rigid(wakes, STONE, wet(.8, .55), tinted(patch(HEAD, at, from, up, 2.15, almond(-.1), .14, .75, 30, 14), (u, v) => { const band = .5 + .5 * sin(v * 17 + 2.2 * sin(u * 2.4) + u * 3), light = exp(-(((v - .56 - .07 * sin(u * 3)) / .11) ** 2)), rim = min(1, 5 * v * (1 - v)) * max(0, 1 - u * u) ** .4; return [(.2 + .34 * band + .7 * light) * rim, (.045 + .1 * band + .27 * light) * rim, (.004 + .006 * band + .02 * light) * rim]; }));
      // The line of its mouth, no deeper than a chisel goes.
      put.rigid(head, KOHL, plain(-.2, 0, -1), patch(HEAD, [-11.4, 11.5, side * 2.2], [-.55, -.1, side * .84], up, 2.5, u => { const w = u * side, y = .3 * w * w + .06 * w; return [y - .12, y + .12]; }, .05, 0, 16, 2));
    }
    put.rigid(head, KOHL, plain(-.2, 0, -1), patch(HEAD, [-14.4, 13.7, 0], [-1, .1, 0], [0, 1, 0], .8, u => [-.6 * (1 - abs(u)), .34], .06, .12, 10, 4));

    // The floor under it: cracks that run out from its foot, and what has come up between them.
    const dark: Point[][] = [], pale: Point[][] = [], line = (a: number, from: number, long: number, wide: number, branch: boolean): void => {
      const all: (readonly [number, number])[] = [], n = 6; let [x, z] = [cos(a) * from, sin(a) * from];
      for (let k = 0; k <= n; k++) { all.push([x, z]); const way = a + (roll() - .5) * 1.1; x += cos(way) * long / n; z += sin(way) * long / n; if (branch && (k === 2 || k === 4)) line(a + (roll() < .5 ? -1 : 1) * (.5 + .4 * roll()), hypot(x, z), long * .42 * roll() + 3, wide * .6, false); }
      const c = crack(all, wide); dark.push(...c.dark); pale.push(...c.pale);
    };
    for (let k = 0; k < 13; k++) line((k + .3 * roll()) / 13 * 2 * PI, 11, 11 + 13 * roll(), .8 + .5 * roll(), true);
    put.rigid(floor, HOLE, plain(-1, 0, -1), faces(dark)); put.rigid(floor, RIM, plain(-1, .1, -1), faces(pale));
    const slab = (bone: THREE.Bone, x: number, z: number, r: number, tilt: number): void => { const n = 5, top = Array.from({ length: n }, (_, k): Point => { const a = k / n * 2 * PI + roll(), q = r * (.7 + .5 * roll()); return [q * cos(a), .7, q * sin(a)]; }), all: Point[][] = [[...top].reverse()]; for (let k = 0; k < n; k++) { const a = top[k]!, b = top[(k + 1) % n]!; all.push([a, b, [b[0] * 1.1, -.5, b[2] * 1.1], [a[0] * 1.1, -.5, a[2] * 1.1]]); } put.rigid(bone, RIM, plain(-1, .03, -.6), faces(all).rotateX(tilt * sin(r * 9)).rotateZ(tilt), { at: [x, .5, z], shade: () => .8 + .4 * roll() }); };
    for (let k = 0; k < 9; k++) { const a = roll() * 2 * PI, r = 17 + 5 * roll(); slab(floor, cos(a) * r, sin(a) * r * .95, 1.1 + 1.1 * roll(), .3); }
    // The gouge it leaves where it was dragged, with nobody there to drag it.
    const run = Array.from({ length: 10 }, (_, k): readonly [number, number, number] => [k * 3.2, -k * 2.7 + 2 * (roll() - .5), (4.8 - k * .47) * (.75 + .5 * roll())]), strip = (from: (w: number) => number, to: (w: number) => number, y: number): THREE.BufferGeometry => faces(run.slice(0, -1).map(([x, z, w], k) => { const [x2, z2, w2] = run[k + 1]!; return [[x, y, z + to(w)], [x2, y, z2 + to(w2)], [x2, y, z2 + from(w2)], [x, y, z + from(w)]]; }));
    put.rigid(gouge, HOLE, plain(-1, 0, -1), strip(w => -w, w => w, .14)); put.rigid(gouge, RIM, plain(-1, .1, -1), strip(w => -w - 1, w => -w, .2));
    for (let k = 0; k < 14; k++) { const [x, z, w] = run[k % 9]!; slab(gouge, x + 3 * roll(), z + (k % 2 ? 1 : -1) * (w + .6 + roll()), .7 + 1.3 * roll() * (1 - x / 40), .5); }
    crumbs.forEach(b => slab(b, 0, 0, .6 + .7 * roll(), .4));
    tolls.forEach(b => put.rigid(b, RINGS, plain(0, 1.1, -1), new THREE.TorusGeometry(24, .26, 6, 56)));
  });

  sits.name = 'sits';
  // Its stones are let into the skin, so the kit's two lids are empty: they say when it sleeps, and the frame it wakes on.
  const shut = kit.joint(head as unknown as Piece);
  kit.lids(kit.joint(head as unknown as Piece), shut); kit.face(kit.joint(head as unknown as Piece));

  const who = kit.who, stand = new THREE.Quaternion(), e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);
  let was = 0, cutAt = -9, struck = -9, last = 0, slid = -9, low_ = -9, began = 9e9;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes } = kit.mood, still = time === 0, sleeps = kit.wears('sleeps', time) > .5, stares = kit.stands('braced', time) > .5, ready = kit.wears('braced_2', time) > .5, shoves = kit.stands('shoves', time) > .5, penned = max(kit.wears('penned', time), kit.wears('shoves', time)) > .5, alone = kit.wears('counts_two', time) > .5;
    if (time < last) cutAt = struck = slid = low_ = -9;
    planted.still(p.root, stand.setFromEuler(e.set(ABOVE, 0, 0)), time - last); last = time;
    // Where it is to be seen: where it was, till the stage is there with it, or halfway of a long way.
    const runs = abs(flees) > .1, blow = attack > .05;
    if (still || !planted.goes && (abs(planted.held) > 12 || !blow) || runs && time - cutAt > .24) { if (abs(planted.held) > 4) { cutAt = time; if (runs || flees !== 0) slid = time; } planted.cuts(); }
    if (blow && began > time) began = time; else if (!blow) began = 9e9;
    it.position.x = planted.held;

    // It jumps into the way it is next: nothing lies between.
    // Low till it is on his foot, whatever the stage says of the move by then.
    const there = blow && (cutAt >= began || attack > .9 && abs(planted.held) < 4); if (there) low_ = -9; else if (ready) low_ = time;
    const lands = time - low_ < .5 && !still || ready && still, frightened = eyes > 1.2 && !runs, shape = sleeps ? 2 : lands ? 1 : 0, shown = (bone: THREE.Bone, is: boolean): void => { bone.scale.setScalar(is ? 1 : .0001); };
    shown(sits, shape === 0); shown(low, shape === 1); shown(lies, shape === 2); shown(wakes, !shut.visible); shown(slept, shut.visible);
    // The two of a pair sit face to face; before a blow it has turned to him, and nobody saw it.
    const right = who % 2 === 0, body = shape === 1 ? .42 : shape === 2 ? .35 : blow ? .5 : runs || frightened || right ? PI - .55 : .55;
    for (const b of [sits, low, lies]) b.rotation.y = body;
    // Its head goes round with its neck: to him before a blow, to the lens when there is nobody to look at.
    const looks = shape === 1 ? .34 : shape === 2 ? .7 : blow ? .4 : stares ? .3 : frightened ? PI - .2 : alone ? PI / 2 + (right ? .25 : -.25) : body;
    head.position.set(...(shape === 0 ? NECK : shape === 1 ? CROUCHES : RESTS)).applyAxisAngle(UP, body); head.rotation.set(0, looks, shape === 1 ? .34 : shape === 2 ? .22 : blow ? -.24 : stares ? -.1 : 0, 'YZX');

    // Struck, it rings as a bell does.
    if (hit > .05 && was <= .05 && !still) struck = time; was = hit;
    const rang = time - struck, tone = rang < 1.1 && !still ? exp(-rang * 4.6) : 0; rung.rotation.set(.012 * tone * sin(time * 181), .03 * tone * sin(time * 163), .035 * tone * sin(time * 197));
    tolls.forEach((ring, k) => { const u = (rang - k * .13) / .5, on = rang < 1 && !still && u > 0 && u < 1; ring.scale.set(on ? .7 + 1.1 * u : .0001, on ? .7 + 1.1 * u : .0001, on ? 1.6 * (1 - u) : .0001); });
    // Before it stares it is a hand's breadth nearer to him. In the cage it is nearer to the other one; and in one that will burst, nearer to the bars each time one looks.
    const beat = shoves && heave(time * 1000) > .4 ? 1 : 0; rung.position.set((stares || blow ? -4 : penned ? (right ? 3.6 : -3.6) : 0) - 3.4 * beat, 0, 0); rung.rotation.z += .05 * beat;

    // The floor gives as it lands; what flew up comes down again.
    const t = still ? 9 : min(time - cutAt, time - struck + .06), fresh = still || time - cutAt > .5 ? 1 : ease(time - cutAt, -.02, .06);
    floor.scale.set(fresh, 1, fresh); floor.rotation.set(LEANS, who * 1.7, 0);
    crumbs.forEach((crumb, k) => { if (t < .04 || t > .9) { crumb.position.set(0, 0, 0); crumb.scale.setScalar(.0001); return; } const a = k * 2.4 + who, f = 14 + 11 * ((k * 7) % 5) / 5 + 20 * t; crumb.scale.setScalar(min(1, (.9 - t) * 5)); crumb.position.set(cos(a) * f, max(.4, 1 + (26 + 7 * (k % 4)) * t - 78 * t * t), sin(a) * f); crumb.rotation.set(9 * t + k, 5 * t, 7 * t); });
    // It has been dragged here, and nobody has seen it: the floor says so.
    const drag = still || time - slid < 1.4 || !penned && !blow && !runs; gouge.scale.setScalar(drag && down < .5 ? (penned || runs ? 1.1 : .8) : .0001); gouge.rotation.set(LEANS, -.1 + .13 * (who % 3), 0);
  });
};
