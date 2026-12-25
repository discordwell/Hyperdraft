import * as THREE from 'three';
import type { Build, Point } from '../kit.ts';
import { ease, swell } from '../foe-pose.ts';
import { ringing, rings } from './rings.ts';
import { cloth, man, rod, toward, type Bones, type Foot, type Hold, type Man, type Pose } from '../man.ts';

// SCP-096 (the one nobody may look at): how it stands and what it does, for the body out of its painting
// (figures/foes/scp_096.glb). Starved, white, its arms and legs far too long, its face in both hands. It sits on the floor
// with its back to him and sobs; once a card is aimed at it, it stands up and is still, and then it runs at him, long
// steps, and strikes with the hand that is nearer to us, and the other one stays on its face. Nobody ever sees a face: in
// every pose a hand is on it. All numbers are hundredths of its height as it stands bent; +x is its left, y up, z ahead.
const { sin, cos, max, min, abs, PI } = Math;

const mirrorPoint = (p: Point): Point => [-p[0], p[1], p[2]];
const mirrorFoot = (f: Foot): Foot => [-f[0], f[1], f[2], -f[3], f[4]];
const mirrorHold = (h: Hold): Hold => [-h[0], h[1], h[2], -h[3], h[4], h[5], -h[6], h[7], h[8]];
// ---- measured (rig/rest.py)
/** Its own measures: arms and legs far too long for it. */
export const STARVED: Bones = { hip: [7.068, 0, -0.001], thigh: 30.25, shin: 33.94, ankle: 8.52, waist: 8, shoulder: [9.937, 24.072, -5.4], arm: 28.59, fore: 27.42, wrist: 4.6, neck: 31.08 };
/** Where a hand is that lies on the face, from the joint of the neck and turned as the head is: the middle of the palm, the way of the fingers, the way the palm looks. Its left one; the right one is its mirror image. */
const FACE = { at: [3.736, -3.335, 14.587], fingers: [0.335, 0.942, 0.019], palm: [0.007, 0.018, -1] } as const;
const restHand: Hold = [33.234, -25.368, 1.468, 0.32, -0.571, 0.756, -0.612, 0.484, 0.625], restFoot: Foot = [10.913, 14.137, 1.197, -0.121, 0.376], restElbow: Point = [0.477, 0.094, -0.874], restKnee: Point = [-0.157, 0.461, 0.874];
/** How the body in its file rests: both legs in a step, both arms flung back. Nobody ever sees it so. */
const RESTS: Pose = { hips: [0, 59.043, 0], pelvis: [0.2, 0, 0], chest: [0.6132, 0, 0], head: [-0.6387, 0, 0], tool: [0, 0, 20, 0, 0, 0], free: [1, 1], feet: [mirrorFoot([restFoot[0], restFoot[1] - -0.487, restFoot[2], restFoot[3], restFoot[4]]), [restFoot[0], restFoot[1] - -0.487, restFoot[2], restFoot[3], restFoot[4]]], knees: [mirrorPoint(restKnee), restKnee], hands: [mirrorHold(restHand), restHand], elbows: [mirrorPoint(restElbow), restElbow] };
// ---- until here

