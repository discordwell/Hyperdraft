import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { trip } from '../foe-pose.ts';
import { type Hangs, type V3, clamp, dice, eases, frameOn, keeps, lay, mix, shaped, step, ticks } from './flesh.ts';
import { room } from '../fodder/coats.ts';
import { FIFTH, FINGERS, type Girth, bones, corner, fingerAt, hand, limb, opening } from './five.ts';

// “a spider entity appearing at the beginning of each turn” (2026-12-21). A piece of SCP-3125 (2026-12-24, asked for so: “I
// would like more of the enemies to be SCPs”, grown up as its painting has it): man-high, a black body with five sides and a red
// opening with five sides in it, and out of each side a leg of four long bones that ends in a hand. Three or four hands are on
// the floor at any time, one feels ahead for him. It is quick and then quite still; and now and then a piece of two of its legs
// jumps aside, as in a bad picture. No two in the room do the same at the same time.
const { sin, cos, abs, max, min, PI } = Math;
const UP = new THREE.Vector3(0, 1, 0);

/** Its four bones to a leg: how long each is, and where they meet. */
const LONG = [10, 28.5, 30, 21] as const, MEET = [10, 38.5, 68.5] as const, WHOLE = 89.5;
const GIRTHS: readonly Girth[] = [[0, 2.5, 2.5], [4, 2.0, 2.1], [7.6, 2.35, 2.35], [10, 2.62, 2.55], [13, 2.2, 2.2], [18, 1.68, 1.8], [26, 1.45, 1.6], [32, 1.66, 1.7], [35.6, 2.2, 2.0], [38.5, 2.55, 2.25], [41.6, 2.2, 2.0], [46, 1.55, 1.64], [55, 1.32, 1.46], [62, 1.48, 1.52], [65.6, 1.95, 1.8], [68.5, 2.22, 2.0], [71.6, 1.8, 1.72], [76, 1.3, 1.38], [83, 1.24, 1.28], [87.5, 1.45, 1.35], [89.5, 1.55, 1.4]];
/** The piece of its shin that jumps aside. */
const SLIPS = [50.5, 57.5] as const;
/** How large its hands are. */
const HAND = 1.3;
/** The bones of one leg by their places in it: its four, one halfway round each bend, the piece that slips, its hand, and two to a finger. */
const OF = { coxa: 0, thigh: 1, shin: 2, foot: 3, bend: 4, slip: 8, hand: 9, finger: 10, all: 20 } as const;

/** What a point of a leg hangs on, by how far down it is. */
function legHangs(from: number): (down: number) => Hangs {
  const seg = [OF.coxa, OF.thigh, OF.shin, OF.foot];
  return down => {
    for (const [k, at] of [...MEET, WHOLE].entries()) {
      const near = 1 - step(0, 3.6, abs(down - at));
      if (near > 0) { const on = down < at ? seg[k]! : seg[k + 1] ?? OF.hand; return [[from + OF.bend + k, near], [from + on, 1 - near]]; }
    }
    const k = MEET.filter(at => down > at).length;
    return [[from + (k === 2 && down > SLIPS[0] && down < SLIPS[1] ? OF.slip : seg[k]!), 1]];
  };
}

/** Its body: a point at the back of its top, five corners round its middle, five round the opening that looks down at him. Its axis is +z here. */
const POINT: V3 = [1.6, 17, -8], BELT = 14.8, RIM = 10.4, FRONT = 9, BLACK: V3 = [.009, .0092, .011];
function bodyFaces(): V3[][] {
  const belt = Array.from({ length: 5 }, (_, k): V3 => { const [x, y] = corner(k, BELT * (1 + .06 * (dice(k, 9) - .5)), FIFTH / 2); return [x, y, -1.5 + 1.6 * (dice(k, 11) - .5)]; });
  const rim = Array.from({ length: 5 }, (_, k): V3 => { const [x, y] = corner(k, RIM); return [x, y, FRONT]; });
  return Array.from({ length: 5 }, (_, k) => { const j = (k + 4) % 5, n = (k + 1) % 5; return [[POINT, belt[k]!, belt[n]!], [rim[k]!, belt[k]!, belt[j]!], [rim[k]!, rim[n]!, belt[k]!]] as V3[][]; }).flat();
}

