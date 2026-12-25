import * as THREE from 'three';
import type { Build, Kit, Piece } from './kit.ts';
import { ink, sides, white } from './kit.ts';

// Act 1's Hard rooms' famous SCPs (BRIEF 5.69; LN703, LN709). The owner, 2026-12-21:
// "The elites really should be famous/popular SCPs! Why am I fighting some rando when I could be fighting SCP-173 or 682!"

const { sin, cos, PI } = Math;

// A stack of oval sections. Each can lean away from the axis of the one below it.
type Section = [up: number, width: number, depth?: number, x?: number, z?: number];

function sculpt(rows: Section[], count = 20) {
  const form = new THREE.LatheGeometry(rows.map(([y, w]) => new THREE.Vector2(w, y)), count);
  const p = form.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [y, w, d = w, x = 0, z = 0] = rows[i % rows.length]!;
    const a = Math.floor(i / rows.length) * 2 * PI / count + PI;
    p.setXYZ(i, x + w * sin(a), y, z + d * cos(a));
  }
  form.computeVertexNormals();
  return form;
}

// Fit a sculpted limb modelled along +Y to two sibling joints, after they move.
function link(kit: Kit, parent: Piece, from: Piece, to: Piece, length: number) {
  const part = kit.joint(parent);
  const axis = new THREE.Vector3(0, 1, 0), delta = new THREE.Vector3();
  kit.move(() => {
    part.position.copy(from.position);
    delta.subVectors(to.position, from.position);
    part.scale.y = delta.length() / length;
    part.quaternion.setFromUnitVectors(axis, delta.normalize());
  });
  return part;
}


const alabaster = 0xe9e7dc, hollow = 0x524556, tendon = 0xc1bdc0;