const like = (pose: Pose, change: Partial<Pose>): Pose => ({ ...pose, ...change });
const turn = new THREE.Euler(0, 0, 0, 'YXZ'), at = new THREE.Vector3(), way = new THREE.Vector3(), palm = new THREE.Vector3(), TURN = new THREE.Quaternion(), OVER = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
/** A hand laid on the face, however the head is turned; `off` how far it is lifted from it, `over` how far it is moved round to the middle, for one that covers all of it alone. */
function onFace(side: -1 | 1, head: Point, off = 0, over = 0): Hold {
  TURN.setFromEuler(turn.set(...head)).multiply(OVER.setFromAxisAngle(UP, -side * over));
  palm.set(FACE.palm[0] * side, FACE.palm[1], FACE.palm[2]).applyQuaternion(TURN);
  way.set(FACE.fingers[0] * side, FACE.fingers[1], FACE.fingers[2]).applyQuaternion(TURN);
  at.set(FACE.at[0] * side, FACE.at[1], FACE.at[2]).applyQuaternion(TURN).addScaledVector(palm, -off);
  return [at.x, at.y + STARVED.neck, at.z, way.x, way.y, way.z, palm.x, palm.y, palm.z];
}
/** A way in the room as the chest has it, however far it is bent over. */
const inChest = (p: Pose, x: number, y: number, z: number): Point => { const a = p.pelvis[0] + p.chest[0]; return [x, y * cos(a) + z * sin(a), z * cos(a) - y * sin(a)]; };
const Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion();
/** Turns its head so in the room, however its trunk is bent and turned: `yaw` to its left, `bow` forward, `tilt` to its left shoulder. */
function looks(p: Pose, yaw: number, bow: number, tilt = 0): Pose {
  Q2.setFromEuler(turn.set(...p.pelvis)).multiply(Q3.setFromEuler(turn.set(...p.chest))).invert().multiply(Q3.setFromEuler(turn.set(bow, yaw, tilt)));
  turn.setFromQuaternion(Q2);
  return like(p, { head: [turn.x, turn.y, turn.z] });
}
/** Lays its hands on its face: `right`, `left` how much, 0 to 1. `out`: how far the elbows go to the sides, `ahead` how far before it, `near` both for its left one, where it is another way. */
function hides(p: Pose, right = 1, left = 1, { out = .25, ahead = 1.4, off = 0, over = 0, near = [out, ahead] }: { out?: number; ahead?: number; off?: number; over?: number; near?: readonly [out: number, ahead: number] } = {}): Pose {
  const blend = (a: Hold, b: Hold, k: number): Hold => a.map((x, i) => x + (b[i]! - x) * k) as unknown as Hold, mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  return like(p, {
    hands: [blend(p.hands[0], onFace(-1, p.head, off, over), right), blend(p.hands[1], onFace(1, p.head, off, over), left)],
    elbows: [mix(p.elbows[0], inChest(p, -out, -1, ahead * .2), right), mix(p.elbows[1], inChest(p, near[0], -1, near[1]), left)],
  });
}

/** How high its crown is as it stands bent over. */
const TALL = 96.5;
/** How far its chest is turned from us to him. */
const TURNED = 1.22;
const HIPS = new THREE.Matrix4(), CHEST = new THREE.Matrix4(), Q1 = new THREE.Quaternion(), V1 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
/** A hand somewhere in the room: its middle (across, up, ahead of its feet), the way its fingers go and the way its palm looks; however its chest is bent and turned. */
function there(p: Pose, place: Point, fingers: Point, looks: Point): Hold {
  HIPS.compose(V1.set(...p.hips), Q1.setFromEuler(turn.set(...p.pelvis)), ONE);
  CHEST.compose(V1.set(0, STARVED.waist, 0), Q1.setFromEuler(turn.set(...p.chest)), ONE);
  HIPS.multiply(CHEST).invert();
  at.set(...place).applyMatrix4(HIPS); way.set(...fingers).transformDirection(HIPS); palm.set(...looks).transformDirection(HIPS);
  return [at.x, at.y, at.z, way.x, way.y, way.z, palm.x, palm.y, palm.z];
}
/** Its near hand there, the other on its face; `elbow`: which way that elbow points in the room. */
const strikes = (p: Pose, place: Point, fingers: Point, looks: Point, elbow: Point): Pose => {
  const hand = there(p, place, fingers, looks), pole = there(p, [0, 0, 0], elbow, [1, 0, 0]);
  return hides(like(p, { hands: [p.hands[0], hand], elbows: [p.elbows[0], [pole[3], pole[4], pole[5]]] }), 1, 0, { over: .5 });
};
/** As it stands both elbows hang straight down, clear of its knee. */
const HANGING = { near: [-.7, -.2] } as const;
const HANGS: readonly [Hold, Hold] = [[-20, -26, 14, -.1, -.95, .3, .8, .1, -.4], [20, -26, 14, .1, -.95, .3, -.8, .1, -.4]];
const BENT: Pose = looks({ hips: [0, 54, 0], pelvis: [.26, 0, 0], chest: [.82, 0, 0], head: [-.42, .72, .1], tool: [0, 0, 20, 0, 0, 0], free: [1, 1],
  feet: [[-7, -28, 0, -.12, .92], [8, 18, 0, .10, 0]], knees: [[-.12, 0, 1], [.14, 0, 1]], hands: HANGS, elbows: [[-.4, -.6, -1], [.4, -.6, -1]] }, .80, .16);
