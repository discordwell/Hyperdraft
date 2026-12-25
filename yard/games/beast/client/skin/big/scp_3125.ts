import * as THREE from 'three';
import type { Build, Piece } from '../kit.ts';
import { unfoldsAt } from '../room-acts.ts';
import { UNFOLDS } from '../../room-door.ts';
import { room } from '../fodder/coats.ts';
import { type Cut, type Frame, type Hangs, type V3, clamp, dice, eases, frameOn, mix, shaped, step, ticks } from './flesh.ts';
import { BONE, FIFTH, FINGERS, type Girth, bones, corner, fingerAt, hand, limb, opening } from './five.ts';

// “3125 is a vast spider-like extradimensional being, one you put part of it in a cage that's not the whole thing”
// and “scp 3125 has a '5' theme going so we should try to continue that!” (2026-12-21). Since 2026-12-24 as its painting has it:
// five arms of bone round a black opening with five sides, that goes in five times over; five long fingers to an arm, and at
// the end of each a small hand with five more. Sinews run from arm to arm, and threads hang loose from them, as if it came
// undone. It hangs over the floor and turns slowly as a wheel does, and its arms close and open together, as one hand.
const { sin, cos, abs, max, min, PI } = Math;

/** Where an arm begins, how far it is to its elbow, to its wrist, and to where its fingers part; and the two bones of a finger. */
const ROOT = 9.4, ELBOW = 13, WRIST = 33, PART = 35.9, ONE = 8, TWO = 6.8;
/** How large the hand at the end of a finger is, of the spider's. */
const SMALL = .33;
/** How far round from its corner each arm leans: a wheel, but none that was made. */
const LEANS = [.24, .10, .16, -.06, -.02] as const;
/** A finger's way out of its wrist, and how long it is. */
const FANS = [[.80, .90], [.38, 1.04], [.02, 1.1], [-.34, 1.05], [-.74, .92]] as const;
/** The bones of one arm by their places in it. */
const OF = { upper: 0, elbow: 1, lower: 2, wrist: 3, palm: 4, threads: 5, finger: 7, all: 27 } as const;

const ARM: readonly Girth[] = [[0, 1.0, .8], [2.2, 3.0, 1.9], [4.6, 4.5, 3.3], [6.4, 4.3, 3.7], [9.4, 3.2, 3.1], [13, 4.1, 3.7], [16.6, 2.9, 2.8], [23, 2.05, 2.15], [29, 2.05, 2.0], [33, 2.6, 2.15], [35.2, 2.6, 1.7], [37, 1.85, 1.0]];
const DIGIT: readonly Girth[] = [[-1.6, .5, .5], [0, 1.1, 1.05], [1.6, 1.25, 1.2], [3.4, .78, .8], [6.2, .70, .74], [8, 1.12, 1.06], [9.8, .70, .72], [12.6, .56, .58], [14.8, .8, .72]];

const TURNS = new THREE.Euler();
/** Where on him each of its arms lands as it reaches for him (foe-acts.ts `GRASPS`), right of his middle and up from his feet, in his heights. */
const SPOTS = [{ right: -.14, up: .7 }, { right: .02, up: .48 }, { right: -.18, up: .82 }, { right: .04, up: .36 }, { right: -.08, up: .58 }] as const;
/** How far an arm goes from its root to the ends of its fingers, held out straight. */
const LONG = 43;
const DOWN = new THREE.Vector3(0, -1, 0), REACH = new THREE.Vector3(), SPOT = new THREE.Vector3(), AIMED = new THREE.Quaternion(), HOME = new THREE.Matrix4();
/** Lays an arm out to a place in the wheel's own measure, `out` 0 to 1 of the way, from how it lies. */
function reaches({ upper, lower, elbow, palm, wrist }: Arm, to: THREE.Vector3, out: number): void {
  SPOT.copy(to).sub(upper.position);
  const far = SPOT.length(), thick = upper.scale.x;
  upper.quaternion.slerp(AIMED.setFromUnitVectors(DOWN, SPOT.divideScalar(far || 1)), out);
  upper.scale.set(thick * (1 + .5 * out), mix(thick, far / LONG, out), thick * (1 + .5 * out));
  for (const bone of [lower, elbow, palm, wrist]) bone.quaternion.slerp(AIMED.identity(), .85 * out);
}
type Arm = { readonly upper: THREE.Bone; readonly elbow: THREE.Bone; readonly lower: THREE.Bone; readonly wrist: THREE.Bone; readonly palm: THREE.Bone; readonly threads: readonly THREE.Bone[]; readonly fingers: readonly (readonly [one: THREE.Bone, two: THREE.Bone, hand: THREE.Bone, curl: THREE.Bone])[] };
/** The way an arm goes from the middle, the first up, by the clock. */
const wayOf = (k: number): number => k * FIFTH + LEANS[k]!;

