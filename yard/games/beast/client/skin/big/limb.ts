import * as THREE from 'three';
import type { Build, Kit } from '../kit.ts';
import { PREY } from '../foe-acts.ts';
import { trip } from '../foe-pose.ts';
import { room } from '../fodder/coats.ts';
import { OUT_OF_SIGHT, hangsFrom, thereNow } from '../whole-now.ts';
import { type Cut, type Hangs, type V3, along, clamp, dice, eases, frameOn, keeps, lay, mix, shaped, step, ticks } from './flesh.ts';
import { BONE, type Girth, bones, limb, opening } from './five.ts';

// “It also isn't necessarily spiders; in the lore the whole of 3125 is kinda like a giant spider you're perceiving its limbs.
// So you're fighting parts of a giant spider the whole time.” (2026-12-25; before that each was an animal of its own, man-high,
// with five legs.) One arm of it with one hand at the end, five long fingers to it: it comes down out of the dark over the gap
// in the wall, where all of them hang on the one body (whole-now.ts), and stands on the ends of its fingers. It is quick and
// then quite still, and its fingers drum. Shut in, the hand stays in the cage and the arm it hung on lets go at the elbow and
// is drawn up into the dark. The first fight's is the same hand, larger, with a red wound with five sides in its back
// (scp_3125.ts).
const { sin, cos, abs, max, min, exp, PI } = Math;
const D = PI / 180;
const UP = new THREE.Vector3(0, 1, 0);

/** How long an upper arm is cut, and how far it is from the wrist to the knuckles. */
const UPPER = 90, PALM = 31;
/** A finger: which way it goes out of the hand, where it grows, how long its three bones are, and how thick it is. The first is the thumb. */
const DIGITS = [
  { turn: .86, at: [7.6, -12.8], long: [18, 15, 11.6], thick: 1.68 }, { turn: .27, at: [10.1, -29.2], long: [25, 18, 13.4], thick: 1.54 }, { turn: .05, at: [3.5, -31.9], long: [28, 20, 14.4], thick: 1.6 },
  { turn: -.15, at: [-3.4, -31], long: [26, 18.6, 14], thick: 1.5 }, { turn: -.42, at: [-9.6, -27.4], long: [21, 15, 12.2], thick: 1.36 },
] as const;
/** The bones, in their order: the arm above the elbow, the one under it, the bend of the wrist at that one's end and at the hand's, the hand, two threads of each arm; and of a finger its three and the two bends between them. */
const OF = { upper: 0, fore: 1, bend: 2, wrist: 3, hand: 4, threads: 5, finger: 9, each: 5 } as const;

/** What one kind of them is: how long and how thick its forearm is, whether the wound is in its back, and the room it is measured by. */
export type Kind = { readonly name: string; readonly fore: number; readonly thick: number; readonly wound: boolean; readonly low: V3; readonly high: V3 };

const FINGER: readonly Girth[] = [[0, .5, .5], [.02, 1.9, 1.8], [.07, 2.15, 2.1], [.16, 1.72, 1.8], [.3, 1.40, 1.48], [.4, 1.58, 1.62], [.45, 1.80, 1.74], [.5, 1.58, 1.56], [.62, 1.2, 1.28], [.71, 1.34, 1.32], [.76, 1.52, 1.40], [.81, 1.30, 1.24], [.9, 1.12, 1.02], [.96, 1.06, .86], [1, .5, .4]];

