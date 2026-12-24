import { cream, ink } from './kit.ts';
import type { Build } from './kit.ts';

const board = 0xd49a5b, inside = 0xf0d3a2, crust = 0xe0a044, cheese = 0xffd45e, sausage = 0xc8402f;

/** How long it falls, and how long its lid then takes to fly up, in seconds; how far over the floor it falls from, in its own units. */
const FALLS = .2, OPENS = .26, FROM = 74;

/**
 * FREE PIZZA!'s box (../let-in.ts): flat on the floor, its lid up behind it, a slice gone. It drops in and its lid flies
 * open as it lands; on a stage held still it lies there open.
 */
const pizza_box: Build = ({ body, joint, move, turn }) => {
  turn(0);
  const all = joint(body);
  // Tipped toward him, so what is in it is seen.
  const tray = joint(all, 0, 6, 0);
  tray.rotation.x = .42;
  tray.box(board, 0, 0, 0, 76, 7, 62);
  tray.box(inside, 0, 3.2, 0, 70, 2, 56);
  tray.ball(crust, 0, 4.6, 0, 27, 2.6, 25);
  tray.ball(cheese, 0, 5.8, 0, 23, 2.4, 21);
  for (const [x, z] of [[-11, 5], [9, 9], [1, -9], [-14, -8], [14, -5]] as const) tray.ball(sausage, x, 8, z, 4.4, 1.1, 4);
  // The slice that is gone already.
  tray.box(inside, 12, 6.6, 17, 13, 5, 20, .32);
  const lid = joint(tray, 0, 4, -30);
  lid.box(board, 0, 28, 0, 76, 56, 4);
  lid.box(cream, 0, 28, 2.3, 66, 46, .8);
  lid.box(sausage, 0, 36, 3, 44, 9, .8);
  lid.box(ink, 0, 22, 3, 30, 4, .8);
  let since: number | null = null;
  move(time => {
    if (time === 0) return;
    since ??= time;
    const on = time - since, fall = Math.min(1, on / FALLS), lands = on - FALLS;
    all.position.y = FROM * (1 - fall * fall);
    // It gives a little as it lands.
    all.scale.y = lands <= 0 ? 1 : 1 - .22 * Math.exp(-lands * 16) * Math.cos(lands * 34);
    const up = Math.min(1, Math.max(0, lands / OPENS));
    lid.rotation.x = 1.5 * (1 - up) - .2 * Math.sin(Math.PI * up);
  });
};

export const PIZZA_BOX_FIGURE: Readonly<Record<string, Build>> = { pizza_box };
