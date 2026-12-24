import type { Build } from './kit.ts';
import { coat, sides } from './kit.ts';

// SCP-939 (2026-12-24): its shape and its size alone, cut out dark, until its figure is made. Low and long, no eyes, a jaw
// that is most of its head and too many teeth in it. While it has heard nothing its head goes about after a sound, and with a
// bite to come it crouches (foe-acts.ts `READY`).
const { sin } = Math;
const dark = coat(0x18242c, 0, 0), darker = coat(0x101a21, 0, 0), bone = coat(0xcfc8ad, 0, .08);

const hunter: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(-.18);
  const back = joint(body);
  back.ball(dark, 30, 33, 0, 21, 15, 13);
  back.ball(dark, 4, 34, 0, 30, 13, 12);
  back.ball(dark, -24, 36, 0, 22, 18, 15);
  for (const [x, y, long] of [[-34, 52, 13], [-24, 54, 17], [-13, 51, 16], [-2, 47, 14], [9, 46, 13], [20, 47, 12], [31, 47, 10]] as const) back.tuft(darker, x, y, 0, 4.4, long, -.62);
  const tail = joint(back, 48, 33, 0);
  tail.cord(dark, 6, [-8, 0, 0], [6, 1, 0], [18, -5, 3]);
  tail.cord(dark, 3.6, [14, -3, 2], [28, -10, 5], [42, -9, 8]);
  for (const side of sides) {
    // Its front legs are the longer ones, bent out at the elbow; every foot has three claws.
    for (const [x, hip, bend, foot] of [[-28, 34, -9, -6], [34, 30, 10, 2]] as const) {
      const leg = joint(back, x, hip, side * 12);
      leg.cord(dark, 6, [0, 0, 0], [bend, -hip * .5, side * 6], [foot * .3, -hip * .7, side * 7]);
      leg.cord(dark, 3.8, [bend, -hip * .5, side * 6], [foot * .3, -hip * .72, side * 7], [foot, -hip + 3, side * 7]);
      for (const toe of [-1, 0, 1]) leg.cord(bone, 1.1, [foot - 3, -hip + 3, side * 7 + toe * 3.4], [foot - 11, -hip + 1, side * 7 + toe * 4.6]);
    }
  }
  const neck = joint(back, -40, 38, 0);
  neck.ball(dark, -4, 1, 0, 14, 11, 11);
  const head = joint(neck, -12, 2, 0);
  // The whole of its face: a long blind snout over a jaw as long.
  head.ball(dark, -14, 5, 0, 23, 8.4, 9.6, .08);
  head.ball(dark, 2, 5, 0, 11, 10, 10);
  const jaw = joint(head, 2, -1, 0);
  jaw.ball(dark, -17, -5, 0, 20, 4.4, 8, -.06);
  for (const side of sides) {
    for (let i = 0; i < 9; i++) {
      const x = -33 + i * 3.9, out = side * (3.6 + Math.min(4.4, i * 1.3));
      head.tuft(bone, x, -3 + .12 * i, out, 1.25, i % 3 === 1 ? 9 : 6.4, Math.PI);
      jaw.tuft(bone, x + .4, -1.2, out * .9, 1.15, i % 3 === 0 ? 8 : 5.6, 0);
    }
    const ear = joint(head, 7, 11, side * 7);
    ear.tuft(darker, 3, 5, 0, 3.4, 17, -.9);
    move((time, attack) => { ear.rotation.z = .16 * sin(time * 3.1 + side) - .5 * attack; ear.rotation.x = side * (.12 + .1 * sin(time * 1.7 + side)); });
  }
  move((time, attack, hit) => {
    // It never holds its head still: it goes after what it last heard.
    neck.rotation.z = .07 * sin(time * 1.1) - .16 * attack + .3 * hit;
    neck.rotation.y = .3 * sin(time * .73) * (1 - attack);
    head.position.x = -12 - 9 * attack;
    head.rotation.z = -.05 + .05 * sin(time * 1.9) - .24 * attack;
    jaw.rotation.z = .2 + .05 * sin(time * 2.3) + .5 * attack - .16 * hit;
    back.position.y = .7 * sin(time * 1.9) - 3 * attack;
    back.scale.y = 1 + .02 * sin(time * 1.9) - .1 * hit;
    tail.rotation.y = .35 * sin(time * 1.3);
    tail.rotation.z = .08 * sin(time * 1.7) + .3 * attack;
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_939_FIGURE: Readonly<Record<string, Build>> = { scp_939: hunter };