function finger(cut: Cut, k: number, wide: number): void {
  const { long, thick } = DIGITS[k]!, all = long[0] + long[1] + long[2], one = long[0], two = long[0] + long[1], b = OF.finger + k * OF.each;
  const hangs = (down: number): Hangs => {
    const p = 1 - step(0, 2.6, abs(down - one)), d = 1 - step(0, 2.2, abs(down - two));
    if (p > 0) return [[b + 3, p], [b + (down < one ? 0 : 1), 1 - p]];
    if (d > 0) return [[b + 4, d], [b + (down < two ? 1 : 2), 1 - d]];
    return [[b + (down < one ? 0 : down < two ? 1 : 2), 1]];
  };
  // Its joints lie where its own bones meet, whatever share of it that is.
  const girths = FINGER.map(([at, w, t]): Girth => [at <= .45 ? at / .45 * one : at <= .76 ? mix(one, two, (at - .45) / .31) : mix(two, all, (at - .76) / .24), w * thick * wide, t * thick * wide]);
  limb(cut, all, girths, [one, two], hangs, { rows: 40, cols: 11, bow: .35, salt: 30 + k * 9, uv: [k * .2, .885, .55, .09] });
  // Its nail: long, thick, and split.
  cut.sheet(6, 6, (u, v) => {
    const s = v * 2 - 1, down = all - 4.6 + 6.4 * u, w = 1.02 * thick * wide * (1 - .5 * u ** 3) * (1 - .18 * (1 - u) ** 4);
    return [s * w, -down, (.82 + .32 * (1 - s * s) - .55 * u * u) * thick * wide + .12];
  }, [[b + 2, 1]], { coat: [0, .05, -.35], both: true, uv: [.2, .95, .2, .02], tint: (u, v) => { const q = .5 - .16 * u - .2 * exp(-(((v - .62) / .05) ** 2)) * u; return [q, q * .86, q * .7]; } }, false);
}

/** Where on the hand's back the wound is, and how large. */
const WOUND = { down: 18, r: 7.2 } as const;
function palm(cut: Cut, { wound, thick }: Kind): void {
  const girth = [[-4, 3.4, 2.7], [-1.5, 4.6, 3.7], [1, 5.9, 4.6], [5.4, 7.8, 5.0], [12, 10.6, 5.0], [20, 12.8, 4.8], [27, 13.8, 4.4], [31.6, 13, 3.9], [34.3, 8.6, 2.1]] as const, here: number[] = [];
  const knuckles = DIGITS.slice(1).map((d) => d.at[0]);
  cut.sheet(26, 34, (u, v) => {
    const t = clamp((u * 26 - 1) / 24), end = u === 0 || u === 1, down = mix(-4, 34.3, t), a = v * 2 * PI, s = sin(a), c = cos(a);
    along(girth, down, here);
    const x = s * here[0]! * thick, fan = step(4, 23, down);
    // Four long bones stand out on its back with hollows between them, and the thumb's own at its side.
    let ribs = 0;
    for (const at of knuckles) ribs = max(ribs, exp(-(((x / thick - at * mix(.42, 1, step(-2, PALM, down))) / 1.35) ** 2)));
    const back = max(0, c), hole = wound ? (Math.hypot(x / thick, (down - WOUND.down)) / (WOUND.r * 1.16)) ** 2 : 9;
    const dents = wound && c > 0 ? -7.4 * step(1.0, .5, hole) + 1.1 * exp(-((hole - 1.25) ** 2) * 5) : 0;
    const k = end ? 0 : 1, web = 3.4 * step(24, 33, down) * (1 - ribs);
    return [k * (x + 2.2 * thick * step(3, 12, down) * (1 - step(16, 27, down)) * max(0, s)), -down + web, k * (c * here[1]! * thick * (c < 0 ? .85 : 1) + back * (fan * (3.0 * ribs - 1.5) + dents))];
  }, (_u, _v, p) => { const k = step(5, -3, -p[1]); return [[OF.hand, 1 - k], [OF.wrist, k]]; }, {
    uv: [0, .86, 1, .08], coat: BONE,
    tint: (_u, v, p) => {
      const x = p[0] / thick, down = -p[1], back = cos(v * 2 * PI);
      let near = 0;
      for (const at of knuckles) near = max(near, exp(-(((x - at * mix(.42, 1, step(-2, PALM, down))) / 1.65) ** 2)));
      const q = back > 0 ? mix(.52, 1, max(near, 1 - step(5, 19, down))) : .62, sore = wound && back > 0 ? exp(-((Math.hypot(x, down - WOUND.down) / (WOUND.r * 1.35)) ** 6)) : 0;
      return [q * (1 - .5 * sore), q * .965 * (1 - .82 * sore), q * .93 * (1 - .82 * sore)];
    },
  });
}

