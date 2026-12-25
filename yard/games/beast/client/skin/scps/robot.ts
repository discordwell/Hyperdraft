import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, swell, trip } from '../foe-pose.ts';
import { block, plate } from '../man.ts';
import { Spring, clock as steps } from '../fodder/coats.ts';
import { Clock } from '../fodder/nap.ts';
import { rod } from '../fodder/timber.ts';
import { type Stand, V, Welded, bent, between, copied, dented, disc, go, heaped, hose, lay, measure, nut, paintMap, rubbed, screw, steelMap, stuff, turned, woodMap, worn } from './scrapyard.ts';

// SCP-1370 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-1370, and the painter's picture of it): a metre of old
// housings and tools that has declared war on everybody. Its head is a voltmeter soldered on upside down, so its dial smiles. One
// foot is a flat-iron, the other a screw clamp, one arm is half a drill. It leans, always, and corrects itself too late; it
// threatens each of the others in turn and nobody minds. As a turn ends and it is loose it falls over, gets up, bows, and is
// somebody new.
const { sin, cos, abs, max, min, floor, PI } = Math;

const STEEL = stuff('steel', 0xb4b9bd, .42, 21), DARK = stuff('steel', 0x565b60, .4, 15), CHROME = stuff('steel', 0xe6e8ea, .55, 20), SHELL = stuff('brown', 0xffffff, .3, 24), FRAME = stuff('steel', 0x7d746c, .42, 19), YELLOW = stuff('yellow', 0xffffff, .12, 17), RED = stuff('red', 0xffffff, .2, 14), GRIP = stuff('wood', 0xffffff, 0, 9);
const FACE = stuff('dial', 0xffffff, 0, 30, .1), BLACK = stuff('cast', 0x15171a, .15, 1, .01), CABLE = stuff('cast', 0xb02a22, .12, 1, .06), COPPER = stuff('cast', 0xc07a44, .6, 1, .06), RUBBER = stuff('cast', 0x1b1c20, -.3, 1, .02), CONE = stuff('cast', 0x3a3430, -.5, 1, .02), MARK = stuff('cast', 0x23201c, -.2, 1, .02), NEEDLE = stuff('cast', 0x8c1f16, .1, 1, .08);

/** Its bones: an arm's two and a pincer, a leg's two; and where its limbs are hung, by its middle. */
const UPPER = 11.5, FORE = 12, THIGH = 9, SHIN = 9.6, SHOULDER = [12.4, 17.6, 0] as const, HIP = [5.4, .4, 0] as const;
/** Its ankles over its two feet, the iron's and the clamp's. */
const ANKLES: readonly [Point, Point] = [[0, 10.2, -4.6], [0, 11.4, -3.6]];

