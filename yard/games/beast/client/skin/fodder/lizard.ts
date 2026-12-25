import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { cloth, hard, lit, loft } from '../man.ts';
import { Puppet, type Hangs } from './puppet.ts';
import { cloudy, dice, hide, mixed, type Rib } from './timber.ts';

// SCP-1779 (2026-12-24): a long low lizard that eats coins and nothing else. Its skin is bare and smooth, the dull green of
// old copper, rubbed bright where it drags; it wears a collar of coins, laid over each other like scales, sits on a heap of
// them, and what it ate shines through the skin of its belly, which is as round as that was much. Three in a room are three sizes. Its back is one curve that is laid anew
// every frame, so it curls round its heap, stretches in a bite and runs like a lizard.
const { sin, cos, abs, max, min, sqrt, floor, exp, PI } = Math;
const BACK = PI / 2;

/** How long its back is from its neck to the end of its tail, and in how many bones. */
const LONG = 86, SPINE = 17;
/** Its feet by where their joints are along its back: how far, how wide, how far down, and how long its two bones are. */
const LEGS = [[11.5, 6.8, 2, 7.8, 7.8], [36, 5.8, 1.6, 8.8, 8.4]] as const;
const BODY: readonly Rib[] = [[-4, .6, 2.8, 3, 4], [-2, .5, 4.8, 4.6, 6], [1.5, .3, 5.6, 5.8, 7], [5, .2, 6, 6.6, 7.3], [10, 0, 6.8, 7.8, 8.4], [16, -.2, 7.2, 8.6, 9.6], [24, -.3, 7.2, 8.9, 10.2], [32, -.1, 6.6, 7.8, 9], [39, 0, 5.6, 6.2, 6.8], [46, 0, 4.7, 4.7, 5], [57, 0, 3.6, 3.5, 3.7], [70, 0, 2.3, 2.3, 2.3], [81, 0, 1.1, 1.1, 1.1], [LONG, 0, .2, .2, .2]];

type Bead = Point;
/** Its back in each way it lies, at 0, 7, 16, 28, 40, 54, 70 and 86 along it: x, up, and out toward us. */
type Back = readonly [Bead, Bead, Bead, Bead, Bead, Bead, Bead, Bead];
const LIES: Back = [[-15, 11.4, 4], [-9, 10.2, .4], [-.5, 9, -2.6], [11.4, 8.6, -3.8], [23, 7.2, -.8], [31, 4, 10], [23.6, 2.5, 23.4], [8.6, 1.2, 28]];
const GATHERS: Back = [[-15, 9.6, 4.5], [-8.4, 9.8, 2], [.2, 10.8, -.4], [11.8, 11.8, -2], [22.6, 9.8, 0], [30.4, 7.8, 10], [23, 5.4, 23], [8, 5.4, 28]];
const BITES: Back = [[-31, 10.4, 3], [-24, 10.2, 2], [-15, 10, .6], [-3, 9.6, -1], [9, 8.6, -1.4], [23, 8.4, 1.6], [38.6, 9.4, 4], [54, 11, 1]];
const CURLS: Back = [[-12, 6.6, 9], [-8.6, 7.4, 2.6], [-1, 7.4, -3], [11, 7, -4.6], [22, 6, .6], [25.6, 3.2, 13.6], [14.6, 2.4, 25], [-1.4, 2.4, 27.4]];
const GNAWS: Back = [[-19, 17.5, 5], [-14.4, 13, 2.6], [-6.6, 9, .4], [4.6, 7.8, -2], [16.4, 6.8, -1.6], [28, 4.2, 5.4], [32, 2, 20.6], [21, 1, 31.6]];
const RUNS: Back = [[-26, 8.4, 2], [-19, 8, 1.6], [-10, 7.4, 1], [2, 7.2, 0], [14, 7, 0], [28, 6, 0], [43.8, 5, 0], [59.6, 4.4, 0]];

const SKIN = coat(0xfffffe, -.12, .05), GUM = cloth(0x7d2f3c, .12), TONGUE = cloth(0x39528f, .16), TOOTH = coat(0xe6c98a, .6, .2), CLAW = hard(0x3b3a34, .45), HORN = hard(0x15130f, .5);
// Coins shine by themselves a little: as bare metal they took the dark of the room, and were read as pebbles and feathers (2026-12-24).
type Metal = { readonly face: number; readonly deep: number };
const GOLD: Metal = { face: coat(0xffca38, .12, .58), deep: coat(0xb87410, .1, .26) }, SILVER: Metal = { face: coat(0xeef2f2, .12, .48), deep: coat(0x8896a0, .1, .2) }, PENNY: Metal = { face: coat(0xf6955a, .12, .48), deep: coat(0xa04e1e, .1, .2) };
/** What each one's collar is mostly of. */
const COLLARS = [GOLD, PENNY, SILVER] as const;
/** Each one's copper, the fresh metal under it, and how big it is. */
const COPPERS = [[0x76804f, 0xa8683a, 1], [0x6f8268, 0x9c6844, .84], [0x8f8a4c, 0xb0743c, .68]] as const;
const HEAP: Point = [-27, 0, 18];

