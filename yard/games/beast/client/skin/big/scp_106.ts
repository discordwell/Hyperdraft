import * as THREE from 'three';
import type { Build, Point } from '../kit.ts';
import { TAR } from '../body/slick.ts';
import { WAY } from '../chains-now.ts';
import { inPoolIs } from '../in-pool.ts';
import { cloth, man, rod, toward, type Bones, type Hold, type Man, type Pose } from '../man.ts';
import { placeOf, victimOf } from './victim.ts';

// SCP-106, the Old Man, for the body out of his painting (figures/foes/a2_scp_106.glb). He has no legs: a pillar of tar in a
// round pool, and he goes down through it and comes up out of it (body/slick.ts). He never walks: for a blow he sinks, the
// pool slides over to you, and he comes up before you, the arm first and then the head. Behind one of your cards his near arm
// is round the edge of a hole as tall as a card, and the rest of him waits. All numbers are hundredths of his height; +x is his left, y up,
// z towards us.
const { sin, max, min, abs, PI } = Math;

// ---- measured (rig/rest.py)
/** His own measures: long arms, and a neck that comes far forward. */
export const OLD: Bones = { hip: [2.2, 0, 0], thigh: 22, shin: 22, ankle: 2, waist: 7, shoulder: [14.287, 25.491, -11.34], arm: 22.05, fore: 18.82, wrist: 4.6, neck: 35.53 };
/** How the body in its file rests: as he was painted. */
const RESTS: Pose = { hips: [0, 45.236, 0], pelvis: [0.06, -0.524, 0], chest: [0.442, 0, 0.135], head: [-0.468, -0.206, -0.017], tool: [0, 0, 20, 0, 0, 0], free: [1, 1], feet: [[-2.2, 0, 0, 0, 0], [2.2, 0, 0, 0, 0]], knees: [[0, 0, 1], [0, 0, 1]],
  hands: [[-18.862, 15.199, 15.981, -0.225, 0.343, 0.912, -0.972, -0.018, -0.232], [32.033, -14.471, 6.133, 0.354, -0.75, 0.559, -0.651, -0.626, -0.428]], elbows: [[-0.235, -0.921, -0.311], [0.101, -0.552, -0.828]] };
// ---- until here

const like = (pose: Pose, change: Partial<Pose>): Pose => ({ ...pose, ...change });
const HIPS = new THREE.Matrix4(), CHEST = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1), V1 = new THREE.Vector3(), at = new THREE.Vector3(), way = new THREE.Vector3(), palm = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), turn = new THREE.Euler(0, 0, 0, 'YXZ');
const inRoom = (p: Pose): THREE.Matrix4 => { HIPS.compose(V1.set(...p.hips), Q1.setFromEuler(turn.set(...p.pelvis)), ONE); CHEST.compose(V1.set(0, OLD.waist, 0), Q1.setFromEuler(turn.set(...p.chest)), ONE); return HIPS.multiply(CHEST).invert(); };
/** A hand somewhere in the room: its middle, the way its fingers go and the way its palm looks, however his chest is bent. */
function there(p: Pose, place: Point, fingers: Point, looks: Point): Hold {
  const M = inRoom(p);
  at.set(...place).applyMatrix4(M); way.set(...fingers).transformDirection(M); palm.set(...looks).transformDirection(M);
  return [at.x, at.y, at.z, way.x, way.y, way.z, palm.x, palm.y, palm.z];
}
/** Which way an elbow points, told in the room. */
const points = (p: Pose, x: number, y: number, z: number): Point => { way.set(x, y, z).transformDirection(inRoom(p)); return [way.x, way.y, way.z]; };
/** Turns his head so in the room, however his chest is: `yaw` to his left (0 looks at us), `bow` forward, `tilt` to his left shoulder. */
function looks(p: Pose, yaw: number, bow: number, tilt = 0): Pose {
  Q2.setFromEuler(turn.set(...p.pelvis)).multiply(Q1.setFromEuler(turn.set(...p.chest))).invert().multiply(Q1.setFromEuler(turn.set(bow, yaw, tilt)));
  turn.setFromQuaternion(Q2);
  return like(p, { head: [turn.x, turn.y, turn.z] });
}
const FACE = { yaw: -.768, bow: .05 } as const;
/** Bent further, or less, about hips and waist, his head still looking where it looked. */
const leans = (hip: number, back: number, yaw = 0, side = 0, look: readonly [yaw: number, bow: number, tilt?: number] = [FACE.yaw, FACE.bow]): Pose => looks(like(RESTS, { pelvis: [RESTS.pelvis[0] + hip, RESTS.pelvis[1] + yaw, RESTS.pelvis[2] + side], chest: [RESTS.chest[0] + back, RESTS.chest[1], RESTS.chest[2] + side] }), ...look);
/** One hand, or both, put there in the room; a hand left out stays as it hung from the chest. */
const hands = (p: Pose, right: readonly [Point, Point, Point, Point?] | null, left: readonly [Point, Point, Point, Point?] | null = null): Pose => like(p, {
  hands: [right === null ? p.hands[0] : there(p, right[0], right[1], right[2]), left === null ? p.hands[1] : there(p, left[0], left[1], left[2])],
  elbows: [right?.[3] === undefined ? p.elbows[0] : points(p, ...right[3]), left?.[3] === undefined ? p.elbows[1] : points(p, ...left[3])],
});

