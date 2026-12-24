import * as THREE from 'three';
import type { Build, Kit, Piece } from './kit.ts';
import { coat, cream, ink, sides, steel, white } from './kit.ts';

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

const fur = 0xd7893e, biscuit = 0xffd595, cocoa = 0x532538, raspberry = 0xe63353;
const wool = 0xfff3d6, rag = 0x43bca1, rose = 0xeb7597, sack = 0x147573;

function button(part: Piece, cloth: number, yarn: number, size: number) {
  part.ball(cloth, 0, 0, 0, size, size, .37 * size);
  part.ring(cloth, 0, 0, .24 * size, .87 * size, .16 * size);
  for (const s of sides) {
    for (const y of sides) part.ball(ink, s * size * .32, y * size * .32, size * .32, size * .16, size * .16, .44);
    part.cord(yarn, .094 * size, [-size * .31, s * size * .31, size * .36], [size * .31, -s * size * .31, size * .36]);
  }
  part.ball(white, -size * .48, size * .56, size * .36, size * .19);
}

function stuffing(kit: Kit, parent: Piece, height: number) {
  for (let i = 0; i < 8; i++) {
    const puff = kit.joint(parent);
    puff.ball(wool, 0, 0, 0, 3.7, 3.3, 3.1);
    puff.ball(wool, -3, 1, 0, 2.4);
    puff.ball(white, 2, 2, 1, 2.3);
    kit.move((_time, _attack, hit) => {
      const flight = 1 - hit;
      puff.visible = hit > 0;
      puff.scale.setScalar(hit ? (1 - flight ** 4) * (.68 + .3 * sin(i)) : 0);
      puff.position.set(hit ? (i % 2 ? 1 : -1) * (20 + flight * (42 + 11 * sin(i))) : 0,
        hit ? height + (i - 4) * 5 + 23 * sin(PI * flight) - flight ** 2 * 25 : 0, 8);
      puff.rotation.z = i + 7 * flight;
    });
  }
}

