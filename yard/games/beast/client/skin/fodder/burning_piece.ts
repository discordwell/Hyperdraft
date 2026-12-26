import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { Bend } from '../big/bend.ts';
import { Forge, V, mix, step, turned } from '../big/forge.ts';
import { BRASS, CHAR, EYE, FIRE, HAIR, type Heat, JOINTS as J, LINEN, PIPE, SHOE, SKIN, man as shapes, manOn } from '../big/scp_457.ts';
import { heave } from '../foe-pose.ts';
import { BALL, BREAKS, Blaze, RIBBON, SMOKE, type Strip, TONGUE } from './blaze.ts';
import { Spring } from './coats.ts';
import { Clock, Penned } from './nap.ts';
import { Throws, toHim } from './throws.ts';

// A piece of SCP-457 (2026-12-26, after its page: https://scp-wiki.wikidot.com/scp-457): when he has burned enough he splits in
// two. This is the man out of the Doorman's furnace again, at half the size and on his own two feet: the same body on the same
// bones (../big/scp_457.ts `man`), burning lower and redder. He is a waiter who happens to be on fire: whatever he does, he does
// it upright and with one hand in the small of his back.
const { sin, cos, min, max, abs, PI, sign } = Math;

/** How far he is turned to the Beast as he stands. */
const TURN = .44;

/**
 * The same fire with less in it: what was gold on him is orange, what was orange is ember. `fire.w`: how low he burns. And he is
 * seen by himself, larger, on his page of the wiki: his eyes have a pupil, and look at whom he waits on. Asleep he is all but out:
 * his clothes are burnt cloth and he is ash, and what is left of the fire is in his cracks.
 */
const LOW = { ...FIRE, made: `${FIRE.made}
  if (kind == ${EYE}) m.lit = vec3(3.4, 1.9, .62) * fire.z * smoothstep(.45, .85, length(vec2(w.x - 3.1 * sign(w.x) + .35, w.y - 10.2)));
  float gone_ = 1. - smoothstep(0., .6, fire.z);
  if (kind == ${CHAR} || kind == ${SHOE}) { m.rim = -1.; m.lit *= 1. + 16. * gone_ * (.8 + .2 * sin(clock_ * 1.1 + p.y * .05)); }
  else if (kind == ${SKIN} || kind == ${LINEN} || kind == ${HAIR}) m.c *= mix(vec3(1.), vec3(.62, .68, .74), gone_);
  else if (kind == ${PIPE}) { m.c *= 1. - .8 * gone_; m.lit = mix(m.lit, vec3(2.4, .34, .02) * lumps(p * .35 + vec3(0., clock_ * .15, 0.), 0.), gone_); }
  else if (kind != ${BRASS} && kind != ${EYE}) { m.c *= mix(vec3(1.), vec3(.42, .38, .38), gone_); m.lit *= 1. - .72 * gone_; m.rim = mix(m.rim, -1., step(.5, gone_)); }\n  m.lit *= mix(vec3(1.), kind == ${SKIN} ? vec3(.80, .47, .27) : vec3(.70, .34, .17), fire.w);` };

// ---- how he stands -----------------------------------------------------------------------------------------------------

/**
 * One way he stands, in his own measure (186 to the top of his head), his front to +z: where his hips are and how they are turned; how his
 * chest and his head are; where each hand is from its shoulder, and which way that elbow points; each foot, with how far its heel is up; each knee's way.
 */