const shape = () => shaped('spider', cut => {
  // One leg, and the same again on the bones of the other four.
  limb(cut, WHOLE, GIRTHS, MEET, legHangs(1), { rows: 64, cols: 13, cuts: SLIPS });
  const wrist = cut.points;
  hand(cut, 1, 1 + OF.hand, 1 + OF.bend + 3, FINGERS.map((_, k) => [1 + OF.finger + 2 * k, 1 + OF.finger + 2 * k + 1]), { ring: 7, fine: 12, cols: 14, rows: 8 });
  cut.moved(wrist, new THREE.Matrix4().makeScale(HAND, HAND, HAND).setPosition(0, -WHOLE, 0));
  // Where a piece of it jumps aside the picture is torn: a black sliver from the one to the other, which is nowhere while it does not.
  for (const [n, at] of SLIPS.entries()) cut.sheet(10, 2, (u, v) => { const thin = .62 * sin(PI * u) ** .8 * (1 + .5 * sin(u * 9 + n * 2)); return [0, -at + (v - .5) * 2 * thin * step(0, .1, u) * step(1, .9, u), 2.0]; }, u => [[1 + OF.shin, 1 - mix(-2.4, 3.4, u)], [1 + OF.slip, mix(-2.4, 3.4, u)]], { tint: (_u, v) => (v === .5 ? .012 : .05), coat: [-.6, 0, -1], both: true }, false);
  const till = cut.points, corners = cut.index.length;
  for (let k = 1; k < 5; k++) cut.again(0, till, 0, corners, k * OF.all);
  // Its body: each face with a worn edge.
  for (const ring of bodyFaces()) {
    const mid: V3 = [0, 1, 2].map(i => ring.reduce((s, p) => s + p[i]!, 0) / ring.length) as unknown as V3, inner = ring.map((p): V3 => [mix(p[0], mid[0], .1), mix(p[1], mid[1], .1), mix(p[2], mid[2], .1)]);
    const a = new THREE.Vector3(...ring[0]!), n = new THREE.Vector3(...ring[1]!).sub(a).cross(new THREE.Vector3(...ring[2]!).sub(a)).dot(a) < 0 ? 1 : 0, way = <T>(r: T[]): T[] => (n ? [...r].reverse() : r);
    cut.faces([way(inner)], [[0, 1]], { tint: (_u, _v, p) => { const far = Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]) / 12, k = 1 + .9 * far; return [BLACK[0] * k, BLACK[1] * k, BLACK[2] * k]; }, coat: [0, .02, -.45], uv: [.3, .004, .002, .001] });
    ring.forEach((p, k) => { const j = (k + 1) % ring.length; cut.faces([way([p, ring[j]!, inner[j]!, inner[k]!])], [[0, 1]], { tint: () => [BLACK[0] * 6, BLACK[1] * 5.8, BLACK[2] * 5.4], coat: [0, .03, 0], uv: [.3, .004, .002, .001] }); });
  }
});