function armOn(f: Frame, frame: THREE.Bone, k: number): Arm {
  const way = wayOf(k), upper = f.bone([sin(k * FIFTH) * ROOT, cos(k * FIFTH) * ROOT, 0], frame, [0, 0, PI - way]);
  const elbow = f.bone([0, -ELBOW, 0], upper), lower = f.bone([0, -ELBOW, 0], upper), wrist = f.bone([0, ELBOW - WRIST, 0], lower), palm = f.bone([0, ELBOW - WRIST, 0], lower);
  const threads = [f.bone([1.5, -ELBOW * .8, -1], upper), f.bone([-1.5, -(WRIST - ELBOW) * .55, -1], lower)];
  const fingers = FANS.map(([fan, long]) => { const one = f.bone([2.1 * sin(fan) * 1.25, WRIST - PART + 1.6 + 1.2 * (1 - cos(fan)), 0], palm, [0, 0, fan]), two = f.bone([0, -ONE * long, 0], one), its = f.bone([0, -TWO * long, 0], two); return [one, two, its, f.bone([0, -7.4 * SMALL, 0], its)] as const; });
  return { upper, elbow, lower, wrist, palm, threads, fingers };
}

/** Everything of it that is bone, sinew and thread. */
function cutAll(cut: Cut, f: Frame, arms: readonly Arm[]): void {
  f.root.updateMatrixWorld(true);
  const home = f.root.matrixWorld.clone().invert(), of = (b: THREE.Bone): number => f.bones.indexOf(b), stands = (b: THREE.Bone): THREE.Matrix4 => home.clone().multiply(b.matrixWorld);
  const cool = (k: number): V3 => [k * .93, k * .965, k * 1.03];
  // The ring round the opening: five bones grown together at their ends.
  cut.sheet(50, 12, (u, v) => {
    const at = u * 5, k = Math.floor(at) % 5, t = at - Math.floor(at), a = corner(k, 12.8), b = corner(k + 1, 12.8), x = mix(a[0], b[0], t), y = mix(a[1], b[1], t), away = Math.hypot(x, y), round = -v * 2 * PI, knot = Math.exp(-((min(t, 1 - t) / .15) ** 2));
    // Its corners are rounder than five sides' are, and its bones thin in their middles.
    const r = mix(away, 11.4, .3), wide = 2.3 + 1.3 * knot + .45 * sin(round * 3 + at * 6), thick = 3.0 + 1.7 * knot + .4 * sin(round * 4 - at * 5), out = r + cos(round) * wide;
    return [x / away * out, y / away * out, sin(round) * thick];
  }, [[0, 1]], { uv: [0, 0, 1, 2.4], coat: BONE, tint: (u, v) => { const t = (u * 5) % 1, inner = max(0, -cos(v * 2 * PI)); return cool((1 - .5 * inner) * (.86 + .14 * Math.exp(-((min(t, 1 - t) / .2) ** 2)))); } });
  for (const [k, arm] of arms.entries()) {
    const from = cut.points, bend = (down: number): Hangs => {
      const near = (at: number, wide: number): number => 1 - step(0, wide, abs(down - at));
      const e = near(ELBOW, 3.4), w = near(WRIST, 2.6);
      if (e > 0) return [[of(arm.elbow), e], [of(down < ELBOW ? arm.upper : arm.lower), 1 - e]];
      if (w > 0) return [[of(arm.wrist), w], [of(down < WRIST ? arm.lower : arm.palm), 1 - w]];
      const f_ = down < 3.5 ? .5 * (1 - step(0, 3.5, down)) : 0;
      return f_ > 0 ? [[0, f_], [of(arm.upper), 1 - f_]] : [[of(down < ELBOW ? arm.upper : down < WRIST ? arm.lower : arm.palm), 1]];
    };
    limb(cut, 37, ARM, [ELBOW, WRIST], bend, { rows: 34, cols: 16, bow: .5, salt: k * 7, uv: [k * .2, k * .13, 1, .5] });
    cut.moved(from, stands(arm.upper));
    for (const [n, [one, two, its, curl]] of arm.fingers.entries()) {
      const long = FANS[n]![1], a = cut.points;
      limb(cut, 14.8, DIGIT, [1.6, ONE], down => { const j = 1 - step(0, 1.3, abs(down - ONE)); return j > 0 ? [[of(one), .5 * j + (down < ONE ? 1 - j : 0)], [of(two), .5 * j + (down < ONE ? 0 : 1 - j)]] : [[of(down < ONE ? one : two), 1]]; }, { rows: 17, cols: 8, bow: .25, salt: k * 5 + n, uv: [n * .2, .1 + n * .15, .6, .22] });
      cut.moved(a, stands(one).multiply(new THREE.Matrix4().makeScale(1, long, 1)));
      const b = cut.points;
      hand(cut, n < 2 ? -1 : 1, of(its), of(two), FINGERS.map(() => [of(its), of(curl)]), { rows: 4, cols: 8, ring: 5, fine: 7 });
      cut.moved(b, stands(its).multiply(new THREE.Matrix4().makeScale(SMALL, SMALL, SMALL)));
    }
  }
  // The sinews: from the side of one arm in along the ring and out along the next.
  const at = (k: number, down: number, aside: number, ahead: number): V3 => { const p = new THREE.Vector3(aside, down < ELBOW ? -down : ELBOW - down, ahead).applyMatrix4(stands(down < ELBOW ? arms[k]!.upper : arms[k]!.lower)); return [p.x, p.y, p.z]; };
  const part = (k: number, down: number): number => of(down < ELBOW ? arms[k]!.upper : arms[k]!.lower);
  for (let k = 0; k < 5; k++) for (let n = 0; n < 5; n++) {
    // Four thick ones lie along the ring and up the arms; one more is drawn from arm to arm wherever it holds.
    const j = (k + 1) % 5, d = (s: number): number => dice(k * 7 + n, s), close = n < 4, a = close ? 9 + 5 * n + 5 * d(1) : 8 + 20 * d(1), b = close ? 8 + 5 * n + 5 * d(2) : 8 + 20 * d(2), z = 3.4 * (d(3) - .4), mid = (k + .5 + .3 * (d(8) - .5)) * FIFTH + (LEANS[k]! + LEANS[j]!) / 4, deep = close ? 13.4 + 1.0 * n : 15 + .16 * (a + b) * d(4), thick = close ? 1.45 - .24 * n : .20 + .3 * d(5);
    const p = at(k, a, close ? 1.5 : 1.8, z), q = at(j, b, close ? -1.5 : -1.8, z), m: V3 = [sin(mid) * deep, cos(mid) * deep, z * .7], l = (x: V3, y: V3, t: number): V3 => [mix(x[0], y[0], t), mix(x[1], y[1], t), mix(x[2], y[2], t)], c = (x: V3, r: number): readonly [number, number, number, number] => [...x, r];
    // Beside the arm for a while before it leaves it.
    const p2 = at(k, a * .55, 2.6, z), q2 = at(j, b * .55, -2.6, z), pm = close ? l(p2, m, .25) : l(p, m, .5), qm = close ? l(q2, m, .25) : l(q, m, .5);
    cut.cord([c(p, thick * .5), c(pm, thick * (close ? 1.1 : 1)), c(m, thick * .8), c(qm, thick * (close ? 1.1 : 1)), c(q, thick * .5)], 15, close ? 7 : 5, (u): Hangs => { const s = step(.12, .42, u), e = step(.58, .88, u); return s < 1 ? [[part(k, a * (1 - u)), 1 - s], [0, s]] : [[0, 1 - e], [part(j, b * u), e]]; }, { uv: [n * .17, d(7), .3, .3], coat: BONE, tint: u => cool(.74 + .24 * abs(2 * u - 1)) });
  }
  // The threads: along an arm for a while, and then loose, each ending in nothing.
  for (const [k, arm] of arms.entries()) for (let n = 0; n < 9; n++) {
    const d = (s: number): number => dice(k * 11 + n + 60, s), side = n % 2 ? 1 : -1, from = 3 + 27 * d(1), low = from < ELBOW, bone = low ? arm.upper : arm.lower, free = arm.threads[low ? 0 : 1]!, y = low ? -from : ELBOW - from, long = 7 + 11 * d(2), out = side * (2.2 + 5.5 * d(3)), z = 3 * (d(4) - .5), back = low || d(5) > .5 ? -1 : 1, r = .13 + .2 * d(6);
    const line: (readonly [number, number, number, number])[] = [[side * 1.6, y - back * 4, z, r * 1.6], [side * 2.4, y, z, r * 1.4], [side * 2.2 + out * .4, y + back * long * .35, z * 1.4, r], [out + side * 1.6 * sin(n * 2.1), y + back * long * .72, z * 1.8, r * .8], [out * 1.25 + side * 2.4 * cos(n), y + back * long, z * 2, .03]];
    const start = cut.points;
    cut.cord(line, 12, 4, (u): Hangs => { const s = step(.2, .9, u); return [[of(bone), 1 - s], [of(free), s]]; }, { uv: [d(7), d(8), .1, .2], coat: BONE, tint: u => cool(.72 - .3 * u) });
    cut.moved(start, stands(bone));
  }
}

