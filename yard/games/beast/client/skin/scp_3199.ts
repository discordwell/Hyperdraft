import type { Build } from './kit.ts';
import { coat, sides } from './kit.ts';

// SCP-3199 (2026-12-24): its shape and its size alone, cut out dark, until its figure is made. Its body is its own egg,
// cracked all round, with two legs, two short arms and a bent neck out of it; so what lies on the floor beside it is the
// same thing before it is out (foe-acts.ts `egg`). How tall each stands is the row's (../table.tsx `HALVED`).
const { sin, cos, PI, max } = Math;
const dark = coat(0x18242c, 0, 0), wet = coat(0x101a21, 0, 0), rim = coat(0xcfc8ad, 0, .08), eye = coat(0xe9e2cb, 0, .2), pupil = coat(0x05070a, 0, 0);

/** The shell's half width and half height, and how high its middle is on its legs and on the floor. */
const SHELL = { wide: 23, tall: 29, stands: 45, lies: 28 } as const;
/** How wide the shell is at a height over its middle: narrower above. */
const round = (up: number): number => SHELL.wide * (1 - .16 * up / SHELL.tall) * Math.sqrt(max(0, 1 - (up / SHELL.tall) ** 2));

const layer: Build = kit => {
  kit.turn(-.22);
  const all = kit.joint(kit.body, 0, SHELL.stands, 0);
  for (let k = 0; k < 9; k++) {
    const up = -20 + k * 5;
    all.ball(dark, 0, up, 0, round(up), 10, round(up) * .94);
  }
  // The crack goes round it in teeth.
  const at = (k: number): [number, number, number] => {
    const a = k / 20 * 2 * PI, up = k % 2 ? 10 : 3, r = round(up) + 1.1;
    return [r * cos(a), up, r * .94 * sin(a)];
  };
  for (let k = 0; k < 20; k++) all.cord(rim, .95, at(k), at(k + 1));
  const out = kit.joint(all);
  for (const side of sides) {
    const leg = kit.joint(out, side * 8, -22, side * 3);
    leg.cord(dark, 3.2, [0, 2, 0], [-6, -9, 0], [1, -20, 0]);
    for (const toe of [-1, 0, 1]) leg.cord(dark, 1.5, [1, -20, 0], [-5 + Math.abs(toe) * 2, -21.4, toe * 5], [-10 + Math.abs(toe) * 3, -22, toe * 8]);
    const arm = kit.joint(out, side * 17, 15, 5);
    arm.cord(dark, 2.8, [-side * 3, 0, 0], [side * 7, 4, 1], [side * 12, -4, 3]);
    for (const claw of [-1, 0, 1]) arm.tuft(rim, side * 12 + claw * 1.7, -7, 3, .9, 5, PI);
    kit.move((time, attack) => { arm.rotation.z = side * (.16 * sin(time * 2.1 + side) + .9 * attack); });
  }
  const neck = kit.joint(out, 0, 25, 0);
  neck.cord(dark, 5.2, [0, -4, 0], [6, 5, 0], [2, 13, 1], [-6, 18, 2]);
  const head = kit.joint(neck, -8, 21, 2);
  head.ball(dark, 0, 0, 0, 9.6, 9, 9);
  for (const [x, long, lean] of [[2, 8, -.3], [-2, 9, .05], [5, 6, -.7]] as const) head.tuft(wet, x, 9, 0, 1.3, long, lean);
  const upper = kit.joint(head, -5, 0, 0), lower = kit.joint(head, -5, -2, 0);
  upper.tuft(rim, -8, 1.4, 0, 3.9, 14, PI / 2 + .12);
  lower.tuft(rim, -6.6, -1.2, 0, 3, 11, PI / 2 - .1);
  for (const side of sides) {
    head.ball(eye, -4.6, 3, side * 6, 3.5, 3.7, 3);
    head.ball(pupil, -7, 3, side * 7, 1.4, 1.6, 1.4);
  }
  kit.move((time, attack, hit) => {
    const egg = kit.stands('egg', time), gone = max(.001, 1 - egg), down = kit.mood.down;
    // In its egg nothing of it is out, and the shell lies on the floor and gives a jerk now and then.
    out.scale.setScalar(gone);
    all.position.y = SHELL.lies + (SHELL.stands - SHELL.lies) * (1 - egg) + .7 * sin(time * 2.2) * (1 - egg) - 5 * down;
    all.rotation.z = egg * .09 * sin(time * 9) * max(0, sin(time * 1.3)) ** 6 - .1 * attack * (1 - egg);
    neck.rotation.z = .07 * sin(time * 1.5) + .95 * attack - .4 * hit;
    neck.scale.y = 1 + .5 * attack;
    head.rotation.z = -.8 * attack + .08 * sin(time * 2.7);
    head.rotation.y = .35 * sin(time * .8) * (1 - attack);
    upper.rotation.z = -.16 - .3 * attack;
    lower.rotation.z = .2 + .08 * sin(time * 2.3) + .4 * attack;
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_3199_FIGURE: Readonly<Record<string, Build>> = { a2_scp_3199: layer };