type Way = Float32Array;
type Says = { hips?: readonly number[]; turn?: readonly number[]; chest?: readonly number[]; head?: readonly number[]; hand?: readonly number[]; elbow?: readonly number[]; other?: readonly number[]; far?: readonly number[]; feet?: readonly number[]; knees?: readonly number[]; rolls?: readonly number[] };
const HIPS = 0, TURNED = 3, CHEST = 6, HEAD = 9, HAND = 12, ELBOW = 15, OTHER = 18, FAR = 21, FEET = 24, KNEES = 32, ROLLS = 38, ALL = 40;
const AT = { hips: HIPS, turn: TURNED, chest: CHEST, head: HEAD, hand: HAND, elbow: ELBOW, other: OTHER, far: FAR, feet: FEET, knees: KNEES, rolls: ROLLS } as const;
const way = (says: Says, from?: Way): Way => {
  const to = new Float32Array(ALL);
  if (from !== undefined) to.set(from);
  for (const [name, numbers] of Object.entries(says)) to.set(numbers, AT[name as keyof Says]);
  return to;
};
/** The hand in the small of his back. */
const BEHIND = [-13, -44, -14] as const;
const STANDS = way({ hips: [0, 97, 0], turn: [0, -.05, 0], chest: [0, -.06, 0], head: [.02, -.22, 0], hand: [-9, -52, 9], elbow: [-.7, 0, -.9], other: BEHIND, far: [.9, -.3, -.5], feet: [-7.2, 8, 2, 0, 7.6, 8, -2, 0], knees: [0, 0, 0, 0, 0, 0], rolls: [1.3, 0] });
/** As one stands who has a napkin over his arm. */
const WAITS = way({ hand: [5, -38, 23], elbow: [-1, -.5, -.3], rolls: [.6, 0] }, STANDS);
/** He looks at what burns at the ends of his fingers. */
const LOOKS = way({ chest: [-.02, -.12, 0], head: [.16, .02, .06], hand: [-8, -7, 24], elbow: [-.7, -1, -.4], rolls: [1.5, 0] }, STANDS);
/** Fire gathers in his hand, held up beside him as a tray is. */
const GATHERS = way({ hips: [5, 94.5, -4], turn: [.0, -.20, -.03], chest: [-.06, -.26, -.06], head: [.02, .10, .06], hand: [-15, 13, 15], elbow: [-.6, -1, .2], feet: [-9, 8, 9, 0, 11, 8, -9, 0], rolls: [1.57, 0] }, STANDS);
/** Or before his chest, on the flat of his hand, and he looks at what he is about to serve. */
const SERVES = way({ hips: [2, 96, -1], turn: [0, -.12, -.01], chest: [-.03, -.20, -.02], head: [.12, -.04, .05], hand: [-14, -9, 25], elbow: [-.7, -1, -.2], feet: [-8, 8, 5, 0, 9, 8, -5, 0], rolls: [1.4, 0] }, GATHERS);
/** Back over his shoulder with it, and out: all of him goes over the foot he has stepped out on. */
const DRAWS = way({ hips: [11, 93, -7], turn: [0, -.34, -.05], chest: [-.10, -.50, -.16], head: [.02, .44, .12], hand: [9, 22, -15], elbow: [-.8, .3, .2], feet: [-12, 11, 16, 0, 12, 8, -11, 0] }, GATHERS);
const THROWS = way({ hips: [-21, 85, 10], turn: [.06, .34, .12], chest: [.12, .44, .32], head: [-.10, -.52, -.26], hand: [-52, 5, 22], elbow: [-.2, -1, 0], feet: [-41, 8, 19, 0, 10, 8, -11, .55], knees: [-.6, 0, .9, .1, 0, .5], rolls: [1.0, 0] }, STANDS);
/** Down under it, his hand over his hair as one holds a hat on in a draught. */
const DUCKS = way({ hips: [7, 69, -9], turn: [.20, -.16, 0], chest: [.52, -.16, .06], head: [.30, .02, .12], hand: [7, 22, 18], elbow: [-1, .1, .5], feet: [-10, 8, 10, 0, 13, 8, -8, .2], knees: [-.25, 0, 1, .3, 0, 1], rolls: [.4, 0] }, STANDS);
/** In the middle of the cage: both hands behind him, his elbows in, his feet together. */
const KEEPS = way({ hips: [0, 97.4, 0], turn: [0, .10, 0], chest: [-.03, .04, 0], head: [-.06, -.10, 0], hand: [13, -45, -15], elbow: [-.7, -.5, -.6], feet: [-5.6, 8, 0, 0, 5.8, 8, -1, 0], rolls: [0, 0] }, STANDS);
/** Sat down on the floor with his hands round his knees. */
const SITS = way({ hips: [0, 15, -14], turn: [-.16, 0, 0], chest: [.60, 0, 0], head: [.58, -.1, .05], hand: [26, -5, 47], elbow: [-.6, -.3, .4], other: [-26, -8, 47], far: [.6, -.3, .4], feet: [-9.6, 8, 31, 0, 9.6, 8, 33, 0], knees: [-.2, .9, 1.4, .2, .9, 1.4], rolls: [0, 0] }, STANDS);
/** What he carries as he runs, which is nothing: his legs are the run's. */
const RUNS = way({ hips: [0, 93, 3], turn: [.10, 0, 0], chest: [.20, 0, 0], head: [-.14, .16, 0], hand: [-9, -34, 24], elbow: [-.5, .1, -1], rolls: [1.4, 0] }, STANDS);

