import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { MASK } from '../body/mask.ts';
import { cloth, hard, man, rod, toward, type Bones, type Hold, type Man, type Pose, type Spot } from '../man.ts';
import { victimOf } from './victim.ts';

// SCP-035, for the body out of its painting (figures/foes/a3_scp_035.glb): the mask, and the biggest man there is, whom it
// wears. He stands as an actor does at his bow, far too light for his weight, one arm out, the other hand on the knob of
// his hammer as on a walking stick. What acts is the mask (body/mask.ts moves it): it flies at you on its strands of slime,
// it talks, and it falls off when somebody runs in, and then he hangs there as if his strings were cut. All numbers are in
// hundredths of his own height; +x is his left, y up, z before him.
const { sin, cos, max, min, abs, PI } = Math;

/** His own measures, as painted: short in the thigh, broad in the shoulder. */
export const BROAD: Bones = { hip: [5.5, -1.64, .08], thigh: 16.7, shin: 26.95, ankle: 8.05, waist: 7, shoulder: [11.42, 17.98, -2.55], arm: 11.9, fore: 13, wrist: 4.6, neck: 24.06 };
const like = (pose: Pose, change: Partial<Pose>): Pose => ({ ...pose, ...change });

/** As he was painted for his body: his feet apart, his left hand loose in the air. The file is bound so and rests as STANDS (rig/rest.mjs). */
export const PAINTED: Pose = {
  hips: [0, 52.59, 0], pelvis: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0],
  feet: [[-11.26, -2.38, 0, -.258, 0], [11.26, -2.38, 0, .258, 0]], knees: [[-.75, 0, 1], [.75, 0, 1]],
  tool: [0, 0, 60, 0, 0, 0], free: [1, 1],
  hands: [[-38.4, 18.2, 7.2, -.83, .21, .51, 0, 1, .35], [33.9, 3.7, 6.5, .59, -.62, .51, -.35, -.2, -.9]], elbows: [[0, -1, -.1], [-.4, -.8, -1]],
};
/** At rest: at his bow, one foot across the other, chest out, his head a little back. */
export const STANDS: Pose = {
  hips: [-1, 49.8, 0], pelvis: [-.02, .06, .03], chest: [-.13, .03, -.02], head: [-.26, -.50, .10],
  feet: [[3.4, -7.8, 0, -.30, 0], [-9.4, 6.6, 0, .06, 0]], knees: [[-.42, 0, 1], [.40, 0, 1]],
  tool: [0, 0, 60, 0, 0, 0], free: [1, 1],
  hands: [[-38.2, 20.2, 8, -.88, .28, .38, 0, 1, .32], [30.4, -.3, 7.2, .60, -.78, .22, -.55, -.50, -.62]], elbows: [[0, -1, -.1], [.1, -.8, -1]],
};
/** Where the middle of the hammer's knob is at rest, on his own floor, and how it leans: it stands on its head beside him. */
export const HAMMER = { at: [29.4, 53.4, 4.4] as const, turn: [0, -.12, .012] as const };

const OFFS = { M: new THREE.Matrix4(), A: new THREE.Matrix4(), B: new THREE.Matrix4(), e: new THREE.Euler(), p: new THREE.Vector3(), q: new THREE.Quaternion(), one: new THREE.Vector3(1, 1, 1) };
/** A place and a turn on his floor, told from his chest, as a pose wants what he holds. */
export function fromChest(pose: Pose, at: readonly number[], turn: readonly number[]): Spot {
  const { M, A, B, e, p, q, one } = OFFS;
  A.compose(p.set(...pose.hips), q.setFromEuler(e.set(...pose.pelvis, 'YXZ')), one);
  B.compose(p.set(0, BROAD.waist, 0), q.setFromEuler(e.set(...pose.chest, 'YXZ')), one);
  M.compose(p.set(at[0]!, at[1]!, at[2]!), q.setFromEuler(e.set(turn[0]!, turn[1]!, turn[2]!, 'YXZ')), one).premultiply(A.multiply(B).invert());
  M.decompose(p, q, new THREE.Vector3()); e.setFromQuaternion(q, 'YXZ');
  return [p.x, p.y, p.z, e.x, e.y, e.z];
}
/** With the hammer standing where it stands. */
export const withHammer = (pose: Pose, at: readonly number[] = HAMMER.at, turn: readonly number[] = HAMMER.turn): Pose => like(pose, { tool: fromChest(pose, at, turn) });
/** His left hand round the shaft under the knob as he drags it, told from the hammer. */
const DRAGGED: Hold = [2.4, -5, 0, 0, -.30, .95, -1, 0, 0];