export const part: Build = kit => {
  const { mood } = kit, f = frameOn(kit), frame = f.bone(), arms = Array.from({ length: 5 }, (_, k) => armOn(f, frame, k)), tick = ticks(), skin = bones(kit);
  f.wears(shaped('scp 3125', cut => cutAll(cut, f, arms)), skin.material);
  const red = opening(frame, 11.4, 14);
  red.root.position.z = -.6;
  kit.face(frame as unknown as Piece);
  // It hangs over the floor: the room it is measured by has the floor in it.
  room(kit.joint(kit.body), [-54, -62, 0], [54, 53, 0]);
  let clock = 0, turned = 0, rolls = 0, wound = 0, struck = 0, grips = 0, hurt = 0, hurts = 9, since = 9, running = 0, shut = 0, out = 0;
  kit.move((time, attack, hit) => {
    const dt = tick(time), still = time === 0, { flees, down, comes, goes } = mood;
    clock = still ? 0 : clock + dt;
    const t = clock, blow = max(0, attack);
    // A blow of its own: it opens as the stage has it lean back, and is out and round him in one frame.
    since = still ? 9 : blow > .4 && struck < .3 ? 0 : since + dt;
    wound = still ? 0 : eases(wound, blow > .02 && blow < .3 ? 1 : 0, dt, 22, 12);
    struck = still ? step(.3, .62, blow) : eases(struck, step(.3, .5, blow), dt, 60, 7);
    grips = still ? struck : eases(grips, struck > .5 ? 1 : 0, dt, 9, 8);
    hurts = still ? 9 : hit > .5 && hurt < .3 ? 0 : hurts + dt;
    hurt = still ? hit : eases(hurt, hit, dt, 70, 14);
    const runs = abs(flees) > 0 ? abs(flees) : step(.05, .5, abs(goes));
    running = still ? min(1, runs) : eases(running, min(1, runs), dt, 18, 8);
    const sleeps = kit.stands('sleeps', time), shoves = kit.wears('shoves', time), penned = max(kit.wears('penned', time), shoves);
    shut = max(step(0, 1, down), .8 * sleeps);

    // Not there at all while it is folded, then as far out as its move has it (room-acts.ts `unfolds`), and still so till it stands.
    if (comes !== null) out = min(1, comes / UNFOLDS);
    const unfolds = unfoldsAt(comes !== null || kit.stands('folded', time) === 1 ? out : 1), there = unfolds.core;
    f.root.visible = there > 0;

    // It turns as a wheel; and runs as one, over its hands.
    turned += dt * .13 * (1 - shut) * (1 - penned) * (1 - struck);
    rolls = running > .02 ? rolls + dt * 8.5 * running * (flees !== 0 ? Math.sign(flees) : -(Math.sign(goes) || -1)) : rolls - rolls * min(1, dt * 6);
    const heaves = shoves * (.5 + .5 * sin(time * 7.3)), breath = still ? .5 : .5 + .5 * sin(t * .95), quake = hurts < .3 && !still ? sin(time * 70) * (1 - hurts / .3) : 0;
    f.root.position.set(8 * hurt - 24 * struck + 5 * wound - 3 * penned - 4 * heaves + 1.2 * quake, (still ? 0 : 1.6 * sin(t * .7)) - 17 * shut - 7 * penned * (1 - shut) + 3 * hurt + 2 * running, 0);
    // Shut in, it lies on its back and is shut upwards, a hand round its own light.
    frame.quaternion.setFromEuler(TURNS.set(-.10 + .07 * sin(t * .5) - .16 * wound + .12 * struck + .25 * hurt - .92 * shut, -.30 + (still ? 0 : .16 * sin(t * .37)) - .72 * struck + .3 * wound + .5 * hurt * sin(time * 20) + .15 * shut, 0, 'YXZ'));
    frame.rotateZ(turned + rolls - .5 * grips * (1 - running) + .06 * quake);
    frame.scale.setScalar(max(.001, .25 + .75 * there) * (1 + .16 * struck));

    // How far all of its arms are shut together, as a hand's fingers are: forward, over the opening.
    const closes = mix(mix(mix(-.02 + .24 * breath, -.36, wound), .62, .9 * penned), 1.12, shut) + .1 * heaves - .55 * hurt * (1 - shut);
    for (const [k, arm] of arms.entries()) {
      const way = wayOf(k) + (still ? 0 : .06 * sin(t * .8 + k * 2.3)), own = unfolds.finger(k), fold = 1 - own, late = still ? 0 : .10 * sin(t * .95 - k * .7);
      // As it strikes five times it is one arm after another that goes in.
      const jabs = struck > .5 && since > .10 ? max(0, sin((since - .10) * 15 - k * FIFTH)) ** 2 * struck : 0;
      const reach = struck * (1 - .55 * grips), c = clamp(closes + late * (1 - shut), -.5, 1.2);
      const one = mix(c * .95, .78 - .25 * reach + .18 * grips - .30 * jabs, struck), two = mix(c * 1.18, .22 + .62 * grips - .35 * jabs, struck), roll = running * .5;
      arm.upper.rotation.set(-one * (1 - roll) - 2.2 * fold, 0, PI - way);
      arm.lower.rotation.set(-two * (1 - roll) - .9 * fold, 0, .10 * (dice(k, 31) - .5) + (still ? 0 : .05 * sin(t * 1.1 + k)) + .2 * running * sin(rolls * 2 + k));
      arm.elbow.rotation.set(arm.lower.rotation.x / 2, 0, arm.lower.rotation.z / 2);
      const flex = mix(mix(-.02 + .2 * breath, -.35, wound), .8, max(penned, grips)) + .25 * shut;
      arm.palm.rotation.set(-flex * (1 - .7 * running) + .3 * running, 0, 0); arm.wrist.rotation.x = arm.palm.rotation.x / 2;
      arm.upper.scale.setScalar(max(.001, .2 + .8 * own));
      if (own === 0) arm.upper.scale.setScalar(.001);
      // Its threads hang after it.
      arm.threads.forEach((b, n) => { b.rotation.set(still ? 0 : .25 * sin(t * 1.3 + k + n * 2) + .5 * struck, 0, (still ? 0 : .22 * sin(t * .9 + k * 1.7 + n)) - .55 * running - .4 * quake); });
      for (const [n, [a, b, its, curl]] of arm.fingers.entries()) {
        const wave = still ? .2 * sin(n * 1.7 + k) : .26 * sin(t * 1.5 + n * .9 + k * 1.3) * (1 - shut), hooks = mix(mix(.02 + .26 * breath + .5 * wave, -.22, wound), 1.0, max(grips, penned, shut * .95)), spread = 1 + .22 * wound + .25 * struck * (1 - grips) - .35 * max(grips, shut);
        a.rotation.set(-hooks * .8, 0, FANS[n]![0] * spread);
        b.rotation.set(-hooks * 1.05 - .08, 0, .10 * wave);
        its.rotation.set(-.5 * hooks + .35 * wave * (1 - penned), 0, .25 * wave);
        curl.rotation.x = -mix(.1 + .5 * abs(wave), 1.5, max(penned, .85 * grips, .7 * shut)) * (1 - .8 * wound);
      }
    }
    kit.body.rotation.set(0, 0, 0);
    // Its blow is a reach: one arm after another goes out to him over the cage and is on him as each of it lands, and is drawn in before that.
    if (mood.grasps !== null) {
      const { across, up, tall } = mood.grasps.to, rig = kit.body.parent!;
      for (const o of [kit.body, f.root, frame]) o.updateMatrix();
      HOME.copy(kit.body.matrix).multiply(f.root.matrix).multiply(frame.matrix).invert();
      for (const [k, arm] of arms.entries()) {
        const goes = mood.grasps.arms[k] ?? 0, spot = SPOTS[k]!;
        if (goes > 0) reaches(arm, REACH.set(across + spot.right * tall, up + spot.up * tall - .5, .3).sub(rig.position).divideScalar(rig.scale.x).applyMatrix4(HOME), min(1, goes));
        else if (goes < 0) arm.upper.rotateX(goes);
      }
    }
    // It burns: higher as it winds up, white hot for a moment as it strikes, low while it is shut in.
    const flares = max(struck, .7 * wound, hurts < .22 ? 1 : 0);
    red.at((.25 + .75 * there) * (1 - .12 * shut + .08 * flares), (.80 + .16 * breath + .75 * flares) * (1 - .55 * shut) * (1 - .4 * sleeps), still ? .10 : .10 + .07 * sin(t * .6) + .35 * wound, still ? .35 : t * .22 + 1.4 * struck);
  });
};