// SCP-1048, a much-mended honey bear sewing a smaller bear out of scraps. It proudly lifts its work,
// levels its threaded needle with a wicked grin and sheds little clouds of stuffing when struck.
function builderBear(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.26);
  const belly = joint(body, 0, -14);
  belly.shape(fur, sculpt([[-24, 0], [-21, 13, 10], [-15, 20, 15], [-6, 22, 17],
    [3, 21, 16], [14, 16, 13], [20, 10, 8], [21, 0]]), 0, 0, 0);
  belly.ball(biscuit, 0, -2, 9, 15, 18, 10);
  belly.cord(cocoa, .66, [0, 7, 17], [0, -2, 19], [0, -15, 16]);
  for (let i = 0; i < 4; i++) belly.ball(cocoa, 0, -2 - i * 3.5, 19 - .23 * i * i, 2.3, .57, .59, .46);
  const head = joint(belly, 0, 34, 3);
  kit.face(head);
  head.shape(fur, sculpt([[-24, 0], [-22, 14, 12], [-18, 23, 17], [-12, 29, 21], [-4, 31, 23],
    [5, 29, 22], [14, 24, 19], [21, 16, 14], [25, 7, 6], [26, 0]], 28), 0, 0, 0);
  head.ball(biscuit, 0, -8, 18, 16, 11, 10);
  head.ball(cocoa, 0, -4, 27, 5, 3.6, 3);
  head.ball(0xf6ac86, -2, -2.8, 29.4, 1.4, .67, .41, .23);
  head.cord(cocoa, .8, [0, -5, 28], [0, -10, 28]);
  const smile = joint(head, 0, -10, 27), snarl = joint(head, 0, -12, 26);
  snarl.ball(cocoa, 0, 0, 0, 10, 4.6, 2.7);
  for (let i = -3; i <= 3; i++) {
    snarl.shape(white, new THREE.ConeGeometry(1.26, 4.2, 9), 2.45 * i, 1 + i * i * .13, 2.5 - i * i * .12, PI);
  }

  for (const s of sides) {
    head.ball(fur, s * 23, 17, 0, 12, 12, 8);
    head.ball(cocoa, s * 23, 17, 5, 8.5, 8.5, 4.3);
    head.ball(0xe89a68, s * 23, 17, 6.4, 7.4, 7.4, 3.5);
    head.ball(0xe36a50, s * 19, -5, 17.4, 4.4, 2.5, 1.9);
    smile.cord(cocoa, .95, [0, 0, 1], [4 * s, -2.2, .4], [8 * s, 0, -.74]);
    const loop = joint(head, s * 13, 4, 20);
    const eye = joint(loop, 0, s > 0 ? -5.1 : 0, 1.67);
    if (s > 0) loop.cord(cocoa, .81, [-1.8, 3, -1], [0, -2, 2], [1.6, 4, -1]);
    button(eye, ink, 0xe5b58e, 5.5);
    const brow = joint(head, s * 13, s > 0 ? 4 : 7.5, 24);
    brow.ball(cocoa, 0, 0, 0, 7, 2, 2, s * .48);
    move((time, attack, hit) => {
      loop.rotation.z = s > 0 ? .29 * sin(time * 4) + 1.4 * hit - .21 * attack : .17;
      eye.rotation.y = .28 * s;
      brow.scale.setScalar(Math.max(0, 2 * attack - 1));
    });
    const foot = joint(body, s * 13, -27, 3);
    foot.ball(fur, 0, -10, 0, 12, 13, 13);
    foot.ball(biscuit, 0, -12, 9, 9, 9, 6);
    for (let f = -1; f <= 1; f++) foot.ball(cocoa, f * 3.8, -6, 13, .73, 2.3, .64, f * .22);
    move((time, attack) => {
      foot.rotation.z = s * (.06 * sin(time * 4) + .68 * attack);
      foot.rotation.x = s * .52 * attack;
    });
  }

  for (const x of [18, 22, 26]) head.cord(cocoa, .74, [x, 25, 3], [x, 26, 5], [x + 1, 28, 3], [x + 2, 28, 0]);
  const patch = joint(head, -11, 15, 15);
  patch.rotation.set(-.54, -.32, -.37);
  patch.box(0xad5d3d, 0, 0, 0, 13, 10, 3.3);
  for (const s of sides) for (const x of [-4, 0, 4]) patch.box(biscuit, x, 4.6 * s, 1.5, 1, 3, 1, -.14);
  const bag = joint(belly, 25, -6);
  bag.shape(sack, sculpt([[-17, 0], [-16, 9], [-12, 14], [-3, 15], [8, 12], [12, 10], [15, 14], [15, 0]]), 0, 0, 0);
  for (const x of [-8, -3, 2, 7]) bag.ball(rag, x, -6 + x * .2, 14.7 - .041 * x ** 2, .71, 2.4, .75, -.36);
  bag.ring(rag, 0, 14, 0, 13, 1.8, PI / 2);
  bag.ring(cocoa, 0, 10, 0, 11, 1.5, PI / 2);
  bag.box(rose, 4, 16, 1, 13, 12, 7, -.54);
  bag.ball(wool, 9, 16, 5, 4.1);
  bag.ball(wool, 5, 19, 5, 3.8);
  belly.cord(cocoa, 2.1, [-12, 14, 9], [1, 4, 19], [13, -4, 16], [22, -6, 15], [27, -6, 11]);

  belly.ball(0xe6a348, 22, -6, 16.3, 2.2, 2.2, 1.4);
  const needle = joint(belly), other = joint(belly);
  needle.shape(steel, new THREE.CylinderGeometry(1.71, 1.76, 44), 0, 10, 0);
  needle.shape(white, new THREE.ConeGeometry(1.72, 14, 12), 0, 39, 0);
  needle.shape(steel, new THREE.TorusGeometry(3, 1.4, 8, 20).scale(1, 1.9, 1), 0, -18, 0);
  const thread = joint(belly);
  thread.cord(raspberry, 1.17, [-1, 1, -3], [0, 0, 3], [-3, -10, 4], [-14, -13, 4], [-23, -4, 3],
    [-23, 5, 3], [-18, 7, 4], [-16, -3, 5], [-22, -10, 6], [-32, -7, 6]);
  thread.ball(raspberry, -32, -7, 6, 1.18);
  const work = joint(other, -7, 8, 3);
  work.ball(rag, 0, 0, 0, 10, 8, 7);
  work.ball(cream, 0, -3, 6, 4.7, 3.4, 2);
  work.ball(ink, 0, -2, 8, 1.6);
  for (const y of [3, 5]) work.cord(raspberry, .58, [-8.7, y, 1.8], [-7, y, 4], [-5, y, 2]);
  for (const s of sides) {
    work.ball(rag, s * 7, 5, 0, 3.8);
    work.ball(ink, s * 4.5, 1, 6, 1.65);
    const paw = s < 0 ? needle : other;
    paw.ball(fur, 0, 0, 0, 9, 9, 8);
    paw.ball(biscuit, 4 * s, 1, 5, 4, 5, 4, -.4 * s);
    for (let f = -1; f <= 1; f++) paw.ball(fur, -3.4 * s, f * 4.2, 5.7, 4, 2.84, 2.94);
  }
  move((time, attack, hit) => {
    const sew = Math.min(1, Math.max(0, sin(time * 1.31)) ** 2 * 2.2) * (1 - attack) ** 3 * (1 - hit);
    const stitch = cos((time - 1.3) * 14) * sew;
    const arc = sin(PI * sew);
    head.rotation.set(.21 * sew + .14 * attack - .36 * hit, .2 * sew - .15 * attack,
      .14 - .23 * sew + .025 * attack + .052 * cos(time * 4));
    body.position.y = -2.7 * attack;
    belly.rotation.z = .045 * sin(time * 3) + .135 * attack - .3 * hit;
    bag.rotation.z = -.2 + .09 * cos(time * 3) - .33 * attack;
    // Roll the point forward past the muzzle, sew the little ear and proudly hold up the work.
    needle.position.set(-27 - 8 * sew + 5 * stitch - 10 * attack, 7 - 6 * sew + 14 * attack - 5 * arc,
      19 + 10 * sew + 8 * arc + 4 * attack);
    needle.rotation.set(1.48 * arc, 0, .39 - 1.94 * sew + .77 * attack);
    thread.position.set(0, -18, 0).applyQuaternion(needle.quaternion).add(needle.position);
    thread.rotation.z = .08 * sin(time * 5) + .13 * stitch + .82 * attack;
    thread.scale.x = 1 - .45 * sew - .11 * attack;
    other.position.set(31 - 4 * sew + 9 * attack, 5 - 16 * sew - 12 * attack + 2 * sin(time * 4) * (1 - sew), 23 + 3 * sew);
    work.rotation.z = .22 * sin(time * 3) * (1 - sew) + .5 * attack;
    snarl.visible = attack > .58;
    smile.visible = !snarl.visible;
  });
  for (const s of sides) {
    const shoulder = joint(belly, 17 * s, 9);
    const arm = link(kit, belly, shoulder, s < 0 ? needle : other, 17);
    arm.shape(fur, sculpt([[-7, 0], [-4, 6], [4, 8], [17, 8], [20, 0]]), 0, 0, 0);
  }
  const split = joint(belly, 0, -8, 17);
  split.ball(wool, 0, 0, 2, 4.7, 4, 3);
  split.ball(wool, -3, 2, 3, 3.7);
  split.ball(white, 3, 3, 2, 3.4);
  move((_time, _attack, hit) => { split.scale.setScalar(Math.min(1, hit * 3)); });
  stuffing(kit, belly, 10);
}

