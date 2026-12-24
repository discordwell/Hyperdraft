import * as THREE from 'three';
import type { Build, Kit } from './kit.ts';
import { ink, sides, steel, white } from './kit.ts';

// SCP-914's Wrong Copy (content/act2/things.ts), kept from Act 2's first cast (beast cast-3d, 2026-12-20): it is the Beast
// as he was drawn then, printed badly, and is to be made again from his new body.
const { cos, sin, PI } = Math;

// Wrong Copy — him in toner grey, his mop and his build and his hand held out as he holds it, with two hands of the same side.
// His face did not come out (2026-12-22, the coordinator: "A THING is never the joke"): it is a blank with his eyes dragged
// across it and his grin printed twice, one half slipped. It stands as he stands and does not move but to breathe.
function wrongCopy(kit: Kit) {
  const { body, joint, move } = kit;
  kit.turn(.3);
  const toner = 0x7d838a, shadow = 0x525963, dark = 0x303844, light = 0xbac0c5, paper = 0xe6e9eb;
  const print = joint(body, 0, -50);
  for (const side of sides) {
    const x = side * 15;
    print.ball(shadow, x, 17, 0, 11, 14, 11, side * .13);
    print.ball(light, x, 24, 0, 13, 13, 13);
    print.ball(toner, x + side, 7, 5, 15, 7, 16, -.08);
    for (const toe of [-1, 0, 1]) print.ball(light, x + toe * 6, 5, 18 - toe ** 2 * 2, 4, 3.5, 4);
  }
  const suit = joint(print, 0, 42);
  suit.ball(light, 0, 0, 0, 30, 26, 23);
  suit.cord(shadow, 1.1, [7, 12, 20], [9, -1, 22], [12, -16, 16]);
  for (let i = 0; i < 4; i++) suit.ball(dark, 8 + i, 5 - i * 6, 22 - .94 * (i - 1) ** 2, 1.85);
  suit.box(paper, -10, 0, 21.8, 15, 8, 2, -.19);
  for (let i = 0; i < 3; i++) suit.ball(shadow, -11 + i * 2, i * 2 - 2, 23, 11 - i, 1.7, 1, -.16);

  const head = joint(suit, -2, 30, 5);
  kit.face(head);
  head.ball(shadow, 0, 0, 0, 30, 23, 21);
  for (let i = 0; i < 17; i++) {
    const angle = 2 * PI * i / 17;
    head.tuft(i % 3 ? toner : shadow, 26 * sin(angle), 20 * cos(angle), 5, 7.6, 15 + 4 * cos(i * 4), .52 - angle);
  }
  head.ball(toner, 0, 0, 4, 27.5, 21.5, 18);
  for (let i = -3; i <= 3; i++) {
    head.tuft(i % 2 ? shadow : toner, i * 6.5, 16 - i ** 2 * .58, 15 - i ** 2 * .59, 6.3, 13, PI - .56);
  }
  const face = joint(head, 0, -2, 7);
  face.ball(light, 0, 0, 0, 23, 17.5, 17.5);
  // A line of toner lying on the face, thin as print.
  const printed = (color: number, x: number, y: number, wide: number, tall: number, over = .3) => {
    const line = new THREE.PlaneGeometry(wide, tall, 10, 2), at = line.getAttribute('position');
    for (let i = 0; i < at.count; i++) at.setZ(i, 17.5 * Math.sqrt(Math.max(.03, 1 - ((x + at.getX(i)) / 23) ** 2 - ((y + at.getY(i)) / 17.5) ** 2)) + over);
    line.computeVertexNormals();
    face.shape(color, line, x, y, 0);
  };
  // Each eye is a disc drawn out to the right in rows, some further than others.
  for (const side of sides) [3, 7.5, 5, 9, 4.2, 6.6].forEach((drawn, j) => {
    const round = 7.4 * Math.sqrt(1 - ((j - 2.5) / 3.4) ** 2), wide = round + drawn;
    printed(j % 2 ? shadow : dark, side * 8 - 2 + drawn / 2, 8.4 - j * 1.45, wide, 1.05);
  });
  for (const [half, slip] of [[0, -1], [1, 6]] as const) {
    printed(shadow, slip, -5.6 - half * 4.3, 28 - half * 3, 3.9);
    for (let i = -3; i <= 3; i++) printed(light, slip + i * (3.8 - half * .4), -5.6 - half * 4.3, 3.3, 3.1, .55);
  }
  printed(toner, 0, .2, 40, .5);
  printed(toner, 2, -14, 24, .6);

  for (const side of sides) {
    const low = side < 0;
    const arm = joint(suit, side * 23, low ? 1 : 10, 1);
    arm.ball(light, side * 7, 0, 0, 12, 13, 13);
    arm.ball(shadow, side * 15, -1, 1, 5, 11, 11, -side * .19);
    arm.ball(toner, side * 20, -3, 2, 12, 8, 9, -side * .26);
    const elbow = joint(arm, side * 24, -4, 3);
    elbow.ball(toner, 0, 9, 0, 9, 16, 10);
    elbow.tuft(shadow, side * 6, 7, 4, 4, 14, PI + side * .45);
    const palm = kit.hand(elbow, [0, 22, 2], 1.04, toner, -1);
    palm.ball(light, 0, 1, 4, 6, 6.5, 2);
    move((time, attack, hit) => {
      const wobble = .14 * sin(time * 1.1);
      // Before a blow both its arms are straight up.
      const up = kit.stands('cocks', time);
      arm.rotation.z = .1 * wobble * (1 - up) - side * .32 * hit + (low ? -.12 : -.2) * attack + side * .95 * up;
      elbow.rotation.z = (low ? 1.92 + .14 * wobble - 1.1 * attack : -2.62 + .1 * wobble + 1.3 * attack) * (1 - up) - side * .75 * up;
      palm.rotation.z = (low ? .49 + .17 * wobble - 1.44 * attack : .2) * (1 - up);
      palm.rotation.x = low ? .43 * attack : .3;
    });
  }
  // The kit's nails carry their own inks. Convert those swatches once after the kit merges the pieces.
  let grey = false;
  move((time, attack, hit) => {
    if (!grey) {
      print.traverse(part => {
        if (!(part instanceof THREE.Mesh)) return;
        const colors = part.geometry.getAttribute('color'), surface = part.geometry.getAttribute('coat');
        const tint = new THREE.Color();
        for (let i = 0; i < colors.count; i++) {
          const swatch = tint.fromBufferAttribute(colors, i).getHex();
          if (swatch === ink || swatch === steel || swatch === white) {
            tint.setHex(swatch === ink ? dark : swatch === steel ? light : paper);
            colors.setXYZ(i, tint.r, tint.g, tint.b);
          }
          surface.setXY(i, 0, .07);
        }
      });
      grey = true;
    }
    print.scale.set(1 + .065 * hit, 1 - .26 * hit, 1 - .37 * hit);
    suit.scale.y = 1 + .012 * sin(time * 1.1);
    suit.rotation.z = .22 * attack - .17 * hit;
    suit.position.x = -5 * attack + 4 * hit;
    head.rotation.set(.34 * hit, -.12, .03 - .16 * attack - .35 * hit);
    head.position.y = 30 - 6 * hit;
  });
}

export const WRONG_COPY: Readonly<Record<string, Build>> = { a2_copy: wrongCopy };