/** One way a leg stands: which way it goes out (0 at the lens, a quarter turn to the right), its three bends and its wrist by how far out and how high, how far its hand points down, how far its fingers are shut, and how far it stands on the floor. */
type Leg = readonly [way: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number, wx: number, wy: number, dips: number, shut: number, floor: number];
type Stands = readonly [Leg, Leg, Leg, Leg, Leg];
const D = PI / 180;
/** How far round from its foot each grows out of the body: the one at the lens comes from the right of the opening, and leaves it to be seen. */
const TWIST = [50 * D, 8 * D, -6 * D, 4 * D, -4 * D] as const;
/** How high its middle is as it stands, and where a leg grows out of it. */
const HIGH = 76, OUT = 7;
/** The one at the lens, at the right, behind it, at the left behind, and the one that is up, at him. */
const RESTS: Stands = [
  [-14 * D, 10, 86, 21, 60, 31, 32, 38, 12, 1.06, 0, 1],
  [66 * D, 14, 83, 33, 63, 35, 33, 43, 12, 1.00, 0, 1],
  [140 * D, 11, 85, 24, 60, 30, 32, 40, 12, 1.04, 0, 1],
  [214 * D, 12, 85, 27, 61, 33, 32, 42, 12, 1.04, 0, 1],
  [281 * D, 14, 73, 32, 97, 53, 78, 62, 61, .28, .05, 0],
];
/** Drawn back, all of it over its hands. */
const WINDS: Stands = [
  [-14 * D, 11, 77, 25, 55, 33, 29, 38, 12, 1.06, 0, 1], [66 * D, 14, 76, 34, 60, 37, 31, 43, 12, 1.00, 0, 1], [140 * D, 12, 78, 27, 57, 32, 30, 40, 12, 1.04, 0, 1], [214 * D, 13, 78, 29, 58, 35, 30, 42, 12, 1.04, 0, 1],
  [276 * D, 10, 80, 14, 108, 40, 100, 45, 81, -.35, .55, 0],
];
/** Out at him with the one hand, the others behind it as far as they go. */
const STRIKES: readonly Stands[] = [
  // From above, one long hand on him.
  [[-20 * D, 10, 72, 26, 56, 34, 30, 40, 12, 1.06, 0, 1], [74 * D, 17, 68, 45, 62, 66, 37, 75, 12, 0.80, 0, 1], [128 * D, 15, 70, 41, 62, 60, 36, 68, 12, 0.90, 0, 1], [216 * D, 11, 74, 28, 58, 34, 30, 42, 12, 1.04, 0, 1], [271 * D, 16, 80, 45, 92, 74, 84, 94, 72, .35, .55, 0]],
  // Two hands together, one from in front and one from behind.
  [[-66 * D, 15, 80, 42, 91, 68, 75, 82, 58, .5, .6, 0], [68 * D, 17, 68, 44, 61, 64, 36, 72, 12, 0.82, 0, 1], [140 * D, 15, 70, 40, 60, 56, 35, 64, 12, 0.90, 0, 1], [206 * D, 12, 73, 30, 57, 36, 30, 44, 12, 1.04, 0, 1], [284 * D, 15, 83, 42, 97, 71, 88, 89, 76, .5, .6, 0]],
  // Low, along the floor, and hooked up.
  [[-26 * D, 11, 70, 28, 55, 36, 30, 42, 12, 1.06, 0, 1], [66 * D, 17, 68, 45, 66, 63, 42, 71, 12, 0.82, 0, 1], [134 * D, 15, 70, 41, 64, 57, 39, 65, 12, 0.90, 0, 1], [218 * D, 11, 74, 28, 58, 34, 30, 42, 12, 1.04, 0, 1], [268 * D, 15, 66, 44, 60, 73, 50, 93, 40, -.1, .5, 0]],
];
/** Against the bars: a hand high and a hand low round them, the others close under it. */
const HOLDS: Stands = [
  [-24 * D, 9, 80, 19, 63, 27, 47, 33, 36, -.2, 1.25, 0], [58 * D, 13, 82, 26, 60, 23, 32, 28, 12, 1.06, 0, 1], [140 * D, 11, 83, 23, 60, 24, 31, 30, 12, 1.04, 0, 1], [222 * D, 12, 83, 24, 60, 23, 32, 29, 12, 1.04, 0, 1], [306 * D, 13, 79, 29, 91, 35, 77, 38, 66, -.3, 1.3, 0],
];
/** Shut in: it closes as a fist does, its five hands under it. */
const FIST: Stands = [
  [-40 * D, 11, 44, 25, 58, 29, 31, 24, 12, 1.2, .12, 1], [34 * D, 13, 44, 29, 60, 31, 33, 25, 12, 1.2, .12, 1], [106 * D, 12, 45, 27, 60, 29, 32, 24, 12, 1.2, .12, 1], [180 * D, 12, 45, 28, 61, 30, 33, 25, 12, 1.2, .12, 1], [252 * D, 13, 44, 27, 59, 30, 32, 24, 12, 1.2, .12, 1],
];
/** Out of the hole in the wall: two hands on its edges, the rest of it folded small behind them; and in the air. */
const CLIMBS: Stands = [
  [-70 * D, 12, 84, 34, 96, 52, 78, 58, 60, .2, .9, 0], [62 * D, 12, 84, 36, 95, 54, 77, 60, 59, .2, .9, 0], [150 * D, 9, 74, 20, 56, 18, 34, 14, 18, 1.2, .8, 0], [206 * D, 9, 74, 20, 56, 18, 34, 14, 18, 1.2, .8, 0], [286 * D, 12, 80, 32, 72, 50, 54, 60, 40, .3, .9, 0],
];
const FALLS: Stands = [
  [-20 * D, 14, 80, 40, 88, 62, 70, 74, 54, .3, .1, 0], [64 * D, 15, 80, 42, 88, 65, 71, 76, 55, .3, .1, 0], [140 * D, 14, 80, 40, 88, 62, 71, 74, 55, .3, .1, 0], [214 * D, 14, 80, 41, 88, 63, 71, 74, 55, .3, .1, 0], [282 * D, 15, 80, 42, 89, 65, 72, 76, 56, .3, .1, 0],
];
/**
 * What each of the five does its own way: how quick it is, how it has come round, which way it strikes, which of its hands
 * beats time, how high its body hangs, and which of its legs stand otherwise than the painting's.
 */