// SCP-096, a chalk-white hunchback shuddering behind hands long enough to hide its whole head.
// It peeks, flings both arms wide and unhinges its jaw in a scream, then folds up at the first touch.
function shyGuy(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.32);
  const back = joint(body, 0, -6);
  back.shape(alabaster, sculpt([[-6, 0], [-4, 7, 6], [0, 9, 7], [5, 7, 6], [10, 5, 5, 2],
    [15, 6, 5, 2], [22, 11, 9, 1], [30, 15, 10, -1], [36, 16, 9, -2], [41, 13, 7, -2],
    [44, 8, 5, -2], [45, 0]]), 0, 0, 0);
  const skull = joint(back), nape = joint(back, -3, 37, 1);
  kit.face(skull);
  skull.shape(alabaster, sculpt([[-9, 0], [-7, 6, 7], [-2, 10, 9], [5, 11.7, 10.5],
    [10, 10, 10], [14, 7, 7], [16, 3, 3], [16.5, 0]]), 0, 0, 0);
  skull.ball(alabaster, 0, -3.5, 10.4, 7.7, 3.4, 4.6);
  skull.ball(0x753650, 0, -4, 12.8, 6.9, 2.6, 2.75);
  // Only the throat stretches. The two rows of teeth stay the same size.
  const jaw = joint(skull, 0, -3, 8), chin = joint(skull);
  jaw.shape(alabaster, sculpt([[-15, 0], [-14, 5, 4], [-12, 7, 5], [-6, 8, 6], [-1, 8, 5],
    [1, 6, 4], [2, 0]]), 0, 0, 0);
  jaw.ball(0x753650, 0, -6.3, 3, 7.4, 8.1, 4.4);
  jaw.ball(0x210f27, 0, -6.3, 4, 6.6, 7.8, 4);
  chin.ball(alabaster, 0, -.55, 10.5, 6.9, 2.7, 4.2);
  chin.ball(0xad4763, 0, 2.2, 14.3, 4.9, 1.85, 1.5);
  for (let i = -3; i <= 3; i++) {
    const x = 1.48 * i;
    skull.ball(white, x, -3.3 - .2 * i ** 2, 15.32 - .19 * i ** 2, .92, 1.79, .74, -i * .14);
    chin.ball(alabaster, x, .5 + .14 * i ** 2, 15 - .13 * i ** 2, .77, 1.3, .72, i * .15);
  }

  let scream = 0, hide = 0, peek = 0, sob = 0, sits = 0;
  move((time, attack, hit) => {
    hide = Math.min(1, hit * 3);
    // It sits until he aims a card at it, and then its face is bare and its mouth open (foe-acts.ts `STANCES`).
    sits = kit.stands('sobs', time);
    scream = Math.max(attack, .52 * kit.stands('seen', time)) * (1 - hide);
    peek = Math.max(0, sin(time * 1.23)) ** 16 * (1 - hide) * (1 - scream) * (1 - sits);
    sob = (.3 + .7 * Math.max(0, sin(time * 3))) * sin(time * 24) * (1 - attack);
    body.rotation.z = -.07 * hit;
    body.position.y = -43 * sits;
    back.rotation.set(.17 - .25 * scream + .15 * hide + .2 * sits, .08 * peek, .12 + .19 * scream - .18 * hide + .018 * sob);
    back.scale.y = 1 + .014 * sin(time * 5) - .14 * hide;
    skull.position.set(-3 - 3 * scream, 35 + 9 * scream - 2 * hide + .51 * sob, 15 + 3 * scream);
    skull.rotation.set(.03 - .2 * peek - .16 * scream, .14 - .12 * scream + .11 * peek, -.08 - .1 * scream + .13 * peek);
    jaw.scale.y = .29 + 1.95 * scream;
    chin.position.y = -3 - 14 * jaw.scale.y;
    chin.rotation.z = .04 * sin(time * 27) * (1 - scream);
  });
  const neck = link(kit, back, nape, skull, 15);
  neck.shape(alabaster, sculpt([[0, 7], [7, 5.3], [15, 6]]), 0, 0, 0);

  for (const s of sides) {
    const knee = s < 0 ? -14 : 12, heel = s < 0 ? -14 : 18;
    // Sitting, its legs are out in front of it along the floor.
    const leg = joint(body);
    move(() => {
      leg.rotation.x = -1.36 * sits;
      leg.position.set(0, -4 + 4 * cos(leg.rotation.x), 4 * sin(leg.rotation.x));
    });
    leg.shape(alabaster, sculpt([[-56, 0], [-55, 2.8, 3, heel], [-50, 2.4, 3, heel],
      [-45, 2.8, 3.2, heel - .5, 1.7], [-41, 3.6, 4, .73 * heel + .27 * knee, 3.2],
      [-37, 3.5, 4, .45 * heel + .55 * knee, 5.4], [-33, 3, 3.8, .2 * heel + .8 * knee, 8],
      [-31, 3.7, 4.6, knee, 9], [-29, 4, 4.7, knee, 9], [-26, 3.8, 4, knee - .5 * s, 8],
      [-19, 4.4, 5, s * 10, 5], [-12, 5.1, 5, s * 8, 2], [-8, 5.5, 5, s * 6], [-4, 4, 4, s * 5], [-2, 0]]), 0, 0, 0);
    leg.ball(alabaster, knee, -29.8, 11.35, 2.68, 3.65, 2.36, s * .13);
    leg.ball(tendon, heel + 1.4 * s, -52, 1, 1.66, 2, 1.9);
    const foot = joint(leg, heel, -55);
    foot.rotation.y = s * .58;
    foot.ball(alabaster, 0, 0, 4, 4.4, 3, 9);
    for (let i = 0; i < 4; i++) foot.ball(alabaster, (i - 1.5) * s * 2.12, -1, 12 - i, 1.62 - i * .14, 1.65, 3.3);
    for (let i = 0; i < 4; i++) {
      const y = 22 + i * 3.2, w = 9.8 + i * 1.64, d = 8.55 + .39 * i, x = 1 - .82 * i;
      back.cord(alabaster, .98, [x, y + 1, d - 2.1], [x + s * w * .4, y, d - .73],
        [x + s * w * .75, y - .9, d * .59], [x + s * w * .91, y - .4, d * .2], [x + s * w * .69, y + 1, -2.2]);
    }
    back.cord(alabaster, 1.7, [-2, 35, 7], [s * 8 - 2, 36, 7.5], [s * 14 - 2, 38, 1]);
    const eye = joint(skull, s * 5, 3.8, 9);
    eye.ball(hollow, 0, -.1, 0, 4.2, 4.2, 2.4);
    eye.ball(ink, 0, 0, .6, 3.6, 3.5, 2.5);
    eye.ball(white, 0, .2, 1.8, 1.99, 2.12, 2.1);
    const brow = joint(skull, 5.8 * s, 7.3, 9.3);
    brow.ball(alabaster, 0, 0, 0, 5, 2, 2.6);
    skull.ball(tendon, s * 7.5, -.74, 7, 2.7, 1.24, 1.9, s * .59);
    skull.ball(hollow, s * 1.06, .39, 10, .61, 1, .6, s * .3);

    const shoulder = joint(back), elbow = joint(back), hand = joint(back);
    shoulder.ball(alabaster, 0, 0, 0, 5.3, 6, 5.5);
    elbow.ball(tendon, 0, 0, 0, 3.3);
    hand.shape(alabaster, sculpt([[-2.8, 0], [-1, 3, 2.3], [4, 5, 2.9], [8, 5.6, 2.7], [11, 4, 2], [12, 0]]), 0, 0, 0);
    for (let f = -1; f <= 1; f++) {
      hand.ball(alabaster, s * f * 2.2, 5, 2.48 - f * f * .21, .48, 3.8, .57, -s * f * .2);
    }
    hand.cord(alabaster, 1.75, [s * 3, 4, 0], [s * 7, 7, -1], [s * 9, 11, -4]);
    hand.ball(alabaster, s * 9, 11, -4, 1.75);
    for (let f = 0; f < 4; f++) {
      const digit = joint(hand, s * (f - 1.5) * 2.52, 8);
      digit.shape(alabaster, sculpt([[-1, 1.55], [4, 1.4], [7, 1.32, 1.32, 0, -.4], [11, 1.15, 1.1, 0, -2],
        [14, 1, 1, 0, -4], [14.8, 0, 0, 0, -4.4]], 10), 0, 0, 0);
      digit.ball(tendon, 0, 13.1, -2.43, .84, 1, .57);
      digit.scale.y = 1 - .08 * (f - 1) ** 2;
      move(() => {
        digit.rotation.z = -s * (f - 1.5) * (.055 + .27 * scream);
        digit.rotation.x = -(.42 + f * .06) * scream;
      });
    }
    move(() => {
      const open = s > 0 ? peek : 0;
      shoulder.position.set(s * (15 + 3 * scream) - 1, 39 + sob - 3 * scream + 2 * hide, 2);
      elbow.position.set(s * (18 + (18 + 5 * s) * scream) - 1,
        6 + (25 + 12 * s) * scream + 6 * hide, 10 + 6 * scream);
      hand.position.set(-3 + s * (5.4 - 1.1 * peek + (39 + 18 * s) * scream + 2.7 * open + 4 * sin(scream * PI)),
        26 + (7 - 9 * s) * scream + .51 * sob - 2 * hide, 31 + (3 - 11 * s) * scream);
      hand.rotation.set(-.17 + .32 * scream, s * (.36 - .96 * scream),
        s * (.05 - (1.75 + .64 * s) * scream - .4 * open));
      brow.rotation.z = s * (-.36 + .78 * scream);
      brow.position.y = 7.3 - scream;
      eye.scale.y = .72 + .48 * scream + .17 * peek;
    });
    const upper = link(kit, back, shoulder, elbow, 34);
    const fore = link(kit, back, elbow, hand, 29);
    upper.shape(alabaster, sculpt([[0, 4.9], [7, 4], [15, 3.6], [26, 2.6], [32, 3], [34, 3]]), 0, 0, 0);
    fore.shape(alabaster, sculpt([[0, 3.1], [6, 3.9], [10, 3.8], [19, 2.85], [26, 2.24], [29, 2.8]]), 0, 0, 0);
  }
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_ONE_ELITES: Readonly<Record<string, Build>> = {
  scp_096: shyGuy,
};