const toward = (so: Way, to: Way, k: number): void => { if (k > .001) for (let i = 0; i < ALL; i++) so[i] = so[i]! + (to[i]! - so[i]!) * min(1.12, k); };
/** His legs at a run or a walk, `phase` round of two steps, `long` how long they are. */
function legs(so: Way, phase: number, long: number, k: number): void {
  for (let n = 0; n < 2; n++) {
    const a = phase + n * PI, ahead = sin(a), lifts = max(0, cos(a)), o = FEET + n * 4;
    so[o] = mix(so[o]!, n === 0 ? -5.4 : 5.4, k); so[o + 1] = mix(so[o + 1]!, 8 + (27 * lifts + 5 * max(0, -ahead)) * long, k);
    so[o + 2] = mix(so[o + 2]!, 2 + 40 * ahead * long, k); so[o + 3] = mix(so[o + 3]!, (max(0, -ahead) + .35 * lifts) * long, k);
    so[KNEES + n * 3 + 2] = mix(so[KNEES + n * 3 + 2]!, .9, k);
  }
  so[HIPS + 1] = mix(so[HIPS + 1]!, 91.5 + 5 * abs(cos(phase)) * long, k);
  so[TURNED + 1] = so[TURNED + 1]! + .20 * sin(phase) * long * k;
  so[CHEST + 1] = so[CHEST + 1]! - .30 * sin(phase) * long * k;
}

// ---- his fire ----------------------------------------------------------------------------------------------------------

const [CROWN, LOCKS, LEFT, RIGHT, BACK, TAIL, HELD, FLIES, OPENS, SMOKES] = [0, 1, 2, 3, 4, 5, 9, 11, 12, 13];
const STRIPS: readonly Strip[] = [
  { kind: TONGUE, seed: 1, white: .30, quick: 1.5, narrows: .5 }, { kind: TONGUE, seed: 2, white: .42, quick: 1.9, narrows: .5 },
  { kind: TONGUE, seed: 3, white: 0, quick: 1.1 }, { kind: TONGUE, seed: 4, white: 0, quick: 1.2 }, { kind: TONGUE, seed: 7, white: -.14, quick: 1.2, narrows: .3 },
  { kind: RIBBON, seed: 1, quick: 1.05 }, { kind: RIBBON, seed: 2, quick: 1.2 }, { kind: RIBBON, seed: 3, quick: 1.5 }, { kind: RIBBON, seed: 4, quick: 1.35 },
  { kind: TONGUE, seed: 21, white: .22, quick: 1.4, narrows: .4 }, { kind: TONGUE, seed: 22, white: .36, quick: 1.9, narrows: .5 },
  { kind: BALL, seed: 5, narrows: 4.2 }, { kind: BREAKS, seed: 6 }, { kind: SMOKE, seed: 8 },
];
const SPARKS = 12;