const OWN: readonly { readonly pace: number; readonly round: number; readonly strike: number; readonly taps: number; readonly high: number; readonly legs: Readonly<Partial<Record<0 | 1 | 2 | 3 | 4, Leg>>> }[] = [
  { pace: 1, round: 0, strike: 0, taps: 0, high: 0, legs: {} },
  // Low, a hand flat out over the floor in front of it.
  { pace: 1.22, round: -.10, strike: 2, taps: 3, high: -21, legs: { 0: [-4 * D, 12, 70, 30, 57, 40, 32, 46, 12, 1.00, 0, 1], 1: [70 * D, 14, 68, 38, 62, 44, 34, 51, 12, 0.98, 0, 1], 2: [140 * D, 12, 68, 30, 60, 38, 33, 46, 12, 1.00, 0, 1], 3: [214 * D, 12, 68, 31, 61, 39, 33, 47, 12, 1.00, 0, 1], 4: [276 * D, 15, 57, 41, 64, 62, 46, 76, 32, .10, .05, 0] } },
  // Two hands up, as a mantis has them.
  { pace: .86, round: .12, strike: 1, taps: 1, high: 2, legs: { 3: [226 * D, 11, 86, 28, 62, 35, 33, 45, 12, 1.04, 0, 1], 0: [-52 * D, 13, 74, 28, 98, 41, 73, 50, 56, .7, .42, 0], 4: [278 * D, 13, 78, 27, 103, 46, 82, 55, 65, .62, .42, 0], 1: [44 * D, 13, 84, 29, 62, 33, 33, 41, 12, 1.02, 0, 1] } },
  // The hand straight up over it, hanging from its wrist.
  { pace: 1.1, round: .16, strike: 0, taps: 2, high: -4, legs: { 4: [288 * D, 11, 85, 24, 109, 45, 104, 58, 90, 1.05, .3, 0], 3: [218 * D, 12, 80, 30, 60, 36, 32, 45, 12, 1.04, 0, 1] } },
  // The one behind it up at the left, all of it leaning after that.
  { pace: .94, round: -.06, strike: 1, taps: 0, high: -9, legs: { 3: [252 * D, 14, 68, 36, 84, 57, 66, 68, 50, .35, .08, 0], 4: [306 * D, 12, 76, 28, 58, 36, 32, 45, 12, 1.02, 0, 1], 0: [8 * D, 10, 79, 23, 58, 32, 31, 40, 12, 1.06, 0, 1] } },
];
/** The room it is measured by, however it stands. */
const ROOM = { low: [-61, 0, 0], high: [51, 104, 0] } as const;
const aside = (v: THREE.Vector3, way: number): THREE.Vector3 => v.set(sin(way), 0, cos(way));