/** A coin lying flat, its rim raised on both sides, and what is struck on its faces: a ring and a bar. */
const coin = (r: number, thick = r * .13): THREE.BufferGeometry => new THREE.LatheGeometry(([[.001, thick * .5], [r * .72, thick * .5], [r * .78, thick], [r * .97, thick], [r, 0], [r * .97, -thick], [r * .78, -thick], [r * .72, -thick * .5], [.001, -thick * .5]] as const).map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 16);
const struck = (r: number, thick = r * .13): readonly THREE.BufferGeometry[] => [new THREE.TorusGeometry(r * .56, r * .055, 4, 18).rotateX(BACK).scale(1, thick * 18 / r, 1), new THREE.BoxGeometry(r * .24, thick * 1.9, r * .66)];

export const lizard: Build = kit => {
  kit.turn(.16);
  const who = kit.who % 3, [copper, metal, size] = COPPERS[who]!, p = new Puppet(kit), it = p.bone();
  const spine = Array.from({ length: SPINE }, (_, k) => p.bone([k * LONG / (SPINE - 1), 0, 0], it)), head = p.bone([-1, .6, 0], spine[0]!), jaw = p.bone([-.6, -1.6, 0], head), cheeks = sides.map(side => p.bone([-4.6, -.8, side * 5.2], head)), brows = sides.map(side => p.bone([-6.6, 4.5, side * 5], head)), tongue = p.bone([-8, .7, 0], jaw);
  // The ruff, in sectors round its neck: each can stand up or lie flat.
  const SECTORS = 13, WIDEST = 2.35, round_ = (k: number): number => ((k + .5) / SECTORS * 2 - 1) * WIDEST, ruff = Array.from({ length: SECTORS }, (_, k) => { const a = round_(k); return p.bone([-3.4 + 1.2 * cos(a), .2 + 5.3 * cos(a), 6.6 * sin(a)], spine[1]!, [a, 0, 0]); });
  const legs = LEGS.flatMap(([along, wide, low, one, two], front) => sides.map(side => ({ along, wide, low, one, two, front: front === 0, side, upper: p.bone([0, 0, 0], it), lower: p.bone([0, 0, 0], it), paw: p.bone([0, 0, 0], it) })));
  // What it has eaten: under the skin of its belly, a few more for each meal; and its heap, a coin that it spits, and those it loses.
  const lumps = [0, 1, 2, 3].map(n => [4, 5, 6].map(k => p.bone([0, 0, 0], spine[k]!, [0, 0, 0]))), heap = p.bone(HEAP, it), loose = Array.from({ length: 7 }, () => p.bone([0, 0, 0], it));

  p.skin(`lizard ${who}`, put => {
    const roll = dice(31 + who), skin = mixed(copper, metal), dark = mixed(copper, 0x2c3420), pale = mixed(copper, 0x9fc0a0);
    /** Its skin at a place: cloudy green, dark down its back, bare metal where it rubs. */
    const hues = (rubs: number, back: number, x: number, y: number, z: number): readonly [number, number, number] => {
      const c = cloudy(x * .42, y * .7, z * .7), f = cloudy(x * 1.5 + 4, y * 1.7, z * 1.7), g = cloudy(x * 3.3, y * 3.6 + 2, z * 3.6), a = skin(rubs + .3 * c + .2 * f, 1 + .16 * g), b = dark(.8 * back + .34 * c + .14 * f, 1), w = pale(1, 1), k = min(1, max(0, rubs * 1.5 + .25 * f)), l = max(0, min(.62, 1.6 * (f - .45) + .6 * max(0, c))) * (1 - back);
      return [0, 1, 2].map(i => ((a[i]! * k + b[i]! * (1 - k)) * (1 - l) + w[i]! * l) * (1 + .1 * g)) as unknown as readonly [number, number, number];
    };
    const at = (x: number): Hangs => { const u = min(SPINE - 1.001, max(0, x / LONG * (SPINE - 1))), k = floor(u); return [[spine[k]!, 1 - (u - k)], [spine[k + 1]!, u - k]]; };
    put.soft(SKIN, hide(BODY, 118, 40, (a, x) => .16 * exp(-((sin(x * .62) / .3) ** 2)) * max(0, -cos(a) + .2) * (x > 8 && x < 40 ? 1 : 0) + .13 * sin(x * 2.9 + .5 * sin(a * 2)) * (exp(-(((x - 3) / 4) ** 2)) + .6 * exp(-(((x - 38) / 4) ** 2))) - .3 * exp(-(((x - 11.5) / 2) ** 2)) * max(0, -cos(a))), (x) => at(x), (x, y, z, _nx, ny) => hues(max(0, -ny) ** 2 * (x < 44 ? .85 : .4) + max(0, x - 74) * .03, max(0, ny) ** 2 + (abs(sin(x * .36 + .6 * sin(z))) < .3 && ny > .1 ? .5 : 0), x, y, z));
    // Its head: a flat skull, a heavy jaw, a wide mouth.
    put.rigid(head, SKIN, hide([[6.4, .4, .4, .4, .4], [5.6, .5, 3, 2.4, 3.4], [3.2, .8, 5, 3.4, 5.8], [0, 1.2, 5.6, 3, 7.1], [-4, 1.4, 5.3, 2.2, 7.5], [-7.8, 1.1, 4.3, 1.9, 6.9], [-11.6, .7, 3.5, 1.7, 6], [-15, .4, 2.8, 1.5, 4.7], [-17.2, 0, 1.6, 1, 2.8], [-17.8, -.2, .5, .4, .9]], 40, 38, (a, x) => .5 * exp(-(((x + 13.4) / 1.5) ** 2)) * exp(-(((abs(a > PI ? a - 2 * PI : a) - .5) / .3) ** 2)) + .14 * sin(x * 2.6 + sin(a * 3)) * exp(-(((x + 12) / 3) ** 2)) * max(0, cos(a)) + .12 * sin(x * 2.4 + a) * exp(-(((x - 2) / 3) ** 2))), [0, 0, 0], (x, y, z, _nx, ny) => hues(.5 * exp(-(((x + 17.4) / 1.8) ** 2)) + (ny < -.4 ? .4 : 0), max(0, ny) ** 3 * .8, x + 40, y, z));
    put.rigid(jaw, SKIN, hide([[6, -.2, .4, .4, .4], [5.2, -.3, 1.8, 2.6, 3.4], [2.8, -.5, 2.6, 4.4, 6.2], [0, -.7, 2, 5.4, 7.8], [-4, -.9, 1.5, 5.4, 8.2], [-8, -.8, 1.3, 4.4, 7.5], [-12, -.4, 1.1, 3.1, 6.2], [-15, -.1, .9, 1.9, 4.4], [-16.8, .1, .5, .7, 2.2]], 38, 36, (a, x) => .16 * sin(x * 2.1 + .7 * cos(a)) * max(0, -cos(a)) * (x > -8 ? 1 : .3)), [0, 0, 0], (x, y, z, _nx, ny) => (ny > .72 && abs(z) < 5.4 && x < 1 ? [.2, .05, .05] : hues(max(0, -ny) ** 1.5 * .9, .1, x + 60, y, z)));
    cheeks.forEach((b, k) => put.rigid(b, SKIN, new THREE.SphereGeometry(1, 22, 14).scale(4.8, 3.9, 3.2), [0, -.4, sides[k]! * -.6], (x, y, z, _nx, ny) => hues(.35 + .3 * max(0, -ny), 0, x + 70, y, z)));
    brows.forEach((b, k) => put.rigid(b, SKIN, new THREE.SphereGeometry(1, 18, 10).scale(3.2, 1.15, 1.7), [0, 0, 0], (x, y, z) => hues(.1, .45, x + 80, y, z + k)));
    put.rigid(head, GUM, hide([[-1, -.5, .3, .8, 5.4], [-6, -.5, .3, .8, 5.8], [-11.6, -.5, .3, .6, 4.4], [-14.6, -.5, .2, .2, 2]], 12, 16), [0, 0, 0]);
    for (const side of sides) for (let k = 0; k < 9; k++) { const u = k / 8, x = -3 - 12.6 * u, z = side * (6.6 - .5 * u - 3 * u ** 4); put.rigid(head, TOOTH, new THREE.ConeGeometry(.42, 1.3, 6).rotateX(PI), [x, -1.5 + .1 * u, z * .93]); put.rigid(jaw, TOOTH, new THREE.ConeGeometry(.38, 1.1, 6), [x + .3, 1.2, z * .9]); }
    for (const side of sides) { put.rigid(head, HORN, new THREE.SphereGeometry(.42, 8, 6), [-16.1, 1.6, side * 2]); put.rigid(head, SKIN, new THREE.SphereGeometry(1, 16, 10).scale(3, 2.6, 1.5), [-6.6, 3.6, side * 5], (_x, y) => dark(.5 - .3 * y)); }
    put.rigid(tongue, TONGUE, hide([[2, 0, .5, .5, 2], [-4, 0, .45, .45, 1.9], [-7.4, .1, .3, .3, 1.2], [-9, .3, .1, .1, .4]], 12, 12), [0, 0, 0]);
    // Its collar: three rows of coins round its neck, large enough to be told for coins across a room, laid over each other like scales.
    const minted = (b: THREE.Bone, m: Metal, r: number, turns: (g: THREE.BufferGeometry) => THREE.BufferGeometry, at: Point, light = 1): void => { put.rigid(b, m.face, turns(coin(r)), at, () => light); const [disc, bar] = struck(r); put.rigid(b, m.deep, turns(disc!), at, () => light); put.rigid(b, m.deep, turns(bar!), at, () => light); };
    ruff.forEach((b, k) => { for (let row = 0; row < 3; row++) { if ((k + row) % 2 !== 0) continue; const m = (k * 3 + row * 5) % 7 === 0 ? GOLD : COLLARS[who]!, lean = .3 - .05 * row + .06 * roll(); minted(b, m, 3.9 + .2 * roll(), g => g.rotateZ(lean).rotateX(.1 * (roll() - .5)), [1.6 + row * 3.3, 1.5 + row * .8, 0], .9 + .16 * roll()); } });
    // Its legs: short, and thick at the shoulder; four toes to a foot.
    for (const { front, upper, lower, paw, one, two, side } of legs) {
      const limb = (rings: readonly (readonly [number, number])[]): THREE.BufferGeometry => { const [top, end] = [rings[0]!, rings.at(-1)!], round = (at: number, r: number, way: 1 | -1): readonly (readonly [number, number, number])[] => [[.5, .87], [.85, .53], [1, .03]].map(([u, v]) => [at + way * u! * r, v! * r, v! * r] as const); return loft([...[...round(top[0], top[1], 1)].reverse(), ...rings.map(([y, r]) => [y, r, r * 1.04] as const), ...round(end[0], end[1], -1)], { round: 16, steps: 2, shade: () => 1 }); };
      put.rigid(upper, SKIN, limb(front ? [[0, 3.5], [-one * .5, 3.2], [-one, 2.55]] : [[0, 4.4], [-one * .5, 3.8], [-one, 2.8]]), [0, 0, 0], (x, y, z, nx) => hues(.12, .25 + .2 * nx, x, y + 9, z));
      put.rigid(lower, SKIN, limb([[0, front ? 2.42 : 2.66], [-two * .5, 2.35], [-two, 1.9]]), [0, 0, 0], (x, y, z) => hues(.2 + max(0, -y - 4) * .1, .1, x, y + 20, z));
      put.rigid(paw, SKIN, hide([[2, .1, 1.1, .9, 1.7], [0, .2, 1.5, 1, 2.4], [-2.2, .1, 1.2, .9, 2.6], [-3.4, 0, .7, .7, 1.8]], 12, 16), [0, 0, 0], (x, y, z) => hues(.5, 0, x, y, z));
      for (let k = 0; k < 4; k++) { const yaw = (k - 1.5) * .42 + side * .12, l = 3.4 + (k === 1 || k === 2 ? .8 : 0); put.rigid(paw, SKIN, hide([[0, 0, .8, .7, .8], [-l * .6, .1, .8, .6, .75], [-l, 0, .6, .5, .6]], 8, 10).rotateY(-yaw), [-2.2, 0, (k - 1.5) * 1], (x, y, z) => hues(.55, 0, x, y, z)); put.rigid(paw, CLAW, new THREE.ConeGeometry(.42, 2.2, 7).rotateZ(BACK + .35).translate(-l - .8, -.1, 0).rotateY(-yaw), [-2.2, 0, (k - 1.5) * 1]); }
    }
    // Coins under its skin, which show by their edges.
    const under = (x: number, a: number): readonly [THREE.Vector3, THREE.Vector3] => { let i = 0; while (BODY[i + 1]![0] < x) i++; const u = (x - BODY[i]![0]) / (BODY[i + 1]![0] - BODY[i]![0]), of = (k: 1 | 2 | 3 | 4): number => BODY[i]![k] + (BODY[i + 1]![k] - BODY[i]![k]) * u, c = cos(a), h = c > 0 ? of(2) : of(3), w = of(4); return [new THREE.Vector3(0, of(1) + c * h, sin(a) * w), new THREE.Vector3(0, c / h, sin(a) / w).normalize()]; };
    const lump = (r: number): THREE.BufferGeometry => new THREE.LatheGeometry(([[r * 1.5, -.5], [r * 1.24, -.08], [r * 1.06, .34], [r * .95, .55], [r * .82, .6], [r * .5, .66], [.001, .7]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 14);
    lumps.forEach((row, n) => row.forEach((b, j) => { for (const side of sides) for (let k = 0; k < (n === 0 ? 1 : 2); k++) { const along = (j + 4) * LONG / (SPINE - 1), dx = [-.4, 1.2, -.6, 2][n]! + k * 2.6 * (n % 2 ? 1 : -.6), a = side * (n === 0 ? 1.9 + .2 * j : [0, 2.4, 1.95, 2.2][n]! - k * .34 + .1 * j), [at_, out] = under(along + dx, a), g = lump(1.45 + .4 * roll()).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out)); put.rigid(b, GOLD.face, g, [dx + at_.x, at_.y, at_.z], (_x, _y, _z, nx, ny, nz) => .5 + .5 * max(0, nx * out.x + ny * out.y + nz * out.z)); } }));
    // Its heap: coins that lie flat, three small stacks of them, and those that lean on these with their faces to us.
    const metals = [GOLD, GOLD, GOLD, SILVER, GOLD, PENNY] as const, any = (): Metal => metals[floor(roll() * 6)]!;
    for (let k = 0; k < 20; k++) { const r = 14 * sqrt(roll()), a = roll() * 2 * PI, lean = (roll() - .5) * .22; minted(heap, any(), 2.9 + .4 * roll(), g => g.rotateX(lean), [r * cos(a), .5 + .5 * roll(), r * .6 * sin(a)], .8 + .25 * roll()); }
    for (const [x, z, high] of [[-3, -1, 6], [4.4, -2.4, 4], [-9.4, .6, 3]] as const) for (let k = 0; k < high; k++) minted(heap, k % 4 === 3 ? SILVER : GOLD, 3, g => g, [x + .5 * (roll() - .5), 1 + k * .92, z + .5 * (roll() - .5)], .84 + .2 * roll());
    for (const [x, y, z, lean, side_] of [[.6, 3.6, 4, 1.15, .3], [-6.6, 3, 4.6, 1.05, -.35], [7.8, 2.9, 2.6, 1.2, -.2], [-12, 2.6, 3.6, 1.1, .4], [3.6, 2.4, 7.4, .9, .1]] as const) minted(heap, any(), 3.2, g => g.rotateX(lean).rotateZ(side_), [x, y, z], 1.05);
    loose.forEach((b, k) => minted(b, metals[k % 6]!, 2.9, g => g, [0, 0, 0], 1.05));
    // As high as the largest of them lifts its head, so that each is its own size.
    put.rigid(p.root, SKIN, new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 26, 0, 0, 0, 0], 3)).setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)));
  });

  it.scale.setScalar(size);

  // Its eyes: a ring of gold round a dark one, and a lid.
  const open = kit.joint(head as unknown as Piece), shut = kit.joint(head as unknown as Piece), IRIS = lit(0xffc94a, .7), LID = cloth(copper, .05);
  for (const side of sides) { open.ball(IRIS, -7, 3.7, side * 6, 2.15, 2, 1.35); open.ball(HORN, -7.5, 3.7, side * 7, .7, 1.55, .6); open.ball(lit(0xffffff, 1), -8, 4.5, side * 7.45, .4); shut.ball(LID, -7, 3.6, side * 5.9, 2.4, 2.1, 1.4); kit.line(shut, HORN, [-7, 3, side * 7.3], 3.2, .22); }
  kit.lids(open, shut); kit.face(head as unknown as Piece, 1.1);

  const beads: [number, number, number][] = LIES.map(b => [...b]), last = beads.length - 1, ALONG = [0, 7, 16, 28, 40, 54, 70, LONG];
  /** Where its back is at a place along it. */
  const on = (s: number, to: THREE.Vector3): THREE.Vector3 => { let i = 0; while (i < last - 1 && s > ALONG[i + 1]!) i++; const u = min(1, (s - ALONG[i]!) / (ALONG[i + 1]! - ALONG[i]!)), a = beads[max(0, i - 1)]!, b = beads[i]!, c = beads[i + 1]!, d = beads[min(last, i + 2)]!, way = (k: 0 | 1 | 2): number => b[k] + .5 * u * (c[k] - a[k] + u * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + u * (3 * (b[k] - c[k]) + d[k] - a[k]))); return to.set(way(0), way(1), way(2)); };
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3(), S = new THREE.Vector3(), m = new THREE.Matrix4(), hip = new THREE.Vector3(), toe = new THREE.Vector3(), way = new THREE.Vector3(), knee = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const frame = (s: number): void => { on(max(0, s - 1.5), Q); on(min(LONG, s + 1.5), T).sub(Q).normalize(); U.set(0, 1, 0).addScaledVector(T, -T.y).normalize(); S.crossVectors(T, U); on(s, P); };
  const lies = (bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3): void => { U.copy(from).sub(to).normalize(); S.set(0, 0, 1).addScaledVector(U, -U.z).normalize(); T.crossVectors(U, S); bone.position.copy(from); bone.quaternion.setFromRotationMatrix(m.makeBasis(T, U, S)); };
  const pace = [1, 1.16, 1.37][who]!, late = [0, 1.9, 3.3][who]!, mouth = new THREE.Vector3();
  let last_ = 0, was = 0, rises = false, before = 0, since = -9, spat = 0, dropped = -9, fat = 0;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, across, own } = kit.mood, still = time === 0, dt = max(0, min(.05, time - last_)); last_ = time;
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), inside = max(down, penned) > .3, ready = min(1, kit.stands('braced', time) + kit.stands('braced_2', time) + kit.stands('braced_3', time)), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, abs(flees)), fright = min(1, max(0, eyes - 1) * 2.2);
    const bites = max(0, attack), coughs = own * down, eats = own * (1 - down), does = max(bites, coughs), at = time * pace + late, breath = still ? 0 : sin(at * 1.5);
    if (does > before + .002) rises = true; else if (does < before - .002) rises = false; before = does;
    if (hit > .05 && was <= .05 && !still) { since = time; spat++; } was = hit;
    const fed = ([1, 2, 3] as const).reduce((n, k) => n + kit.wears(`fed_${k}`, time), 0), full = fed * (1 - ease(down, .5, 1)); fat = still ? full : fat + (full - fat) * min(1, dt * 6);
    const gnaws = penned * (1 - down) * (1 - sleeps) * (1 - coughs), curls = max(sleeps, down * (1 - coughs)), calm = (1 - ready) * (1 - bites) * (1 - runs) * (1 - curls) * (1 - gnaws) * (1 - eats) * (1 - fright) * (1 - hit);

    // It counts: its nose goes from coin to coin, and now and then it looks up at him.
    const round = still ? 1.2 : at % 6.4, counts = calm * trip(round, 0, .5, 4, 4.6), tap = still ? 0 : counts * abs(sin(round * 4.4)) ** 3, spot = floor(round * 1.4) * 2.4;
    const stride = time * 26 * (1.2 - .2 * size), wags = runs * .5 + .1 * calm;
    for (let i = 0; i <= last; i++) for (let k = 0; k < 3; k++) {
      let v = LIES[i]![k]!; const to = (b: Back, share: number): void => { v += (b[i]![k]! - v) * share; };
      to(GATHERS, ready); to(BITES, bites); to(GNAWS, max(gnaws, coughs)); to(CURLS, curls); to(RUNS, min(1, runs * 1.2));
      beads[i]![k] = v;
    }
    // Between two ways to lie its back would fold up: every stretch of it stays as long as it is.
    for (const way_ of [1, -1]) for (let i = 3, n = way_ > 0 ? last : 0; i !== n; i += way_) { const a = beads[i]!, b = beads[i + way_]!, before_ = beads[i - way_]!, l = abs(ALONG[i + way_]! - ALONG[i]!) * .985; let [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const far = Math.hypot(x, y, z), k = max(0, 1 - far / l) * .8; [x, y, z] = [x + (a[0] - before_[0]) * k, y + (a[1] - before_[1]) * k, z + (a[2] - before_[2]) * k]; const f = l / (Math.hypot(x, y, z) || 1); b[0] = a[0] + x * f; b[1] = max(.6, a[1] + y * f); b[2] = a[2] + z * f; }
    const sag = 1.05 * fat * (1 - runs * .5);
    beads.forEach((b, i) => {
      const s = ALONG[i]!, tail = max(0, (s - 36) / 50), trunk = exp(-(((s - 22) / 16) ** 2));
      b[1] += (.35 * breath - 1.2 * fright * (1 - runs)) * trunk + sag * trunk * .8 + 5 * hit * (1 - tail) + (still ? 0 : .5 * hit * sin(time * 90 + i));
      b[2] += 6.5 * wags * sin(stride - s * .085) * (.25 + tail) * (still ? 0 : 1) + ready * (still ? 0 : 1) * 7 * tail * sin(at * 2.6) ** 3 + shoves * 2 * (1 - tail);
      b[0] += 7 * hit * (1 - .4 * tail) + 1.2 * fright * (1 - runs) * (still ? 0 : sin(time * 40 + i)) * .3 - 5 * shoves * (1 - tail) - 2 * eats * (1 - tail) + 2.6 * counts * (i === 0 ? -1.6 : i === 1 ? -.7 : 0);
      if (i < 2) { b[1] += (i === 0 ? 1 : .4) * (3.4 * eats - 2.8 * counts + 2 * coughs * (rises ? 1 : -1.4)); b[2] += (i === 0 ? 3.4 : 1.2) * counts; }
      if (tail > .2) b[1] += 2.4 * ready * tail * max(0, still ? 0 : sin(at * 2.6 + 1));
    });

    // Fatter with every meal, and it wobbles and jingles as one goes down (audio/fry.ts has the jingle).
    const jiggles = still ? 0 : .05 * fat * (max(eats, .4 * hit, .3 * runs) * sin(time * 27));
    spine.forEach((bone, k) => {
      frame(k * LONG / (SPINE - 1)); bone.position.copy(P); bone.quaternion.setFromRotationMatrix(m.makeBasis(T, U, S));
      const belly = exp(-(((k * LONG / (SPINE - 1) - 23) / 11) ** 2)), chews = k < 3 ? .16 * max(0, eats < .9 ? sin(time * 16 - k * 1.6) : 0) * (eats > .1 ? 1 : 0) : 0;
      bone.scale.set(1, 1 + belly * (.21 * fat + .02 * breath + jiggles) + chews, 1 + belly * (.3 * fat + .03 * breath - jiggles) + chews);
    });
    // What it ate shows on its flanks, more for each meal.
    lumps.forEach((row, n) => row.forEach(b => b.scale.setScalar(max(.0001, min(1, fat - n + 1)))));

    // Its head: over its heap, at him, at a bar, up for what comes flying, or on the end of its tail.
    const looks = calm * (1 - counts) * (still ? 0 : .3 * sin(at * .9)), nods = still ? 0 : sin(time * 15);
    const pitch = -.08 + .62 * counts + .26 * tap + .12 * ready - .5 * eats * (eats > .75 ? 1 : .4) - .28 * bites - .35 * gnaws + .1 * gnaws * nods + .5 * curls + .3 * hit - .5 * coughs * (rises ? 1 : -1.3) - .1 * runs, turn_ = looks + .5 * counts + .24 * sin(spot) * counts + .55 * curls + .2 * gnaws, roll_ = .3 * gnaws * sin(time * 7.5) + .3 * sin(time * 60) * hit * (still ? 0 : 1);
    // Up is less of it here: what looks toward -x nods by its own z.
    frame(0); q.setFromRotationMatrix(m.makeBasis(T, U, S)).invert(); head.quaternion.copy(q).multiply(way_.setFromEuler(e.set(roll_, turn_, pitch, 'YZX')));
    const chew = eats > .1 && eats < .75 ? .22 + .22 * sin(time * 17) : 0, wide = bites > 0 ? (rises ? .95 * trip(bites, .05, .5, .8, 1) : .06) : 0;
    jaw.rotation.z = -.09 + .07 * ready + wide + .85 * ease(eats, .5, .95) + chew + .3 * gnaws * (.5 + .5 * nods) + 1 * coughs * (rises ? .5 : 1) + .5 * trip(hit, .1, .5, .6, 1) + .12 * fright + .05 * runs;
    const flicks = calm * (still ? 0 : max(trip(round, 4.8, 4.9, 5, 5.12), trip(round, 5.2, 5.3, 5.4, 5.5))) + .7 * ease(eats, .6, 1) + coughs * .5; tongue.scale.set(max(.02, flicks * (1 - .5 * max(eats, coughs))), flicks > .03 ? 1 : .0001, 1.1); tongue.rotation.z = .4 * sin(time * 38) * flicks * (1 - eats) - .16 * eats;
    const flare = max(-.03, .14 + .5 * ready + .5 * bites - .3 * max(fright, runs) + .34 * hit + .4 * coughs - .12 * curls + .25 * eats + .04 * breath + .09 * fat);
    ruff.forEach((b, k) => { b.rotation.z = flare * .3 * (.8 + .3 * abs(cos(k * 1.9))) + (still ? 0 : .06 * sin(at * 2 + k)); });

    // Its feet go where its back goes.
    legs.forEach(({ along, wide: w, low, one, two, front, side, upper, lower, paw }, k) => {
      frame(along); hip.copy(P).addScaledVector(U, -low).addScaledVector(S, side * w * (1 + .17 * fat));
      const phase = stride * 1 + (k === 0 || k === 3 ? 0 : PI), swing = sin(phase) * runs, lifts = max(0, cos(phase)) * runs, walk = still ? 0 : sin(across * 40 + (k === 0 || k === 3 ? 0 : PI));
      way.set(T.x, 0, T.z).normalize(); knee.set(-way.z, 0, way.x);
      const reach = (front ? -4 : 1 - 7 * curls) - 9 * swing - (front ? 6 * bites : -5 * bites) - 1.5 * ready * (front ? 1 : -1) + (abs(across) > .02 ? 3 * walk : 0);
      toe.set(P.x, 1.1 + 4.5 * lifts + (front && gnaws > 0 ? 9 * gnaws * (side < 0 ? .7 : 1) : 0) + 6 * hit, P.z).addScaledVector(way, reach).addScaledVector(knee, side * (w + 5.4 - 1.6 * runs));
      way.copy(toe).sub(hip); const far = way.length(), l = min(far, (one + two) * .99); way.divideScalar(far || 1); toe.copy(hip).addScaledVector(way, l);
      const a = (one * one - two * two + l * l) / (2 * l), h = sqrt(max(0, one * one - a * a)); Q.set(0, 1 - .9 * curls, 0).addScaledVector(knee, side * .9).addScaledVector(T, front ? .5 : -.4); knee.copy(Q).addScaledVector(way, -Q.dot(way)).normalize().multiplyScalar(h).addScaledVector(way, a).add(hip);
      for (const bone of [upper, lower, paw]) bone.scale.setScalar(k === 2 ? 1 - .5 * curls : 1);
      lies(upper, hip, knee); lies(lower, knee, toe); paw.position.copy(toe); frame(along); paw.rotation.set(0, Math.atan2(-T.z, T.x) - side * .35, -.5 * lifts + .5 * max(0, swing) - (front ? .9 * gnaws : 0));
    });

    cheeks.forEach((b, k) => { const stuffed = max(chew > 0 ? .75 + .25 * sin(time * 17 + k * PI) : 0, .4 * ease(eats, .6, 1), .5 * coughs * (rises ? 1 : .2), .16 * fat * (1 - runs)); b.scale.setScalar((.72 + .5 * stuffed) * (1 - .45 * ease(eats, .6, 1)) * (1 - .4 * wide)); });
    brows.forEach((b, k) => { b.rotation.x = 0; b.rotation.z = .26 + .26 * ready + .26 * bites - .5 * max(fright, hit) - .2 * curls; b.position.y = 4.5 - .3 * ready + .2 * max(fright, hit); b.rotation.y = sides[k]! * -.16; });
    // The heap lies there while it does. It runs without it; and what it ate it has out of it behind the door, more than it had.
    const has = (1 - ease(runs, .05, .4)) * (1 - ease(bites, .02, .25)) * (inside ? ease(down, .4, 1) * (fed > 0 || coughs > .2 ? 1.15 : .8) * ((rises && coughs > .02) ? ease(coughs, .7, 1) : 1) : 1);
    heap.scale.setScalar(max(.0001, has)); heap.position.set(HEAP[0] + 9 * down + 12 * sleeps, HEAP[1] + (still ? 0 : 1.6 * hit * abs(sin(time * 34))), HEAP[2] - 1 * down); heap.rotation.y = .3 * ready * (still ? 0 : sin(at * 2.6 + .6));
    // One it spits as it is struck, small change it loses as it runs, and all of it as a door shuts.
    head.updateWorldMatrix(true, false); mouth.set(-15, -1, 0).applyMatrix4(head.matrixWorld); it.worldToLocal(mouth);
    if (runs > .2 && dropped < 0) dropped = time; if (runs <= .02) dropped = -9;
    loose.forEach((b, k) => {
      const t = time - since; b.scale.setScalar(.0001); if (still) return;
      if (k === 0 && t < .8 && spat > 0) { b.position.set(mouth.x - 26 * t, max(1, mouth.y + 34 * t - 90 * t * t), mouth.z + 14 * t); b.rotation.set(19 * t, 3 * t, 13 * t); b.scale.setScalar(1); }
      else if (coughs > .1 && !rises) { const u = (1 - coughs) * 1.1 + k * .03; b.position.set(mouth.x - (18 + 4 * k) * u, max(1, mouth.y + (16 + 5 * (k % 3)) * u - 60 * u * u), mouth.z + (k - 3) * 6 * u); b.rotation.set(9 * u + k, 0, 14 * u); b.scale.setScalar(1.1); }
      else if (runs > .2 && k > 0) { const u = ((time - dropped) * 2.6 + k / 6) % 1; b.position.set(4 + 60 * u, max(1, 6 + 16 * u - 40 * u * u), 6 * sin(k * 2.2)); b.rotation.set(12 * u + k, 0, 9 * u); b.scale.setScalar(.8 * min(1, (1 - u) * 5)); }
    });
    // Seen a little from above, so that one sees round what it curls.
    p.root.rotation.x = .2; p.root.position.y = 5.7 * size; p.root.rotation.y = (still ? 0 : .04 * sin(time * 1.7)) + 2.6 * ease(max(0, -flees), .1, .9);
  });
};
const way_ = new THREE.Quaternion();
