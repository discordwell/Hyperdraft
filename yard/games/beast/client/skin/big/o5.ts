import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from '../kit.ts';
import { coat } from '../kit.ts';
import { drill, like } from '../drill.ts';
import { TEETH } from '../foe-acts.ts';
import { cloth, hard, loft, man, rod, shown, toward, type Bones, type Grip, type Hold, type Pose, type Spot } from '../man.ts';

// O5 (the picture she is out of: 2026-12-24): an old lady straight as a post, one white glove on a lever, the other held up
// flat. Only her arms move. What strikes the Beast is the Site: at her word a steel shutter comes down on his head from over
// the picture, and with all her weight on the lever three of them. The lever is a tooth further down for each move of hers
// that got past his Block, as her hits are harder for it (mechanics/cage/foes/director.ts). Her body is the file's
// (figures/foes/director.glb, body/worn.ts); what is drawn here stands there until it has come, and gives her measures.
const { sin, max, min, abs, cos, PI } = Math;
/** Her own bones, in hundredths of her height without the knot of hair, as she was painted: she stands in the painting's pose, so the file needs no other rest. */
const HERS: Bones = { hip: [3.6, -1.7, 0], thigh: 21.9, shin: 23.4, ankle: 6.2, waist: 7, shoulder: [7.8, 17.3, -2], arm: 11.4, fore: 12.9, wrist: 4.6, neck: 24.3 };
/** The lever on the floor beside her: where its pin is, which way that lies, how long it is, and how far one tooth of the wheel lets it down. */
const PIN: Point = [-22.5, 44.2, 18.1], AXIS: Point = [.956, 0, .292], TOOTH = .15, DOWN = 1;
const WOOL = cloth(0x3a2342, .05), CAPE = cloth(0x2f1b38, .05), RED = cloth(0x8c1226, .06), GLOVE = cloth(0xe4dcda, .1), GOLD = coat(0xc08a2c, .5, .08), HAIR = cloth(0x9a949c, .06), SKIN = cloth(0xc98b6c, .06), BOOT = hard(0x3a2327, .3), IRON = hard(0x55565a, .3), GRIP = hard(0xa3271f, .25, .06);

const FLAT: Hold = [21.2, 5.7, 7, .24, .97, .05, -.1, .1, .99];
/** Calm, as painted. */
const STANDS: Pose = {
  hips: [0, 52.6, 2.4], pelvis: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], feet: [[-9.1, 0, 0, -.22, 0], [9.1, 0, 0, .49, 0]],
  tool: [0, 0, 0, 0, 0, 0], hands: [[-20.6, -.1, 11.5, -.55, -.26, .78, 0, -1, -.3], FLAT], free: [0, 1], elbows: [[-.1, -.5, -.85], [-.3, -.4, -.85]], knees: [[.15, 0, 1], [.1, 0, 1]],
};
/** How her hand lies on the grip, from the pin. */
const ON_IT: Grip = [1.9, 15.3, -4.2, -.55, -.26, .78, 0, -1, -.3];
/** The flat hand goes out before her: stand aside. */
const ORDERS: Pose = like(STANDS, { chest: [.03, -.10, 0], head: [.02, .02, 0], hands: [STANDS.hands[0], [16.5, 11, 13.5, .1, .98, -.1, -.12, .1, .99]], elbows: [STANDS.elbows[0], [.5, -.9, -.3]] });
const PUSH: Pose = like(ORDERS, { hips: [0, 52.4, 3.0], pelvis: [.02, -.10, 0], chest: [.06, -.36, 0], head: [-.02, .30, 0], hands: [STANDS.hands[0], [2.5, 13.8, 25.2, .05, .98, -.12, -.25, .12, .96]], elbows: [STANDS.elbows[0], [.7, -.7, 0]] });
/** Hold Him: the flat hand shuts to a fist. */
const FIST: Pose = like(ORDERS, { chest: [.05, -.26, 0], head: [-.02, .20, 0], hands: [STANDS.hands[0], [8, 12.5, 21.5, -.05, .97, .22, -.2, -.2, .95]], elbows: [STANDS.elbows[0], [.7, -.8, 0]] });
/** She takes the lever and looks at him; then all her weight goes on it. Her free arm hangs low before her. Regression (filmed, 2026-12-25): it went out behind her cape at the height of her shoulder, like a broken one, its cuff at the elbow. */
const TAKES: Pose = like(STANDS, { hips: [-.8, 52.2, 3.6], pelvis: [.03, .05, .01], chest: [.10, .06, .03], head: [-.02, -.12, 0], hands: [STANDS.hands[0], [15.5, -8, 5, .1, -.98, .15, -1, 0, .1]], elbows: [STANDS.elbows[0], [.6, -.2, -.8]] });
const PULLS: Pose = like(TAKES, { hips: [-2.6, 50.8, 5.8], pelvis: [.10, .14, .06], chest: [.40, .24, .16], head: [-.30, -.26, -.06], hands: [STANDS.hands[0], [13.6, -9.4, 9, -.06, -.98, .16, -1, .05, .1]], elbows: [[-.3, .2, -.9], [.8, -.1, -.7]] });
/** Struck: she does not go back; she tugs her cape straight. */
const TUGS: Pose = like(STANDS, { chest: [-.05, -.05, .02], head: [-.13, .16, .05], hands: [STANDS.hands[0], [8.4, 12, 10.4, -.62, .42, .5, -.4, 0, -.9]], elbows: [STANDS.elbows[0], [1, -.6, .1]] });
/** Off and in: upright, the cape gathered in one hand, the other at her glasses. */
const HURRIES: Pose = like(STANDS, { chest: [-.02, 0, 0], head: [.03, .1, 0], free: [1, 1], hands: [[-10.5, -4, 9.5, .3, -.4, .85, .7, -.5, -.4], [6.6, 28.6, 9.4, -.42, .82, -.2, -.8, -.2, -.5]], elbows: [[-1, -.2, -.6], [1, -.7, .1]] });
/** Both gloves round two bars, her face between them. */
const shut = (t: number): Pose => { const k = max(0, sin(t * 1.7)) ** 3 * sin(t * 26); return like(STANDS, { hips: [0, 52.2, 4.4 + .5 * k], pelvis: [.03, .12, 0], chest: [.10 + .03 * k, .06, .01 * sin(t * 1.3)], head: [-.06, .40 + .05 * sin(t * 1.1), 0], free: [1, 1], hands: [[-9.4, 18.6, 17.6 + .5 * k, .24, .16, .96, .97, 0, -.24], [9.4, 18.6, 17.6 + .5 * k, -.24, .16, .96, -.97, 0, -.24]], elbows: [[-.9, -.8, -.1], [.9, -.8, -.1]] }); };

