import type { Build } from './kit.ts';
import { coat, sides } from './kit.ts';

// SCP-1471 (2026-12-24): its shape and its size alone, cut out dark, until its figure is made. Hair down to the floor and a
// dog's bare skull out of the top of it, turned to the lens at every distance, as asked (2026-12-24): it never looks at him.
// It never moves either: it only stands nearer (../from-far.ts). On its last step its two hands lie on his shoulders
// (foe-acts.ts `lays`), before him, and the rest of it is behind him.
const { cos, sin, PI, max } = Math;
const hair = coat(0x141b22, 0, 0), under = coat(0x0b1016, 0, 0), bone = coat(0xe9e2cb, 0, .16), hollow = coat(0x05070a, 0, 0);

/** How far its hands lie before the rest of it, in hundredths of its height: he stands between the two. */
const BEFORE_HIM = 78;
/** Where they lie, from the floor under it: his shoulders, as it stands behind him, and as it stands beside him. */
const SHOULDERS = { lays: [{ x: -28, y: 45 }, { x: 16.5, y: 44.5 }], lays_by: [{ x: -63, y: 51 }, { x: -18, y: 51 }] } as const;

const behind: Build = kit => {
  kit.turn(0);
  const all = kit.joint(kit.body);
  all.ball(under, 0, 45, 0, 9.6, 44, 6.6);
  all.ball(under, 0, 15, 0, 12, 15, 8);
  all.ball(under, 0, 80, -1, 7.4, 14, 6.6);
  all.ball(hair, .6, 93.4, -3.4, 8.6, 6.8, 6.6);
  // Its locks, in three rows round it, the lowest out on the floor.
  for (const [row, up, wide, long, many] of [[0, 13, 11, 27, 11], [1, 36, 9.4, 36, 10], [2, 62, 8, 40, 9]] as const) {
    for (let k = 0; k < many; k++) {
      const at = (k + row * .4) / many * 2 * PI, x = wide * cos(at);
      all.tuft(k % 2 ? hair : under, x, up + 1.6 * sin(k * 2.3), wide * .62 * sin(at), 3.5, long, PI + x * .012);
    }
  }
  const skull = kit.joint(kit.joint(all, 1, 90, 3.4));
  skull.parent!.rotation.y = .98;
  skull.parent!.scale.setScalar(1.15);
  skull.rotation.z = .36;
  skull.ball(bone, 1, 1.4, 0, 8.4, 6.8, 6.9);
  skull.ball(bone, -13.4, -1.4, 0, 11.4, 3.9, 3.9, .05);
  skull.ball(bone, -22, -1.8, 0, 3.8, 3.5, 3.5);
  skull.ball(hollow, -25, -.2, 0, 1.5, 2, 2.2);
  const jaw = kit.joint(skull, 0, -4, 0);
  jaw.ball(hollow, -12.4, .3, 0, 10.6, 2, 2.6);
  jaw.ball(bone, -12, -2.8, 0, 11.6, 1.9, 3.3, -.03);
  for (const side of sides) {
    skull.ball(bone, -2.4, -2, side * 6.4, 5.4, 2.4, 2.2);
    skull.ball(bone, -6, 4.2, side * 3.7, 3.6, 2.7, 3);
    skull.ball(hollow, -6.6, 1.5, side * 4.9, 3.5, 3.7, 2.8);
    jaw.ball(bone, -1, .6, side * 4.8, 3.4, 3.8, 1.3);
    for (let k = 0; k < 7; k++) {
      const x = -22.6 + k * 2.6, fang = k === 1;
      skull.tuft(bone, x, -4.6 - (fang ? 1 : 0), side * (2.4 + k * .2), .95, fang ? 5.6 : 3, PI);
      jaw.tuft(bone, x + 1.2, -.4 + (k === 0 ? .8 : 0), side * (2.2 + k * .2), .85, k === 0 ? 4.4 : 2.6, 0);
    }
  }
  /** A hand of four long fingers that hang from its wrist at the joint's own place, `up` for one thrown up. */
  const claw = (at: ReturnType<typeof kit.joint>, up: 1 | -1) => {
    at.ball(hair, 0, 0, 0, 2.6, 2.4, 2);
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 1.7, out = (k - 1.5) * (up > 0 ? 2.4 : .55), long = 9.4 + (k === 1 || k === 2 ? 1.6 : 0);
      at.cord(hair, .95, [x * .6, 0, 0], [x + out * .4, up * long * .5, 1], [x + out, up * long * .86, .6]);
      at.tuft(hair, x + out, up * long * .9, .6, .9, 4, up > 0 ? 0 : PI);
    }
  };
  for (const [k, side] of sides.entries()) {
    const hand = kit.joint(all, 0, 0, BEFORE_HIM);
    claw(hand, -1);
    hand.cord(hair, 1.7, [0, .4, 0], [-side * .6, 2.6, -2.6], [-side * 1.6, 2.4, -7]);
    // The blow: both arms out of its hair and up over its head.
    const arm = kit.joint(all, side * 6, 66, 4);
    arm.cord(hair, 2.6, [0, 0, 0], [side * 9, 6, 2], [side * 14, 15, 5]);
    arm.cord(hair, 1.8, [side * 14, 15, 5], [side * 15.4, 24, 8], [side * 13.4, 33, 11]);
    claw(kit.joint(arm, side * 13.4, 33, 11), 1);
    kit.move((time, attack) => {
      const by = kit.stands('lays_by', time), lies = max(kit.stands('lays', time), by), { x, y } = SHOULDERS[by > 0 ? 'lays_by' : 'lays'][k]!;
      hand.scale.setScalar(max(.001, lies));
      hand.position.set(x, y + 9 * (1 - lies), BEFORE_HIM);
      arm.scale.set(max(.001, attack), max(.001, attack), max(.001, attack));
      arm.rotation.z = side * -.5 * (1 - attack);
    });
  }
  kit.move((_time, attack, hit) => {
    // Quite still: what the kit sways, it takes back.
    all.rotation.y = -kit.body.rotation.y;
    jaw.rotation.z = .06 + .62 * attack;
    skull.rotation.z = .36 - .2 * hit;
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_1471_FIGURE: Readonly<Record<string, Build>> = { a2_scp_1471: behind };
