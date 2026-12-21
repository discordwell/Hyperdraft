import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, ink, sides, white } from './kit.ts';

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
function link(kit: Kit, from: Piece, to: Piece, length: number) {
  const part = kit.joint(from.parent!);
  const axis = new THREE.Vector3(0, 1, 0), delta = new THREE.Vector3();
  kit.move(() => {
    part.position.copy(from.position);
    delta.subVectors(to.position, from.position);
    part.scale.y = delta.length() / length;
    part.quaternion.setFromUnitVectors(axis, delta.normalize());
  });
  return part;
}

const stone = 0xb9b4a7, dust = 0xe0d8c4, pit = 0x695f56, rust = coat(0xac4826, .25, .08);
const oxide = 0x833b2a, spray = 0x006140, red = 0xa62716;

function daub(face: Piece, color: number, points: [number, number][], z = 12.12) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  face.shape(color, new THREE.ShapeGeometry(shape), 0, 0, z);
}

// SCP-173, a crooked pour with a chipped crown and the ties still in it. Each blink leaves it closer,
// hands already open for a neck. The dust settles and even a blow can only knock chips off.
function statue(kit: Kit) {
  const { body, joint, move } = kit;
  const trunk = joint(body, 0, -22);
  trunk.shape(stone, sculpt([[-5, 0], [-4, 12, 10], [2, 16, 13], [8, 16, 14], [18, 11, 10],
    [24, 15, 10], [28, 9], [32, 0]], 12), 0, 0, 0);
  const head = joint(trunk, 0, 45, 5);
  const block = sculpt([[-22, 0], [-21, 10, 9], [-17, 14, 14], [-11, 18, 17], [-5, 21, 18],
    [5, 24, 18], [12, 24, 17], [17, 21, 16], [20, 14, 12], [20, 0]], 24);
  const p = block.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const chip = Math.max(0, x + y + z * .24 - 29);
    p.setXYZ(i, x - chip * .54, y - chip * .53, Math.min(12, z));
  }
  block.computeVertexNormals();
  head.shape(stone, block, 0, 0, 0);
  head.cord(rust, 1.45, [9, 16, 0], [11, 25, 0], [17, 27, 0], [20, 24, 0], [17, 10, 0]);
  head.cord(oxide, 1.15, [17, 11, 0], [24, 13, 0], [26, 10, 0]);

  for (const y of [10, 12]) head.cord(y === 10 ? 0x958979 : dust, .34, [-16, y, 12], [14, y, 12]);
  for (const x of [-12, 11]) {
    head.ball(pit, x, 13.7, 12, 1.45, 1.5, .25);
    head.ball(0x948d80, x, 14.1, 12.2, 1, .9, .14);
  }
  for (let i = 0; i < 50; i++) {
    const x = sin(i * 5) * 12, y = -11 + (i * 11 % 26);
    const r = .24 + .3 * (cos(i * 6) + 1);
    daub(head, i % 3 ? 0x998f7f : dust, [[x, y], [x + r, y + r * .6], [x - r, y + r * 1.8]], 12.05);
  }
  daub(head, pit, [[-16, 7], [-12, 4], [-11, 1], [-13, 4], [-15, 3]]);
  daub(head, pit, [[-4, 18], [-1, 16], [-1.6, 12], [-2.6, 15]]);
  daub(head, pit, [[10, -7], [14, -7], [10, -10]]);
  for (let i = 0; i < 26; i++) {
    const x = 11 * sin(2.4 * i), y = -8 - .35 * x + 1.9 * cos(i * 5);
    head.ball(red, x, y, 12.22, .36 + .15 * sin(i), .48, .06);
  }
  const fracture = joint(head);
  daub(fracture, 0x392e28, [[6, 18], [0, 9], [3, 7], [-3, 1], [-1, -5], [-8, -13], [-3, -5],
    [-5, 1], [1, 7], [-2, 9]], 12.4);
  daub(fracture, 0x392e28, [[-4, 1], [-8, 4], [-15, 0], [-8, 2]], 12.41);
  move((_time, _attack, hit) => { fracture.visible = hit > .04; });

  for (const s of sides) {
    const x = 8 * s, y = 2 - 1.6 * s;
    const ring = new THREE.RingGeometry(3.1, 6.4, 38);
    const rim = ring.getAttribute('position');
    for (let i = 0; i < rim.count; i++) {
      const r = 1 + .065 * sin(i * 17) + .055 * sin(3 * i);
      rim.setXY(i, rim.getX(i) * r * .91, rim.getY(i) * r);
    }
    head.shape(spray, ring, x, y, 12.1, s * .47);
    daub(head, spray, [[x - 4, y - 3], [x - 2, y - 13 - s], [x - 1.7, y - 5], [x, y - 5],
      [x + .6, y - 8], [x + 1, y - 5.2], [x + 3, y - 5], [x + 1, y - 4]]);
    for (let i = 0; i < 16; i++) {
      const a = i * 7.7, r = 6 + sin(i * 3.4);
      head.ball(spray, x + r * sin(a), y + (r + .5) * cos(a), 12.08, .38 + .19 * sin(i), .45, .06);
    }
  }
  daub(head, red, [[-14, -2], [-8, -4], [-10, -5], [9, -11], [6, -11.4], [8, -13],
    [3, -11], [2, -16], [1, -11], [-5, -9], [-6, -13], [-6.5, -9], [-13, -6]], 12.24);

  // Neither the turn nor the flinch from the kit may move the stone between cuts.
  let grab = false, step = 0;
  move((time, attack) => {
    const cycle = (time + 1.9) % 9;
    step = Math.floor(cycle / 3);
    grab = attack > .54;
    const turn = grab ? .9 : [.23, .41, -.1][step]!;
    body.position.x = grab ? 3 : -step * 3;
    body.rotation.set(0, -turn, 0);
    trunk.rotation.z = grab ? .11 : [.08, -.14, .18][step]!;
    head.rotation.set(0, turn - .09, (grab ? .07 : [-.13, .26, -.31][step]!) - trunk.rotation.z);
  });
  for (const s of sides) {
    const leg = joint(body, s * 10, -21);
    leg.shape(stone, sculpt([[-26, 0], [-26, 9, 12, 2 * s, 4], [-23, 9, 12, 2 * s, 4],
      [-20, 7, 7, s], [-14, 6, 7, 0, 3], [-11, 6, 6, 0, 4], [-2, 8, 8, -s], [4, 6, 6, -3 * s], [6, 0]], 12), 0, 0, 0);
    const stain = sculpt([[-26.5, 0], [-26.5, 10, 13], [-25, 9.5, 12.5], [-22, 7.5, 10.4]], 20);
    const edge = stain.getAttribute('position');
    for (let i = 3; i < edge.count; i += 4) edge.setY(i, -22 + 1.3 * sin(4.3 * i + s));
    stain.computeVertexNormals();
    leg.shape(oxide, stain, 2 * s, 0, 4);
    for (let i = 0; i < 8; i++) {
      const a = (i - 4) * .35;
      leg.ball(i % 3 ? oxide : rust, 2 * s + 9.8 * sin(a), -26, 4 + 12 * cos(a), 1 + .9 * sin(i), .5, 1.8);
    }
    leg.cord(rust, 1.2, [0, -9, 5], [s * 6, -10, 9], [s * 8, -13, 9], [s * 5, -17, 4], [0, -18, 1]);
    const puff = joint(body);
    for (let i = 0; i < 8; i++) {
      puff.ball(i % 3 ? stone : dust, s * i * 2, .8 + sin(i * 5) * 2.2, 3 * sin(i), 4.1 - i * .31, 3.7 - i * .25, 3);
    }
    move(time => {
      const age = ((time + 1.9) % 3) / .55;
      puff.visible = age < 1 && !grab;
      puff.position.set(s * (14 + 10 * Math.min(1, age)), -44 + 8 * Math.min(1, age), 10);
      puff.scale.setScalar(puff.visible ? sin(PI * age) : 0);
    });
    leg.cord(0x857869, .49, [-4, -12, 8], [-1, -13, 10], [-2, -15, 9], [1, -18, 7]);
    const shoulder = joint(trunk, s * 12, 21), elbow = joint(trunk), palm = joint(trunk);
    elbow.cord(rust, 1.35, [0, 3, 0], [s * 8, 3, 1], [s * 9, -2, 1], [s * 5, -5, 1], [0, -3, 0]);
    palm.ball(stone, 0, 0, 0, 6, 7, 5);
    for (const f of [-1, 0, 1]) {
      palm.shape(stone, sculpt([[2, 2.4], [8, 2.3], [11, 2, 2, 0, 2], [13, 1.8, 2, 0, 4],
        [14, 0, 0, 0, 5]], 9), f * 3.6, -f * f, 0, -f * .16);
    }
    palm.ball(stone, s * 5, 2, 3, 3, 6, 3, -s * .69);
    move(() => {
      const high = s < 0 ? step === 1 : step === 2;
      elbow.position.set(s * (grab ? 21 : 24), grab ? 31 - s * 12 : high ? 20 : 10 + s * 3, grab ? 22 : 1);
      palm.position.set(grab ? s * 3 - 10 : s * 24, grab ? 57 - 11 * s : high ? 25 : 1 - s * 3, grab ? 40 : high ? 21 : 15);
      if (grab) palm.rotation.set(-s * .47, .46, 1.29 + s * .16);
      else palm.rotation.set(high ? .62 : -.52, s * .24, high ? .28 * s : PI + s * .44);
    });
    const upper = link(kit, shoulder, elbow, 17), lower = link(kit, elbow, palm, 16);
    lower.ring(0x8b8174, 0, 7, 0, 6.64, .42, PI / 2);
    upper.shape(stone, sculpt([[-5, 0], [-3, 6], [2, 7], [16, 6], [20, 0]], 12), 0, 0, 0);
    lower.shape(stone, sculpt([[-4, 0], [0, 6], [6, 7], [16, 4], [18, 0]], 12), 0, 0, 0);
  }
  trunk.shape(pit, new THREE.TorusGeometry(1, .03, 6, 12).scale(16, 14, 16).rotateX(PI / 2), 0, 8, 0);
  trunk.cord(pit, .47, [1, 0, 12], [1, 8, 14], [1, 18, 10], [1, 24, 10]);
  for (const [y, z] of [[16, 10.7], [5, 13.3]] as const) {
    trunk.ball(pit, 1, y, z, 1.3, 1.3, 1);
    trunk.ball(0x958979, 1, y + .3, z + .3, .92, .94, .87);
  }
  trunk.cord(pit, .46, [-10, 5, 10], [-5, 9, 12.5], [-7, 11, 11], [-4, 16, 10]);
  trunk.ball(0x837b72, -6, 9, 12.4, 1.7, 1.1, .44, -.5);
  for (let i = 0; i < 9; i++) {
    const chip = joint(body), s = i % 2 ? 1 : -1;
    chip.shape(i % 3 ? pit : stone, new THREE.ConeGeometry(2, 4, 4), 0, 0, 0);
    move((_time, _attack, hit) => {
      const flight = 1 - hit;
      chip.visible = hit > 0;
      chip.position.set(hit ? s * (13 + (38 + 11 * sin(i * 4)) * flight) : 0,
        i * 6 - 20 + 20 * sin(flight * PI) - flight * 18, 17);
      chip.scale.setScalar(hit ? .6 + .8 * sin(PI * hit) : 0);
      chip.rotation.z = i * 4 + s * flight * 7;
    });
  }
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

  let scream = 0, hide = 0, peek = 0, sob = 0;
  move((time, attack, hit) => {
    hide = Math.min(1, hit * 3);
    scream = attack * (1 - hide);
    peek = Math.max(0, sin(time * 1.23)) ** 16 * (1 - hide) * (1 - scream);
    sob = (.3 + .7 * Math.max(0, sin(time * 3))) * sin(time * 24) * (1 - attack);
    body.rotation.z = -.07 * hit;
    back.rotation.set(.17 - .25 * scream + .15 * hide, .08 * peek, .12 + .19 * scream - .18 * hide + .018 * sob);
    back.scale.y = 1 + .014 * sin(time * 5) - .14 * hide;
    skull.position.set(-3 - 3 * scream, 35 + 9 * scream - 2 * hide + .51 * sob, 15 + 3 * scream);
    skull.rotation.set(.03 - .2 * peek - .16 * scream, .14 - .12 * scream + .11 * peek, -.08 - .1 * scream + .13 * peek);
    jaw.scale.y = .29 + 1.95 * scream;
    chin.position.y = -3 - 14 * jaw.scale.y;
    chin.rotation.z = .04 * sin(time * 27) * (1 - scream);
  });
  const neck = link(kit, nape, skull, 15);
  neck.shape(alabaster, sculpt([[0, 7], [7, 5.3], [15, 6]]), 0, 0, 0);

  for (const s of sides) {
    const knee = s < 0 ? -14 : 12, heel = s < 0 ? -14 : 18;
    body.shape(alabaster, sculpt([[-56, 0], [-55, 2.8, 3, heel], [-50, 2.4, 3, heel],
      [-45, 2.8, 3.2, heel - .5, 1.7], [-41, 3.6, 4, .73 * heel + .27 * knee, 3.2],
      [-37, 3.5, 4, .45 * heel + .55 * knee, 5.4], [-33, 3, 3.8, .2 * heel + .8 * knee, 8],
      [-31, 3.7, 4.6, knee, 9], [-29, 4, 4.7, knee, 9], [-26, 3.8, 4, knee - .5 * s, 8],
      [-19, 4.4, 5, s * 10, 5], [-12, 5.1, 5, s * 8, 2], [-8, 5.5, 5, s * 6], [-4, 4, 4, s * 5], [-2, 0]]), 0, 0, 0);
    body.ball(alabaster, knee, -29.8, 11.35, 2.68, 3.65, 2.36, s * .13);
    body.ball(tendon, heel + 1.4 * s, -52, 1, 1.66, 2, 1.9);
    const foot = joint(body, heel, -55);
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
    const upper = link(kit, shoulder, elbow, 34);
    const fore = link(kit, elbow, hand, 29);
    upper.shape(alabaster, sculpt([[0, 4.9], [7, 4], [15, 3.6], [26, 2.6], [32, 3], [34, 3]]), 0, 0, 0);
    fore.shape(alabaster, sculpt([[0, 3.1], [6, 3.9], [10, 3.8], [19, 2.85], [26, 2.24], [29, 2.8]]), 0, 0, 0);
  }
}

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_ONE_ELITES: Readonly<Record<string, Build>> = {
  scp_173: statue,
  scp_096: shyGuy,
};