/** Speak Softly: only the head goes on one side, and a finger's breadth nearer. */
const SOFTLY = like(STANDS, { chest: [-.02, .02, .02], head: [-.02, -.42, .46], hands: [[-33, 9.5, 14, -.70, .22, .68, .1, 1, .25], STANDS.hands[1]] });
/** Put Me On: both hands offer the mask to somebody. */
const OFFERS = like(STANDS, { hips: [-2, 50.2, .6], pelvis: [.05, -.10, 0], chest: [.10, -.16, 0], head: [.10, -.26, .06], hands: [[-19, 13.5, 24, -.10, .30, .95, .25, .95, -.2], [1, 12, 25, -.35, .30, .9, -.3, .95, -.2]], elbows: [[-.8, -1, 0], [.8, -1, -.1]] });
/** Raise Its Voice: the arm goes up, the chest comes out. */
const LOUD = like(STANDS, { hips: [-1.4, 50.8, .4], pelvis: [-.06, .04, .02], chest: [-.20, .06, -.02], head: [-.30, -.44, .04], hands: [[-26.5, 38.5, 5.5, -.52, .84, .12, .55, .30, .78], STANDS.hands[1]], elbows: [[-1, -.2, -.3], [.1, -.8, -1]] });
/** Corrode: his sleeve drawn back across him, and shaken out at you. */
const DRAWS = like(STANDS, { hips: [.4, 50, .4], pelvis: [0, .16, 0], chest: [.03, .26, -.03], head: [-.04, -.46, .06], hands: [[-3.5, 10.5, 21.5, .72, .22, .64, -.4, .9, .1], STANDS.hands[1]], elbows: [[-1, -.5, .3], [.1, -.8, -1]] });
const SHAKES = like(STANDS, { hips: [-2.6, 49.8, .6], pelvis: [.03, -.10, .04], chest: [.02, -.20, .06], head: [-.04, .02, -.04], hands: [[-36.4, 12.6, 10.6, -.90, -.18, .40, -.05, -1, .2], STANDS.hands[1]], elbows: [[-.2, 1, -.4], [.1, -.8, -1]] });
/** While the mask is out at you: he leans after it, his arm showing the way. He is only what it wears. */
const THROWS = like(STANDS, { hips: [-2.2, 50.1, .6], pelvis: [.03, -.08, .03], chest: [.04, -.12, .05], head: [.02, -.52, -.02], hands: [[-38.2, 15.4, 9.4, -.95, .06, .30, -.1, .95, .3], STANDS.hands[1]] });
/** Struck: the man under it does not feel it. */
const STRUCK = like(STANDS, { hips: [-.4, 50.3, -.5], pelvis: [-.04, .08, .01], chest: [-.10, .08, -.02], head: [-.18, -.42, .06] });
/** Its rule: it has fallen off him, and he hangs together as if his strings were cut: knees in, arms down, his head on his chest. */
const CUT = like(STANDS, { hips: [-1.6, 44.2, -1.5], pelvis: [.10, .02, .07], chest: [.22, -.06, .10], head: [.38, -.16, .22],
  feet: [[-5.6, -3.5, 0, .30, 0], [4.2, 3.2, 0, -.34, 0]], knees: [[.62, 0, 1], [-.62, 0, 1]], hands: [[-14.2, -10.2, 15.5, .06, -.98, .12, .8, .1, -.6], [15.4, -9.6, 13.8, -.04, -.98, .10, -.8, .1, -.6]], elbows: [[-.8, -.2, -1], [.8, -.2, -1]] });
/** Runs in: backwards, bowing, like somebody leaving a stage, the hammer dragging behind. */
const BOWS = like(STANDS, { hips: [0, 49.6, -1], pelvis: [.24, .04, 0], chest: [.26, .04, 0], head: [-.12, -.04, .05], feet: PAINTED.feet, knees: PAINTED.knees,
  hands: [[-21, 7, 21, .62, -.05, .78, -.4, .85, .3], [23.5, 1, 7, .10, -.94, .30, -.8, -.2, -.5]], elbows: [[-1, -.5, 0], [.4, -.5, -1]] });
