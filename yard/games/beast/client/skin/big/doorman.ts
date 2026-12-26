import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { BIG_COAT } from '../body/leaf.ts';
import { RING, STEPS } from '../foe-acts.ts';
import { cloth, man, rod, toward, type Bones, type Hold, type Man, type Pose } from '../man.ts';
import { KNOCKS_AT } from '../../unlocks.ts';

// The Doorman in his livery: how he stands and what he does, for the body out of his painting (figures/foes/a3_gate_one.glb).
// Quite upright, heels together, very tall and very thin, one arm straight out: that hand holds the front edge of his coat,
// and the coat is a door. His moves are what one does with a door. He never hurries and never raises his shoulders. All his
// numbers are in hundredths of his own height; +x is his left, y up, z before him.
const { sin, cos, max, min, abs, PI } = Math;

/** His own measures: longer in the leg and in the arm than anybody. As painted, or the body out of the file would not rest as this man does. */
export const TALL: Bones = { hip: [2.06, -.69, 0], thigh: 25.1, shin: 25.75, ankle: 2.9, waist: 8.2, shoulder: [6.17, 15.4, -2.9], arm: 15.2, fore: 14, wrist: 4.1, neck: 21.1 };

const like = (pose: Pose, change: Partial<Pose>): Pose => ({ ...pose, ...change });
const HANGS: Hold = [14.5, -16.1, -1, .2, -.97, .07, -1, -.15, .1];

/** As he was painted. */
export const STANDS: Pose = {
  hips: [0, 54.3, 0], pelvis: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0],
  feet: [[-2.06, 1.3, 0, -.09, 0], [2.06, 1.3, 0, .09, 0]], knees: [[-.05, 0, 1], [.05, 0, 1]],
  tool: [0, 0, 20, 0, 0, 0], free: [1, 1],
  hands: [[-36.8, 14.3, 7.5, -.955, .18, .23, .1, -1, .35], HANGS], elbows: [[-.15, -1, -.25], [.45, -.2, -1]],
};
/** After You: a small bow from the hips, the free hand offers the way, and the coat opens a hand wider. */
const OFFERS = like(STANDS, { pelvis: [.21, .02, 0], chest: [.16, .06, 0], head: [-.12, -.10, .06], hips: [0, 54, -2],
  hands: [[-38.4, 16.4, 4.6, -.97, .06, .2, .1, -1, .3], [-4.6, 3.6, 19.5, -.90, .02, .42, -.12, .97, -.1]], elbows: [[-.15, -1, -.25], [.9, -1, -.2]] });