const chestAt = new THREE.Matrix4(), one = new THREE.Matrix4(), leverAt = new THREE.Matrix4(), turned = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3(), whole = new THREE.Vector3(1, 1, 1);
const set = (m: THREE.Matrix4, p: Point, r: Point): THREE.Matrix4 => m.compose(at.set(...p), q.setFromEuler(turned.set(r[0], r[1], r[2], 'YXZ')), whole);
/** Where the lever is, told from her chest (it stands on the floor and she leans), `down` radians from where it was painted. */
function lever(p: Pose, down: number): Spot {
  set(chestAt, p.hips, p.pelvis).multiply(set(one, [0, HERS.waist, 0], p.chest)).invert();
  chestAt.multiply(leverAt.compose(at.set(...PIN), q.setFromAxisAngle(size.set(...AXIS).normalize(), down), whole)).decompose(at, q, size);
  turned.setFromQuaternion(q, 'YXZ');
  return [at.x, at.y, at.z, turned.x, turned.y, turned.z];
}

/** One shutter: how wide, how high and how large a slat is, in hundredths of the Beast's height; how high over his feet its foot is as it lands on him, and out of the picture. */
const SHUTTER = { wide: 104, high: 230, slat: 7.5, lands: .66, off: 1.55 } as const;
const STEEL = hard(0x8b929b, .34, .10), RUNG = hard(0x454b54, .24, .08), RUBBER = hard(0x16171a, .1, .04), STRIPE = cloth(0xc79a2c, .1);
/** The three of them, out of the picture until she has them down: the one that lands on him, and the ones to his left and his right, which come down to the floor behind him and only with it (foe-acts.ts `COMMANDS`, `COMMANDS_ALL`). */
function shutters(kit: Kit): (all: boolean) => void {
  // Hung from what holds her and not from her: they are the room's, and nothing of them goes with how she stands, nor is measured with her.
  const away = (blind: Piece): void => { shown(blind, false); blind.position.y = 50; };
  const rig = kit.body.parent as THREE.Group, { wide, high, slat, lands, off } = SHUTTER;
  const blinds = [0, -1.06, 1.06].map((across) => {
    const blind = kit.joint(rig), points: number[] = [], index: number[] = [], rows = Math.round(high / slat) * 4;
    // Its slats: each a shallow round, the seam between two in shadow.
    for (let r = 0; r <= rows; r++) for (const x of [-wide / 2, wide / 2]) { const u = (r % 4) / 4; points.push(x, 5 + r * slat / 4, 2.3 * sin(PI * (r % 4 === 0 ? .04 : u))); }
    for (let r = 0; r < rows; r++) { const a = r * 2; index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const face = new THREE.BufferGeometry(); face.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); face.setIndex(index); face.computeVertexNormals();
    blind.shape(STEEL, face, 0, 0, 0);
    for (let r = 0; r <= rows; r += 4) blind.box(RUNG, 0, 5 + r * slat / 4, .5, wide, .8, 1);
    // Its foot: a bar with a lip of rubber, striped as whatever moves by itself on the Site is.
    blind.box(RUNG, 0, 3.4, 1, wide + 2, 5.4, 6); blind.box(RUBBER, 0, -.1, 1, wide + 1, 2, 5);
    for (let k = 0; k < 9; k++) blind.box(STRIPE, (k - 4) * wide / 9, 3.4, 4.1, 5.4, 4.2, .3, -.5);
    away(blind);
    return { blind, across };
  });
  return (all) => {
    const { grasps } = kit.mood;
    blinds.forEach(({ blind, across }, n) => {
      // One lands on him blow after blow: it goes up as the arm of the last blow does and comes with the next one's.
      const down = grasps === null ? 0 : all ? grasps.arms[n] ?? 0 : n === 0 ? max(...grasps.arms) : 0;
      if (down <= .002 || grasps === null) return away(blind);
      shown(blind, true);
      const { to } = grasps, one = rig.scale.x, foot = n === 0 ? lands : .02;
      blind.scale.setScalar(to.tall);
      blind.position.set((to.across + across * wide / 100 * to.tall - rig.position.x) / one, (to.up + (foot + (off - foot) * (1 - down)) * to.tall - .5 - rig.position.y) / one, n === 0 ? 6 : -46);
    });
  };
}