/** In your cage, its door open or shut: he sits against the bars and does nothing. The mask talks (body/mask.ts). */
const SITS = like(STANDS, { hips: [2, 13.4, -7], pelvis: [-.24, .06, .02], chest: [.26, .04, .05], head: [.66, .05, .16],
  feet: [[-10.5, 24.5, 0, -.32, -.72], [11.5, 22.5, 0, .40, -.62]], knees: [[-.35, 1, .2], [.45, 1, .15]], hands: [[-16.6, -8.6, 14.5, -.05, -.62, .78, .1, .78, .60], [17.4, -8.2, 13.5, .10, -.62, .78, -.1, -.78, -.60]], elbows: [[-1, 0, -.6], [1, 0, -.6]] });
/** Asleep on his feet, both hands on the hammer, his chin down. */
const DOZES = (t: number): Pose => like(STANDS, { hips: [.6, 49.9, .6], pelvis: [.05, .10, 0], chest: [.16 + .02 * sin(t * 1.05), .10, 0], head: [.42 + .03 * sin(t * 1.05 - .4), -.06, .14], hands: [[-19.2, -7.6, 8, -.10, -.98, .14, .9, -.1, -.4], STANDS.hands[1]], elbows: [[-.6, -.3, -1], [.1, -.8, -1]] });

/** Long soft steps backwards. */
function steps(p: Pose, phase: number, k: number): Pose {
  const leg = (n: 0 | 1): Pose['feet'][0] => { const a = phase + n * PI, back = -sin(a), up = max(0, cos(a)); return [(n === 0 ? -1 : 1) * 7.6, -1 + (back < 0 ? 5 : 12) * -back * k, 4.5 * up * k, (n === 0 ? -.2 : .2), (.45 * max(0, back) - .25 * max(0, -back) * (1 - up)) * k]; };
  return like(p, { hips: [p.hips[0], p.hips[1] - (3.6 - 2 * abs(cos(phase))) * k, p.hips[2]], pelvis: [p.pelvis[0], p.pelvis[1] + .10 * sin(phase) * k, 0], feet: [leg(0), leg(1)], knees: PAINTED.knees });
}

/** A blow that is told as far as this has landed. */
const LANDS = .13;
/** How long it is on its way, and when, after it has landed, it sets out for home and is there, in seconds. */
const COMES = .32, BACK = [.10, .62] as const;

