import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, sides, steel } from './kit.ts';

// Lab Four's things (content/act2/things.ts): the small ones, and the one that got into the vents and grew. Drawn again
// 2026-12-22 (the coordinator: "A THING is never the joke"): they had round rolling eyes, worried brows and a row of
// square teeth. What they are now has no face: a wet body, and one seam down the front of it that opens.

const { cos, sin, max, min, PI, sqrt } = Math;
/** The skin a small one is born in, and what is under it once it has split. */
const skin = coat(0xa3d8cb, .12, .05), fold = coat(0x6fa9a0, .16, .03), raw = coat(0x468f8b, .3, .06), under = coat(0x265c63, .3, .02);
const lip = coat(0x54858a, .3, .04), string = 0x22303c, hollow = coat(0x060b13, 0, 0), iron = 0x626f80;

/** How a seam runs down a body: where its middle is on the surface `h` of the way up, -1 to 1, and which way out is there, about the height. */
type Down = (h: number) => { readonly at: Point; readonly out: number };

/**
 * One seam down the front, shut in a line of swollen beads. `parts` says how far open each bead of it is, 0 to 1: it
 * draws sideways, `wide` at the middle. There is nothing to see in it but dark.
 */
function seam(kit: Kit, parent: Piece, down: Down, tall: number, wide: number, beads: number, bead: number, parts: (time: number, attack: number, hit: number, h: number) => number) {
  const step = (tall * 1.88) / (beads - 1);
  const rows = Array.from({ length: beads }, (_, i) => (i / (beads - 1)) * 1.88 - .94).map(h => {
    const { at, out } = down(h), slim = .55 + .45 * sqrt(1 - h * h), dark = kit.joint(parent, ...at);
    dark.rotation.y = out;
    dark.shape(hollow, new THREE.PlaneGeometry(2 * wide * sqrt(1 - h * h), step * 1.25), 0, 0, bead * .3);
    const edges = sides.map(side => {
      const edge = kit.joint(parent, ...at);
      edge.rotation.y = out;
      edge.ball(lip, 0, 0, 0, bead * .8 * slim, step * .98, bead * slim);
      return { side, edge };
    });
    return { h, at, out, dark, edges };
  });
  kit.move((time, attack, hit) => {
    for (const { h, at, out, dark, edges } of rows) {
      const open = parts(time, attack, hit, h);
      dark.scale.x = .06 + .94 * open;
      for (const { side, edge } of edges) {
        const aside = side * (bead * .42 + open * wide * sqrt(max(0, 1 - h * h)));
        edge.position.set(at[0] + aside * cos(out), at[1], at[2] - aside * sin(out));
      }
    }
  });
}

/** Four thin legs with a joint too many, and round one of them the lab's own paper label on its string, the same size on both. */
function legs(kit: Kit, parent: Piece, grown: boolean) {
  const reach = grown ? 30 : 13, thick = grown ? 7.4 : 2.7, hip = grown ? 30 : 27, flesh = grown ? raw : fold;
  for (const side of sides) {
    for (const end of sides) {
      const x = side * reach - end * (grown ? 6 : 3), z = end * (grown ? 20 : 11);
      const leg = kit.joint(parent, x, hip, z);
      const knee: Point = [side * thick * 1.9, -hip * .34, end * thick], heel: Point = [side * thick * .7, -hip * .68, end * thick * .4], foot: Point = [side * thick * 1.5, -hip + 1.6, end * thick * .9];
      leg.cord(flesh, thick, [0, 4, 0], knee, heel);
      leg.cord(flesh, thick * .66, heel, [side * thick, -hip * .85, end * thick * .5], foot);
      leg.ball(flesh, ...knee, thick * 1.08);
      leg.ball(flesh, ...heel, thick * .96);
      for (const toe of [-1, 0, 1]) {
        const a = toe * .7 + (side < 0 ? PI : 0);
        leg.cord(flesh, thick * .3, foot, [foot[0] + cos(a) * thick * 1.1, foot[1] + thick * .16, foot[2] + sin(a) * thick * 1.1], [foot[0] + cos(a) * thick * 2, foot[1] - .8, foot[2] + sin(a) * thick * 2]);
      }
      if (side > 0 && end > 0) {
        leg.ring(string, heel[0], heel[1] - 1, heel[2], thick * (grown ? .92 : 1.15), grown ? 1 : .9, PI / 2);
        const tag = kit.joint(leg, heel[0] + thick * .9, heel[1] - 1, heel[2] + thick * .9);
        tag.scale.setScalar(grown ? .5 : 1);
        tag.cord(string, .9, [0, 0, 0], [4, -3, 1], [6, -6, 1]);
        tag.box(cream, 8, -12, 1, 13, 18, 1.6);
        tag.ring(steel, 7, -6, 2, 1.7, .58);
        kit.move((time, attack, hit) => { tag.rotation.z = .06 * sin(time * 1.3) + .5 * attack - .42 * hit; });
      }
      // It takes its weight off one leg at a time, slowly, and puts it back in the same place.
      kit.move((time, attack, hit) => {
        const turn = max(0, sin(time * .7 + side * 1.1 + end * 2.2)) ** 12 * (1 - attack);
        leg.position.y = hip + (grown ? 3 : 4.5) * turn + (side < 0 ? (grown ? 9 : 6) * attack : 0);
        leg.rotation.z = side * (.12 * turn + .3 * attack + .16 * hit);
      });
    }
  }
}