export const burningPiece: Build = kit => {
  const { mood, body } = kit, who = kit.who % 2;
  kit.turn(TURN);
  const heat: Heat = { fire: { value: new THREE.Vector4(.2, 0, 1, 1) }, clock_: { value: 0 } }, it = new Forge(kit, 'a piece of scp_457', TURN, { ...LOW, uniforms: heat }), stands = it.bone(), him = manOn(it, stands), { hips, chest, neck, head, hair, lids, arms, legs: limbs, tails, tie } = him;
  it.stands();
  if (it.first) {
    shapes(it, him, true);
    // His shirt goes on under his waistcoat: from here one would see down past his collar.
    it.soft(LINEN, 0xffffff, turned([[5.4, 156.5], [6.2, 154.6], [9.4, 151.8], [13.4, 149], [15, 146]], 30, 2).scale(1, 1, .60).translate(0, 0, -1), () => [[chest, 1]]);
  }
  it.material.side = THREE.DoubleSide;
  it.finish(52);
  it.upright(kit);

  // What is loose of his fire faces the lens however he is turned.
  const air = new THREE.Group(), blaze = new Blaze(STRIPS, heat), sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1.3, 0), new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), SPARKS), spot = new THREE.Matrix4();
  sparks.frustumCulled = false;
  sparks.getVertexPosition = (_k, to) => to.set(0, 100, 0);
  body.add(air.add(blaze.mesh, sparks));

  const bendArms = arms.map((bones, n) => new Bend(bones, { hip: J.shoulder[n]!, knee: J.elbow[n]!, ankle: J.wrist[n]! })), bendLegs = limbs.map((bones, n) => new Bend(bones, { hip: J.hip[n]!, knee: J.knee[n]!, ankle: J.ankle[n]! }));
  const inHips = J.hip.map(v => v.clone().sub(J.hips)), onChest = J.shoulder.map(v => v.clone().sub(J.chest)), root = V(), at = V(), pole = V(), whole = new THREE.Matrix4(), so = new Float32Array(ALL), roll = new THREE.Quaternion(), Y = V(0, 1, 0), inAir = new THREE.Matrix4(), P = V();
  /** Where a point of a bone is in the air about him. */
  const of = (bone: THREE.Object3D, x: number, y: number, z: number): THREE.Vector3 => P.set(x, y, z).applyMatrix4(bone.matrixWorld).applyMatrix4(inAir);
  const clock = new Clock(), pen = new Penned(), throws = new Throws(.266, .105, .045), burnt = new Spring(.2), blown = new Spring(0), hand = { x: 0, y: 0, z: 0 }, from = { x: 0, y: 0 };
  kit.face(kit.joint(body));
  kit.reaches(-104);

  let was = 0, phase = who * 2, pace = 0, since = 9, own = who * 4.1, many = 0, lands = -132;
  kit.move((raw, attack, hit) => {
    const time = clock.at(raw), dt = max(0, min(.1, time - was)), t = time === 0 ? 0 : time + own; was = time;
    const ready = kit.stands('braced', raw), sleeps = kit.stands('sleeps', raw), shoves = kit.stands('shoves', raw), flees = max(0, mood.flees), out = max(0, -mood.flees), runs = min(1, 1.3 * (flees + out)), caged = max(pen.now(kit.stands('penned', raw), mood.flees), shoves, mood.down);
    // Pressed to the bars of a cage that bursts, he does not begin a blow.
    const blow = max(0, attack) * (1 - min(1, 3 * shoves)) * (1 - min(1, 4 * out)), brought = step(.5, .95, blow);
    if (time > 0) throws.at(blow, dt); else throws.many = 0;
    const thrown = time === 0 ? blow : max(brought, throws.goes * throws.out), winds = max(step(0, -.5, attack), throws.goes * (1 - throws.out) * (1 - brought));
    // It has left his hand by the time his arm is out, and is there as the blow lands.
    if (throws.many !== many) { many = throws.many; if (many === 1) lands = -toHim(body, 56, 132); }
    since = many > 0 ? throws.since + LEAVES : 9;
    const idle = (1 - ready) * (1 - sleeps) * (1 - caged) * (1 - max(thrown, winds)) * (1 - runs) * (1 - hit), breath = sin(t * 1.5), lap = ((t + 3) % 11) / 11;

    // ---- how he stands
    so.set(who === 0 ? STANDS : WAITS);
    // Now and then he looks at his own fingers, and lets the arm down again.
    toward(so, LOOKS, step(.52, .58, lap) * (1 - step(.80, .87, lap)) * idle * Number(time > 0));
    toward(so, who === 0 ? GATHERS : SERVES, ready);
    toward(so, KEEPS, caged);
    if (shoves > 0) { const h = heave(raw * 1000) * shoves; so[CHEST] = so[CHEST]! - .10 * h; so[HIPS + 1] = so[HIPS + 1]! + 1.5 * h; }
    toward(so, DRAWS, winds);
    toward(so, THROWS, thrown);
    toward(so, SITS, sleeps);
    toward(so, DUCKS, hit * (1 - .8 * caged) * (1 - sleeps));
    so[HIPS] = so[HIPS]! + 1.2 * sin(t * .37) * idle;
    so[CHEST] = so[CHEST]! + .008 * breath * (1 + sleeps); so[HEAD + 1] = so[HEAD + 1]! + (.12 * sin(t * .43 + 1) + .10 * sin(t * 1.07) ** 3) * idle; so[HEAD + 2] = so[HEAD + 2]! + .02 * sin(t * .8) * idle;
    // In the cage he looks at the bars, one after another, and comes near none.
    so[HEAD + 1] = so[HEAD + 1]! + .30 * sin(t * .55) * caged * (1 - shoves);

    // ---- his feet: the stage takes him over for a blow and home, and he walks it; in a fright he runs
    pace = time === 0 ? 0 : pace + (mood.goes - pace) * min(1, dt * 30);
    const walks = min(1, max(0, abs(pace) - .25) / .8) * (1 - runs) * (1 - thrown * .75) * (1 - sleeps), long = min(1, .4 + abs(pace) / 9);
    phase += runs > .02 ? dt * 3.3 * 2 * PI : -sign(pace) * min(dt * 3.2, abs(pace) * dt / 1.3) * 2 * PI;
    if (walks > .01) legs(so, phase, long * .8, walks);
    if (runs > .01) { toward(so, RUNS, runs); legs(so, phase, 1, runs); }
    const yaw = -.60 * walks * Number(pace < 0) - .90 * flees + 1.62 * out - .18 * sleeps;
    stands.rotation.y = yaw;

    // ---- his bones
    hips.position.set(so[HIPS]!, so[HIPS + 1]!, so[HIPS + 2]!);
    hips.rotation.set(so[TURNED]!, so[TURNED + 1]!, so[TURNED + 2]!);
    chest.rotation.set(so[CHEST]!, so[CHEST + 1]!, so[CHEST + 2]!);
    chest.scale.set(1 + .008 * breath, 1, 1 + .012 * breath);
    neck.rotation.set(so[HEAD]! * .45, so[HEAD + 1]! * .4, so[HEAD + 2]! * .45);
    head.rotation.set(so[HEAD]! * .55, so[HEAD + 1]! * .6, so[HEAD + 2]! * .55);
    lids.rotation.x = -.82 + .75 * max(0, sin(t * .7 + 1)) ** 240 + 1.1 * sleeps + .8 * hit - .25 * max(0, mood.eyes - 1);
    hips.updateMatrix(); chest.updateMatrix();
    whole.copy(hips.matrix).multiply(chest.matrix);
    for (let n = 0; n < 2; n++) {
      root.copy(inHips[n]!).applyMatrix4(hips.matrix);
      const o = FEET + n * 4, k = KNEES + n * 3, tip = so[o + 3]!;
      // On the ball of his foot, his heel up.
      at.set(so[o]!, so[o + 1]! + 11 * sin(tip) - 8 * (1 - cos(tip)), so[o + 2]! + 11 * (1 - cos(tip)) + 8 * sin(tip) * .6);
      bendLegs[n]!.lay(root, at, 0, pole.set(so[k]!, so[k + 1]!, so[k + 2]!));
      limbs[n]![2].rotation.set(tip, 0, 0);
      const h = n === 0 ? HAND : OTHER, e = n === 0 ? ELBOW : FAR;
      root.copy(onChest[n]!).applyMatrix4(whole);
      at.copy(onChest[n]!).add(pole.set(so[h]!, so[h + 1]!, so[h + 2]!)).applyMatrix4(whole);
      bendArms[n]!.lay(root, at, 1, pole.set(so[e]!, so[e + 1]!, so[e + 2]!).transformDirection(whole));
      arms[n]![2].quaternion.multiply(roll.setFromAxisAngle(Y, so[ROLLS + n]!));
    }

    // ---- how much of him burns: up as he strikes and as the cage bursts, down in a draught, and hardly at all as he sleeps
    const wants = max(.16 + .30 * ready + .06 * idle * sin(t * .31), 1.05 * max(thrown, .7 * winds), .50 * runs, out > 0 ? 1.1 : 0, shoves * (.35 + .45 * heave(raw * 1000))) * (1 - .85 * caged * (1 - shoves) * (1 - min(1, 3 * out)));
    const burns = burnt.to(hit > .05 ? -.10 : sleeps > .5 ? 0 : wants, dt, hit > .05 ? 30 : wants > burnt.now ? 14 : 5, .2), alive = 1 - .90 * sleeps, up = min(1.15, max(0, burns));
    heat.fire.value.set(max(0, .06 + burns), 0, alive, min(1, max(.25, 1.08 - .75 * up)));
    heat.clock_.value = t % 600;

    // ---- what falls upwards from him: a run and a draught lay it over
    const wind = blown.to(4.6 * flees - 4.6 * out + 2.4 * hit + max(-1.6, min(1.6, -.5 * pace)) * (1 - runs), dt, 11, .45), low = .34 + .82 * up, laid = 1 - .45 * min(1, abs(wind) * .3), hangs = sleeps;
    // The chain of a tail leans in his own measure, whichever way he is turned.
    const faces = yaw - TURN, sideways = max(-.55, min(.55, -.20 * wind * cos(faces))), behind = max(-.7, min(.7, .20 * wind * sin(faces)));
    hair.scale.set(1 + .05 * sin(t * 9.1), (.62 + .42 * up + .10 * sin(t * 7.3) + .08 * sin(t * 11.7)) * mix(1, 1.2, sleeps), 1);
    hair.rotation.set(behind * 1.1, 0, .07 * sin(t * 2.9) + .05 * sin(t * 5.3) + sideways * 1.1);
    for (let n = 0; n < tails.length; n++) {
      const chain = tails[n]!, s = n < 2 ? -1 : 1;
      for (let k = 0; k < chain.length; k++) {
        const lag = t * (3.1 + .4 * n) - k * .85 + n * 1.7, bone = chain[k]!;
        bone.rotation.set((k === 0 ? -1.75 * hangs : .04 * hangs) + .05 * k * sin(lag * .8) * alive + behind * (k === 0 ? .8 : .3), 0, (.045 + .035 * k) * sin(lag) * alive - (k === 0 ? .5 * s * hangs : 0) + sideways * (k === 0 ? .8 : .3));
      }
      chain[0]!.scale.set(1, (.66 + .40 * up) * (1 - .55 * hangs), 1);
    }
    for (let k = 0; k < tie.length; k++) tie[k]!.rotation.set((k === 0 ? 2.5 * hangs : .05 * hangs) + .04 * sin(t * 3.9 - k) * alive + behind * .4, 0, (.07 + .05 * k) * sin(t * 3.3 - k * .9) * alive + sideways * .5);

    // ---- the fire in the air about him
    air.rotation.y = -body.rotation.y;
    body.updateWorldMatrix(true, true);
    inAir.copy(air.matrixWorld).invert();
    const on = sleeps > .4 ? 0 : 1, wx = wind * 19, tall = low * on, rises = tall * laid;
    let p = of(hair, 0, -7, -5);
    blaze.lay(CROWN, p.x, p.y, p.z - 1, 0, 52 * rises, wx * tall, -abs(wx) * .35 * tall, 38, .85 * on, 2.4, t * 3.1);
    p = of(hair, 1, -4, 5);
    blaze.lay(LOCKS, p.x, p.y, p.z + 1, 0, 38 * rises, wx * .8 * tall, -abs(wx) * .25 * tall, 25, .70 * on, 2, t * 3.7 + 2);
    p = of(tails[0]![2]!, 0, -20, -4);
    blaze.lay(LEFT, p.x, p.y, p.z - 2, -2, 74 * rises, wx * tall, -abs(wx) * .4 * tall, 38, .8 * on, 4, t * 2.3);
    p = of(tails[2]![2]!, 0, -20, -4);
    blaze.lay(RIGHT, p.x, p.y, p.z - 3, 2, 78 * rises, wx * tall, -abs(wx) * .4 * tall, 38, .8 * on, 4, t * 2.6 + 2);
    p = of(chest, 0, 0, -15);
    blaze.lay(BACK, p.x, p.y, p.z - 4, 0, 64 * rises, wx * tall, -abs(wx) * .3 * tall, 56, (.35 + .5 * up) * on, 3, t * 2.1);
    for (let n = 0; n < 4; n++) {
      const s = n % 2 === 0 ? -1 : 1, wide = n < 2, high = (wide ? 104 : 88) * (.30 + .72 * low) * (1 - .3 * min(1, abs(wind) * .3));
      p = of(chest, s * (wide ? 17 : 9), -8, -13);
      blaze.lay(TAIL + n, p.x, p.y, p.z - n * .5, s * (wide ? 9 : 6), high, wx * 1.1 - s * 4, -abs(wx) * .45, (wide ? 23 : 14) * (.8 + .3 * up), (.55 + .4 * up) * on, 4.5, t * (2.3 + .3 * n) + n * 1.9);
    }
    // In his hand: it gathers from nothing as he waits to strike, and is gone with the throw.
    const gathers = max(ready * step(0, 1, ready) * (1 - thrown), winds, thrown * step(.05, 0, since)) * on * (1 - hit), held = of(arms[0]![2], 0, -9, 5);
    hand.x = held.x; hand.y = held.y; hand.z = held.z;
    const lit = gathers * (.92 + .08 * sin(t * 9.3));
    blaze.lay(HELD, hand.x, hand.y - 5, hand.z + 2, 0, 46 * lit, wx * .6 + 9 * winds, 0, 30 * (.5 + .5 * lit), lit, 2.5, t * 3.3);
    blaze.lay(HELD + 1, hand.x + 1, hand.y - 3, hand.z + 4, 0, 27 * lit, wx * .4 + 5 * winds, 0, 19 * (.5 + .5 * lit), lit, 1.5, t * 4.1);
    // Out of his hand and over to him, its tail behind it; and it breaks open on him.
    const u = since / FLIGHT, goes = u > 0 && u < 1 ? 1 : 0, opens = u >= 1 ? min(1, (since - FLIGHT) / OPENING) : 1;
    if (u <= .05 || u > 9) { from.x = hand.x; from.y = hand.y + 6; }
    const far = mix(from.x, lands, max(0, min(1, u))), high = from.y + 7 * sin(max(0, min(1, u)) * PI);
    blaze.lay(FLIES, far - 12, high - 1, 30, 62, 6 + 10 * (u - .5), 0, 4, 30, goes, 2, t * 9);
    const burst = opens < 1 ? 74 : 1;
    blaze.lay(OPENS, lands, from.y - burst / 2, 31, 0, burst, 0, 0, burst, opens < 1 ? 1 : 0, 0, 0, max(0, opens));
    p = of(head, 0, 22, 4);
    blaze.lay(SMOKES, p.x, p.y, p.z + 8, 3, 84, 5, 0, 32, step(.6, 1, sleeps), 0, 0);
    blaze.laid();

    for (let k = 0; k < SPARKS; k++) {
      const born = k * .6180339 % 1, life = (t * (.30 + .16 * (k * .37 % 1)) + born) % 1, side = k * .7548 % 1 - .5, size = (1 - life) * (.45 + .6 * (k * .43 % 1)) * Number(k < 4 + 9 * up) * on;
      spot.makeScale(size, size * 1.6, size).setPosition(side * 54 + 7 * sin(life * 9 + k) + wind * 26 * life, 96 + (70 + 60 * up) * life, 6 + 14 * (k * .29 % 1));
      sparks.setMatrixAt(k, spot);
    }
    sparks.instanceMatrix.needsUpdate = true;
  });
};
/** How long before the blow lands his fire leaves his hand, how long it is on its way and how long it takes to break open, in seconds. */
const LEAVES = .068, FLIGHT = .06, OPENING = .36;