/** Before his blow: the claw drawn back and open, his head low after it. */
const DRAWS = hands(leans(-.05, -.06, .10, 0, [-.80, .12]), [[-36, 73, 8], [-.34, .88, .33], [-.88, -.30, -.36], [-.45, -.85, -.25]]);
/** On his way down: his near hand goes last. */
const SINKS = hands(leans(.02, -.12, .30, 0, [-.55, -.02]), [[-15, 107, 10], [.05, .97, .22], [-.55, .1, -.83], [-1, .1, .1]], [[12, 47, 19], [-.1, -.95, .3], [-.5, -.2, -.85], [.8, -.2, -.6]]);
/** The blow: out of his pool before you, the arm first; the hand is laid on you, flat. */
const STRIKES = hands(leans(.20, .04, -.12, .04, [-1.0, .08]), [[-55, 60, 12], [-.93, -.14, .32], [-.16, -.96, -.20], [-.25, -.75, -.6]], [[16, 48, 22], [-.2, -.85, .5], [-.6, -.3, -.75], [.8, .1, -.7]]);
/** Open the Pocket: he draws his pool wide, both hands over it. */
const OPENS = hands(leans(-.10, -.12, .22, 0, [-.52, .20]), [[-38, 57, 13], [-.83, -.30, .47], [-.25, -.95, -.05], [-.5, .55, -.65]], [[35, 55, 15], [.80, -.32, .50], [.25, -.95, -.05], [.5, .5, -.7]]);
/** And it goes up round you: both arms close. */
const CLOSES = hands(leans(.16, .0, -.05, 0, [-.95, .16]), [[-39, 76, 20], [-.75, .30, .58], [.10, -.30, -.95], [-.5, .7, -.4]], [[-19, 48, 27], [-.88, -.05, .46], [-.1, .75, -.60], [.6, -.6, .2]]);
/** Rot the Bars: he strokes one of them, from above down. */
const STROKES = (k: number): Pose => hands(leans(.13, .02, -.06, 0, [-.92, .06]), [[-41, 74 - 26 * k, 15], [-.35, .88 - .5 * k, .32], [-.90, -.10, -.42], [-.35, -.85, -.3]]);
/** Struck: his chest goes back a little; he looks at you as he did. */
const HIT = hands(leans(-.17, -.10, .14, 0, [FACE.yaw, .0, .06]), [[-30, 59, 9], [-.72, .42, .55], [-.70, -.2, -.70], [-.4, -.9, -.2]]);
/** Behind a card: a hole stands before him (body/slick.ts), and his fingers are round the edge of it, before his blow too. */
const WAITS = hands(leans(.05, .02, -.10, .03, [-.86, .02, .03]), [[-39, 66, 14], [-.86, .10, .50], [-.30, -.25, -.92], [-.2, -.95, .1]]);
/** Behind your bars, open or shut: close up to them, his long fingers round one. */
const BEHIND = hands(leans(.02, -.02, .28, 0, [-.18, .03, .06]), [[-31, 60, 25], [-.55, .70, .45], [.35, .1, -.93], [-.8, -.6, 0]], [[13, 44, 27], [-.20, -.85, .45], [-.4, -.2, -.9], [.9, -.2, -.4]]);
/** Both hands against the bars as they give. */
const SHOVES = hands(leans(.14, .02, .30, 0, [-.30, .10]), [[-33, 66, 26], [-.2, .92, .30], [-.1, .1, 1], [-.8, -.7, 0]], [[7, 60, 31], [.1, .95, .25], [0, .1, 1], [.9, -.5, 0]]);
/** Asleep: down to his chest, his head hanging. */
const DOZES = hands(leans(.05, .12, .10, 0, [-.62, .62, .10]), [[-28, 58, 16], [-.80, -.45, .40], [-.2, -.95, -.1], [-.6, -.5, -.4]]);