type How = Stand & {
  /** Its middle at the hips, how it leans, and its head on it. */
  at: readonly number[]; lean: readonly number[]; head: readonly number[];
  /** Where each pincer is from its shoulder and which way it points: the plain arm's, and the drill's. */
  a: readonly number[]; ad: readonly number[]; b: readonly number[]; bd: readonly number[];
  /** Its feet, the iron and the clamp: where, turned and tipped. */
  f: readonly number[]; c: readonly number[];
};
const RESTS: How = { at: [1, 18.4, 0], lean: [0, 0, .2], head: [0, -.12, .1], a: [-20, -1, 8], ad: [-1, -.05, .3], b: [10, 17, 4], bd: [-.3, 1, .15], f: [-1, 0, 2, -.6, 0], c: [12, 0, -3, .55, 0] };
const ANNOUNCES: How = { at: [1, 20.4, 0], lean: [-.12, 0, -.07], head: [-.2, -.25, .04], a: [-9, -11, 9], ad: [.75, -.4, .3], b: [5, 21, 5], bd: [-.1, 1, .1], f: [-3, 0, 2, -.6, 0], c: [9, 0, -1, .3, 0] };
const TEETERS: How = { at: [3, 19.4, 0], lean: [0, 0, -.34], head: [0, -.3, .3], a: [-16, 12, 6], ad: [-.8, .6, .2], b: [17, 10, 4], bd: [.9, .5, .2], f: [1, 0, 2, -.6, 0], c: [-11, 9, 6, -.9, -.3] };
const PINCHES: How = { at: [-4, 14.2, 3], lean: [.16, -.1, .95], head: [0, -.2, -.1], a: [-17, -6, 9], ad: [-1, .1, .2], b: [15, 15, 0], bd: [.5, 1, 0], f: [-2, 0, 2, -.8, 0], c: [15, 2, -4, .4, .3] };
const FALLS: How = { at: [0, 19.8, 0], lean: [0, 0, .06], head: [.1, 0, .16], a: [-1, 21, 9], ad: [-.1, 1, .2], b: [15, 15, 4], bd: [.6, .8, .1], f: [-2, 0, 2, -.6, 0], c: [8, 6, -3, .3, .5] };
const FEARS: How = { at: [5, 19.6, 0], lean: [-.1, .1, -.22], head: [.05, .1, -.12], a: [-9, 9, 9], ad: [-.4, 1, .3], b: [6, 8, 9], bd: [-.5, 1, .3], f: [2, 0, 2, -.5, 0], c: [13, 0, -2, .3, 0] };
const CHARGES: How = { at: [-3, 18.6, 0], lean: [.05, 0, .42], head: [0, -.2, -.3], a: [-20, 5, 8], ad: [-1, .1, .2], b: [-10, 12, 11], bd: [-1, .3, .2], f: [-2, 0, 2, -.9, 0], c: [4, 0, -2, -.7, 0] };
const RULES: How = { at: [0, 20.4, 0], lean: [-.05, 0, -.03], head: [-.12, 0, 0], a: [-17, 8, 8], ad: [-1, .3, .2], b: [16, 8, 7], bd: [1, .3, .2], f: [-5, 0, 2, -.4, 0], c: [7, 0, 0, .3, 0] };
const AKIMBO: How = { at: [0, 20.6, 0], lean: [-.1, 0, -.04], head: [-.16, -.1, 0], a: [-5, -13, 9], ad: [.8, -.3, .3], b: [5, -13, 9], bd: [-.8, -.3, .3], f: [-6, 0, 2, -.3, 0], c: [7, 0, 1, .35, 0] };
const TIPPED: How = { at: [0, 20.2, 0], lean: [0, 0, -.02], head: [.32, .1, -.2], a: [-3, -22, 3], ad: [-.1, -1, .1], b: [4, -22, 3], bd: [.1, -1, .1], f: [-5, 0, 2, -.4, 0], c: [6, 0, 1, .4, 0] };
const BOWS: How = { at: [3, 17.4, -2], lean: [.75, -.15, .3], head: [.4, 0, .1], a: [-18, -8, 9], ad: [-1, -.2, .2], b: [6, -9, 11], bd: [-1, .1, .5], f: [-3, 0, 4, -.6, 0], c: [9, 0, -5, .3, 0] };
const SPRAWLS: How = { at: [0, 20, 0], lean: [0, .3, 0], head: [-.1, .3, -.2], a: [-14, 13, 6], ad: [-.4, .9, .2], b: [1, 20, 9], bd: [.1, 1, .3], f: [-6, 5, 2, -.4, -.5], c: [9, 6, 2, .5, -.6] };

/** Whom it threatens, one after another: where that one is from its shoulder, with which arm, and how its head turns to him. */
const ENEMIES = [[-21, 1, 8, 0, -.45], [18, 6, 6, 1, .75], [-12, -15, 12, 0, -.1], [4, 14, 17, 1, .3]] as const;
const EACH = 2.3;