function cutAll(cut: Cut, kind: Kind): void {
  const w = kind.thick, u_ = w * 1.35;
  // Above the elbow, thicker the nearer it is to what it hangs on.
  limb(cut, UPPER, [[0, 9.4 * u_, 9.0 * u_], [16, 7.4 * u_, 7.2 * u_], [34, 5.7 * u_, 5.7 * u_], [56, 4.4 * u_, 4.6 * u_], [74, 4.4 * u_, 4.5 * u_], [82, 5.7 * u_, 5.3 * u_], [88, 6.1 * u_, 5.6 * u_], [90, 2 * w, 2 * w]], [84], () => [[OF.upper, 1]], { rows: 40, cols: 18, bow: 5.5, salt: 3, uv: [0, 0, 1, .4] });
  // Under it, two bones in one skin, and the heads of the wrist.
  limb(cut, kind.fore, [[0, 2.4 * w, 2.4 * w], [2, 6.0 * w, 5.6 * w], [7, 6.3 * w, 5.9 * w], [kind.fore * .22, 4.7 * w, 4.9 * w], [kind.fore * .5, 3.75 * w, 4.0 * w], [kind.fore * .78, 3.5 * w, 3.55 * w], [kind.fore - 5, 4.6 * w, 3.9 * w], [kind.fore - 1, 5.1 * w, 4.1 * w], [kind.fore + 2.4, 4.2 * w, 3.5 * w]], [5, kind.fore - 2], (down) => { const k = step(kind.fore - 7, kind.fore + 1, down); return [[OF.fore, 1 - k], [OF.bend, k]]; }, { rows: 58, cols: 18, bow: 1.1, salt: 11, uv: [.3, .4, 1, .46] });
  palm(cut, kind);
  for (let k = 0; k < 5; k++) finger(cut, k, w ** .5);
  // Strands run down off its arm over the bend of its wrist and out over its back, round the wound, each to a knuckle: there is no seam where one goes over into the other.
  const roots = DIGITS.map((d) => d.at[0]);
  for (let n = 0; n < 17; n++) {
    const d = (s: number): number => dice(n + 300, s), a = (n / 16 * 2 - 1) * 1.45, k = 1 + Math.min(3, Math.floor(d(1) * 4)), torn = n % 4 === 3, side = Math.sign(a) || 1, r = (.34 + .34 * d(2)) * w ** .5;
    const on = (down: number, x: number): V3 => { const t = clamp(down / 20), half = mix(5.9, 12.4, t); return [x * w, -down, (mix(4.7, 5.1, t) * Math.sqrt(Math.max(.04, 1 - (x / half) ** 2)) + .25) * w]; };
    const past = kind.wound ? side * (WOUND.r * 1.22 + 1.6 * d(3)) : roots[k]! * .8, knuckle = kind.wound && Math.sign(roots[k]!) !== side ? side * Math.abs(roots[k]!) : roots[k]!;
    const line: V3[] = [[Math.sin(a) * 3.9 * w, 19 + 9 * d(4), Math.cos(a) * 3.7 * w], [Math.sin(a) * 4.6 * w, 9, Math.cos(a) * 4.4 * w], [Math.sin(a) * 5.6 * w, 1.5, Math.cos(a) * 4.9 * w], on(6, Math.sin(a) * 6.6), on(13, mix(Math.sin(a) * 8, past, .8)), on(19, past), ...(torn ? [[past * .7 * w, -23, 8.4 * w] as V3] : [on(26, mix(past, knuckle, .7)), on(31, knuckle)])];
    cut.cord(line.map(([x, y, z], i) => [x, y, z, r * (i === 0 || i === line.length - 1 ? .25 : 1)] as const), 26, 5, (u): Hangs => { const s = step(.34, .56, u); return [[OF.wrist, 1 - s], [OF.hand, s]]; }, { uv: [d(7), .5, .06, .3], coat: BONE, tint: (u) => .80 - .10 * u });
  }
  // Threads: along the arm for a while and then loose, each ending in nothing, as if it came undone.
  for (let n = 0; n < 11; n++) {
    const d = (s: number): number => dice(n + 90, s), low = n % 5 > 1, bone = low ? OF.fore : OF.upper, free = OF.threads + (low ? 2 : 0) + n % 2, all = low ? kind.fore : UPPER;
    const side = n % 2 ? 1 : -1, y = -all * (low ? .1 + .62 * d(1) : .45 + .5 * d(1)), long = (low ? 13 : 20) + 16 * d(2), out = side * (3 + 6 * d(3)), z = 5 * (d(4) - .3), r = (.2 + .28 * d(6)) * w ** .5;
    cut.cord([[side * 3.4 * w, y + 9, z, r * 1.8], [side * 4.4 * w, y, z, r * 1.5], [side * 4.4 * w + out * .4, y - long * .35, z * 1.4, r], [side * 3 * w + out, y - long * .7, z * 1.8, r * .8], [out * 1.25 + side * 2.6 * cos(n), y - long, z * 2, .03]], 12, 4,
      (u): Hangs => { const s = step(.2, .8, u); return [[bone, 1 - s], [free, s]]; }, { uv: [d(7), low ? .5 : .3, .1, .1], coat: BONE, tint: (u) => .74 - .34 * u });
  }
}