/** As it was painted: bent over in a step, its face in both hands. */
export const STANDS: Pose = hides(BENT, 1, 1, HANGING);
/** Once a card is aimed at it: up, and still. */
const SEEN: Pose = hides(looks(like(BENT, { hips: [0, 56, -2], pelvis: [.12, 0, 0], chest: [.60, 0, 0] }), .92, .08), 1, 1, { off: .2, ...HANGING });
/** On the floor, a closed triangle: its hips flat on it, its feet side by side, its knees drawn up before its chest, and its long forearms upright between them, its face in its hands over its knees. */
const FLOOR: Pose = { ...BENT, hips: [0, 6.4, -14], pelvis: [-.14, 0, 0], chest: [.50, 0, 0], head: [.12, 0, 0], feet: [[-7, 24.5, 0, -.06, 0], [7, 24.5, 0, .06, 0]], knees: [[-.16, 1, .4], [.16, 1, .4]] };
const sits = (heave: number, bow = 0): Pose => hides(looks(like(FLOOR, { chest: [.50 + .05 * heave + bow, 0, 0] }), .06, .66 + .02 * heave + bow * 1.2, .012 * heave), 1, 1, { out: .12, ahead: 1.1, off: -.1 });
/** Struck: both hands press harder, its back goes round, one step back. */
const HIT: Pose = hides(looks(like(BENT, { hips: [0, 50, -7], pelvis: [.10, 0, 0], chest: [1.02, 0, 0], feet: [[-8, -33, 0, -.12, .6], [8, 9, 0, .1, 0]] }), .45, .85), 1, 1, { out: .3, ahead: .9, off: -.4 });
/** Before its blow, and as it runs over: the near arm drawn far back, the other hand on its face. */
const DRAWS: Pose = strikes(looks(like(BENT, { hips: [0, 53, 0], pelvis: [.30, -.25, 0], chest: [.62, -.34, .10] }), -.12, .5), [33, 95, -16], [-.12, .9, -.1], [-.2, .1, 1], [.7, .5, -1]);
/** The blow: its long arm comes over and down, fingers spread, all its weight behind it. */
const STRIKES: Pose = strikes(looks(like(BENT, { hips: [0, 48, 12], pelvis: [.42, -.30, 0], chest: [.62, -.42, -.10], feet: [[-7, -36, 0, -.1, 1.0], [8, 28, 0, .05, 0]] }), -.22, .45), [-6, 50, 78], [-.10, -.25, 1], [-.1, -1, -.25], [.8, .5, -.2]);
/** Blind, both hands over its face. */
const BLIND: Pose = hides(looks(like(BENT, { hips: [0, 54, 2], pelvis: [.24, 0, 0], chest: [.62, 0, 0] }), .12, .38), 1, 1, { out: .5, ahead: 1.5 });

/** Its legs at a run, very long steps, `phase` round of two of them, `k` how much of it. */
function steps(p: Pose, phase: number, k: number): Pose {
  const leg = (n: 0 | 1): Foot => { const a = phase + n * PI, ahead = sin(a), lifts = max(0, cos(a)); return [n === 0 ? -5.5 : 5.5, 4 + 31 * ahead * k, (17 * lifts + 2.5 * max(0, -ahead)) * k, 0, (1.05 * max(0, -ahead + .35 * lifts) - .25 * max(0, ahead) * (1 - lifts)) * k]; };
  return like(p, { hips: [0, p.hips[1] - 2.5 * k + 5 * abs(cos(phase)) * k, p.hips[2]], pelvis: [p.pelvis[0], p.pelvis[1] + .16 * sin(phase) * k, 0], chest: [p.chest[0], p.chest[1] - .22 * sin(phase) * k, p.chest[2]], feet: [leg(0), leg(1)], knees: [[-.10, 0, 1], [.10, 0, 1]] });
}
/** All of it turned on the spot. */
function round(p: Pose, by: number): Pose {
  const c = cos(by), s = sin(by), go = (x: number, z: number): [number, number] => [x * c + z * s, z * c - x * s], foot = (f: Foot): Foot => { const [x, z] = go(f[0], f[1]); return [x, z, f[2], f[3] + by, f[4]]; }, knee = (k: Point): Point => { const [x, z] = go(k[0], k[2]); return [x, k[1], z]; }, [x, z] = go(p.hips[0], p.hips[2]);
  return like(p, { hips: [x, p.hips[1], z], pelvis: [p.pelvis[0], p.pelvis[1] + by, p.pelvis[2]], feet: [foot(p.feet[0]), foot(p.feet[1])], knees: [knee(p.knees[0]), knee(p.knees[1])] });
}
/** How far round it sits: its back to the Beast, its side to us, and the turn the stage has in that (foe-acts.ts `sobs`). */
const BACK = .58, SPUN = 2.35;
/** How far the middle of it is from its hips then, to the right. */
const ASIDE = 9;
/** Where its head is as it sits, across and up from its place in the picture, and how many rings a sob sends out. */
const HEAD = [-6, 42] as const, SOBS = 4;
/** How a sob goes through it, -1 to 1: three short ones and a long breath. */
const sobbing = (t: number): number => { const r = (t % 3.4) / 3.4; return r < .62 ? sin(r / .62 * 6 * PI) * (1 - r) : -.5 * sin((r - .62) / .38 * PI); };

