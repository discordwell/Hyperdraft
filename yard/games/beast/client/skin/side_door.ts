import { sides, cream, ink, navy, pool, slate, steel } from './kit.ts';
import type { Build } from './kit.ts';

/** How far open it is when whoever waits behind it is through, and the door stands behind it. */
const THROUGH = .3;

/**
 * The side door (../side-door.ts): a steel frame with a lamp on it, and a half door hung at its right that swings out into
 * the room. Whoever waits is seen over it, and never behind bars: a thing behind bars is a thing caged.
 */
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
  leaf.box(slate, -34, -27, 0, 67, 38, 3.4);
  leaf.box(steel, -34, -7, 0, 69, 4, 5.4);
  leaf.box(steel, -34, -45, .4, 67, 3, 4);
  leaf.box(cream, -34, -15.5, 1.6, 65, 7.6, 1.2);
  for (let k = 0; k < 6; k++) leaf.box(ink, -6.5 - k * 11, -15.5, 2.1, 4.6, 8.4, 1.1, -.6);
  leaf.box(navy, -59, -28, 2.4, 6, 11, 4);
  leaf.ball(steel, -59, -27, 5.4, 2.2);
  move(time => {
    const open = stands('let_in', time);
    // Not past the frame: at the end of a full row the picture's edge is there (2026-12-23).
    leaf.rotation.y = 1.3 * open;
    // Whoever waits steps out in front of the frame, which stays where it is however the body sways.
    const back = open > THROUGH ? 200 : 0;
    all.position.x = back * Math.sin(body.rotation.y);
    all.position.z = -back * Math.cos(body.rotation.y);
  });
};

export const SIDE_DOOR_FIGURE: Readonly<Record<string, Build>> = { side_door };