/** How it stands: its wrist, which way its hand points (0 at the lens, a quarter turn to the right) and how far down, how far it is rolled about that, how its forearm leans, how far its fingers are shut and spread, and how far they stand on the floor. */
type Stand = readonly [x: number, y: number, z: number, way: number, dips: number, rolls: number, ex: number, ez: number, shut: number, spread: number, floor: number];
const N = 11;
/** One way each of the five has of its own, and what it does when nobody does anything. */
export type Own = { readonly pace: number; readonly rest: Stand; /** The finger that feels ahead while the others stand. */ readonly feels: number };

/** Drawn back over its fingers; out at him, all five open; round him; flat against the bars, a finger to each of five; in a fist on the floor; thrown open by a blow. */
const WINDS: Stand = [14, 86, -4, -30 * D, .7, 0, .35, 0, .1, 1.25, 0];
const STRIKES: Stand = [14, 70, 6, -74 * D, .12, 0, .5, 0, .16, 1.3, 0];
const GRIPS: Stand = [10, 68, 6, -74 * D, .42, 0, .5, 0, .98, .9, 0];
const HOLDS: Stand = [2, 80, 8, -6 * D, .95, 0, .1, 0, .38, 1.55, 0];
const FIST: Stand = [-10, 34, 0, -30 * D, .5, .25, .42, 0, 1.18, .55, 0];
const THROWN: Stand = [10, 78, -4, -10 * D, .5, .1, .3, 0, -.12, 1.5, 0];
const FALLS: Stand = [0, 86, 0, -24 * D, 1.3, 0, .1, 0, .06, 1.35, 0];
const LIMP: Stand = [6, 82, 0, -26 * D, 1.35, .1, .12, 0, .5, .7, 0];

/** Where the ends of its fingers stand round the middle of its knuckles: how far round from where the hand points, and how far off. */
const FEET = [[100 * D, 27], [42 * D, 33], [9 * D, 36], [-25 * D, 34], [-64 * D, 29]] as const;

/** What a hand is told beside how it feels: where it reaches as it strikes from where it hangs, in its own units, how far it is there, and how far each finger is into its own blow. */
export type Reach = { readonly to: THREE.Vector3; readonly out: number; readonly fingers: readonly number[] };

