import type { Build } from './kit.ts';

const board = 0xc98a4a, inside = 0xa8703a, crust = 0xd98f35, cheese = 0xffd45e, sausage = 0xc8402f;

/** How long it falls, and how long its lid then takes to fly up, in seconds; how far over the floor it falls from, in its own units. */
const FALLS = .2, OPENS = .26, FROM = 74;

/**
 * FREE PIZZA!'s box (mechanics/cage/let-in.ts): flat on the floor, its lid up behind it. It drops in and its lid flies
 * open as it lands; on a stage held still it lies there open.
 */
const pizza_box: Build = ({ body, joint, move, turn }) => {
  turn(0);
  const all = joint(body);
  // Tipped far toward us, for the room is seen from low: the whole pizza shows, on brown board.
  const tray = joint(all, 0, 6, 0);
  tray.rotation.x = .8;
  tray.box(board, 0, 0, 0, 84, 7, 66);
  tray.box(inside, 0, 3.2, 0, 77, 2, 59);
  tray.ball(crust, 0, 5, 0, 31, 3.4, 27);
  tray.ball(cheese, 0, 6.8, 0, 26, 2.6, 22.5);
  for (const [x, z] of [[-13, 4], [10, 11], [1, -11], [-15, -8], [15, -5], [-3, 14]] as const) tray.ball(sausage, x, 9, z, 5, 1.3, 4.6);
  const lid = joint(tray, 0, 4, -32);
  lid.box(board, 0, 31, 0, 84, 62, 4);
  lid.box(inside, 0, 31, 2.3, 74, 52, .8);
  // The shop's mark: a slice on a red round.
  lid.ball(sausage, 0, 32, 2.6, 22, 22, 1.4);
  lid.tuft(cheese, 0, 32, 4.4, 10, 27, Math.PI);
  for (const [x, y] of [[-3, 38], [4, 33]] as const) lid.ball(sausage, x, y, 12, 2.6, 2.6, 1.2);
  lid.rotation.x = -.5;
  let since: number | null = null;
  move(time => {
    if (time === 0) return;
    since ??= time;
    const on = time - since, fall = Math.min(1, on / FALLS), lands = on - FALLS;
    all.position.y = FROM * (1 - fall * fall);
    // It gives a little as it lands.
    all.scale.y = lands <= 0 ? 1 : 1 - .22 * Math.exp(-lands * 16) * Math.cos(lands * 34);
    const up = Math.min(1, Math.max(0, lands / OPENS));
    lid.rotation.x = -.5 * up + 1.5 * (1 - up) - .2 * Math.sin(Math.PI * up);
  });
};

export const PIZZA_BOX_FIGURE: Readonly<Record<string, Build>> = { pizza_box };