export const robot: Build = kit => {
  kit.turn(.3);
  const p = new Welded(kit), body = p.bone(), torso = p.bone([0, 20, 0], body), cone = p.bone([0, 10.2, 9.7], torso), neck = p.bone([0, 21, 0], torso), head = p.bone([0, 3.4, 1], neck), needle = p.bone([0, 15.6, 9], head), tail = p.bone([-6, 1.6, 6.4], neck), end = p.bone([-.6, -7, .6], tail);
  const arms = sides.map(side => ({ side, upper: p.bone([0, 0, 0], body), fore: p.bone([0, 0, 0], body), wrist: p.bone([0, 0, 0], body) })).map(arm => ({ ...arm, jaws: sides.map(way => p.bone([way * .9, -2.4, 0], arm.wrist)) }));
  const legs = [-1, 1].map(side => ({ side, thigh: p.bone([0, 0, 0], body), shin: p.bone([0, 0, 0], body), foot: p.bone([0, 0, 0], body) }));

  p.skin('robot', {
    steel: worn(kit, steelMap), brown: worn(kit, paintMap(0x71492f, .4)), yellow: worn(kit, paintMap(0xe0a11c, .3)), red: worn(kit, paintMap(0xa5301f, .36)), wood: worn(kit, woodMap(0x8a5530), 'polished'), dial: worn(kit, paintMap(0xf3ead0, .06, true)),
  }, put => {
    const both = (bone: THREE.Bone, s: typeof STEEL, all: readonly THREE.BufferGeometry[], at: Point): void => { all.forEach((g, k) => { put.rigid(bone, k === 1 ? BLACK : s, g, at); }); };
    // Its chest: an old housing, dropped more than once, with a loudspeaker in it, slots cut in one side and a patch screwed on the other.
    put.rigid(torso, STEEL, dented(22, 21, 15, 1.7, .8, 3), [0, 10.5, 0], (_x, y, _z, _nx, ny) => .66 + .34 * min(1, max(0, y) / 10) + .16 * max(0, ny));
    for (const [x, y, t] of [[-8.6, 18.4, .5], [8.6, 18.2, 1.9], [-8.6, 2.6, 2.6], [8.5, 2.7, .9]] as const) both(torso, DARK, screw(1.15, t), [x, y, 7.1]);
    put.rigid(torso, DARK, turned([[8.6, -.4], [8.6, .5], [8.1, .9], [8.1, 2.3], [7.6, 2.9], [6.8, 3], [6.3, 2.5]], 34).rotateX(PI / 2), [0, 10.2, 7.3]);
    put.rigid(torso, RUBBER, new THREE.TorusGeometry(5.9, .75, 8, 30), [0, 10.2, 9.9]);
    for (let k = 0; k < 6; k++) put.rigid(torso, BLACK, nut(.42, .5), [7.2 * cos(k * PI / 3 + .3), 10.2 + 7.2 * sin(k * PI / 3 + .3), 10.3]);
    put.rigid(cone, CONE, turned([[5.7, .3], [4.2, -.7], [2.8, -1.4], [1.6, -1.9]], 34, false).rotateX(PI / 2), [0, 0, 0], (x, y) => (.5 + .12 * Math.hypot(x, y)) * (1 + .3 * (floor(Math.hypot(x, y) * 1.7) % 2)));
    put.rigid(cone, CONE, new THREE.SphereGeometry(2.2, 20, 10).scale(1, 1, .6), [0, 0, -1.4], () => 1.5);
    for (let k = 0; k < 5; k++) put.rigid(torso, BLACK, new THREE.BoxGeometry(.6, 1, 8.4), [10.8, 15.4 - k * 1.9, -.4]);
    put.rigid(torso, DARK, block(1, 8.6, 9, .25), [-10.9, 8.4, -.6], rubbed(.4)); for (const y of [5.2, 11.6]) for (const z of [-3.6, 2.6]) put.rigid(torso, STEEL, nut(.75, .8).rotateY(-PI / 2), [-11.6, y, z]);
    put.rigid(torso, DARK, block(6, 1.4, 4, .4), [3, 21.4, -2.4], rubbed(.5)); put.rigid(torso, YELLOW, block(2.6, 2.2, 1.2, .3), [7.6, 15.6, 7.6], rubbed(.3)); put.rigid(torso, BLACK, rod(.5, [7.6, 15.6, 8], [7.9, 16.8, 9.8]));
    for (const side of sides) { put.rigid(torso, DARK, disc(3, 3.4).rotateY(PI / 2), [side * 11.4, SHOULDER[1], 0], rubbed(.3)); put.rigid(torso, DARK, disc(2.6, 4), [side * HIP[0], .2, 0], rubbed(.3)); put.rigid(torso, CHROME, nut(1.5, 5.2), [side * HIP[0], .2, 0]); }
    // Its neck is a spring, and a cable goes round it three times as a scarf does.
    put.rigid(neck, DARK, hose(Array.from({ length: 34 }, (_, k): Point => [2.7 * cos(k * 1.05), -1.4 + k * .17, 2.7 * sin(k * 1.05)]), .55, 7, 130));
    for (const [y, r, t, k] of [[-.5, 7, .16, 0], [1.2, 6.5, -.14, 2], [2.6, 6.8, .1, 4]] as const) put.rigid(neck, CABLE, hose(Array.from({ length: 12 }, (_, i): Point => { const a = i / 12 * 2 * PI; return [r * (1 + .07 * sin(i * 2.3 + k)) * cos(a), y + 3 * t * cos(a + k) + .35 * sin(a * 3 + k), .82 * r * sin(a)]; }), 1.12, 9, 44, true), [0, 0, .6], (_x, _y, _z, _nx, ny) => .78 + .3 * max(0, ny));
    put.rigid(tail, CABLE, hose([[1.6, 1.4, -1], [.4, .5, .2], [-.1, -2.6, .6], [-.6, -7.2, .6]], 1.1, 9));
    put.rigid(end, CABLE, hose([[0, .2, 0], [-.3, -2.4, .3], [.2, -4.6, .5]], 1.1, 9)); for (const [x, z] of [[-.5, 0], [.4, .3], [0, -.4]] as const) put.rigid(end, COPPER, hose([[.2 + x * .3, -4.4, .5], [x * 1.4, -5.6, .5 + z], [x * 2.6, -6.6, .5 + z * 2]], .22, 5));
    // Its head: the housing of a voltmeter, its frame, its face and what is written on it.
    put.rigid(head, SHELL, dented(25, 21, 15, 1.5, .85, 8), [0, 10.5, .8], (_x, y, _z, _nx, ny) => .7 + .3 * min(1, max(0, y) / 9) + .2 * max(0, ny));
    // Two bands of sheet hold its two halves together.
    for (const z of [-4.4]) { for (const [w, h, x, y, a] of [[25.8, 1.3, 0, 21.2, 0], [25.8, 1.3, 0, -.2, 0], [1.3, 21, -12.7, 10.5, 0], [1.3, 21, 12.7, 10.5, 0]] as const) put.rigid(head, FRAME, block(w, h, 3, .35).rotateZ(a), [x, y, z], rubbed(.5)); for (const x of [-8, 0, 8]) put.rigid(head, STEEL, nut(.7, .8).rotateX(-PI / 2), [x, 22, z]); for (const y of [4, 10.5, 17]) put.rigid(head, STEEL, nut(.7, .8).rotateY(PI / 2), [13.5, y, z]); };
    for (const [w, h, x, y] of [[24.4, 3, 0, 19.4], [24.4, 3, 0, 1.7], [3, 15, -10.7, 10.5], [3, 15, 10.7, 10.5]] as const) put.rigid(head, FRAME, block(w, h, 2.4, .5), [x, y, 8.6], rubbed(.55, .4));
    for (const [x, y, t] of [[-10.8, 19.4, .4], [10.8, 19.4, 2.3], [-10.8, 1.7, 1.2], [10.8, 1.7, 2.9]] as const) both(head, STEEL, screw(1.05, t), [x, y, 9.7]);
    put.rigid(head, FACE, new THREE.PlaneGeometry(19, 15.2, 12, 10), [0, 10.5, 8.7], (x, y) => 1.04 - .8 * max(0, abs(x) / 9.5 - .78) - 1.3 * max(0, abs(y - 10.5) / 7.6 - .74) - .2 * max(0, (y - 10.5) / 7.6 - .3));
    const LOW = .47, WIDE = PI - 2 * LOW;
    put.rigid(head, MARK, new THREE.RingGeometry(9.3, 9.85, 40, 1, PI + LOW, WIDE), [0, 15.6, 8.82]);
    for (let k = 0; k <= 8; k++) { const a = PI + LOW + WIDE * k / 8, ends = k % 8 === 0, long = ends ? 2.9 : k % 4 === 0 ? 2.1 : 1.4, r = 9.55 - (ends ? 0 : long * .28); put.rigid(head, MARK, new THREE.BoxGeometry(long, ends ? .62 : .42, .1).rotateZ(a), [r * cos(a), 15.6 + r * sin(a), 8.86]); }
    put.rigid(needle, NEEDLE, plate([[-.34, 1.4], [-.24, -8.6], [0, -9.9], [.24, -8.6], [.34, 1.4]], .3, .05), [0, 0, .5]); put.rigid(needle, BLACK, disc(1.55, 1.1), [0, 0, .5]); put.rigid(needle, STEEL, nut(.7, .5), [0, 0, 1.2]);
    // The solder it hangs by, and a bracket on its back.
    put.rigid(head, CHROME, new THREE.SphereGeometry(3, 14, 8).scale(1.5, .5, 1.2), [0, .2, -.6]); put.rigid(head, DARK, block(9, 5, 2, .4), [0, 9, -9], rubbed(.4));

    // Its arms.
    const joint = (bone: THREE.Bone, at: Point, r: number): void => { put.rigid(bone, DARK, disc(r, 3, .5), at, rubbed(.3)); put.rigid(bone, CHROME, nut(r * .6, 4.3), at); };
    for (const { side, upper, fore, wrist, jaws } of arms) {
      if (side < 0) {
        put.rigid(upper, STEEL, rod(1.35, [0, 0, 0], [0, -UPPER, 0], 1.15, 12)); for (const y of [-2.6, -8.4]) put.rigid(upper, DARK, turned([[1.4, -.9], [2, -.6], [2, .6], [1.4, .9]], 14), [0, y, 0]);
        put.rigid(upper, DARK, disc(2.7, 3.2, .6), [0, 0, 0], rubbed(.3)); put.rigid(upper, CHROME, nut(1.6, 4.4), [0, 0, 0]);
      } else {
        // Half a drill: its chuck at the shoulder, its motor in yellow, slots at the end, and the trigger still on it.
        put.rigid(upper, DARK, turned([[0, 0], [1.5, 0], [1.9, 1], [2.3, 1.4], [2.3, 3], [1.7, 3.4], [1.7, 3.8], [0, 3.8]], 18), [0, -3.4, 0]); put.rigid(upper, STEEL, turned([[0, 0], [2.7, 0], [3.4, .5], [3, 2.2], [2, 2.7], [0, 2.7]], 22), [0, -5.6, 0]);
        put.rigid(upper, YELLOW, turned([[0, 0], [2.6, 0], [3.3, .6], [3.6, 1.6], [3.7, 6.4], [3.4, 7.4], [0, 7.4]], 22), [0, -12.6, 0], (_x, _y, _z, _nx, ny) => .9 + .12 * ny);
        for (let k = 0; k < 7; k++) { const a = k / 7 * 2 * PI + .3; put.rigid(upper, BLACK, new THREE.BoxGeometry(.7, 2.2, .7).translate(0, 0, 3.5).rotateY(a), [0, -10.8, 0]); }
        put.rigid(upper, YELLOW, plate([[1, -1.6], [5.8, -1.6], [6.8, -.6], [6.4, 2.2], [1, 1.4]], 2.6, .5), [1.4, -9.6, 0]); put.rigid(upper, BLACK, plate([[0, 0], [2.4, .3], [2, 2.2], [.2, 2]], 1.5, .3), [3.4, -7.7, 0]);
      }
      joint(fore, [0, 0, 0], side < 0 ? 2.1 : 2.4);
      if (side < 0) { put.rigid(fore, STEEL, rod(1.1, [0, -1, 0], [0, -FORE, 0], .95, 12)); put.rigid(fore, DARK, turned([[1.1, -1.6], [1.8, -1.2], [1.8, 1.2], [1.1, 1.6]], 14), [0, -5.6, 0]); }
      else { for (const x of [-.95, .95]) put.rigid(fore, STEEL, rod(.62, [x, -1, 0], [x, -FORE, 0], .62, 10)); for (const y of [-3.6, -8.8]) put.rigid(fore, DARK, block(3.8, 1.3, 2, .3), [0, y, 0], rubbed(.5)); }
      const big = side < 0 ? 1 : 1.14;
      joint(wrist, [0, 0, 0], 1.7 * big); put.rigid(wrist, DARK, block(2.9 * big, 3.2, 1.7, .4), [0, -1.8, 0], rubbed(.5));
      // Two bent jaws with teeth on their inner side.
      jaws.forEach((jaw, k) => {
        const way = sides[k]!, many = 26, wide = (t: number): number => 1.75 * (1 - t) ** .55 + .1, a = (t: number): number => .12 + 2.05 * t;
        const outer = Array.from({ length: many + 1 }, (_, i): [number, number] => { const t = i / many; return [5.4 * big * sin(a(t)) * (1 - .1 * t), -5 * big + 5.1 * big * cos(a(t)) - 4.2 * t * big + 1.2]; });
        const inner = outer.map(([x, y], i): [number, number] => { const t = i / many; return [x - sin(a(t)) * wide(t) * big - (i % 2 === 0 && t > .3 && t < .96 ? .38 : 0), y - cos(a(t)) * wide(t) * big]; });
        // Against the clock as one looks at it.
        const line = [...inner, ...outer.reverse()].map(([x, y]): [number, number] => [way * x, y]);
        put.rigid(jaw, STEEL, plate(way > 0 ? line : line.reverse(), 1.5 * big, .32), [way * -.9, 1, way * .35], rubbed(.45));
        put.rigid(jaw, CHROME, nut(1.05, 2.9), [0, .3, 0]);
      });
    }
    // Its legs, and what it stands on: an iron with a grip of wood, and a clamp of red cast iron with its screw.
    legs.forEach(({ thigh, shin, foot }, k) => {
      put.rigid(thigh, STEEL, rod(1.3, [0, 0, 0], [0, -THIGH, 0], 1.15, 12)); put.rigid(thigh, DARK, turned([[1.3, -1.6], [2, -1.2], [2, 1.2], [1.3, 1.6]], 14), [0, -4.6, 0]);
      joint(shin, [0, 0, 0], 2.05); for (const x of k === 0 ? [0] : [-.9, .9]) put.rigid(shin, STEEL, rod(k === 0 ? 1.15 : .6, [x, 0, 0], [x, -SHIN, 0], k === 0 ? 1 : .6, 12)); put.rigid(shin, DARK, k === 0 ? turned([[1.1, -1], [1.8, -.6], [1.8, .6], [1.1, 1]], 14) : block(3.6, 1.4, 2, .3), [0, -5, 0]);
      joint(foot, ANKLES[k]!, 1.8);
      if (k === 0) {
        // Its sole runs to a point at the toe and is square at the heel.
        const right: [number, number][] = [[4.3, -7.2], [5, -5.6], [5.1, -2.5], [4.8, .5], [4.1, 3.4], [3, 6], [1.6, 8.1]], sole: [number, number][] = [...right, [0, 9.2], ...right.map(([x, z]): [number, number] => [-x, z]).reverse(), [-3, -7.8], [3, -7.8]];
        put.rigid(foot, CHROME, heaped(sole, [[0, .97], [.3, 1], [1.2, 1], [1.5, .95]])); put.rigid(foot, STEEL, heaped(sole, [[1.5, .9], [2.6, .9], [4.4, .78], [5.2, .62], [5.4, .5]]), [0, 0, 0], (_x, _y, _z, _nx, ny) => .8 + .24 * ny);
        put.rigid(foot, DARK, block(3, 1, 11, .3), [0, 5.7, .2], rubbed(.5)); for (const z of [-4.6, 4.4]) { put.rigid(foot, STEEL, rod(.8, [0, 5.6, z], [0, 9.2, z], .7)); put.rigid(foot, CHROME, nut(1.2, .9).rotateX(PI / 2), [0, 6.4, z]); }
        put.rigid(foot, GRIP, between(turned([[0, 0], [1, .1], [1.3, 1], [1.62, 3.4], [1.5, 5.6], [1.2, 7.6], [.9, 8.3], [0, 8.4]], 18, false), [0, 9.2, -3.6], [0, 9.2, 5])); put.rigid(foot, BLACK, disc(1, .9).rotateX(PI / 2), [1.6, 5.9, 5.6]);
      } else {
        put.rigid(foot, RED, plate([[-5.4, .7], [-4.8, 0], [6.6, 0], [7.2, .6], [7.2, 2.2], [6.6, 2.8], [-.9, 2.8], [-2.2, 4], [-2.3, 6.6], [-1.2, 7.8], [6.4, 7.8], [7, 8.4], [7, 10.4], [6.4, 11], [-3.4, 11], [-5.3, 9.2]], 3.4, .55).rotateY(-PI / 2), [0, 0, 0], rubbed(.4));
        put.rigid(foot, STEEL, turned([[2.1, -2], [2.1, 2], [1.7, 2.4], [0, 2.4]], 16), [0, 9.4, 4.4]);
        put.rigid(foot, STEEL, turned([[0, 0], ...Array.from({ length: 34 }, (_, i) => [i % 2 === 0 ? .74 : 1.06, .3 + i * .36] as const), [.7, 12.6], [0, 12.7]], 12), [0, 3.9, 4.4]); put.rigid(foot, CHROME, disc(1.7, 1, .3).rotateX(PI / 2), [0, 3.7, 4.4]);
        put.rigid(foot, STEEL, rod(.5, [-4.6, 16.2, 4.4], [4.6, 16.2, 4.4], .5)); for (const x of [-4.8, 4.8]) put.rigid(foot, CHROME, new THREE.SphereGeometry(.95, 12, 8), [x, 16.2, 4.4]);
      }
    });
    put.rigid(p.root, BLACK, measure([0, 0, 0], [0, 76, 0]));
  });
  kit.face(head as unknown as Piece, .15);

  const now = copied(RESTS), clock = new Clock(), dt = steps(), swayed = new Spring(), needles = new Spring();
  const shoulder = V(), hand = V(), elbow = V(), to = V(), front = V(), hip = V(), ankle = V(), knee = V(), pole = V();
  // Since when it was struck, which blow it was set for, and whether that is on its way out or home.
  let was = 0, since = -9, falls = false, rising = false, before = 0;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, own } = kit.mood, still = time === 0, t = clock.at(time), d = dt(time);
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), set = kit.stands('braced', time) * (1 - .7 * penned), teeters = kit.stands('braced_2', time) * (1 - .7 * penned), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, max(0, flees)), out = min(1, max(0, -flees)), fright = min(1, max(0, eyes - 1) * 2.4) * (1 - runs);
    // Before it pinches it draws itself up and gives its title, and goes on with its threats, and gives it once more.
    const draws = set * (still ? 1 : .22 + .78 * trip((t / 5.2) % 1, .02, .1, .42, .5));
    const blow = max(0, min(1, attack)); if (set + teeters > .1) falls = teeters > set;
    if (blow > before + .002) rising = true; else if (blow < before - .002) rising = false; before = blow;
    if (hit > .05 && was <= .05 && !still) since = t; was = hit;
    // Struck, it spins round once and a half, threatens the wall, and finds out a moment later.
    const struck = still ? 9 : t - since, wrong = struck < 1.5 ? ease(struck, 0, .42) * 3 * PI - PI * ease(struck, 1.05, 1.3) : 0, lost = struck < 1.5 ? trip(struck, .3, .4, 1, 1.1) : 0;
    const calm = (1 - draws) * (1 - teeters) * (1 - blow) * (1 - sleeps) * (1 - runs) * (1 - penned) * (1 - down) * (1 - fright) * (own > 0 ? 0 : 1);

    go(now, RESTS, 1);
    // It leans a little further, and a little further, and catches itself with its other foot when that is nearly too late.
    const lap = 3.1, u = still ? .52 : (t / lap) % 1, leans = u < .78 ? (u / .78) ** 1.7 : 1 - 1.32 * ease(u, .78, .86) + .32 * ease(u, .86, 1), stamps = trip(u, .76, .81, .82, .87), steady = (calm + .35 * penned * (1 - down)) * (1 - lost);
    now.lean[2]! += .3 * leans * steady; now.at[0]! -= 2.6 * leans * steady; now.at[1]! += (.7 * stamps - .5 * leans) * steady; now.c[0]! += 5 * leans * steady; now.c[1]! += (9 * leans ** 2 * (u < .8 ? 1 : 0) + 4 * stamps) * steady; now.c[4]! += .8 * leans * steady; now.c[3]! += .5 * leans * steady;
    // At each of them in turn it shakes a pincer.
    const n = still ? 0 : floor(t / EACH), v = still ? .5 : (t / EACH) % 1, whom = ENEMIES[n % ENEMIES.length]!, threat = trip(v, .06, .24, .74, .92) * calm, shake = still ? 0 : sin(t * 25) * trip(v, .22, .3, .62, .74) * calm, [hx, hy, hz, arm, looks] = whom;
    go(now, arm === 0 ? { a: [hx, hy, hz], ad: [hx / 20, hy / 26, hz / 20] } : { b: [hx, hy, hz], bd: [hx / 20, hy / 20, hz / 18] }, threat);
    const shaken = arm === 0 ? now.a : now.b; shaken[1]! += 3.4 * shake; shaken[0]! += 1.2 * shake;
    now.head[1]! += looks * threat; now.head[2]! -= .08 * threat;
    let speaks = trip(v, .2, .3, .66, .78) * calm;

    go(now, FEARS, fright);
    if (fright > 0) { const beat = t * 17; now.f[1]! += 5 * max(0, sin(beat)) * fright; now.c[1]! += 5 * max(0, -sin(beat)) * fright; now.at[1]! += 1.2 * abs(sin(beat)) * fright; }
    go(now, ANNOUNCES, draws); speaks = max(speaks, draws * .9);
    go(now, TEETERS, teeters);
    // Its arms go round as it loses its balance.
    if (teeters > 0) { const r = still ? .6 : t * 9; now.a[0]! += 6 * cos(r) * teeters; now.a[1]! += 8 * sin(r) * teeters; now.b[0]! += 6 * cos(r + 2) * teeters; now.b[1]! += 8 * sin(r + 2) * teeters; now.c[1]! += 2 * sin(r * .7) * teeters; now.lean[2]! += .09 * sin(r * .5) * teeters; now.at[0]! += 1.6 * sin(r * .5) * teeters; }
    go(now, RULES, penned * (1 - down));
    if (penned * (1 - down) > 0 && !still) {
      // It tells one after another whose prisoner he is.
      const w = penned * (1 - down) * (1 - blow), side = floor(t / 1.3) % 2 === 0, s = trip((t / 1.3) % 1, 0, .2, .7, .95) * w; go(now, side ? { a: [-19, 3, 10], ad: [-1, 0, .3], b: [5, -12, 9], bd: [-.8, -.3, .3] } : { b: [19, 3, 9], bd: [1, 0, .3], a: [-5, -12, 9], ad: [.8, -.3, .3] }, s); now.head[1]! += (side ? -.6 : .7) * s; speaks = max(speaks, s * .8);
    }
    go(now, { at: [-3, 18, 2], lean: [0, 0, .5], a: [-15, 4, 6], ad: [-1, .4, 0], b: [-9, 4, 9], bd: [-1, .4, 0] }, shoves);
    go(now, AKIMBO, down); speaks = max(speaks, down * trip((t / 2.7) % 1, .1, .2, .5, .62) * .7);
    go(now, CHARGES, runs); go(now, SPRAWLS, out * .8);
    if (runs + out > 0) for (const [k, foot] of [now.f, now.c].entries()) { const a = t * 30 + k * PI, r = runs + out; foot[0]! += 8.5 * sin(a) * r * (out > 0 ? -1 : 1); foot[1]! += (6 * max(0, cos(a)) + 4 * max(0, -sin(a))) * r; foot[4]! += .5 * max(0, -sin(a)) * r; }
    go(now, TIPPED, sleeps);
    // Its blow: it bends down to his shin and pinches with all it has, or it comes down on his foot, whole.
    let tip = 0, sinks = 0, far = 0;
    kit.reaches(falls ? -60 : -52);
    const effort = still ? 0 : sin(t * 46) * ease(blow, .6, 1);
    if (falls) { go(now, FALLS, ease(blow, 0, .5)); tip = 1.42 * (rising ? blow ** 2 : ease(blow, 0, 1)) - .06 * swell(blow, .85, .95, 1); sinks = 9.5 * sin(tip); far = 3 * blow; }
    else { go(now, PINCHES, ease(blow, 0, .9)); now.a[0]! += .8 * effort; now.a[1]! += .7 * effort; now.lean[2]! += .025 * effort; now.head[2]! += .05 * effort; }
    // A turn ends, and it is somebody new: over it goes, up it gets, and it bows.
    if (own > 0) { const lies = trip(own, .02, .24, .4, .62), bows = trip(own, .68, .78, .88, 1); go(now, SPRAWLS, trip(own, 0, .12, .36, .6)); go(now, BOWS, bows); tip = -1.44 * lies - .1 * swell(own, .22, .27, .33); sinks = -9.5 * sin(tip); far = 0; speaks = max(speaks, bows); }
    tip -= .55 * sleeps; far -= 4 * sleeps; sinks += 2.5 * sleeps;
    // What it is thrown by goes on in it for a moment.
    const leant = now.lean[2]! + .3 * tip; swayed.to(leant, d, 13, .55); const late = still ? 0 : max(-.5, min(.5, swayed.now - leant));

    body.position.set(far + 1.8 * hit, sinks + 3.4 * hit, 0); body.rotation.set(0, wrong, tip, 'ZYX');
    torso.position.set(now.at[0]! + (still ? 0 : .3 * sin(t * 38) * fright), now.at[1]! + (still ? 0 : .3 * sin(t * 2.1)), now.at[2]!); torso.rotation.set(now.lean[0]!, now.lean[1]!, now.lean[2]!); torso.updateMatrix();
    neck.rotation.set(0, 0, .5 * late);
    head.rotation.set(now.head[0]! + (still ? 0 : .05 * sin(t * 21) * speaks), now.head[1]!, now.head[2]! + .7 * late + .5 * hit + (still ? 0 : .04 * sin(t * 13) * speaks), 'YXZ');
    tail.rotation.set(-now.lean[0]!, 0, -now.lean[2]! * .85 - tip - 1.6 * late + .1 * sin(t * 2.6)); end.rotation.z = .3 - 1.9 * late + .16 * sin(t * 2.6 - .8);
    const loud = still ? 0 : speaks * (.5 + .5 * sin(t * 61)) * (.6 + .4 * sin(t * 11)); cone.position.z = 9.7 + .9 * loud; cone.scale.setScalar(1 + .05 * loud);
    // Its needle: up as it shouts, at nought in a fright and asleep.
    const nought = max(fright, runs * .8, sleeps, hit); needles.to((.72 + .3 * (loud - .3) - .5 * trip(own, .3, .4, .55, .66)) * (1 - nought) - 1.09 * nought, d, 26, .72); needle.rotation.z = still ? .72 : max(-1.1, min(1.1, needles.now + .02 * sin(t * 8.3)));

    arms.forEach(({ side, upper, fore, wrist, jaws }, k) => {
      const [at, way] = k === 0 ? [now.a, now.ad] : [now.b, now.bd];
      shoulder.set(side * SHOULDER[0], SHOULDER[1], SHOULDER[2]).applyMatrix4(torso.matrix); hand.set(shoulder.x + at[0]!, shoulder.y + at[1]!, shoulder.z + at[2]!);
      pole.set(side * .8, -.75, -.4); bent(elbow, shoulder, hand, UPPER, FORE, pole); front.set(0, 0, 1);
      lay(upper, shoulder, elbow, front); lay(fore, elbow, hand, front); to.set(way[0]!, way[1]!, way[2]!).normalize().add(hand); lay(wrist, hand, to, front);
      const bites = (arm === k ? .5 + .5 * sin(t * 25) : .3) * threat, wide = .34 + .1 * sin(t * 1.9 + k) + .4 * bites + .5 * draws * (k === 0 ? .2 : 1) + .4 * teeters + .3 * runs * (.5 + .5 * sin(t * 40 + k)) - .3 * sleeps, shut = !falls && k === 0 ? ease(blow, .45, .75) : 0;
      jaws.forEach((jaw, j) => { jaw.rotation.z = sides[j]! * (still ? .34 : wide * (1 - shut) + .02 * shut); });
    });
    legs.forEach(({ side, thigh, shin, foot }, k) => {
      const at = k === 0 ? now.f : now.c;
      foot.position.set(at[0]!, at[1]! + (k === 0 ? 1.5 : 5) * hit, at[2]!); foot.rotation.set(at[4]!, at[3]!, 0, 'YXZ'); foot.updateMatrix();
      hip.set(side * HIP[0], HIP[1], HIP[2]).applyMatrix4(torso.matrix); ankle.set(...ANKLES[k]!).applyMatrix4(foot.matrix); pole.set(side * .55 + sin(at[3]!) * .8, .1, 1);
      to.copy(ankle); bent(knee, hip, ankle, THIGH, SHIN, pole); foot.position.add(ankle).sub(to); front.set(sin(at[3]!) * .4, 0, 1); lay(thigh, hip, knee, front); lay(shin, knee, ankle, front);
    });
  });
};