/** Mind the Door, drawn back: the leaf is pulled round before him, its edge to us. */
const AJAR = like(STANDS, { pelvis: [0, .16, 0], chest: [-.02, .22, .02], head: [.02, -.36, .03], hands: [[-7.5, 13, 28.5, .1, .12, .98, .95, -.25, .1], [13.8, -15.4, -3, .15, -.97, -.12, -1, -.15, .1]], elbows: [[-1, -.55, .1], [.45, -.2, -1]] });
/** And swung round at you, edge first. His feet stay where they are. */
const SWINGS = like(STANDS, { hips: [-1.4, 54, .3], pelvis: [.03, .04, .07], chest: [.04, .07, .10], head: [-.04, -.08, -.10], hands: [[-37.8, 21.4, 5.4, -.95, .16, .24, .15, -1, .3], [15.4, -14.4, -4.4, .32, -.93, -.15, -1, -.3, .1]], elbows: [[-.2, -1, -.2], [.6, -.2, -1]] });
/** Closing Time: he draws himself up and holds it wide open. */
const WIDE = like(STANDS, { hips: [0, 54.7, -.3], pelvis: [-.03, 0, 0], chest: [-.09, -.04, 0], head: [.05, .06, .02], hands: [[-35.4, 23.4, 1, -.86, .5, .05, .1, -1, .2], [15.6, -14.6, -1.8, .34, -.93, 0, -1, -.3, .1]], elbows: [[-.2, -1, -.2], [.5, -.2, -1]] });
/** And claps it shut. */
const SHUT = like(STANDS, { hips: [0, 54, .3], pelvis: [.04, .06, 0], chest: [.06, .10, 0], head: [.02, -.10, 0], hands: [[7.2, 5.4, 15.4, .93, .05, .30, -.25, -.1, -1], [14.6, -15.6, -1.4, .2, -.97, .05, -1, -.15, .1]], elbows: [[-1, -.5, .3], [.45, -.2, -1]] });
/** Struck: only the cap jumps. The coat shakes on its hand, the smile stays. */
const STRUCK = like(STANDS, { hips: [.5, 54.2, -.8], pelvis: [-.03, .03, -.02], chest: [-.05, .05, -.02], head: [-.07, .05, -.03], hands: [[-35.6, 11.6, 10.5, -.93, -.05, .35, .1, -1, .35], [14.6, -15.6, -1.6, .22, -.97, 0, -1, -.15, .1]] });
/** Backwards into your cage: one glove on his cap, the coat held shut with the other. */
const BACKS = like(SHUT, { hips: [0, 53.4, .4], pelvis: [.03, 0, 0], chest: [-.03, .05, 0], head: [.10, -.1, .04], hands: [SHUT.hands[0], [5.4, 35.4, -4.2, -.80, .52, .05, -.45, -.75, -.45]], elbows: [SHUT.elbows[0], [1, .25, .3]] });
/** Behind your door: he knocks on it, twice, politely, and waits for it to open; every door does. `up` how far his glove is raised, `at` how far it is on the door. */
const KNOCKS = (t: number, up: number, at: number): Pose => like(SHUT, { pelvis: [.03, -.1, 0], chest: [.05 + .02 * at, -.12, 0], head: [.02 + .03 * sin(t * .9), .26 + .05 * sin(t * .6), .06 + .03 * at], hips: [0, 54, .6],
  hands: [[7, 3.6, 15, .93, .05, .30, -.25, -.1, -1], [14.5 - 3.3 * up, -15.6 + 31 * up, -1.4 + (19 + 5.4 * at) * up, .2 - .3 * up, -.97 + 1.85 * up, .05 + .3 * at * up, -1 + .85 * up, -.15, .1 + .95 * up]], elbows: [SHUT.elbows[0], [.8, -1, -.1]] });
/** When he knocks again for as long as nobody opens, in seconds after the first two, and how long one knock is on its way and back. */
const AGAIN = 3.6, KNOCK = .17;
/** Asleep in a room one hand long: on his feet, heels together, his chin on his chest. */
const DOZES = (t: number): Pose => like(SHUT, { chest: [.10 + .02 * sin(t * 1.05), .06, 0], head: [.5 + .03 * sin(t * 1.05 - .4), -.08, .1] });

/** How far his steps go, backwards: very long ones. */
function steps(p: Pose, phase: number, k: number): Pose {
  const leg = (n: 0 | 1): Pose['feet'][0] => { const a = phase + n * PI, back = -sin(a), up = max(0, cos(a)); return [(n === 0 ? -1 : 1) * 2.4, 1.3 + (back < 0 ? 3.2 : 19) * -back * k, 5 * up * k, (n === 0 ? -.05 : .05), (.55 * max(0, back) - .30 * max(0, -back) * (1 - up)) * k]; };
  return like(p, { hips: [0, p.hips[1] - (4.6 - 2.6 * abs(cos(phase))) * k, p.hips[2]], pelvis: [p.pelvis[0], p.pelvis[1] + .10 * sin(phase) * k, 0], feet: [leg(0), leg(1)] });
}