export const starved: Build = kit => {
  // No `kit.face`: whoever points at it sees no more of it than anybody else.
  const him: Man = man(kit, TURNED, STARVED);
  // Nobody sees this one: it is as tall and as broad as the body that goes by it, for whatever measures it, and stands in for it until its picture is here.
  const white = cloth(0xd9d1d2), { chest, pelvis, head, thighs, shins, feet, arms, fores, hands } = him;
  rod(pelvis, white, [0, -2, 0], [0, 8, 0], 9, 8); rod(chest, white, [0, 0, 0], [0, STARVED.shoulder[1], 0], 8, 9.6); rod(chest, white, [0, STARVED.shoulder[1], 0], [0, STARVED.neck, 0], 5, 3.4);
  for (const k of [0, 1] as const) { rod(thighs[k], white, [0, 0, 0], [0, -STARVED.thigh, 0], 2.9, 2.3); rod(shins[k], white, [0, 0, 0], [0, -STARVED.shin, 0], 2.4, 1.5); rod(feet[k], white, [0, -STARVED.ankle + 1.4, -3], [0, -STARVED.ankle + 1.2, 13], 1.4, 1.2); rod(arms[k], white, [0, 0, 0], [0, -STARVED.arm, 0], 2.2, 2); rod(fores[k], white, [0, 0, 0], [0, -STARVED.fore, 0], 2, 1.4); rod(hands[k], white, [0, -4, 0], [0, 12, 0], 2.4, 1.6); }
  // The stage measures how high it is while it rests: as high as it stands bent, from the floor to its crown.
  rod(him.stage, white, [0, .01, 0], [0, TALL, 0], 1);
  // The body out of the file is laid on this pose, once.
  him.stand(RESTS);
  let last = 0, phase = 0, first = true;
  // Its blow as the stage tells it: over to him in one bound, a breath before him, and then the last of the way as it lands. Until that its arm stays drawn back.
  let began = 0, bounds = false, waits = false, lands = 0;
  // How far it has slid down the bars it ran up against.
  let slides = 0;
  // How long it has been in flight.
  let fled = 0;
  // Whether it has got up for that: its seat is not taken again before the page has said so.
  let up = false;
  // Its sob, as he gets it: rings that go out from its head to him.
  const air = kit.joint(kit.body), sound = rings(air, SOBS, ringing(17, 1, .72), 0xdfeaf4);
  // How far before its middle the hand lands: it stops so far short of him that its head is not lost before his body.
  kit.reaches(-62);
  kit.move((time, attack, hit) => {
    if (first) { first = false; him.stand(RESTS); return; }
    const { flees, down, goes } = kit.mood, dt = max(0, min(.1, time - last)); last = time;
    const sobs = kit.wears('sobs', time), seen = kit.stands('seen', time), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * (1 - down), still = 1 - max(seen, abs(attack), hit);
    const heave = sobbing(time) * (.4 + .6 * still), breath = sin(time * 1.5);
    let p = STANDS;
    p = hides(looks(like(p, { chest: [p.chest[0] + .035 * heave, 0, 0], hips: [0, p.hips[1] + .25 * breath, 0] }), .80 + .012 * sin(time * 21) * still, .16 + .015 * heave), 1, 1, HANGING);
    p = toward(p, SEEN, seen);
    if (attack < 0) p = toward(p, DRAWS, min(1, -attack));
    const pace = min(1, abs(goes) / 1.6), blind = flees !== 0;
    // Driven in out of its seat it has to get up first, and only then runs.
    fled = blind ? fled + dt : 0;
    const upright = blind ? ease(fled, .02, .34) : 0;
    if (flees > 0) up = true; else if (sobs < .01) up = false;
    phase += (blind ? dt * 2.1 * upright : -Math.sign(goes) * min(dt * 2.7, abs(goes) * dt * .42)) * 2 * PI;
    if (!blind && pace > .02) p = toward(p, steps(goes < 0 ? DRAWS : SEEN, phase, 1), pace);
    if (attack <= .02) [began, bounds, waits, lands] = [time, false, false, 0];
    else if (sobs < .5) {
      if (!bounds && goes < -.1) [bounds, lands] = [true, 0];
      waits ||= bounds && time - began > .28 && attack > .95 && goes > -2.5;
      if (!bounds) lands = 1;
      else if (lands > 0 || (waits && goes < -3) || time - began > .5) lands = min(1, lands + dt / .06);
      p = toward(toward(p, DRAWS, bounds ? min(1, attack * 1.5) : 0), STRIKES, lands * min(1.06, attack));
    }
    p = toward(p, HIT, hit);
    if (blind) p = steps(BLIND, phase, upright);
    if (shoves > .01) p = toward(p, hides(like(BLIND, { hips: [0, 50, 6 + 2 * sin(time * 5)], chest: [.8 + .06 * sin(time * 5), 0, 0], feet: BENT.feet })), shoves);
    const weeps = kit.mood.own, heaves = swell(weeps, .1, .34, .8);
    // In the cage, its door open or shut: round, its back to the far bars, and down them into the corner, and sobs.
    const goesDown = blind ? 0 : up ? 1 - shoves : kit.stands('huddles', time);
    slides = dt === 0 ? goesDown : slides + max(-dt / .3, min(dt / .5, goesDown - slides));
    const corner = max(down, slides), seat = max(up && !blind ? 0 : sobs * (1 - upright), sleeps, corner), spun = weeps > 0 ? 0 : SPUN * kit.stands('sobs', time);
    // Its Sob hits from where it sits: only its shoulders go.
    if (seat > .001) {
      const quiet = sleeps > max(sobs, corner), sits_ = quiet ? sits(.35 * breath, .12) : sits(sobbing(time) + 3.4 * heaves + 2 * hit * corner, .16 * hit + .10 * heaves);
      // It turns on its feet before it goes down, and goes up before it turns.
      p = round(toward(p, sits_, ease(seat, .2, 1)), (BACK + SPUN) * ease(seat, 0, .6));
    }
    // The stage turns whoever sits so, and whoever strikes to him (foe-acts.ts `sobs`): what is here is how it stands in the room.
    if (spun !== 0) p = round(p, -spun);
    him.fists[1] = -.55 * max(0, max(attack, -attack * .8, goes < 0 ? pace * .8 : 0)) * (1 - sobs); him.fists[0] = 0;
    // The stage turns everybody it is asked to look at to us (cast.ts `lens`). Not this one: it stays as it stands.
    const runs = blind ? -Math.sign(flees) * upright : -.35 * pace * (1 - sobs), away = (-TURNED - kit.body.rotation.y) * (1 - abs(runs));
    him.stand(abs(away) > .002 ? round(p, away) : p, [null, null], runs);
    // On the floor all of it is before its hips: it is moved back over its place, or its number stands over nobody. And the stage has it on its way from the first moment on: until it is up it stays where it sat, and then it is quicker.
    const unit = 1 / kit.body.parent!.scale.x, still_ = blind ? -kit.mood.ran * unit * (1 - ease(fled, .2, .8)) : 0;
    TURN.copy(kit.body.quaternion).invert();
    him.stage.position.set(-ASIDE * seat + still_, 0, 0).applyAxisAngle(UP, -spun).applyQuaternion(TURN);
    // The rings lie in the picture, however it is turned.
    const { aim } = kit.mood, sent = weeps > 0 && aim !== null;
    air.quaternion.copy(TURN).multiply(OVER.setFromAxisAngle(UP, -spun));
    sound.forEach((one, k) => {
      const u = sent ? (weeps - .13 - .09 * k) / .37 : 0;
      one.visible = u > 0 && u < 1.12;
      if (!one.visible || aim === null) return;
      const far = min(1, u), size = .6 + 1.4 * far;
      one.position.set(HEAD[0] + (aim.across * unit + 16 - HEAD[0]) * far, HEAD[1] + (aim.up * unit + 8 - HEAD[1] * .2) * far, 24);
      one.quaternion.identity(); one.scale.set(size, size, 1);
      one.material.opacity = .75 * min(1, 6 * u) * (1 - ease(u, .8, 1.12));
    });
  });
};
