import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { cloth, hard, lit } from '../man.ts';
import { Puppet, type Hangs } from './puppet.ts';
import { dice, faces, feather, hide, mixed, scaled, type Rib } from './timber.ts';

// SCP-3586 (2026-12-24): a common gull, true to nature: a white head and breast, a grey back, black wing tips with a white
// spot, thin yellow legs. Its wings are feather by feather, folded over its back or open, for they are half of what it does.
// The first one has a steel ring round one ankle; those that come out of it have none, and burst out of it all at once.
const { sin, cos, abs, max, min, sqrt, floor, exp, PI } = Math;
const BACK = PI / 2;

/** How high its body stands over its feet, how long the bones of its legs are, and those of its neck. */
const HIGH = 27, THIGH = 9, SHANK = 12.6, NECK = 6;
/** Along its body, from its breast to its tail: it lies along x, its breast to the left. */
const BODY: readonly Rib[] = [[-15.4, 1.6, .5, .5, .5], [-14.6, 1.4, 3.6, 3.8, 3.8], [-12, .8, 6.6, 7.2, 7], [-7, 0, 8.4, 9.4, 9.2], [0, -.2, 8.6, 10, 9.8], [8, .4, 7.2, 8.6, 8.4], [15, 1.4, 5, 5.8, 5.8], [21, 2, 3, 3, 3.6], [25, 2, 1.4, 1.2, 2]];
/** Its neck from where it stands on its breast to its head, by how thick it is. */
const THROAT = [5, 5.9, 5.2, 4.8, 4.7, 4.5, 3.4] as const;

const DOWN = coat(0xfffffe, -.7, .1), GREY = cloth(0x9ba4ae, .06), SLATE = cloth(0x858f9b, .05), BLACK = coat(0x1c1e24, -.4, .03), SPOT = cloth(0xf7f6f0, .14), BEAK = hard(0xdfb93a, .1, .12), LEG = coat(0xcdbb3f, -.1, .1), WEB = coat(0xc2ac3a, -.2, .08), MAW = cloth(0xb23a3c, .16), CLAW = hard(0x2a2722, .3), RING = hard(0xc4ced6, .75, .1), CRUMB = cloth(0xd9a55c, .1);

/** A flight feather along +x from 0, its front edge narrow and its back edge broad, as thin as it is. */
function quill(long: number, wide: number, tip: number): readonly THREE.BufferGeometry[] {
  const edge = (u: number, side: 1 | -1): number => (side > 0 ? wide * .3 : -wide * .7) * min(1, u * 7 + .25) * sqrt(max(0, 1 - max(0, (u - .72) / .28) ** 2));
  const part = (from: number, to: number): THREE.BufferGeometry => {
    const many = 7, all: Point[][] = [];
    for (let k = 0; k < many; k++) { const u = from + (to - from) * k / many, v = from + (to - from) * (k + 1) / many; for (const t of [1, -1] as const) { const y = (s: number, w: number): Point => [long * s, w * .06 * t - (s * s) * long * .035, 0], a = y(u, 1), b = y(v, 1); const q = ([[u, 1], [v, 1], [v, -1], [u, -1]] as const).map(([s, side]): Point => [long * s, -(s * s) * long * .035 - .02 * wide, edge(s, side)]); if (t > 0) { all.push([a, b, q[1]!, q[0]!].map(p => p) as Point[], [a, q[3]!, q[2]!, b] as Point[]); } else { a[1] -= .16; b[1] -= .16; all.push([a, q[0]!, q[1]!, b] as Point[], [a, b, q[2]!, q[3]!] as Point[]); } } }
    return faces(all);
  };
  return tip >= 1 ? [part(0, 1)] : [part(0, tip), part(tip, 1)];
}

/** Lays a feather that is shaped along +y, its face to +z: along `way`, its face to `out`, at a place. */
const laid = (g: THREE.BufferGeometry, at: Point, way: Point, out: Point): THREE.BufferGeometry => { const y = new THREE.Vector3(...way).normalize(), z = new THREE.Vector3(...out).addScaledVector(y, -new THREE.Vector3(...out).dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z); return g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z)).translate(...at); };
/** Has it take the light as the skin under it does, but for a share of its own: down, and no scales. */
const soft = (g: THREE.BufferGeometry, [x, y, z]: Point, own: number): THREE.BufferGeometry => { const n = g.getAttribute('normal'), l = Math.hypot(x, y, z) || 1; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * own + x / l * (1 - own), n.getY(i) * own + y / l * (1 - own), n.getZ(i) * own + z / l * (1 - own)); return g; };
/** A place on its body at `x`, `a` round it from its back, and which way its skin looks there. */
const onBody = (x: number, a: number): readonly [Point, Point] => { let i = 0; while (i < BODY.length - 2 && BODY[i + 1]![0] < x) i++; const u = (x - BODY[i]![0]) / (BODY[i + 1]![0] - BODY[i]![0]), of = (k: 1 | 2 | 3 | 4): number => BODY[i]![k] + (BODY[i + 1]![k] - BODY[i]![k]) * u, c = cos(a), h = c > 0 ? of(2) : of(3), w = of(4); return [[x, of(1) + c * h, sin(a) * w], [0, c / h, sin(a) / w]]; };