const IN = new THREE.Matrix4(), OFF = new THREE.Matrix4(), TIP = new THREE.Matrix4();
/** Something under his livery pushes: his chest comes up, his chin goes back, both arms stand off him. */
const BURSTS = like(STANDS, { hips: [0, 54.8, 1.5], pelvis: [-.08, 0, 0], chest: [-.24, .04, 0], head: [-.34, .06, .05], hands: [[-37.4, 19, 2, -.93, .32, .12, .1, -1, .2], [25.5, -7, 6, .75, -.62, .24, -.6, -.7, -.3]], elbows: [[-.15, -1, -.25], [.2, .2, -1]] });
export const doorman: Build = kit => {
  const him: Man = man(kit, .16, TALL), own = BIG_COAT(him);
  kit.face(him.head);
  // Nobody sees this one: it is as tall and as broad as the body that goes by it, for whatever measures him, and stands in for him until his picture is here.
  const red = cloth(0x5c1820), black = cloth(0x23211f), white = cloth(0xd8cfca), skin = cloth(0xc08a72), gold = cloth(0xb9812f), { chest, pelvis, head, thighs, shins, feet, arms, fores, hands } = him;
  rod(pelvis, black, [0, -2, 0], [0, 8, 0], 5.6, 4.9); rod(chest, red, [0, -1, 0], [0, 15.4, -1.6], 4.9, 6.6); rod(chest, gold, [0, 16, -3], [0, 21, -3.6], 3, 2.6);
  for (const k of [0, 1] as const) { rod(thighs[k], black, [0, 1, 0], [0, -TALL.thigh, 0], 3, 2.2); rod(shins[k], black, [0, 0, 0], [0, -TALL.shin, 0], 2.2, 1.8); rod(feet[k], black, [0, -1.4, -2], [0, -1.6, 12], 1.4, 1.6); rod(arms[k], red, [0, 0, 0], [0, -TALL.arm, 0], 2, 1.8); rod(fores[k], red, [0, 0, 0], [0, -TALL.fore, 0], 1.8, 1.7); rod(hands[k], white, [0, -4, 0], [0, 3.4, 0], 1.2, 1.4); rod(chest, gold, [k === 0 ? -4 : 4, 18, -2.6], [k === 0 ? -9.8 : 9.8, 17, -2.6], 1.6, 2.4); }
  rod(head, skin, [0, 0, -3.6], [0, 9, -2.6], 2, 4); rod(head, red, [.6, 10.5, -5], [1, 15.4, -7], 4.2, 4.4); rod(pelvis, red, [2.4, 0, .6], [3.4, -33, 1], 5, 6.6);
  const leaf = kit.joint(him.stage); leaf.shape(red, new THREE.BoxGeometry(37, 48, 1), -19.4, 46, 7.4); him.hung['leaf'] = 1;
  let last = 0, phase = 0, since = 0, shutIn = 0, homeward = false;
  // The edge of his coat is what lands.
  kit.reaches(-41);
  kit.move((time, attack, hit) => {
    const { flees, down, goes, steps: walked, own: swells } = kit.mood, dt = max(0, min(.1, time - last)), wears = (so: 'bows' | 'flaps' | 'winds') => kit.wears(so, time), bows = wears('bows'), flaps = wears('flaps'), winds = wears('winds');
    if (winds < .02) since = time; else if (last === 0) since = time - 2;
    last = time;
    const braced = kit.stands('braced', time), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * (1 - down), strikes = max(0, attack), draws = max(0, -attack), still = (1 - strikes) * (1 - down) * (1 - sleeps), breath = sin(time * 1.3);
    // He breathes, and now and then looks from you into his coat and back.
    const looks = still * (1 - max(bows, flaps, winds)) * max(0, sin(time * .47 - .6)) ** 8;
    let p = like(STANDS, { hips: [0, 54.3 + .14 * breath, 0], chest: [.017 * breath, 0, 0], head: [-.010 * breath + .05 * looks, -.34 * looks, .04 * looks], hands: [[-36.8 - .25 * breath, 14.3 + .35 * breath, 7.5 + .6 * sin(time * .8), -.955, .18, .23, .1, -1, .35], HANGS] });
    p = toward(p, OFFERS, bows * (1 - strikes * .4)); p = toward(p, AJAR, max(flaps, braced, min(1, 2.5 * draws)) * (1 - strikes)); p = toward(p, WIDE, winds * (1 - strikes));
    if (strikes > 0) p = toward(p, winds > .4 ? SHUT : bows > .4 ? like(OFFERS, { pelvis: [.31, .03, 0], chest: [.24, .08, 0], hands: [[-38.4, 18, 4, -.97, .1, .2, .1, -1, .3], [-10.4, 4.6, 19.5, -.95, .04, .3, -.12, .97, -.1]] }) : SWINGS, min(1.08, strikes));
    p = toward(p, STRUCK, hit);
    // He walks his door over to you, turned to you and shut behind it, and backs home (foe-acts.ts `SLAMS`).
    if (attack > .5) homeward = true; else if (walked === 0) homeward = false;
    const over = walked === 0 ? 0 : min(1, 5 * walked, 5 * max(0, STEPS - walked));
    if (over > .001) p = steps(p, (homeward ? 1 : -1) * walked * PI, over);
    const way = flees !== 0 ? 1 : min(1, abs(goes) / 1.2);
    phase += (flees !== 0 ? dt * 1.7 : abs(goes) * dt * .35) * 2 * PI;
    if (flees !== 0) p = toward(p, steps(BACKS, phase, 1), min(1, way)); else if (way > .02) p = steps(p, phase, .45 * way);
    // In your open cage he holds his coat shut and waits.
    const pen = kit.stands('penned', time) * (1 - down);
    if (pen > .01) p = toward(p, like(SHUT, { chest: [.06 + .01 * breath, .10, 0], head: [.02 - .006 * breath, .04 + .16 * sin(time * .5), .05] }), pen);
    if (shoves > .01) p = toward(p, like(SHUT, { pelvis: [.1, -.2, 0], chest: [.12 + .05 * sin(time * 3.6), -.25, .05], hips: [0, 53.6, 1.5 + sin(time * 3.6)] }), shoves);
    if (sleeps > .01) p = toward(p, DOZES(time), sleeps);
    if (down > .001) {
      shutIn = time === 0 ? 9 : shutIn + dt;
      const first = KNOCKS_AT[0] / 1000, t = shutIn < first + AGAIN - .5 ? shutIn : (shutIn - first) % AGAIN + first, up = max(0, min(1, (t - first + .42) / .34, (first + 1.5 - t) / .5)), at = max(...KNOCKS_AT.map((k) => max(0, 1 - abs(t - k / 1000) / KNOCK)));
      p = toward(p, KNOCKS(time, up * up * (3 - 2 * up), at), down);
    } else shutIn = 0;
    if (swells > .001) p = toward(p, like(BURSTS, { chest: [BURSTS.chest[0] + .03 * sin(time * 47), BURSTS.chest[1], .03 * sin(time * 39)] }), swells);
    him.fists[1] = max(down, flees !== 0 ? .35 : 0); him.fists[0] = 0;
    him.stand(p, [null, null], flees !== 0 ? .30 : -.62 * over);
    // The stage tips, lifts and moves whoever stands ready so (foe-acts.ts `bows`, `flaps`, `winds`). He bows and draws himself up on his own feet: he is set back on them.
    const ready = kit.stands('bows', time), swings = kit.stands('flaps', time), drawn = kit.stands('winds', time), tips = .06 * ready + .05 * swings - .17 * drawn;
    him.stage.position.set(0, 0, 0);
    if (tips !== 0) {
      const { body } = kit, rig = body.parent!, { stage } = him;
      rig.updateMatrix(); body.updateMatrix(); stage.updateMatrix();
      stage.matrix.premultiply(IN.multiplyMatrices(rig.matrix, body.matrix)).premultiply(OFF.makeTranslation(-.09 * drawn, .02 * ready - .045 * drawn, 0)).premultiply(TIP.makeRotationZ(-tips)).premultiply(IN.invert());
      stage.matrix.decompose(stage.position, stage.quaternion, stage.scale);
    }
    // What of him no pose moves: the cap that jumps, how far out his coat swings, its lights, and its doors: one stands open for each card you have at work (mechanics/cage/ring.ts), and all of them as he bursts.
    own.cap = max(hit, .9 * swells * abs(sin(time * 9))); own.out = max(winds * min(1, max(0, (time - since) / 1.1)) * (1 - strikes) + strikes * (winds > .4 ? 1 : 0), 0); own.wide = winds * (1 - strikes) * .5 + bows * .35 + swells;
    for (const n of RING) own.doors[n - 1] = max(kit.wears(`key_${n}`, time), swells);
  });
};