// Lab Specimen — a pale wet bulb, its skin whole and tight, hung over four thin legs, with one seam shut down its front.
// It keeps quite still. The seam runs a little apart from the foot up, as if it tasted the air, and shuts again.
function specimen(kit: Kit) {
  kit.turn(.34);
  const stance = kit.joint(kit.body, 0, -50);
  legs(kit, stance, false);
  const hide = kit.joint(stance, 0, 58);
  const W = 29, H = 41, D = 27;
  hide.ball(skin, 0, 0, 0, W, H, D);
  hide.ball(skin, 7, 21, -9, 21, 23, 20, -.3);
  hide.ball(fold, 3, -24, 0, 23, 18, 21);
  // What runs under its skin.
  for (const [a, b, c] of [[1.05, 24, -14], [1.42, 10, -22], [-1.2, 20, -20], [2, 28, -6]] as const) {
    const on = (y: number, swing: number): Point => { const r = sqrt(1 - (y / H) ** 2); return [W * r * sin(a + swing) * 1.01, y, D * r * cos(a + swing) * 1.01]; };
    hide.cord(fold, .9, on(b, 0), on((b + c) / 2 + 3, .16), on((b + c) / 2 - 4, -.1), on(c, .1));
  }
  const down: Down = h => ({ at: [-7 + 3 * h, h * 31, D * sqrt(1 - (h * 31 / H) ** 2) * .97], out: -.27 });
  seam(kit, hide, down, 32, 15, 8, 4.2, (time, attack, _hit, h) => {
    const low = kit.stands('crouches', time);
    const tastes = max(0, sin(time * .9 - (h + 1) * .8)) ** 10 * .16;
    return max(tastes * (1 - low), .3 * low, attack);
  });
  kit.move((time, attack, hit) => {
    const low = kit.stands('crouches', time), shiver = max(0, sin(time * .83)) ** 6 * sin(time * 41);
    stance.position.set(-17 * attack + 12 * hit, -50 + 13 * attack + 6 * hit, 0);
    stance.scale.set(1 + .24 * hit, 1 - .42 * hit, 1 + .16 * hit);
    hide.position.set(.5 * shiver - 5 * attack, 58 + .7 * sin(time * 1.1) - 9 * low, 0);
    hide.rotation.set(0, .16 * sin(time * .37) * (1 - low), .06 + .34 * attack - .22 * hit - .16 * low);
    hide.scale.y = 1 + .012 * sin(time * 1.1) + .08 * attack;
  });
}

/** A strip of the old skin still on it: the body's own surface a little larger, from `from` to `to` round it and `low` to `high` up it, with torn edges. */
function tatter(on: Piece, [W, H, D]: Point, from: number, to: number, low: number, high: number, seed: number) {
  const across = 14, up = 26, sheet = new THREE.PlaneGeometry(1, 1, across, up), p = sheet.getAttribute('position');
  for (let j = 0; j <= up; j++) {
    for (let i = 0; i <= across; i++) {
      const v = 1 - j / up, u = i / across, ragged = (k: number): number => .06 * sin(v * 13 + seed * k) + .05 * sin(v * 5 + seed * 2.3 * k);
      const a = from + ragged(1) + (to - from - ragged(1) + ragged(1.7)) * u, lift = 1.035 + .035 * (2 * u - 1) ** 6;
      const tip = .07 * sin(u * 14 + seed), y = min(.97, low + tip + (high - low - tip + .06 * sin(u * 11 + seed * 3)) * v), r = sqrt(1 - y * y);
      p.setXYZ(j * (across + 1) + i, W * r * sin(a) * lift, H * y * lift, D * r * cos(a) * lift);
    }
  }
  sheet.computeVertexNormals();
  on.shape(skin, sheet, 0, 0, 0);
}

/** Where the eyes of the grown one stand in its seam, how far the seam parts round each, and how tall and wide each is. */
const EYES = { at: [.46, -.2], parts: .46, round: .34, wide: 8.6, tall: 9.4 } as const;
const amber = coat(0xf3dc7a, .05, .5), slit = coat(0x05070c, .2, 0);