/** Builds one. `reach`: asked every frame, for one that strikes from where it hangs. */
export function reaching(kit: Kit, kind: Kind, own: Own, reach: (rig: THREE.Object3D) => Reach | null = () => null) {
  const { mood } = kit, f = frameOn(kit), tick = ticks();
  const upper = f.bone(), fore = f.bone(), bend = f.bone([0, -kind.fore, 0]), wrist = f.bone(), hand = f.bone();
  const threads = [f.bone([4, -UPPER * .7, 0], upper), f.bone([-4, -UPPER * .7, 0], upper), f.bone([4, -kind.fore * .4, 0], fore), f.bone([-4, -kind.fore * .4, 0], fore)];
  const fingers = DIGITS.map(({ long: [one, two] }) => [f.bone(), f.bone([0, -one, 0]), f.bone([0, -one - two, 0]), f.bone([0, -one, 0]), f.bone([0, -one - two, 0])] as const);
  const skin = bones(kit);
  f.wears(shaped(`3125 ${kind.name}`, (cut) => cutAll(cut, kind)), skin.material);
  const red = kind.wound ? opening(hand, WOUND.r * kind.thick, 5) : null;
  red?.root.position.set(0, -WOUND.down, 5.3 * kind.thick);
  room(kit.joint(kit.body), kind.low, kind.high);

  const now = new Array<number>(N).fill(0), W = new THREE.Vector3(), H = new THREE.Vector3(), out = new THREE.Vector3(), back = new THREE.Vector3(), side = new THREE.Vector3(), q = new THREE.Vector3(), E = new THREE.Vector3(), R = new THREE.Vector3(), lean = new THREE.Vector3(), basis = new THREE.Matrix4(), bent = new THREE.Vector3();
  const joints = DIGITS.map(() => Array.from({ length: 4 }, () => new THREE.Vector3())), free = Array.from({ length: 4 }, () => new THREE.Vector3());
  let clock = 0, wound = 0, struck = 0, hurt = 0, hurts = 9, running = 0, stride = 0, let_go = 0, fresh = true, seen = 0;
  /** Its own figure's root on a stage, where its arm goes up to the whole of it; null for a small picture of it. */
  let stage: THREE.Object3D | null | undefined;
  const onStage = (): THREE.Object3D | null => {
    if (stage != null) return stage;
    let o: THREE.Object3D | null = f.root;
    while (o !== null && o.userData['hangs'] !== true) o = o.parent;
    return (stage = o);
  };

  /** Lays the arm from the hand to where it hangs: as late as can be, when its figure stands where it is drawn, so that the end that is out of sight never moves. */
  function hangs(): void {
    const on = onStage();
    if (on !== null) {
      const [x, y] = kind.wound ? OUT_OF_SIGHT : hangsFrom(kit.who);
      f.root.updateMatrix();
      f.root.matrixWorld.multiplyMatrices(f.root.parent!.matrixWorld, f.root.matrix);
      R.set(x, y, on.getWorldPosition(q).z - .35).applyMatrix4(basis.copy(f.root.matrixWorld).invert());
    } else R.set(0, kind.high[1] * 1.9, 0);
    // Shut in, it is let go of: the hand and what is under the elbow stay, and the rest is drawn up.
    lean.set(now[6]!, 1, now[7]!).normalize();
    q.subVectors(R, W).normalize();
    lean.multiplyScalar(1 - .42 * (1 - let_go)).addScaledVector(q, .42 * (1 - let_go)).normalize();
    // As it is measured, and in a small picture of it, it ends where its own room does.
    const small = fresh || on === null;
    E.copy(W).addScaledVector(lean, small ? min(kind.fore, (kind.high[1] - 8 - W.y) / lean.y) : kind.fore);
    side.set(1, 0, 0);
    lay(fore, E, W, side, kind.fore);
    for (const b of [bend, wrist]) { b.position.copy(W); b.quaternion.copy(fore.quaternion).slerp(hand.quaternion, .5); }
    if (small || let_go >= 1) { upper.position.copy(W); upper.scale.setScalar(.001); return; }
    // The arm bows out a little on its way up, away from the middle of the room.
    q.copy(E).lerp(R, let_go);
    q.y += 14 * sin(PI * let_go);
    lay(upper, R, q, side, UPPER);
    upper.scale.x = upper.scale.z = clamp(R.distanceTo(q) / UPPER, .6, 1.12);
  }
  const updates = f.root.updateMatrixWorld;
  f.root.updateMatrixWorld = function (force) { hangs(); updates.call(this, force); };

  kit.move((time, attack, hit) => {
    const dt = tick(time), still = time === 0, { flees, down, goes, comes } = mood;
    if (!still) fresh = false; else if (fresh && seen++ > 0) fresh = false;
    clock = still ? 0 : clock + dt * own.pace;
    const t = clock + own.pace * 40, thin = kit.wears('thins', time), gone = mood.own, blow = max(0, attack);
    // A blow of its own: the stage has it lean back for a tenth of a second, and at him in one frame.
    struck = still ? step(.3, .62, blow) : eases(struck, step(.3, .5, blow), dt, 60, 9);
    wound = still ? 0 : eases(wound, blow > .02 && blow < .3 ? 1 : 0, dt, 26, 14);
    hurts = still ? 9 : hit > .5 && hurt < .3 ? 0 : hurts + dt;
    hurt = still ? hit : eases(hurt, hit, dt, 70, 14);
    const runs = abs(flees);
    running = still ? min(1, runs) : eases(running, max(min(1, runs), step(.05, .5, abs(goes))), dt, 22, 9);
    stride += dt * (flees !== 0 ? 21 : min(24, 9 + 8 * abs(goes)));
    const asleep = kit.stands('sleeps', time), fist = step(0, 1, down), penned = max(kit.wears('penned', time), kit.wears('shoves', time)) * (1 - fist), shoves = kit.wears('shoves', time) * (1 - fist);
    // It comes down out of the dark with its fingers shut, opens them in the air, and is on the floor with all five at once.
    const above = comes === null ? 0 : 1 - step(0, 1, clamp(comes / 760)) , opens = comes === null ? 0 : trip(comes, 330, 560, 700, 800), lands = comes === null ? 0 : trip(comes, 750, 800, 840, 1040);
    // The first hand's arm stays on it: one sees all of it on the page that follows.
    const holds_on = kind.wound ? 0 : fist;
    let_go = still || fresh ? holds_on : holds_on > .4 ? min(1, let_go + dt / .42) : max(0, let_go - dt / .5);

    // Thrown out at him with all its fingers open, it closes on him as it is there.
    const there = mood.aim === null ? step(.55, .95, blow) : step(.84, .99, clamp(mood.across / min(-.01, mood.aim.across + PREY.short)));

    const calm = (1 - running) * (1 - fist) * (1 - above) * (1 - .8 * thin) * (1 - asleep);
    // It stands quite still, and then has moved: from place to place in a tenth of a second.
    const span = 2.1, turn = t / span, n = Math.floor(turn), into = still ? 1 : step(0, .06, turn - n);
    const shifts = (salt: number): number => (still ? 0 : mix(dice(n - 1, salt + own.feels), dice(n, salt + own.feels), into) - .5);
    const breath = still ? 0 : sin(t * 1.5);
    for (let k = 0; k < N; k++) now[k] = own.rest[k]!;
    now[0]! += 8 * shifts(1) * calm; now[1]! += (7 * shifts(2) + .8 * breath) * calm; now[3]! += .5 * shifts(3) * calm; now[4]! += .22 * shifts(4) * calm; now[5]! += .3 * shifts(5) * calm; now[6]! += .3 * shifts(6) * calm;
    const to = (s: Stand, much: number): void => { if (much > 0) for (let k = 0; k < N; k++) now[k] = mix(now[k]!, s[k]!, much); };
    to(WINDS, wound); to(HOLDS, penned); to(STRIKES, struck); to(GRIPS, struck * there); to(THROWN, .8 * hurt); to(FALLS, max(opens, above)); to(LIMP, max(thin, .0)); to(FIST, max(fist, asleep * .7));
    now[1]! += 150 * above ** 1.4 - 12 * lands - 6 * running + 5 * abs(sin(stride)) * running + 190 * gone;
    now[8] = max(now[8]!, 1.1 * step(.55, 1, above));
    now[0]! += shoves * (-4 - 5 * (.5 + .5 * sin(time * 7.3)));
    now[10] = now[10]! * (1 - .55 * lands * 0) * (1 - above > .02 && comes !== null ? step(690, 770, comes) : 1);
    if (running > 0) now[10] = mix(now[10]!, 1, running);

    let [x, y, z, way, dips, rolls] = now as [number, number, number, number, number, number];
    const shut = now[8]!, spread = now[9]!, floor = now[10]!;
    // From where it hangs over the cage to him: the whole hand goes, and each finger has its own blow.
    const goal = reach(kit.body.parent!), far = goal === null ? 0 : max(0, goal.out), draws = goal === null ? 0 : max(0, -goal.out);
    if (goal !== null) {
      x = mix(x, goal.to.x, far) + 26 * draws; y = mix(y, goal.to.y, far) + 20 * draws + 26 * sin(PI * clamp(far)); z = mix(z, 16, far);
      way = mix(way, -78 * D, far); dips = mix(dips, .34, far) - .35 * draws; rolls = mix(rolls, 0, far);
      now[6] = mix(now[6]!, .55, far);
    }
    W.set(x, y, z);
    out.set(sin(way), 0, cos(way));
    H.copy(out).multiplyScalar(cos(dips)).addScaledVector(UP, -sin(dips));
    back.copy(UP).multiplyScalar(cos(dips)).addScaledVector(out, sin(dips)).applyAxisAngle(H, rolls);
    q.copy(H).negate();
    side.crossVectors(q, back).normalize();
    hand.position.copy(W);
    hand.quaternion.setFromRotationMatrix(basis.makeBasis(side, q, back));
    if (thin > 0 || gone > 0) hand.position.y += 2 * sin(t * 1.1) * thin;

    // Its fingers: each from its knuckle, shut as far as the hand is, or stood on the floor round it.
    const knuckle = bent.copy(W).addScaledVector(H, PALM * .9), drums = still ? 0 : calm * step(.42, .5, turn - n) * (1 - step(.86, .94, turn - n)) * (dice(n, 77 + own.feels) > .35 ? 1 : 0);
    DIGITS.forEach((g, k) => {
      const j = joints[k]!, thumb = k === 0, [one, two, three] = g.long, own_ = goal?.fingers[k] ?? 0, fan = g.turn * (thumb ? 1 : spread) + (thumb ? .22 * (spread - 1) : 0);
      const root = j[0]!.copy(W).addScaledVector(side, g.at[0] * kind.thick).addScaledVector(H, -g.at[1]).addScaledVector(back, .2);
      const wave = still ? .1 * sin(k * 1.7) : .10 * sin(t * 1.9 - k * .8) * (1 - fist), curl = mix(shut + wave * (1 - fist), goal === null ? 0 : mix(.62, .12, own_), far) - .35 * draws;
      // As it hangs in the air: out along the hand, and shut toward its palm bone by bone.
      let a = (thumb ? .5 : .16) + curl * (thumb ? .75 : 1.12) + (goal === null ? 0 : -.25 * own_ * far), fromp = root;
      const lies = q.copy(H).applyAxisAngle(back, fan).clone();
      [one, two, three].forEach((l, i) => {
        free[i + 1]!.copy(fromp).addScaledVector(lies, l * cos(a)).addScaledVector(back, -l * sin(a));
        fromp = free[i + 1]!;
        a += (i === 0 ? .3 : .22) + curl * (i === 0 ? 1.35 : .85) * (thumb ? .7 : 1);
      });
      if (floor > 0) {
        const [round, off] = FEET[k]!, dir = way + round * (thumb ? 1 : .55 + .45 * spread), phase = stride + k * 2.51;
        // They drum, one after another; one feels ahead; at a run three are down while two go on.
        const taps = drums * max(0, sin(t * 8.5 + k * .95)) ** 5 * (thumb ? .2 : 1), feels = k === own.feels ? calm * trip(turn - n, .05, .12, .3, .4) : 0, high = max(0, cos(phase)) * running;
        const ahead = sin(phase) * 13 * running * (flees !== 0 ? -Math.sign(flees) : Math.sign(goes) || -1), reachs = off * (1 + .16 * feels * 2) * mix(1, 1.18, lands);
        const foot = j[3]!.set(knuckle.x * (1 - .0) + sin(dir) * reachs + ahead, 1 + 6 * taps + 9 * feels + 11 * high, knuckle.z * .4 + cos(dir) * reachs * .8);
        foot.x -= 7 * shifts(1) * calm;
        // Its joints stand up and out over it.
        const lift = .55 * (one + two) * .5 + 3 * taps + 4 * high;
        j[1]!.lerpVectors(root, foot, .36).addScaledVector(UP, lift).addScaledVector(q.subVectors(foot, root).setY(0).normalize(), 3);
        j[2]!.lerpVectors(root, foot, .8).addScaledVector(UP, lift * .62).addScaledVector(q, 3);
        for (let i = 1; i < 4; i++) j[i]!.lerpVectors(free[i]!, j[i]!, floor);
        keeps(j, g.long, 4);
        if (floor > .5) for (let i = 1; i < 4; i++) j[i]!.y = max(.9, j[i]!.y);
      } else for (let i = 1; i < 4; i++) j[i]!.copy(free[i]!);
      const [A, B, C, P, Q] = fingers[k]!;
      // The back of a finger is up and out over its bend, so its nail is.
      const over = bent.copy(back).addScaledVector(UP, .5 * floor).addScaledVector(q.subVectors(j[3]!, j[0]!).normalize(), .15).normalize(), across = q.subVectors(j[0]!, j[3]!).cross(over).normalize().clone();
      knuckle.copy(W).addScaledVector(H, PALM * .9);
      lay(A, j[0]!, j[1]!, across); lay(B, j[1]!, j[2]!, across); lay(C, j[2]!, j[3]!, across);
      P.position.copy(j[1]!); P.quaternion.copy(A.quaternion).slerp(B.quaternion, .5);
      Q.position.copy(j[2]!); Q.quaternion.copy(B.quaternion).slerp(C.quaternion, .5);
    });
    threads.forEach((b, k) => { b.rotation.set(still ? 0 : .3 * sin(t * 1.3 + k * 2), 0, (still ? 0 : .26 * sin(t * .9 + k * 1.7)) + .8 * (k % 2 ? 1 : -1) * hurt - .5 * running); });
    // It burns through its back: higher as it winds up, white hot for a moment as it strikes, and shut with the hand.
    if (red !== null) {
      const flares = max(struck, far, .7 * wound, hurts < .22 ? 1 : 0), open = mood.comes !== null ? 1 : 1;
      red.at(open * (1 - .82 * fist) * (1 + .1 * flares), (.52 + .14 * breath + 1.1 * flares) * (1 - .6 * fist) * (1 - .4 * asleep), still ? .12 : .12 + .08 * sin(t * .6) + .4 * wound, still ? .35 : t * .24 + 1.3 * struck);
    }
    // What is left of its picture on the last turn, by fits, and as it goes.
    const fits = max(0, sin(time * 7.3) * sin(time * 2.9)) ** 2;
    skin.gone.value = clamp(max(thin * (.10 + .22 * fits), gone * 1.05));
    skin.beat.value = Math.floor(time * 14) % 97;
    // In its own place one sees where it comes from.
    skin.hides.value = 1 - thereNow().level;
    skin.drains.value = thereNow().level;
    kit.body.rotation.set(0, 0, 0);
  });
  return { skin, frame: f };
}

const KIND: Kind = { name: 'limb', fore: 50, thick: 1, wound: false, low: [-52, 0, 0], high: [46, 112, 0] };
/** The five, in the order they come: one feels the floor, one stands on its fingers straight down, one is up and held out to him, one rests on its knuckles, and one lies low along the floor toward him. */
const OWN: readonly Own[] = [
  { pace: 1, feels: 1, rest: [6, 58, 0, -30 * D, 1.0, .1, .16, 0, .2, 1.1, 1] },
  { pace: 1.2, feels: 3, rest: [0, 66, 0, -8 * D, 1.32, 0, -.1, 0, .2, 1.3, 1] },
  { pace: .86, feels: 1, rest: [18, 78, 4, -62 * D, .34, .15, .3, 0, .34, 1.2, 0] },
  { pace: 1.1, feels: 4, rest: [-2, 56, 0, 14 * D, 1.12, -.2, .2, 0, .4, .9, 1] },
  { pace: .94, feels: 2, rest: [20, 50, 0, -52 * D, .74, .2, .34, 0, .15, 1.2, 1] },
];
export const limbOf: Build = (kit) => { reaching(kit, KIND, OWN[kit.who % 5]!); };