type Wing = { readonly side: number; readonly arm: THREE.Bone; readonly fore: THREE.Bone; readonly hand: THREE.Bone; readonly shut: THREE.Bone; readonly quills: readonly { readonly bone: THREE.Bone; readonly u: number; readonly first: boolean }[] };
const ARM = 11, FORE = 13, HAND = 8, FIRSTS = 9, SECONDS = 11;

export const gull: Build = kit => {
  kit.turn(.42);
  const who = kit.who % 4, p = new Puppet(kit), body = p.bone([0, HIGH, 0]), tail = p.bone([20, 2, 0], body), neck = Array.from({ length: 7 }, (_, k) => p.bone([-10, 3 + k * NECK * .5, 0], body)), head = p.bone([-10, 25, 0], body), beak = p.bone([-5.6, -1.6, 0], head);
  const wings: Wing[] = sides.map(side => {
    const arm = p.bone([-7, 5.8, side * 4.4], body), fore = p.bone([ARM, 0, 0], arm), hand = p.bone([FORE, 0, 0], fore);
    return { side, arm, fore, hand, quills: [...Array.from({ length: SECONDS }, (_, k) => ({ bone: p.bone([FORE * (k + .3) / SECONDS, 0, 0], fore), u: k / (SECONDS - 1), first: false })), ...Array.from({ length: FIRSTS }, (_, k) => ({ bone: p.bone([HAND * k / (FIRSTS - 1), 0, 0], hand), u: k / (FIRSTS - 1), first: true }))], shut: p.bone([0, 0, 0], body) };
  });
  const legs = sides.map(side => ({ side, thigh: p.bone(), shank: p.bone(), foot: p.bone(), ring: p.bone() }));
  const other = p.bone([-9.4, -.6, 0], head), gapes = p.bone([-5.4, 1.4, 0], other), crumb = p.bone([-30, .6, 12]), plumes = Array.from({ length: 9 }, () => p.bone());

  p.skin('gull', put => {
    const roll = dice(77), shade = mixed(0xf4f2ea, 0xa9b0b8), warm = mixed(0xf4f2ea, 0xd9cdb6);
    /** White, with the edges of its small feathers in it, and grey in the hollows. */
    const white = (x: number, a: number, dark: number): readonly [number, number, number] => { const row = x * .72, k = floor(row), u = row - k, v = a * 9 + (k % 2) * .5, scale = abs(v - floor(v) - .5) * 2, line = max(0, 1 - abs(u - .86 + .34 * scale * scale) * 5); const s = shade(dark + .1 * line, 1), w = warm(.3 * max(0, sin(x * .3 + a * 2)), 1); return [min(s[0], w[0] * (1 - .08 * line)), min(s[1], w[1] * (1 - .08 * line)), min(s[2], w[2] * (1 - .08 * line))]; };
    const round = (y: number, z: number): number => Math.atan2(z, y);
    put.rigid(body, DOWN, hide(BODY, 70, 48, (a, x) => .16 * sin(x * 2.3 + 5 * sin(a * 4.5)) * (cos(a) < .5 ? 1 : .3)), [0, 0, 0], (x, y, z, _nx, ny) => { const grey = y > 3.4 && x > -11; return grey ? mixed(0x9ba4ae, 0x7f8995)(.5 + .5 * sin(x * 2 + z), .9) : white(x, round(y, z), .1 + .5 * max(0, -ny)); });
    // Small feathers over its breast and its flanks, one over the other to its tail.
    for (let row = 0; row < 13; row++) for (let k = 0; k < 15; k++) { const x = -12.6 + row * 2.4 + roll() * .6, a = PI + ((k + (row % 2) / 2) / 14.5 - .5) * 3.5, [at_, out] = onBody(x, a), long = 4.6 + .8 * roll(); put.rigid(body, DOWN, soft(laid(feather(long, 4.2, -.02, .4, .2, .95, 4), [at_[0], at_[1] - out[1] * .4, at_[2] - out[2] * .4], [1, -.2 * out[1] - .08 * (row - 5) * out[1], -.05 * row * out[2] * .5], out), out, .22), [0, 0, 0], (_x, y) => { const t = (.86 + .16 * roll()) * (y < -4 ? .9 : 1); return [.92 * t, .9 * t, .87 * t]; }); }
    // Its neck, in one skin from the breast to under the head.
    const at = (y: number): Hangs => { const u = min(5.999, max(0, (y - HIGH - 3) / (NECK * .5))), k = floor(u); return [[neck[k]!, 1 - (u - k)], [neck[k + 1]!, u - k]]; };
    { const g = hide(THROAT.map((r, k): Rib => [k * NECK * .5 + (k === 0 ? -2 : 0), 0, r, r, r]), 34, 36, (a, x) => .12 * sin(x * 3 + 4 * sin(a * 4))); g.rotateZ(BACK).translate(-10, HIGH + 3, 0); put.soft(DOWN, g, (_x, y) => at(y), (x, y, z) => white(y * .9, Math.atan2(z, x + 10), .12)); }
    // Its head: round at the back, flat over the eye, and the long beak with a hook and a red spot.
    put.rigid(head, DOWN, hide([[6.4, -.4, .4, .4, .4], [5.4, -.4, 3, 3, 3], [2.4, 0, 5.2, 4.9, 4.8], [-1.4, .2, 5.4, 4.8, 4.9], [-4.6, -.2, 4.3, 3.6, 3.8], [-7, -.8, 2.9, 2.2, 2.5], [-8.4, -1, 2, 1.2, 1.7]], 34, 32), [0, 0, 0], (x, y, z) => white(x * 1.3 + 40, round(y, z), .04));
    put.rigid(head, BEAK, hide([[-6.4, -.7, 1.5, .5, 1.6], [-8.6, -.8, 1.45, .5, 1.35], [-12, -.9, 1.15, .45, .95], [-14.4, -1, 1.1, .6, .75], [-16, -1.4, .95, .75, .55], [-16.9, -2.2, .5, .4, .28], [-17.1, -2.6, .2, .1, .1]], 30, 20), [0, 0, 0], (x) => (x < -14.6 ? .84 : 1)); put.rigid(head, MAW, hide([[-4, -1.2, .3, .5, 2], [-9, -1.3, .2, .3, 1.2], [-15, -1.4, .1, .2, .6]], 8, 12));
    for (const side of sides) put.rigid(head, CLAW, faces([[[-10, .5, side * 1.34], [-12.2, .1, side * 1.14], [-12.2, -.24, side * 1.14], [-10, .1, side * 1.34]].slice()[side > 0 ? 'reverse' : 'slice']() as Point[]]));
    put.rigid(beak, BEAK, hide([[1.6, 0, .5, 1, 1.7], [-2.6, 0, .4, 1.1, 1.25], [-6.4, .1, .35, 1.15, .9], [-8, .2, .3, 1.15, .7], [-10, .4, .2, .4, .28]], 24, 18), [0, 0, 0], (x) => (x < -7 ? .82 : .95)); put.rigid(beak, MAW, hide([[2, .3, .5, .2, 1.6], [-3, .35, .3, .2, 1.1], [-9, .5, .2, .1, .5]], 10, 12)); put.rigid(beak, MAW, hide([[1, .7, .4, .3, .8], [-5, .9, .35, .3, .7], [-7.4, 1, .1, .1, .2]], 10, 10), [0, 0, 0], () => 1.25);
    // One more of them, as far as it is out of its beak: a neck, a head and a beak that screams already.
    put.rigid(other, DOWN, hide([[9, 0, 2, 2, 2], [6, 0, 3.6, 3.4, 3.4], [2, .2, 3.4, 3.2, 3.2], [-1, 1.2, 3.7, 3.4, 3.5], [-4, 2, 3.4, 3, 3.1], [-6.4, 2, 1.9, 1.6, 1.7]], 26, 22), [0, 0, 0], (x, y, z) => white(x * 1.4 + 20, round(y, z), .06));
    put.rigid(other, BEAK, hide([[-6, 2.4, 1, .3, 1.1], [-9.4, 3.3, .8, .3, .7], [-11.8, 3.7, .7, .5, .45], [-12.8, 3.2, .3, .3, .2]], 16, 12)); put.rigid(gapes, BEAK, hide([[0, 0, .3, .8, 1.1], [-3.2, -1.6, .3, .7, .6], [-5.6, -2.6, .2, .3, .25]], 14, 12)); put.rigid(other, MAW, new THREE.SphereGeometry(1.2, 10, 8), [-5.6, 1.9, 0]);
    for (const side of sides) put.rigid(other, CLAW, new THREE.SphereGeometry(.62, 10, 8), [-3.6, 3.4, side * 2.75]);
    // The rim of its eye.
    for (const side of sides) put.rigid(head, cloth(0x6b4a45), new THREE.TorusGeometry(1.2, .16, 8, 20), [-3.2, 1.7, side * 4.35]);
    // Tail: white feathers in a fan.
    for (let k = 0; k < 9; k++) { const a = (k - 4) * .1; put.rigid(tail, SPOT, quill(17 - abs(k - 4) * .5, 5, 1)[0]!.rotateX(.04 * (k - 4)).rotateY(-a), [-1, .1 * (4 - abs(k - 4)), (k - 4) * .5], () => .86 + .05 * (k % 3)); } put.rigid(tail, DOWN, hide([[-2, 0, 2.4, 2, 3], [3, .2, 1.4, 1.2, 2.8], [7, .2, .4, .4, 1.8]], 12, 18), [0, 0, 0], () => .95);
    // Its wings, feather by feather: grey, the long ones of the hand black at their ends with a white spot, and three rows of small ones over them.
    for (const { side, arm, fore, hand, quills } of wings) {
      put.rigid(arm, GREY, hide([[-3, 0, 1, 1, 1.6], [2, 0, 1.2, 1.2, 2], [ARM, 0, 1.2, 1.2, 1.8], [ARM + 1.2, 0, .4, .4, .6]], 14, 14)); put.rigid(fore, GREY, hide([[-1.4, 0, .5, .5, .8], [0, 0, 1.5, 1.5, 2.2], [FORE, 0, 1.1, 1.1, 1.5], [FORE + 1, 0, .4, .4, .6]], 14, 14)); put.rigid(hand, SPOT, hide([[-1, 0, .4, .4, .6], [0, 0, 1.1, 1.1, 1.5], [HAND, 0, .6, .6, .8], [HAND + 1.6, 0, .1, .1, .2]], 12, 12));
      quills.forEach(({ bone, u, first }, k) => {
        const long = first ? 20 + 7 * u ** 1.4 : 15.5 + 1.6 * u, wide = first ? 3.6 : 4.6, dark = first ? 1 - (.18 + .5 * u ** 1.6) : 1, g = quill(long, wide, dark), tone = .9 + .12 * (k % 3) / 2, mirror = (x: THREE.BufferGeometry): THREE.BufferGeometry => { if (side < 0) { const q = x.getAttribute('position'), n = x.getAttribute('normal'), i = x.index!; for (let v = 0; v < q.count; v++) { q.setZ(v, -q.getZ(v)); n.setZ(v, -n.getZ(v)); } for (let v = 0; v < i.count; v += 3) { const a = i.getX(v); i.setX(v, i.getX(v + 1)); i.setX(v + 1, a); } } return x; };
        put.rigid(bone, first ? GREY : k % 2 ? GREY : SLATE, mirror(g[0]!), [0, 0, 0], x => tone * (x > long - 1.2 && !first ? 1.5 : 1)); if (g[1] !== undefined) put.rigid(bone, BLACK, mirror(g[1]));
        if (first && u > .3) put.rigid(bone, SPOT, new THREE.SphereGeometry(1, 10, 6).scale(1.5, .16, 1), [long * .93, -long * .03, side * -.5]);
      });
      // Open: rows of small feathers lie over the roots of the long ones, above and below.
      const over = (bone: THREE.Bone, from: number, to: number, many: number, long: number, lean: number): void => { for (const [row, l, w] of [[0, 1, 0], [1, .66, .5], [2, .42, .25]] as const) for (let k = 0; k < many; k++) { const x = from + (to - from) * (k + w) / many, size = long * l * (.92 + .16 * roll()); for (const top of [1, -1]) put.rigid(bone, top < 0 ? SPOT : (k + row) % 3 === 0 ? SLATE : GREY, laid(feather(size, (to - from) / many * 1.9, -.02, .4, .4, .62, 4), [x, top * (.35 + .32 * (row + 1)), side * (row === 2 ? .9 : -.3)], [lean, -.03 * top, side * -1], [0, top, 0]), [0, 0, 0], () => .88 + .18 * roll()); } };
      over(arm, -2, ARM + 1, 6, 13, .05); over(fore, 0, FORE, 8, 11.5, .05); over(hand, -1, HAND + 1, 6, 11, .5);
    }
    // Shut: the same wing lies along its side, feather over feather, its long black ones crossed over its tail.
    for (const { side, shut } of wings) {
      for (let row = 0; row < 7; row++) for (let k = 0; k < 7; k++) { const x = -9.6 + row * 3, a = side * (.42 + (k + (row % 2) / 2) * .185 * (1 - .035 * row)), [at_, out] = onBody(min(x, 14), a), long = 5.4 + row * .95, off = .5 + .16 * (7 - row); put.rigid(shut, (k * 2 + row) % 5 === 0 ? SLATE : GREY, laid(feather(long, 3.5 + row * .14, .02, .38, .5, .62, 4), [x, at_[1] + out[1] * off * 6, at_[2] + out[2] * off * 6], [1, .02 + .045 * (k - 3), side * -.1], out), [0, 0, 0], () => .84 + .2 * roll()); }
      for (let k = 0; k < 6; k++) { const long = 14 + k * .8; put.rigid(shut, k % 2 ? GREY : SLATE, laid(feather(long, 4, .01, .36, .45), [6.6 + k * .5, 5.6 - k * 1.05, side * (6.7 - k * .02)], [1, -.03 + .035 * k, side * -.23], [0, .5 - .12 * k, side]), [0, 0, 0], (_x, y) => (y > long * .86 ? 1.55 : .92)); }
      for (let k = 0; k < 5; k++) { const long = 18.5 - k * 2.2, at_: Point = [14 + k * .3, 4.6 - k * .7 + side * .2, side * (5.2 + .1 * k)]; put.rigid(shut, BLACK, laid(feather(long, 2.9, 0, .34, .5), at_, [1, .03, side * -.2], [0, .6, side])); put.rigid(shut, SPOT, laid(feather(3, 1.7, 0, .5, .5), [at_[0] + (long - 3.2) * .98, at_[1] + long * .03 + .35, at_[2] - side * long * .185 + side * .3], [1, .03, side * -.2], [0, .6, side])); }
    }
    for (const { side, thigh, shank, foot, ring } of legs) {
      put.rigid(thigh, DOWN, hide([[4, 0, 1, 1, 1], [2, 0, 3.4, 3.2, 3], [-2, 0, 3, 3, 2.6], [-6, 0, 1.8, 1.8, 1.6], [-THIGH, 0, 1, 1, .95]], 18, 18).rotateZ(BACK), [0, 0, 0], (_x, y) => (y < -THIGH + 1.8 ? [.6, .5, .1] : .95));
      put.rigid(shank, LEG, scaled([[.9, .7, .7], [0, 1.15, 1.2], [-1.4, .8, .85], [-SHANK * .6, .7, .75], [-SHANK, .95, 1]], 12, .06)); put.rigid(foot, LEG, new THREE.SphereGeometry(1.1, 12, 8), [0, 0, 0]);
      const toes = [-.5, 0, .5].map((a): Point => [-9.6 * cos(a), -1, 9.6 * sin(a)]); for (const t of toes) { put.rigid(foot, LEG, hide([[0, 0, .75, .6, .7], [-5, -.55, .6, .5, .6], [-9.4, -1, .4, .4, .45]], 12, 10).rotateY(Math.atan2(t[2], -t[0])), [0, 0, 0]); put.rigid(foot, CLAW, new THREE.ConeGeometry(.3, 1.5, 6).rotateZ(BACK + .4).rotateY(Math.atan2(t[2], -t[0])), [t[0] * 1.06, t[1] - .1, t[2] * 1.06]); }
      for (const k of [0, 1]) { const [a, b] = [toes[k]!, toes[k + 1]!], m: Point = [(a[0] + b[0]) * .46, -1.1, (a[2] + b[2]) * .46], o: Point = [-.6, -.3, 0]; put.rigid(foot, WEB, faces([[o, a, m], [o, m, b], [o, m, a], [o, b, m]].map(f => f.map((q): Point => [q[0], q[1] + .1, q[2]])))); }
      put.rigid(foot, LEG, hide([[0, 0, .5, .5, .5], [2.4, -.5, .3, .3, .35]], 6, 8)); if (side < 0) put.rigid(ring, RING, new THREE.CylinderGeometry(1.45, 1.45, 2.3, 18, 1, true)); if (side < 0) { put.rigid(ring, RING, new THREE.TorusGeometry(1.45, .16, 6, 18).rotateX(BACK), [0, 1.15, 0]); put.rigid(ring, RING, new THREE.TorusGeometry(1.45, .16, 6, 18).rotateX(BACK), [0, -1.15, 0]); put.rigid(ring, lit(0xff5a4a, 1.1), new THREE.SphereGeometry(.42, 10, 8), [-1.4, 0, .7]); }
    }
    put.rigid(crumb, CRUMB, hide([[-2.4, 0, .4, .6, .6], [-1, 0, 1.5, .9, 1.6], [1.4, 0, 1.3, .8, 1.4], [2.6, 0, .3, .4, .5]], 10, 12)); plumes.forEach(b => put.rigid(b, SPOT, feather(5.4, 1.9, .22, .55)));
  });

  // Its eyes: dark, with one light in them; and shut.
  const open = kit.joint(head as unknown as Piece), shut = kit.joint(head as unknown as Piece);
  for (const side of sides) { open.ball(cloth(0xe9dfb8, .2), -3.2, 1.7, side * 4.1, 1.2, 1.2, .8); open.ball(hard(0x0c0b0d, .3), -3.4, 1.7, side * 4.5, .82, .85, .62); open.ball(lit(0xffffff, 1.2), -3.8, 2.1, side * 5, .24); shut.ball(cloth(0xe6e2d8, .06), -3.2, 1.7, side * 4.15, 1.3, 1.3, .8); kit.line(shut, CLAW, [-3.2, 1.4, side * 4.95], 2, .14); }
  kit.lids(open, shut); kit.face(head as unknown as Piece, 1.05);

  const x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), m = new THREE.Matrix4(), hip = new THREE.Vector3(), toe = new THREE.Vector3(), way = new THREE.Vector3(), knee = new THREE.Vector3(), e = new THREE.Euler(), q = new THREE.Quaternion();
  const lies = (bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3): void => { y.copy(from).sub(to).normalize(); z.set(0, 0, 1).addScaledVector(y, -y.z).normalize(); x.crossVectors(y, z); bone.position.copy(from); bone.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z)); };
  const pace = [1, 1.22, .86, 1.1][who]!, late = [0, 1.3, 2.9, 4.1][who]!;
  let last = 0, was = 0, since = -9, pecks = true, goes = 0, walked = 0, before = 0, rises = false;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, across } = kit.mood, still = time === 0, dt = max(0, min(.05, time - last)); last = time;
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), inside = max(down, penned) > .3, first = kit.stands('braced', time), second = kit.stands('braced_2', time), ready = min(1, first + second), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, abs(flees)), fright = min(1, max(0, eyes - 1) * 2.2);
    if (ready > .3) pecks = first >= second; if (attack > before + .002) rises = true; else if (attack < before - .002) rises = false; before = attack;
    if (hit > .05 && was <= .05 && !still) since = time; was = hit;
    const blow = inside ? 0 : max(0, attack), brings = inside ? max(0, attack) : 0, peck = pecks ? blow : 0, beats = pecks ? 0 : blow, at = time * pace + late, calm = (1 - ready) * (1 - blow) * (1 - fright) * (1 - runs) * (1 - sleeps) * (still ? 0 : 1);
    // It walks up and down before him, stops, and looks at what he holds with one eye.
    const round = at % 7, walks = calm * (1 - penned) * (1 - down) * max(trip(round, .3, .5, 1.7, 1.9), trip(round, 3.8, 4, 5.2, 5.4)), here = still ? 0 : 4 * (ease(round, .4, 1.8) - ease(round, 3.9, 5.3)) * calm * (1 - penned), stride = at * 9.5, step = walks * sin(stride);
    goes += (max(runs, abs(across) > .02 ? .6 : 0) - goes) * min(1, dt * 14); walked = here;
    // How far its wings are open, and where they are in a beat of them.
    const flying = max(runs, .9 * fright * (1 - runs), .75 * hit), open_ = min(1, max(beats, flying, .68 * ready * second, .85 * brings * (rises ? .4 : 1), shoves * .7, .25 * peck)), rate = beats > .05 ? 27 : runs > .1 ? 24 : 30, holds = max(beats, flying, .85 * brings, shoves) < .3, flap = still ? .2 : holds ? .5 + .16 * sin(at * 3.4) : sin(time * rate + who), breath = still ? 0 : sin(at * 1.8), swell = brings * (rises ? 1 : .3);
    const up = 12 * runs + 9 * fright * (1 - runs) + 9 * hit + 7 * beats, bob = walks * .8 * abs(cos(stride)) + .25 * breath;
    body.position.set(here + 5 * hit - 7 * peck - 5 * beats + 2 * ready - 3 * shoves, HIGH + bob + up + 1.4 * flap * open_ - 3 * ready * first - 10 * peck * .4 - 3.4 * sleeps - 1.4 * down, 0);
    body.rotation.set((still ? 0 : .05 * step) + .1 * shoves, 0, .13 + .1 * ready * first + .3 * peck - .62 * beats - .3 * runs * -1 * .4 - .24 * fright - .3 * hit - .3 * swell - .05 * sleeps - .16 * penned * (1 - swell), 'YZX');
    // It swallows, swells, and then one more is out of it.
    const big = 1 + .02 * breath + .42 * swell; body.scale.set(1 + .12 * swell, big, big);
    body.updateMatrix();
    // Its neck, laid from its breast to where its head is held.
    const jerk = walks * 2.2 * sin(stride * 2), eyesHim = calm * trip(round, 2, 2.2, 3.4, 3.6), looks = calm * (.5 * ease(round, 5.6, 5.7) * (1 - ease(round, 6.6, 6.7)));
    const hx = -14.4 - 2.4 * ready * second - jerk - 13 * peck - 5 * runs - 3 * beats - 5 * swell + 13 * sleeps + 4 * down, hy = 17.4 + 9.5 * first * ready - 17 * peck + 3 * eyesHim - 1.6 * walks + 5 * fright - 3 * runs + 4 * hit + 3.4 * beats - 11.5 * sleeps + 7 * penned * (1 - swell) - 4 * swell - 4 * down, hz = 1.4 * eyesHim + 6.4 * sleeps;
    const comes = brings > .02 ? (rises ? ease(brings, .45, 1) : brings > .55 ? 1 : 0) : 0; other.scale.setScalar(max(.0001, comes)); other.position.set(-2 - 8 * comes, -2.4 - 1.4 * comes, 0); other.rotation.z = .34 * swell; gapes.rotation.z = .1 * sin(time * 40);
    neck.forEach((b, k) => { const u = k / 6, bend = sin(u * PI) * (3.4 - 2 * ready * first - 2.6 * peck), bx = -10 + (hx + 10) * u + bend * (1 - .6 * sleeps), by = 2 + (hy - 3.4) * u, bz = hz * u * u + 7 * sin(u * PI) * sleeps; b.position.set(bx, by, bz); const du = .02, dx = (hx + 10) + PI * cos(u * PI) * (3.4 - 2 * ready * first - 2.6 * peck), dy = hy - 3.4; void du; b.rotation.set(0, 0, Math.atan2(-dx, dy) * .85 * min(1, .3 + u * 2.4)); b.scale.setScalar(1 + .5 * swell * exp(-(((u - .55) / .3) ** 2)) + (rises && brings > .05 ? .3 * exp(-(((u - 1 + brings) / .2) ** 2)) : 0)); });
    head.position.set(hx, hy, hz); q.copy(body.quaternion).invert();
    head.quaternion.copy(q).multiply(tilt.setFromEuler(e.set(.4 * eyesHim - .1 * looks + .3 * sin(time * 30) * hit * (still ? 0 : 1), .55 * eyesHim + .4 * looks + 2.7 * sleeps - .5 * penned * sin(floor(at * 1.4) * 2.7) * (1 - swell) + (still ? .1 : 0), .1 - .34 * ready * first + .55 * peck - .35 * fright - .5 * hit - .3 * beats + .2 * runs * 0 - .75 * swell * (rises ? 1 : .4) + .25 * sleeps - .25 * penned * (1 - swell) * abs(sin(at * 2)), 'YXZ')));
    const cries = max(fright, hit, beats * .8, penned * (1 - swell) * max(0, sin(at * 5)) * .9, down * .3 * max(0, sin(at * 1.3)), .5 * runs, swell);
    beak.rotation.z = .02 + .75 * cries + .75 * comes + .6 * trip(peck, .1, .5, .8, 1) + .1 * looks; tail.rotation.set(0, 0, .06 * breath - .3 * beats - .25 * flying + .2 * ready + (still ? 0 : .08 * step)); tail.scale.set(1, 1, 1 + .5 * open_);

    // Shut, each wing lies along its side; it opens all at once, and stands out as wide as he is tall.
    for (const { side, arm, fore, hand, quills, shut: lies_ } of wings) {
      const o = ease(open_, .2, .8), beat = flap * .95 + .16, late_ = still || holds ? 0 : sin(time * rate + who - .9), there = o > .3 ? .5 + .5 * o : .0001;
      lies_.scale.setScalar(o > .3 ? .0001 : 1);
      arm.scale.setScalar(there); arm.rotation.set(-side * beat * o, side * -(.4 + .82 * o), .1 * o, 'XYZ');
      fore.rotation.set(0, side * (1.6 - 2.1 * o), -.3 * late_ * o + .1); hand.rotation.set(0, side * (-1.2 + 1.5 * o), -.42 * late_ * o);
      quills.forEach(({ bone, u, first: far }, k) => { bone.position.set(far ? HAND * u : FORE * (u * .94 + .03), -.03 * k, side * -.5); bone.rotation.set(side * .05, side * (far ? 1.34 - 1.22 * u ** 1.15 : 1.62 - .24 * u) * (.35 + .65 * o), -.05 * late_ * o * (far ? 1 + u : .4), 'YXZ'); });
    }

    // Its legs: thin, and bent backwards at the ankle as a bird's are.
    legs.forEach(({ side, thigh, shank, foot, ring }, k) => {
      const phase = stride + k * PI, lift = walks * max(0, cos(phase)) * 3.6, swing = walks * sin(phase) * 4.4, one = k === 1 ? sleeps : 0, trot = time * 25 + k * PI, air = max(.6 * runs, fright * (1 - runs), hit, beats * .85);
      hip.set(1.4, -6.6, side * 4).applyMatrix4(body.matrix);
      toe.set(-1.5 + walked * (1 - walks * .4) + swing + 3 * ready * (k ? 1 : -1) - 4 * peck * (k ? 1 : -.4) + runs * 9 * sin(trot) + 6 * air * (1 - runs) + 3 * one, 1.9 + lift + 14 * one + (up * .86 + 3) * air * (runs > .3 ? .8 : 1) + runs * 4 * max(0, cos(trot)), side * (4.4 + 2.4 * penned));
      way.copy(toe).sub(hip); const far = way.length(), l = min(far, (THIGH + SHANK) * .985); way.divideScalar(far || 1); toe.copy(hip).addScaledVector(way, l);
      const a = (THIGH * THIGH - SHANK * SHANK + l * l) / (2 * l), h = sqrt(max(0, THIGH * THIGH - a * a)); knee.set(1, 0, side * .1).addScaledVector(way, -way.x - side * .1 * way.z).normalize().multiplyScalar(h).addScaledVector(way, a).add(hip);
      lies(thigh, hip, knee); lies(shank, knee, toe); foot.position.copy(toe); foot.rotation.set(0, side * -.2, .9 * max(lift / 3.6, 0) + 1.1 * air + 1.2 * one);
      for (const bone of [thigh, shank, foot]) bone.scale.set(one > .55 ? .0001 : 1, one > .55 ? .0001 : 1, one > .55 ? .0001 : bone === foot ? 1 - .5 * max(air, one, lift / 3.6) : 1);
      ring.position.copy(knee).lerp(toe, .74); ring.quaternion.copy(shank.quaternion); ring.scale.setScalar(who === 0 && kit.wears('no_tag', time) < .5 ? 1 : .0001);
    });
    // What it is after: a crumb he let fall, till it is frightened.
    crumb.scale.setScalar(inside || runs > .05 || blow > .12 ? .0001 : 1); crumb.position.set(-29 - 1.2 * who, .9, 11);
    // Feathers fly as it is struck, and as one more bursts out of it.
    plumes.forEach((b, k) => { const t = min(time - since, 9), burst = brings > .02 && !rises ? 1 - brings : -1, u = burst >= 0 ? burst : t < .9 && k < 5 ? t / .9 : -1; if (still || u < 0) { b.scale.setScalar(.0001); return; } const a = k * 2.4 + who, far = burst >= 0 ? 34 : 20; b.position.set((burst >= 0 ? -14 : 0) + far * cos(a) * sqrt(u) * .9, HIGH + 6 + far * .8 * sin(a) * sqrt(u) - 16 * u * u, 12 + 6 * sin(k)); b.rotation.set(5 * u + k, 3 * u, 6 * u + k * 2); b.scale.setScalar(min(1, (1 - u) * 3)); });
    // The blow and the way home are the stage's; its own sway stays out of its feet.
    p.root.rotation.y = (still ? 0 : .04 * sin(time * 1.7)) - .28 * beats - .5 * max(0, flees) * .4 + PI * .72 * max(0, -flees);
  });
};
const tilt = new THREE.Quaternion();