// The One from the Vents — the same thing grown past its skin: a heavy dark wet body that has burst out between the
// strips of it, the seam run from its top to its belly, and the grille it came out through still driven into its back.
// It swells and goes down. The seam parts in a slow wave, and before a bite it stands open. Two eyes look out of the dark
// of it, one over the other (2026-12-23): two cards a turn find it, and an eye shuts with each (`eyesShut`).
function vents(kit: Kit) {
  kit.turn(.36);
  const stance = kit.joint(kit.body, 0, -50);
  legs(kit, stance, true);
  const size: Point = [54, 42, 38], [W, H, D] = size;
  const hide = kit.joint(stance, 0, 57);
  hide.ball(raw, 0, 0, 0, W, H, D);
  hide.ball(raw, 21, 14, -9, 34, 32, 30, -.2);
  hide.ball(raw, -28, -19, 6, 25, 18, 26);
  hide.ball(raw, 29, -21, 5, 25, 19, 27);
  hide.ball(under, 2, -33, 2, 32, 12, 26);
  tatter(hide, size, -1.5, -.82, -.52, .74, 1);
  tatter(hide, size, .52, .98, -.36, .86, 2.4);
  tatter(hide, size, 1.2, 1.85, -.6, .5, 4.1);
  tatter(hide, size, -2.6, -1.72, -.4, .8, 5.6);
  const open = (k: number, time: number): number => 1 - kit.wears(k === 0 ? 'eye_1' : 'eye_2', time);
  const down: Down = h => ({ at: [-9 + 5 * h, 2 + h * 34, D * sqrt(1 - ((2 + h * 34) / H) ** 2) * .98 + 1], out: -.24 });
  seam(kit, hide, down, 35, 25, 10, 6, (time, attack, _hit, h) => {
    const low = kit.stands('crouches', time);
    const tastes = max(0, sin(time * .8 - (h + 1) * 1.1)) ** 6 * .2;
    const looks = EYES.at.map((at, k) => open(k, time) * max(0, 1 - ((h - at) / EYES.round) ** 2));
    return max(tastes * (1 - low), (.34 + .04 * sin(time * 2.1 + h * 3)) * low * (1 - max(...looks)), EYES.parts * max(...looks), attack);
  });
  EYES.at.forEach((h, k) => {
    const { at, out } = down(h), socket = kit.joint(hide, ...at);
    socket.rotation.y = out;
    socket.ball(slit, 0, 0, 1.4, EYES.wide * 1.16, EYES.tall * 1.12, 2);
    socket.ball(amber, 0, 0, 3, EYES.wide, EYES.tall, 2.6);
    const pupil = kit.joint(socket);
    pupil.ball(slit, 0, 0, 5.2, 1.9, EYES.tall * .74, 1.2);
    pupil.ball(cream, -2.6, 4, 5.8, 1.2, 1.2, .6);
    kit.move((time, attack, hit) => {
      const wide = open(k, time) * (1 - .8 * hit);
      socket.visible = wide > .04;
      socket.scale.set(.3 + .7 * wide, max(.001, wide), 1);
      // On him, both of them, and now and then along his hand.
      pupil.position.x = -2.6 + 1.1 * sin(time * .6) ** 5;
    });
  });

  const grille = kit.joint(hide, 34, 24, -16);
  // The flesh has closed round two corners of it.
  for (const [x, y] of [[-6, -26], [2, 14]] as const) hide.ball(lip, 34 + x, 24 + y, -12, 7, 6, 7);
  for (const x of [-9, 45]) {
    grille.box(steel, x, -8, 0, 5.6, 59, 6);
    for (const y of [-34, 18]) grille.ball(iron, x, y, 3.1, 1.85);
  }
  for (let row = -4; row <= 4; row++) {
    const y = -8 + row * 6.75, rim = Math.abs(row) === 4;
    grille.cord(rim ? steel : 0x87a6bb, rim ? 3.1 : 1.9, [-9, y, 0], [6, y + 1, 3], [17, y + 4, 9], [26, y + 2, 5], [45, y, 0]);
  }
  kit.move((time, attack, hit) => {
    const low = kit.stands('crouches', time), swell = sin(time * 1.05);
    stance.position.set(-11 * attack + 9 * hit, -50 + 3 * attack + 4 * hit, 0);
    stance.scale.set(1 + .05 * hit, 1 + .14 * attack - .08 * hit, 1);
    hide.scale.set(1 + .02 * swell, 1 + .03 * swell, 1 + .04 * swell);
    hide.position.set(-7 * attack, 57 + 1.2 * swell + 3 * attack - 9 * low, 0);
    hide.rotation.z = .16 * attack - .15 * hit;
    grille.rotation.set(.08, .18, -.33 + .03 * swell - .2 * attack + .16 * hit);
  });
}

export const LAB_FOUR_FIGURES: Readonly<Record<string, Build>> = { a2_specimen: specimen, a2_vents: vents };