export const director: Build = kit => {
  const him = man(kit, .30, HERS), { chest, head, pelvis, tool } = him;
  // ---- the one drawn in code
  const s = (p: Piece, c: number, r: Parameters<typeof loft>[0]): void => p.shape(c, loft(r, { round: 28, steps: 3 }), 0, 0, 0);
  s(pelvis, WOOL, [[-41.5, 15.8, 13, 0], [-20, 12, 10], [-4, 8.2, 7.4], [4, 6, 5.4], [7, 6, 5]]);
  s(chest, WOOL, [[-2, 6, 5], [6, 6.6, 6.4, .6], [14, 7.6, 6.4], [19, 6.4, 5], [23, 3.4, 3.8]]);
  s(chest, CAPE, [[-49, 25, 13, -9], [-30, 20.5, 10, -8], [-8, 17, 7, -7], [6, 16, 6.4, -5.6], [15, 13, 6.4, -3], [19, 7.6, 6, -1]]);
  s(chest, RED, [[17.6, 7.4, 5.4, -1], [23, 9, 6, -2.4], [27, 12, 7, -3.4]]);
  head.ball(SKIN, -1, 7.4, 1.6, 4.4, 6.4, 5); head.ball(HAIR, .6, 9.6, -1.6, 6, 6.4, 6.4); head.ball(HAIR, 2.8, 15.4, -5.4, 5.6, 5.4, 5.6); kit.face(head);
  for (const k of [0, 1] as const) {
    him.arms[k].shape(WOOL, loft([[1, 3, 3], [-11.4, 2.7, 2.7]], { round: 14 }), 0, 0, 0); him.fores[k].shape(WOOL, loft([[0, 2.7, 2.7], [-12, 1.9, 1.9]], { round: 14 }), 0, 0, 0); him.fores[k].shape(GOLD, loft([[-9.6, 2.2, 2.2], [-12.6, 2.2, 2.2]], { round: 16 }), 0, 0, 0);
    him.hands[k].ball(GLOVE, 0, 0, 0, 2.2, 4.4, 1.5); him.feet[k].shape(BOOT, loft([[-6, 2.6, 5.4, 3], [-3, 2.4, 4.6, 2.4], [3, 2, 2.2]], { round: 14 }), 0, 0, 0); him.shins[k].shape(BOOT, loft([[0, 2, 2], [-22, 1.6, 1.8]], { round: 12 }), 0, 0, 0);
  }
  rod(tool, IRON, [0, 0, 0], [0, 8, -1.6], .7); rod(tool, GRIP, [0, 7, -1.4], [.8, 14.1, -2.8], 1); rod(tool, GRIP, [.8 - 3.8, 14.1, -2.8 - 1.2], [.8 + 3.8, 14.1, -2.8 + 1.2], 1.4);
  const post = kit.joint(him.stage, PIN[0], 0, PIN[2]); post.rotation.y = -.297; post.shape(IRON, new THREE.BoxGeometry(9.5, 1.7, 9.5), 0, 1, 0); post.shape(IRON, new THREE.BoxGeometry(4.4, 38, 4.4), 0, 20, 0); post.shape(IRON, new THREE.BoxGeometry(7.2, 9, 7.2), 0, 43, 0);
  const bringsDown = shutters(kit);
  // ---- how she stands. The lever comes down a tooth for each move of hers that got past his Block, and stays there (`tooth_1` and on).
  let phase = 0, was = 0, rested = false;
  // What she strikes with, from its start: how she stood ready for it goes as the blow lands.
  let blow: 'aside' | 'holds' | 'takes' | null = null;
  drill(kit, him, {
    easy: STANDS, ready: ORDERS, blow: PUSH, hit: TUGS, runs: HURRIES, caged: shut, grips: [ON_IT, null], before: 'orders', calm: .4,
    sleeps: { hips: STANDS.hips, pelvis: [0, 0, 0], chest: [.07, 0, 0], head: [.42, .1, .04], feet: STANDS.feet, knees: STANDS.knees, hands: [STANDS.hands[0], [11, -11, 9, -.15, -.95, .3, -.9, 0, -.4]], elbows: [STANDS.elbows[0], [.7, -.2, -.7]] },
    own: (p, now) => {
      const ready = { takes: kit.wears('switches', now.time), holds: kit.wears('braced_2', now.time) }, hard = max(0, min(1.1, now.attack)), back = max(0, -now.attack), pen = max(now.down, kit.stands('penned', now.time)), away = max(now.runs, pen, kit.stands('shoves', now.time));
      // Reaching for it, a turn before the shutters (foe-acts.ts `winds`): she has nobody at whom anything goes yet.
      if (back > 0 && kit.mood.grasps === null) ready.takes = max(ready.takes, back);
      if (now.attack === 0) blow = null; else blow ??= ready.takes > .4 ? 'takes' : ready.holds > .4 ? 'holds' : 'aside';
      const takes = max(ready.takes, blow === 'takes' ? min(1, 4 * abs(now.attack)) : 0), holds = max(ready.holds * (1 - takes), blow === 'holds' ? min(1, 4 * abs(now.attack)) : 0), teeth = rested ? TEETH.reduce((sum, n) => sum + kit.wears(`tooth_${n}`, now.time), 0) : 0;
      // The file rests as she stands the first time: the lever as it was painted.
      rested = true;
      if (takes > .01) p = toward(p, toward(TAKES, PULLS, hard), takes);
      if (holds > .01) p = toward(p, toward(ORDERS, FIST, hard), holds);
      // Quick short steps: the drill's own long run is not hers.
      phase += max(0, min(.1, now.time - was)) * 2 * PI * 3.1; was = now.time;
      if (now.runs > .01) { const a = phase, f = (x: number, k: number): Pose['feet'][0] => [x, 2 + 8.5 * sin(k), 3.4 * max(0, cos(k)), 0, .4 * max(0, -sin(k))]; p = like(p, { hips: [0, 52 + .7 * abs(cos(a)), 2], pelvis: [.03, .06 * sin(a), 0], chest: [.03, -.08 * sin(a), 0], feet: [f(-4.4, a), f(4.4, a + PI)], knees: STANDS.knees }); }
      // In the cage with its door open she has her gloves round its bars as she has once it is shut.
      if (pen > now.down) p = toward(p, shut(now.time), (pen - now.down) / (1 - now.down));
      // The further the lever is down, the more she leans on it.
      // And at each word of hers it gives by a hand and comes back.
      const set = min(DOWN, teeth * TOOTH), down = set + (DOWN - set) * takes * min(1.05, hard) + (.26 * (1 - takes) * hard - .10 * back) * (1 - away), over = (1 - away) * teeth * (1 - takes * max(0, now.attack));
      if (over > .01) p = like(p, { hips: [p.hips[0] - .32 * over, p.hips[1] - .16 * over, p.hips[2] + .5 * over], pelvis: [p.pelvis[0] + .012 * over, p.pelvis[1] + .014 * over, p.pelvis[2] + .006 * over], chest: [p.chest[0] + .032 * over, p.chest[1] + .022 * over, p.chest[2] + .012 * over], head: [p.head[0] - .034 * over, p.head[1] - .03 * over, p.head[2]] });
      him.fists[0] = 0;
      bringsDown(blow === 'takes');
      him.fists[1] = max(1.45 * pen, 1.5 * holds * hard, now.hit * 1.1 * (1 - pen), .7 * now.runs);
      // Behind the bars she shouts, for the first time in her life.
      him.turns['face-jaw'] = pen * (.35 + .65 * max(0, sin(now.time * 5.2 + 2 * sin(now.time * 2.1))));
      him.hung['foot-post'] = him.hung['weapon'] = away > .5 ? 1e-3 : 1;
      post.scale.setScalar(away > .5 ? 1e-3 : 1);
      return like(p, { tool: lever(p, down), free: [max(p.free[0], away), 1] });
    },
  });
};