/** How far his hips go down till no hair of him is out of the tar. */
const DEEP = 112;
/** A blow that is told as far as this has landed (scp_035.ts says what the stage tells of one that strikes from its place). */
const LANDS = .13;
/** A blow, in seconds: on its way so long; there so long after the last hit; and home again so long. */
const COMES = .32, STAYS = .40, HOME = .74;
/** Where nobody stands to be struck (a picture, a book): how far his pool goes over the floor for a blow, and how far before his place his hand lands. */
const OVER = -186, FAR = -244;
/** How far his hand is before his pool as it lands, and how much of the way he leaves to the stage: a figure whose blow reaches its victim from its place is not walked over. */
const HAND = 58, LEFT = 14;
/** How long he stays down with a card before his pool sets out for you, how long that takes, and how long it waits at your feet for the blow, in seconds. */
const STARTS = .20, CREEPS = .28, LURKS = .8;
const soft = (k: number): number => { const t = min(1, max(0, k)); return t * t * (3 - 2 * t); };
type Kind = 'lays' | 'pocket' | 'strokes';

export const oldMan: Build = kit => {
  const him: Man = man(kit, 0, OLD), it = TAR(him);
  kit.face(him.head, .1);
  // Nobody sees this one: he is as tall and as broad as the body that goes by him, for whatever measures him, and stands in for it until his picture is here.
  const tar = cloth(0x17141a), coat = cloth(0x3c3330), skin = cloth(0xa79a94), { pelvis, chest, head, arms, fores, hands: palms, stage } = him;
  rod(stage, tar, [-3.3, -.8, 0], [-3.3, .8, 0], 39.5, 38.6, 40); rod(stage, tar, [-2, 0, 0], [-1, 9, 0], 20, 10); rod(stage, tar, [-1, 9, 0], [0, 40, 0], 9.5, 9); rod(pelvis, coat, [0, -14, 0], [0, 8, 0], 11, 12.5); rod(chest, coat, [0, 0, 0], [0, 25, -4], 13, 11);
  rod(chest, skin, [0, 24, -2], [0, OLD.neck, 1], 5, 4); rod(head, skin, [0, -2, 3], [0, 9, 2], 5, 8); rod(head, skin, [0, 9, 2], [0, 15.4, 1], 8, 4);
  for (const k of [0, 1] as const) { rod(arms[k], coat, [0, 1, 0], [0, -OLD.arm, 0], 6, 5); rod(fores[k], k === 0 ? coat : skin, [0, 0, 0], [0, -OLD.fore, 0], 4, 2.6); rod(palms[k], skin, [0, -4, 0], [0, 4, 0], 3.4, 4); rod(palms[k], skin, [0, 4, 0], [0, 15, -2], 3.6, 1.6); }
  // The stage measures how high he is while he rests: from the front edge of his pool to his crown.
  rod(stage, tar, [0, -7, 0], [0, 100, 0], .5);
  him.stand(RESTS);
  kit.reaches(FAR);
  // The stage's own time jumps as it goes from one of his poses to the next, so his blow, his pool and his way down go by a clock of their own.
  let clock = 0, last = 0, deep = 0, first = true, creeps = 0, down = 0, up = 9, chestAt: readonly [number, number] | null = null, floor: number | null = null, over = OVER;
  // What strikes from its place is told little of its blow (scp_035.ts).
  let blow: { readonly began: number; readonly kind: Kind; readonly near: boolean; landed: number | null; /** It has landed once before. */ again: boolean } | null = null, was = 0;
  /** How high the stage has him, and how large a hundredth of him is there. */
  const height = (): readonly [number, number] => { kit.body.updateWorldMatrix(true, false); const e = kit.body.matrixWorld.elements; return [e[13]!, Math.hypot(e[4]!, e[5]!, e[6]!) || 1]; };
  const strikes = (time: number, attack: number, kind: () => Kind): void => {
    if (blow !== null && blow.landed !== null && time - blow.landed > STAYS + HOME) blow = null;
    if (blow === null) { if (attack > .01) blow = { began: time, kind: kind(), near: creeps > .5, landed: null, again: false }; }
    else if (blow.landed !== null && attack > was + .2 && time - blow.landed > .1) blow = { ...blow, landed: time, again: true };
    // Leant back and let go again, it never struck.
    else if (blow.landed === null && attack <= .01) blow = null;
    was = attack;
    if (blow !== null && attack > LANDS && blow.landed === null) blow.landed = time;
  };
  kit.move((told, attack, hit) => {
    if (first) { first = false; him.stand(RESTS); return; }
    // A picture that stands still is told how far into its blow he is, and has no clock.
    const still = told === 0, gone = told - last, dt = still ? 0 : gone < 0 || gone > .25 ? 1 / 60 : gone, { down: shut, flees, own, goes: taken } = kit.mood; last = told; clock += dt;
    const time = still ? 0 : clock;
    const wears = (so: 'braced' | 'braced_2' | 'braced_3'): number => kit.wears(so, told);
    const draws = wears('braced'), opens = max(wears('braced_2'), -attack), strokes = wears('braced_3'), wall = kit.wears('in_wall', told), sleeps = kit.stands('sleeps', told), shoves = kit.stands('shoves', told) * (1 - shut), behind = max(shut, kit.stands('penned', told));
    if (!still) strikes(time, attack, () => (opens > .4 ? 'pocket' : strokes > .4 ? 'strokes' : 'lays'));
    const kind = blow?.kind ?? (opens > .4 ? 'pocket' : strokes > .4 ? 'strokes' : 'lays');
    // ---- where the one he strikes is
    const you = still ? null : victimOf(kit), [y, one] = height();
    if (you !== null) { over = you.across + .19 * you.tall + HAND; if (blow === null && attack === 0 && taken === 0) kit.reaches(over - HAND + LEFT); }
    // The stage lifts whoever it takes across: he sinks, his pool stays on the floor.
    if (floor === null || (attack === 0 && taken === 0 && blow === null && up > .5)) floor = y;
    // ---- he goes down with your card, and under the floor to you: his pool is at your feet as the blow comes
    down = own > .95 ? down + dt : 0; up = own > .02 ? 0 : up + dt;
    const lurks = max(draws, opens, strokes) > .5 && blow === null && (down > STARTS || (creeps > .1 && up < LURKS));
    creeps = still ? 0 : max(0, min(1, creeps + (lurks ? dt / CREEPS : -dt / HOME * 1.6)));
    // ---- the blow: `goes` how far the pool is over to you, `under` how far he is down in it, `out` how far the blow has him in its own pose
    let goes = soft(creeps), under = creeps > .02 ? .93 : 0, out = 0, slaps = 0, home = false;
    if (blow !== null) {
      creeps = 0;
      if (blow.landed === null) { const k = min(1, (time - blow.began) / COMES); goes = blow.near ? 1 : soft((k - .20) / .58); under = blow.near ? .93 - .62 * soft((k - .5) / .5) : k < .5 ? .93 * soft(k / .32) : .93 - .62 * soft((k - .66) / .34); out = k < .5 ? 0 : 1; slaps = -1 + 1.2 * soft((k - .72) / .28); }
      else {
        const s = time - blow.landed, h = (s - STAYS) / HOME;
        // Each hit finds his hand high and has it come down; then he lifts it off you, for the next one or to go.
        if (h <= 0) { goes = 1; under = blow.again ? .10 : .28 - .18 * soft(s / .22); out = 1; slaps = .25 + .75 * soft(s / .07) - .75 * soft((s - .18) / .15); }
        else { home = h > .3; goes = 1 - soft((h - .22) / .40); under = h < .45 ? .10 + .83 * soft(h / .24) : .93 * (1 - soft((h - .56) / .44)); out = home ? 0 : 1; slaps = .25; }
      }
    } else if (still && attack > 0) { goes = min(1, attack); under = .3 * (1 - goes); out = 1; slaps = 1; }
    const busy = max(goes, under, out);
    // In flight he is not to be seen: only the pool runs. And so when a cage bursts.
    const runs = abs(flees), sinksTo = max(runs > .02 ? 1 : 0, own);
    deep = still ? 0 : deep + max(-dt / (blow === null ? .34 : .07), min(dt / .13, sinksTo - deep));
    // Caught behind the card he is at, he is jerked up out of it (`own` under 0).
    const sunk = min(1, max(soft(deep), under) + .055 * hit + .34 * sleeps + .02 * draws * (1 - busy)) + min(0, own);

    // ---- how he stands
    const calm = (1 - busy) * (1 - sleeps) * (1 - soft(deep)), breath = sin(time * 1.15), slow = sin(time * .43), gropes = .5 + .5 * sin(time * .9);
    let p: Pose = still ? RESTS : leans(.012 * breath * calm, .020 * breath * calm, .035 * slow * calm, .012 * sin(time * .31) * calm, [FACE.yaw + .16 * sin(time * .27) * calm, FACE.bow + .03 * sin(time * .53), .04 * sin(time * .37)]);
    if (!still) p = like(p, { hands: [[p.hands[0][0] + .7 * slow, p.hands[0][1] + 1.0 * breath, p.hands[0][2], ...p.hands[0].slice(3)] as unknown as Hold, [p.hands[1][0] + .4 * sin(time * .7), p.hands[1][1], p.hands[1][2] + .7 * sin(time * .55), ...p.hands[1].slice(3)] as unknown as Hold] });
    p = toward(p, WAITS, wall * (1 - max(out, soft(deep))));
    p = toward(p, DRAWS, draws * (1 - out) * (1 - under) * (1 - .85 * wall)); p = toward(p, OPENS, opens * (1 - out)); p = toward(p, STROKES(.1 + .12 * sin(time * 1.4)), strokes * (1 - out) * .8 * (1 - under));
    p = toward(p, SINKS, max(soft(deep), out > 0 && !home && slaps < 0 ? 0 : soft(under * 1.6) * (out > 0 && !home ? 0 : 1)));
    if (out > 0) {
      const raised = hands(leans(-.02, -.10, -.05, .03, [-.95, -.05]), [[-37, 104, 9], [-.40, .88, .25], [-.84, -.30, -.45], [-.6, -.1, -.8]], [[14, 48, 20], [-.2, -.9, .4], [-.6, -.3, -.75], [.8, .1, -.7]]);
      p = toward(kind === 'strokes' ? STROKES(0) : raised, kind === 'pocket' ? CLOSES : kind === 'strokes' ? STROKES(slaps) : STRIKES, max(0, kind === 'strokes' ? 1 : .5 + .5 * slaps));
    }
    p = toward(p, HIT, hit * (1 - behind));
    if (sleeps > .01) p = toward(p, DOZES, sleeps);
    if (shoves > .01) p = toward(p, SHOVES, shoves * (.8 + .2 * sin(time * 9)));
    if (behind > .001) p = toward(p, like(BEHIND, { chest: [BEHIND.chest[0] + .012 * breath, BEHIND.chest[1], BEHIND.chest[2]] }), behind * (1 - soft(deep)));

    // ---- the tar
    it.lift = still ? 0 : max(0, (y - floor) / one);
    it.time = time; it.sunk = sunk; it.across = over * goes; kit.body.parent!.getWorldQuaternion(it.level).multiply(Q1.setFromEuler(turn.set(0, kit.body.rotation.y, 0))).invert(); it.wall = wall * (1 - max(busy, soft(deep))) * (1 - behind);
    const swells = kind === 'pocket' && blow !== null && blow.landed !== null ? .55 * soft((time - blow.landed) / .14) * (1 - soft((time - blow.landed - STAYS) / .3)) : 0;
    it.wide = (1 + .30 * opens * (1 - out) + swells + .07 * hit) * (1 - .30 * soft(runs) * soft(deep)) * (1 - .22 * behind) * (1 - .16 * sin(PI * min(1, goes)));
    // Where his pool is, told on his own floor, however the stage has tipped that.
    way.set(it.across, -it.lift, 0).applyQuaternion(it.level);
    p = like(p, { hips: [p.hips[0] + way.x, RESTS.hips[1] + way.y - DEEP * sunk + .25 * breath * calm, p.hips[2] + way.z], feet: [[way.x - 2.2, way.z, max(0, way.y), 0, 0], [way.x + 2.2, way.z, max(0, way.y), 0, 0]] });
    // His claw opens and shuts slowly round nothing; the other hand hangs loose.
    him.fists[0] = still ? 0 : (.10 + .34 * gropes) * calm * (1 - max(draws, opens, strokes, wall)) + .85 * behind - .10 * max(draws, busy); him.fists[1] = still ? 0 : .12 * (1 + sin(time * .55 - .6)) * (1 - busy) + .25 * behind;
    him.stand(p, [null, null], 0);
    // Where his chest is by now, for the page to draw what he holds in it (../in-wall.tsx): on the stage, from where it is as he stands at his place.
    const on = still ? null : placeOf(kit);
    if (on === null) return;
    him.chest.updateWorldMatrix(true, false);
    at.setFromMatrixPosition(him.chest.matrixWorld);
    const x = (at.x - on.position.x) / on.scale.x, h = at.y / on.scale.x;
    if (chestAt === null || (goes === 0 && sunk < .02 && attack === 0 && taken === 0)) chestAt = [x, h];
    inPoolIs({ across: (x - chestAt[0]) * WAY, down: (chestAt[1] - h) * WAY, sunk });
  });
};