const mustard = 0xffbf36, tin = coat(0xe5f2ef, .35, .15);

// Little Bear, the Builder's crooked patchwork cub with a tin can for a fist. It dances from foot to
// foot, throws a rattling punch with the lid flying open and crumples in a puff of stuffing.
function littleBear(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.2);
  const chest = joint(body, 0, -12);
  chest.shape(rag, sculpt([[-18, 0], [-16, 14, 10], [-11, 19, 14], [-3, 20, 15],
    [7, 17, 13], [12, 11, 10], [14, 0]]), 0, 0, 0);
  chest.ball(0x305389, 0, -5, 8, 14, 12, 8);
  for (const s of sides) chest.cord(wool, .91, [s * 6, -10, 14.5], [0, -5, 16], [-s * 6, -1, 14.8]);
  const head = joint(chest, 0, 25, 4);
  kit.face(head);
  const ear = joint(head, -23, 12);
  ear.ball(rose, -1, 7, 0, 11, 12, 6);
  ear.ball(cocoa, -1, 7, 4, 7.4, 7.4, 4);
  ear.ball(0xff8d85, -1, 7, 5, 6, 6, 4);
  head.ball(mustard, 25, 14, 0, 12, 12, 7);
  head.ball(cocoa, 25, 14, 4, 8, 8, 4);
  head.ball(rose, 25, 14, 5, 6.4, 6.4, 4);
  for (const s of sides) {
    // Matching edges on the two halves leave a wandering seam down the middle.
    const half = sculpt([[-21, 0], [-18, 15, 11, 2], [-13, 27, 16, 1], [-7, 32, 18],
      [2, 32, 18, 1], [11, 28, 16, 3], [17, 20, 12, 4], [21, 11, 7, 2], [22, 0]], 28);
    const indices = half.index!.array;
    half.setIndex(Array.from(s < 0 ? indices.slice(0, indices.length / 2) : indices.slice(indices.length / 2)));
    head.shape(s < 0 ? rag : rose, half, 0, 0, 0);
    const eye = joint(head, s * 14, s < 0 ? 3 : 0, 16.8);
    button(eye, s < 0 ? ink : mustard, s < 0 ? cream : cocoa, s < 0 ? 5.3 : 8.1);
    eye.rotation.y = s * .36;
    move((time, attack, hit) => { eye.rotation.z = s * (.6 + .22 * sin(time * 6) + attack * 2 + hit * 3); });
    // Asleep, a stitch where each button is.
    const shut = joint(head, s * 14, s < 0 ? 3 : 0, 17.4);
    shut.rotation.y = s * .36;
    kit.line(shut, cocoa, [0, 0, 0], 13);
    kit.lids(eye, shut);
    const leg = joint(chest, s * 11, -10);
    leg.ball(s < 0 ? mustard : rose, s * 2, -8, 4, 11, 10, 13);
    leg.ball(s < 0 ? cream : cocoa, s * 2, -8, 13, 7.7, 7, 5);
    for (const i of [-1, 0, 1]) leg.ball(s < 0 ? cocoa : rose, s * 2 + i * 3.6, -4, 16.8, .72, 1.94, .7, i * .2);
    move((time, attack) => {
      const kick = Math.max(0, sin(time * 7) * s);
      leg.rotation.set(s * .85 * attack, s * .24, s * (.17 + kick * .38 + attack * .15));
    });
  }
  head.cord(cocoa, .69, [0, -6, 18], [1, 2, 18], [3, 11, 16], [4, 17, 12], [2, 21, 7]);
  for (let i = 0; i < 5; i++) {
    const y = i * 4.1 + 1;
    head.ball(cocoa, 1 + .2 * y, y, 18.3 - .02 * y * y, 3.1, .67, .82, i % 2 ? -.18 : .39);
  }
  head.ball(wool, 9, 19, 4, 5.7, 5.9, 5);
  head.ball(wool, 15, 19, 4, 4.2, 4.3, 4);
  head.ball(white, 11, 23, 4, 3.2);
  const muzzle = joint(head, -3, -8, 15);
  muzzle.rotation.z = -.13;
  muzzle.ball(cream, 0, 0, 0, 14, 9, 7);
  muzzle.ball(cocoa, 0, 3, 6, 4.7, 3, 3);
  muzzle.ball(rose, -1, 4, 8.5, 1.3, .74, .46);
  muzzle.cord(cocoa, 1.1, [-9, 0, 5], [-6, -4, 6], [1, -5, 6], [8, -1, 5], [10, 2, 4]);
  for (const x of [-6, 0, 6]) muzzle.ball(cocoa, x, -5 + x * x * .04, 6, .78, 2.4, .73, x * .1);

  const paw = joint(chest, 14, 4);
  paw.shape(mustard, sculpt([[-5, 0], [-3, 5], [5, 7], [14, 8.3], [20, 7], [24, 4], [25, 0]]), 0, 0, 0);
  paw.ball(cream, 0, 16, 5, 6.4, 6, 4);
  paw.ball(mustard, -6, 13, 3, 4.5, 6, 4, .76);

  const arm = joint(chest, -14, 3, 4);
  arm.ball(rose, 0, 11, 0, 8, 18, 8);
  for (const y of [10, 14, 18]) arm.ring(cocoa, 0, y, 0, 7.67, .72, PI / 2);
  const can = joint(arm, 0, 13);
  can.shape(steel, new THREE.CylinderGeometry(12, 12, 24, 26, 1, true), 0, 12, 0);
  for (const y of [0, 24]) can.ring(tin, 0, y, 0, 12, 1.65, PI / 2);
  for (const y of [4, 8, 12, 16, 20]) can.ring(steel, 0, y, 0, 12, .87, PI / 2);
  const lining = new THREE.CylinderGeometry(10.86, 10.86, 24, 26, 1, true).scale(-1, 1, 1);
  lining.computeVertexNormals();
  can.shape(0x25384b, lining, 0, 12, 0);
  can.shape(ink, new THREE.CylinderGeometry(12, 12, .9, 26), 0, 0, 0);
  can.shape(raspberry, new THREE.CylinderGeometry(13, 13, 9, 24, 1, true, -1.36, 3.6), 0, 12, 0);
  can.shape(cream, new THREE.CylinderGeometry(13.1, 13.1, 1.8, 24, 1, true, -1.36, 3.6), 0, 9.2, 0);
  const lid = joint(can, 11, 24);
  can.box(steel, 11, 24, 0, 4, 3, 6);
  lid.shape(tin, new THREE.CylinderGeometry(11, 11, 1.3, 26), -11, 0, 0);
  for (const s of sides) lid.ring(steel, -11, s * .57, 0, 9, .85, PI / 2);
  lid.ball(steel, -8, -.64, 0, 1.9, 1.2, 1.9);
  lid.ring(ink, -13, 1.1, 0, 3.8, 1.5, PI / 2);
  lid.box(steel, -7, 1, 0, 6.5, 2, 5);
  move((time, attack, hit) => {
    const beat = sin(time * 7), bounce = Math.abs(beat);
    chest.position.y = -12 + 3 * bounce + 6 * attack - 5 * hit;
    chest.position.x = -attack;
    chest.rotation.z = .08 * beat + .29 * attack - .21 * hit;
    chest.scale.y = 1 - .24 * hit;
    head.rotation.z = .24 - .12 * beat - .74 * attack + .3 * hit;
    head.rotation.y = .07 * cos(time * 7) + .05 * attack;
    head.position.x = 5 * attack;
    head.position.y = 25 + 2 * attack;
    ear.rotation.z = .5 + .25 * cos(time * 7) - .31 * attack;
    paw.rotation.z = -1.54 + .39 * cos(time * 7) - .32 * attack;
    // Before a blow its can is up over its head.
    const up = kit.stands('cocks', time);
    arm.rotation.set((.69 + .07 * beat) * (1 - up) + .39 * attack, 0, (1.81 + .08 * beat) * (1 - up) - .94 * attack + .38 * hit + .12 * up, 'ZXY');
    can.position.y = 14 + 11 * attack + 9 * up;
    lid.rotation.z = -.06 - .21 * bounce * (1 - up) - 2.39 * attack - 1.34 * hit - .25 * up;
  });
  stuffing(kit, chest, 8);
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_ONE_ELITES: Readonly<Record<string, Build>> = {
  scp_096: shyGuy,
  scp_1048: builderBear,
  bear: littleBear,
};
