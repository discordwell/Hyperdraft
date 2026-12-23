import { sides, ink, navy, pool, steel, slate } from './kit.ts';
import type { Build } from './kit.ts';

/** How far open its bars are when whoever waits behind them is through, and the door stands behind it. */
const THROUGH = .3;

/** The side door (../side-door.ts): a steel frame with a lamp on it, and one leaf of bars hung at its right, that swings out into the room. */
const side_door: Build = ({ body, joint, move, turn, stands }) => {
  turn(0);
  const all = joint(body);
  for (const side of sides) {
    all.box(navy, side * 39, 0, 0, 7, 100, 9);
    all.box(steel, side * 35.6, 0, 3, 1.6, 94, 5);
  }
  all.box(navy, 0, 46.5, 0, 85, 7, 9);
  all.box(slate, 0, -48.5, 2, 85, 3, 14);
  all.box(ink, 0, 46.5, 5, 17, 4.4, 3);
  all.ball(pool, 0, 46.5, 6.5, 6.4, 1.5, 1.3);
  const leaf = joint(all, 34, 0, 2);
  for (const up of [40, -4, -44]) leaf.box(steel, -34, up, 0, 67, 3.6, 3.6);
  for (let k = 0; k < 6; k++) leaf.box(steel, -3 - k * 12.4, -2, 0, 3, 84, 3);
  leaf.box(navy, -60, -4, 2.4, 9, 14, 5);
  leaf.ball(ink, -60, -4, 5.2, 1.8);
  move(time => {
    const open = stands('let_in', time);
    leaf.rotation.y = 1.95 * open;
    // Whoever waits is seen through the bars, and steps out in front of the frame.
    all.position.z = open > THROUGH ? -200 : 0;
  });
};

export const SIDE_DOOR_FIGURE: Readonly<Record<string, Build>> = { side_door };