export const spider: Build = kit => {
  const { mood } = kit, own = OWN[kit.who % 5]!, f = frameOn(kit), core = f.bone(), tick = ticks();
  // As its skin was cut: every leg straight down from the same place.
  const legs = Array.from({ length: 5 }, () => {
    const straight = [0, 10, 38.5, 68.5, 10, 38.5, 68.5, WHOLE, 38.5, WHOLE].map(y => f.bone([0, -y, 0])), its = straight[OF.hand]!;
    const fingers = FINGERS.map((g, k) => { const { root, turn } = fingerAt(k, 1), a = f.bone([root[0] * HAND, root[1] * HAND, 0], its, [0, 0, turn]); return [a, f.bone([0, -g.long * .5 * HAND, 0], a)] as const; });
    return { straight, hand: its, fingers, joints: Array.from({ length: 5 }, () => new THREE.Vector3()), side: new THREE.Vector3(), out: new THREE.Vector3(), tip: new THREE.Vector3(), now: new Array<number>(12).fill(0), slip: 0 };
  });
  // The bones are cut in this order: the body, and then leg by leg.
  const order = [core, ...legs.flatMap(({ straight, fingers }) => [...straight, ...fingers.flat()])];
  f.bones.length = 0; f.bones.push(...order);
  const skin = bones(kit);
  f.wears(shape(), skin.material);
  const mouth = new THREE.Object3D();
  mouth.position.z = FRONT - .35;
  core.add(mouth);
  const red = opening(mouth, RIM * .93, 9);
  kit.face(core as unknown as Piece);
  room(kit.joint(kit.body), ROOM.low, ROOM.high);

  const at = new THREE.Vector3(0, HIGH, 0), half = new THREE.Vector3(), next = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let clock = 0, wound = 0, struck = 0, hurt = 0, hurts = 9, running = 0, stride = 0;
  kit.move((time, attack, hit) => {
    const dt = tick(time), still = time === 0, { flees, down, goes, comes, eyes } = mood;
    clock = still ? 0 : clock + dt * own.pace;
    const t = clock + own.round * 40, thin = kit.wears('thins', time), gone = mood.own;
    // A blow of its own: the stage has it lean back for a tenth of a second, and at him in one frame. So it draws itself up as that begins and is out at once.
    const blow = max(0, attack);
    struck = still ? step(.3, .62, blow) : eases(struck, step(.3, .5, blow), dt, 60, 9);
    wound = still ? 0 : eases(wound, blow > .02 && blow < .3 ? 1 : 0, dt, 26, 14);
    hurts = still ? 9 : hit > .5 && hurt < .3 ? 0 : hurts + dt;
    hurt = still ? hit : eases(hurt, hit, dt, 70, 16);
    const runs = flees > 0 ? flees : max(0, -flees);
    running = still ? min(1, runs) : eases(running, max(min(1, runs), step(.05, .5, abs(goes))), dt, 22, 9);
    stride += dt * (flees !== 0 ? 21 : min(24, 9 + 8 * abs(goes)));
    const fist = max(step(0, 1, down), kit.stands('sleeps', time)), bars = max(kit.wears('penned', time), kit.wears('shoves', time)) * (1 - fist), shoves = kit.wears('shoves', time) * (1 - fist);
    // It comes out of the star: hands first, the rest of it drawn after them, then through the air, and down on all five.
    const climbs = comes === null ? 0 : trip(comes, -1, 0, 300, 420), falls = comes === null ? 0 : trip(comes, 300, 440, 700, 790), lands = comes === null ? 0 : trip(comes, 700, 800, 850, 1040);

    // It stands quite still, and then has moved: its middle goes from place to place in a tenth of a second.
    const span = 1.9, turn_ = t / span, n = Math.floor(turn_), into = still ? 1 : step(0, .07, turn_ - n), calm = (1 - running) * (1 - fist) * (1 - max(climbs, falls)) * (1 - .8 * thin);
    const shifts = (salt: number): number => (still ? 0 : mix(dice(n - 1, salt + own.taps), dice(n, salt + own.taps), into) - .5);
    const breath = still ? 0 : sin(t * 1.7), jerk = still ? 0 : trip(turn_ - n, 0, .02, .05, .1);
    at.set(shifts(1) * 9 * calm, HIGH + own.high * calm + shifts(2) * 7 * calm + .7 * breath, shifts(3) * 7 * calm);
    at.x += wound * 8 - struck * 24 + hurt * 9 + bars * (-5 - 5 * shoves * (.5 + .5 * sin(time * 7.3)));
    at.y += -wound * 9 - struck * 5 - hurt * 13 - lands * 30 - 9 * running + abs(sin(stride)) * 5 * running - 3 * bars;
    at.y = mix(at.y, 33 + .5 * breath, fist);

    for (let i = 0; i < 5; i++) {
      const leg = legs[i]!, now = leg.now, one = own.legs[i as 0 | 1 | 2 | 3 | 4] ?? RESTS[i]!;
      for (let k = 0; k < 12; k++) now[k] = one[k]!;
      const to = (s: Stands, much: number): void => { if (much <= 0) return; for (let k = 0; k < 12; k++) now[k] = mix(now[k]!, s[i]![k]!, much); };
      // A leg that does not take part in what the others do stays as it stands.
      now[0]! += own.round * (1 - fist);
      const feels = one[11] === 0 ? calm * (1 - wound) * (1 - struck) * (1 - bars) : 0, lifted = one[11] === 0;
      to(WINDS, wound); to(HOLDS, bars * (1 - .6 * struck)); to(STRIKES[own.strike]!, struck); to(CLIMBS, climbs); to(FALLS, max(falls, .75 * hurt * (lifted ? 1 : 0))); to(FIST, fist);
      let [way, ax, ay, bx, by, cx, cy, wx, wy, dips, shut] = now as [number, number, number, number, number, number, number, number, number, number, number], floor = now[11]!;
      // The one that is up feels its way: from side to side, quick, and its fingers one after another.
      const looks = still ? 0 : sin(t * 1.3 + i) * .5 + shifts(4 + i) * 1.6;
      way += feels * .22 * looks; wy += feels * (6 * shifts(5) + 2.5 * sin(t * 2.1)); wx += feels * (3 * shifts(6) + 5 * jerk); cy += feels * 5 * shifts(5); dips += feels * .35 * shifts(7);
      // One of those it stands on beats the floor, or is put down anew where it was.
      if (floor > 0) {
        const taps = i === own.taps ? calm * (still ? 0 : max(0, sin(t * 9)) ** 6 * step(.35, .45, turn_ - n) * (1 - step(.72, .8, turn_ - n))) : 0, steps = i === n % 4 ? calm * trip(turn_ - n, 0, .06, .08, .15) : 0;
        wy += 5 * taps + 9 * steps; wx += 3 * steps; floor *= 1 - .4 * steps;
        // At a run three are down while the others go ahead, and by turns.
        const phase = stride + i * 2 * FIFTH + (i % 2) * PI, ahead = sin(phase) * running, high = max(0, cos(phase)) * running;
        const dir = flees !== 0 ? -Math.sign(flees) : Math.sign(goes) || -1;
        wy += 15 * high; cy += 8 * high; by += 4 * high; floor *= 1 - .8 * high;
        leg.tip.set(ahead * 15 * dir, 0, 0);
      } else leg.tip.set(0, 0, 0);
      // Run off with, all five go: the one that was up is down with them.
      if (lifted && running > 0) { const phase = stride + i * 2 * FIFTH, high = max(0, cos(phase)); way = mix(way, RESTS[i]![0] - (i === 4 ? 13 * D : 0), running); ax = mix(ax, 13, running); ay = mix(ay, 78, running); bx = mix(bx, 32, running); by = mix(by, 72 + 6 * high, running); cx = mix(cx, 42, running); cy = mix(cy, 38 + 10 * high, running); wx = mix(wx, 48, running); wy = mix(wy, 12 + 17 * high, running); floor = mix(floor, 1 - .8 * high, running); dips = mix(dips, 1, running); leg.tip.set(sin(phase) * 15 * running * (flees !== 0 ? -Math.sign(flees) : Math.sign(goes) || -1), 0, 0); }
      // On the script's last turn it hangs in the air and its legs hang from it.
      if (thin > 0) { const sway = still ? 0 : sin(t * 1.1 + i * 1.9); ay = mix(ay, 80, .6 * thin); wy += thin * (-2 + 3 * sway); wx += thin * (-7 + 2.5 * sway); cx -= 3 * thin; floor *= 1 - thin; dips += .35 * thin; }
      if (hurt > 0 && floor > 0) { bx += 5 * hurt; by -= 7 * hurt; cx += 4 * hurt; }
      leg.out.set(sin(way), 0, cos(way)); leg.side.crossVectors(UP, leg.out);
      const [H, A, B, C, W] = leg.joints as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];
      const round = TWIST[i]! * (1 - fist);
      H.copy(at).addScaledVector(aside(next, way + round), OUT);
      // Its bends go with its body, the less the nearer the floor; a hand on the floor stays where it is.
      const moved = next.copy(at).setY(at.y - mix(HIGH, 33, fist)), put = (v: THREE.Vector3, far: number, high: number, share: number, turned: number): void => { aside(v, way + round * turned).multiplyScalar(far).setY(high).addScaledVector(moved, share); };
      const free = 1 - floor;
      put(A, ax, ay, 1, 1); put(B, bx, by, mix(.62, 1, free), .55); put(C, cx, cy, mix(.25, 1, free), .12); put(W, wx, wy, free, 0);
      W.add(leg.tip); C.addScaledVector(leg.tip, .7); B.addScaledVector(leg.tip, .3);
      keeps(leg.joints, LONG, still ? 6 : 3);

      const [coxa, thigh, shin, foot, bendA, bendB, bendC, bendW, slip] = leg.straight as THREE.Bone[], segs = [coxa!, thigh!, shin!, foot!];
      segs.forEach((b, k) => lay(b, leg.joints[k]!, leg.joints[k + 1]!, leg.side));
      // Its hand: where it points, and over the back of it.
      const dip = mix(dips, .2 + .6 * step(8, 22, W.y) * dips, floor * step(13, 19, W.y));
      half.copy(leg.out).multiplyScalar(cos(dip)).addScaledVector(UP, -sin(dip)).add(W);
      lay(leg.hand, W, half, leg.side);
      [bendA!, bendB!, bendC!].forEach((b, k) => { b.position.copy(leg.joints[k + 1]!); b.quaternion.copy(segs[k]!.quaternion).slerp(segs[k + 1]!.quaternion, .5); });
      bendW!.position.copy(W); bendW!.quaternion.copy(foot!.quaternion).slerp(leg.hand.quaternion, .5);

      // A piece of two of its legs jumps aside for a few pictures, and of all of them where it is struck.
      const tears = still ? (i === 1 ? 2.4 : i === 2 ? -2 : 0) : (() => {
        const beat = Math.floor(time * 15 + own.taps * 7), burst = Math.floor(time * .9 + own.pace * 5), on = dice(burst, 21) > .45 && (i === Math.floor(dice(burst, 22) * 5) || i === Math.floor(dice(burst, 23) * 5)) && (time * .9 + own.pace * 5) % 1 < .24;
        const much = max(on ? 1 : 0, hurts < .24 ? 1.5 : 0, thin * (dice(beat, i) > .6 ? 1.2 : 0), falls * .8, gone > 0 ? 2.4 : 0);
        return much * (dice(beat, 30 + i) > .3 ? 1 : 0) * (dice(beat, 40 + i) - .5) * 7;
      })();
      slip!.position.copy(shin!.position); slip!.position.x += tears; slip!.quaternion.copy(shin!.quaternion);

      // Its fingers: flat out on the floor, or half shut, or round what it has.
      const lies = floor * (1 - step(12.5, 18, W.y));
      leg.fingers.forEach(([root, two], k) => {
        const g = FINGERS[k]!, falls_ = Math.asin(clamp(cos(g.turn) * sin(dip), -1, 1)), high = max(.2, W.y + g.at[1] * HAND * sin(dip) - 1.05), needs = Math.asin(clamp(high / (g.long * HAND), -.3, .96));
        const flat = -(falls_ - needs) - .24, hooks = clamp(shut) * (k === 0 ? .5 : 1), wave = lifted && !still ? feels * .3 * sin(t * 3.1 - k * .8) : 0, spread = max(hurt, .8 * falls);
        // A finger that hangs is stopped by the floor.
        root.rotation.x = min(flat + .12 * (1 - lies), mix(mix(.06 + .85 * hooks, -.28, spread) + wave, flat, lies));
        two.rotation.x = mix(mix(.30 + 1.15 * hooks, .06, spread) + wave * .8, .34, max(lies, 1 - step(12, 26, W.y)));
        root.rotation.z = g.turn * (1 - .45 * clamp(shut) * (1 - lies)) * (1 + .1 * spread);
      });
      // As the script ends its bones let go of one another, each its own way.
      if (gone > 0) for (const [k, b] of [...segs, leg.hand, bendA!, bendB!, bendC!, bendW!, slip!].entries()) { const part = [0, 1, 2, 3, 4, .5, 1.5, 2.5, 3.5, 2][k]!; b.position.addScaledVector(leg.out, gone * (4 + 9 * part)); b.position.y += gone * gone * (6 + 5 * part * (dice(i, k) - .35)); b.position.x += gone * 9 * (dice(k, i) - .5) * part; }
    }

    // Its body: the opening down at him, and at whatever touches it.
    core.position.copy(at);
    const nods = still ? 0 : .10 * sin(t * .8) + .2 * shifts(8);
    core.quaternion.setFromEuler(e.set(.50 + .12 * nods - .35 * struck + .28 * wound - .5 * hurt - .22 * fist, -.42 + .5 * nods - .42 * struck + .25 * fist + .35 * bars, .05 - .16 * struck + .3 * hurt * sin(time * 40) + .14 * shifts(9), 'YXZ'));
    if (gone > 0) core.position.y += 14 * gone;
    // It burns lower while it is shut in, and flares as it strikes and as it is struck.
    const flares = max(struck, .8 * wound, hurts < .2 ? 1 : 0), beats = still ? .5 : .5 + .5 * sin(t * 2.4);
    red.at((1 - .18 * fist) * (1 + .1 * flares) * (1 - step(.35, .9, gone)), (.72 + .16 * beats + .7 * flares) * (1 - .55 * fist) * (1 - .3 * thin) * (.6 + .4 * min(1, eyes)), still ? .16 : .16 + .10 * sin(t * .7) + .5 * wound, still ? .3 : t * .32 + 1.2 * struck);
    // What is left of its picture on the last turn, by fits, and as it goes.
    const fits = max(0, sin(time * 7.3) * sin(time * 2.9)) ** 2;
    skin.gone.value = clamp(max(thin * (.20 + .3 * fits), gone * 1.05));
    skin.beat.value = Math.floor(time * 14) % 97;
    // Seen a little from above. Its hands stay where they are as it strikes and is struck: only its body goes.
    kit.body.rotation.set(.17, 0, 0);
  });
};