export const actor: Build = kit => {
  const him: Man = man(kit, .16, BROAD), it = MASK(him);
  kit.face(him.head, -.1);
  // Nobody sees this one: it is as tall and as broad as the body that goes by it, for whatever measures him, and stands in for him until his picture is here.
  const suit = cloth(0x34363a), steel = hard(0x6d6c69), white = cloth(0xd8d3cc), tar = cloth(0x0a0a0c), { chest, pelvis, head, thighs, shins, feet, arms, fores, hands, tool } = him;
  rod(pelvis, suit, [0, -6, 0], [0, 9, 0], 11.5, 12); rod(chest, suit, [0, 0, 0], [0, 19, -1.5], 12, 11); rod(chest, steel, [0, 3, 7], [0, 19, 6], 8, 7); rod(head, suit, [0, -1, 2], [0, 11, 2], 6, 7); rod(head, suit, [0, 9, 2], [0, 16.4, 2], 7, 4); rod(head, white, [0, 1, 9.5], [0, 14, 9.5], 3, 4.5);
  for (const k of [0, 1] as const) { const s = k === 0 ? -1 : 1; rod(thighs[k], suit, [0, 1, 0], [0, -BROAD.thigh, 0], 6.6, 5.4); rod(shins[k], steel, [0, 0, .5], [0, -BROAD.shin, 0], 6, 5); rod(feet[k], suit, [0, -4.6, -5], [0, -5, 13], 3.4, 3); rod(arms[k], suit, [0, 0, 0], [0, -BROAD.arm, 0], 5.6, 4.8); rod(fores[k], steel, [0, 0, 0], [0, -BROAD.fore, 0], 4.8, 3.8); rod(hands[k], suit, [0, -4.4, 0], [0, 4.6, 0], 2.6, 2.2); rod(chest, steel, [s * 6, 19, -2.5], [s * 17, 19, -2.5], 4, 5); }
  rod(tool, steel, [0, 1.6, 0], [0, -44, 0], 1.9); rod(tool, steel, [0, -43, 0], [0, -53.2, 0], 9.6); rod(tool, tar, [0, 1.8, 0], [0, -1.8, 0], 3.2);
  let last = 0, phase = 0, came = 0;
  // Whoever strikes from its place is told little of its blow: a tenth of it for a third of a second, then a sixth in the frame it
  // lands, and how it stood is gone in that frame. So the blow goes by a clock of its own, and its kind is kept from its start.
  let blow: { readonly began: number; readonly kind: 'comes' | 'offers' | 'loud' | 'sheds'; landed: number | null } | null = null;
  /** How far into the blow it is: less than nothing as it is drawn back, 1 as it lands, and home again more slowly than it came. */
  const into = (time: number, attack: number, kind: () => 'comes' | 'offers' | 'loud' | 'sheds'): number => {
    if (time === 0) { blow = null; return min(1, 1.6 * max(0, attack)); }
    if (blow !== null && (time < blow.began || (blow.landed !== null && (time - blow.landed > BACK[1] || (attack > LANDS && attack < 1 && time - blow.landed > .30 && was < LANDS))))) blow = null;
    if (blow === null && attack > .01) blow = { began: time, kind: kind(), landed: null };
    was = attack;
    if (blow === null) return 0;
    if (blow.landed === null && attack > LANDS) blow.landed = time;
    if (blow.landed !== null) { const k = max(0, time - blow.landed - BACK[0]) / (BACK[1] - BACK[0]); return k >= 1 ? 0 : 1 - k * k * (3 - 2 * k); }
    // Leant back and let go again, it never struck.
    if (attack <= .01) { blow = null; return 0; }
    const k = min(1, (time - blow.began) / COMES);
    return -.05 * sin(min(1, k / .45) * PI) + .96 * k ** 2.4;
  };
  let was = 0;
  // The mask is what lands on you: on your face, wherever you stand (on a phone he is further from you).
  const LEFT = 14;
  kit.reaches(-it.far);
  kit.move((time, attack, hit) => {
    const you = time === 0 || attack !== 0 ? null : victimOf(kit);
    if (you !== null) { it.far = -(you.across - .04 * you.tall); it.high = .64 * you.tall; kit.reaches(-it.far + LEFT); }
    const { flees } = kit.mood, down = max(kit.mood.down, kit.stands('penned', time)), dt = max(0, min(.1, time - last)), wears = (so: 'braced' | 'braced_2' | 'braced_3' | 'sheds'): number => kit.wears(so, time);
    last = time;
    const softly = wears('braced'), offers = wears('braced_2'), loud = wears('braced_3'), sheds = wears('sheds'), cut = kit.wears('fell', time), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * (1 - down);
    const out = into(time, attack, () => (sheds > .4 ? 'sheds' : offers > .4 ? 'offers' : loud > .4 ? 'loud' : 'comes')) * (1 - cut), kind = blow?.kind ?? 'comes', strikes = max(0, out), still = (1 - strikes) * (1 - down) * (1 - sleeps) * (1 - cut), calm = still * (1 - max(softly, offers, loud, sheds)), breath = sin(time * 1.3), slow = sin(time * .62);
    // His arm goes slowly to and fro as if he spoke verse, and hangs in its wrist a little late, as a puppet's does.
    let p = time === 0 ? STANDS : like(STANDS, { hips: [-1 + .5 * slow * calm, 49.8 + .12 * breath, 0], chest: [-.13 + .008 * breath, .03 + .03 * slow * calm, -.02], head: [-.26 - .02 * sin(time * .62 - .5), -.50 + .08 * sin(time * .41) * calm, .10 + .05 * sin(time * .53) * calm],
      hands: [[-38.2 + .5 * slow, 20.2 + 1.3 * sin(time * .8) * calm, 8 + 1.6 * slow * calm, -.88, .28 + .16 * sin(time * .8 - .9) * calm, .38, 0, 1, .32], STANDS.hands[1]] });
    p = toward(p, SOFTLY, softly * (1 - strikes)); p = toward(p, OFFERS, offers * (1 - strikes * .5)); p = toward(p, LOUD, loud * (1 - strikes * .35)); p = toward(p, DRAWS, sheds * (1 - strikes));
    if (strikes > 0) p = toward(p, kind === 'sheds' ? SHAKES : kind === 'offers' ? like(OFFERS, { hands: THROWS.hands, chest: THROWS.chest, head: THROWS.head }) : kind === 'loud' ? like(LOUD, { chest: [.02, -.10, .04], head: [.04, -.24, 0], pelvis: THROWS.pelvis, hands: [[-34.5, 25, 10, -.86, .42, .28, .3, .8, .5], STANDS.hands[1]] }) : THROWS, min(1.04, strikes));
    p = toward(p, STRUCK, hit * (1 - cut));
    // Cut: he drops at once and swings a little.
    if (cut > .001) { came += dt; const drops = min(1, cut * cut * (3 - 2 * cut) + .05 * sin(came * 7) * Math.exp(-came * 2.2)), w = sin(came * 1.9) * (.35 + .65 * Math.exp(-came * .8)); p = toward(p, like(CUT, { chest: [.22, -.06, .10 + .035 * w], head: [.38, -.16, .22 + .06 * sin(came * 1.9 - .7)], hands: [[-14.2 + .9 * w, -10.2, 15.5, .06 + .05 * w, -.98, .12, .8, .1, -.6], [15.4 + .9 * w, -9.6, 13.8, -.04 + .05 * w, -.98, .10, -.8, .1, -.6]] }), drops); } else came = 0;
    // Where the stage only makes room for others he does not step: he glides as he stands.
    phase += abs(flees) * dt * 1.55 * 2 * PI;
    if (flees !== 0) p = toward(p, steps(BOWS, phase, 1), min(1, abs(flees)));
    if (shoves > .01) p = toward(p, like(STANDS, { hips: [-2, 49.8, 2 + sin(time * 3.6)], pelvis: [.12, -.18, 0], chest: [.16 + .05 * sin(time * 3.6), -.22, .05], head: [-.10, -.10, .1], hands: [[-19.5, 13, 23.5, -.2, .5, .85, -.1, -.4, 1], STANDS.hands[1]], elbows: [[-1, -.6, 0], [.1, -.8, -1]] }), shoves);
    if (sleeps > .01) p = toward(p, DOZES(time), sleeps);
    if (down > .001) p = toward(p, like(SITS, { chest: [.26 + .012 * breath, .04, .05], head: [.66 + .012 * breath, .05, .16] }), down);
    // The hammer stands on its head where it stood; on his way it is dragged behind him, and in your cage it stands beside him.
    const drags = min(1, abs(flees)), leans = 1.0 * drags;
    const spot = [0, 1, 2].map((n) => HAMMER.at[n]! * (1 - drags) + [22.5, 0, -3][n]! * drags), turn = [0, 1, 2].map((n) => HAMMER.turn[n]! * (1 - drags) + [0, -.2, 0][n]! * drags);
    // Leaning, it stands on the corner of its head.
    if (drags > 0) { turn[2] = turn[2]! + leans; spot[1] = max(spot[1]!, 53.4 * cos(leans) + 10.5 * sin(leans)); }
    p = withHammer(drags > 0 ? like(p, { free: [1, 1 - drags] }) : p, spot, turn);
    him.fists[0] = max(cut * .35, down * .4, loud * -.1 * (1 - strikes), .10); him.fists[1] = max(drags * .9, down * .4, cut * .3, .12);
    him.fists[0] = him.fists[0] + .25 * (sin(time * .8 - 1.4) * .5 + .5) * calm - (time === 0 ? .10 + .25 * (sin(-1.4) * .5 + .5) : 0); if (time === 0) him.fists[1] = 0;
    him.stand(p, [null, drags > 0 ? DRAGGED : null], 0);
    // What the mask does on its own.
    it.time = time; it.out = out * (kind === 'sheds' ? .16 : 1); it.loud = max(loud, 0) * (1 - strikes); it.soft = softly * (1 - strikes); it.offers = offers * (1 - strikes); it.jolts = hit * (1 - cut); const thrown = blow !== null && kind === 'sheds'; it.flings = thrown && blow!.landed === null ? max(0, out) : 0; it.grows = thrown && blow!.landed !== null ? min(1, max(0, (time - blow!.landed) / BACK[1])) ** 2 : 1; it.off = cut; it.peeks = down; it.sleeps = sleeps; it.runs = drags;
  });
};
