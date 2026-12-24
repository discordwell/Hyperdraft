import type { Build, Piece } from '../kit.ts';
import { sides, steel } from '../kit.ts';

// SCP-8647, a stand-in: a snake whose every joint is another door, its head a double door that opens on nothing.
const DOORS = [0x6d7a80, 0x8a6a45, 0xb23a2e, 0x4d6a78, 0xc7bfa8] as const, DARK = 0x07070a, GLASS = 0xa9c2c4;
const { sin } = Math;
const door = (on: Piece, color: number, x: number, w: number, h: number): void => { on.box(color, x, 0, 0, w, h, 3); on.box(GLASS, x, h * .22, 1.8, w * .4, h * .26, .8); on.ball(steel, x - w * .34, -h * .06, 2.6, 1.3); };
export const snake: Build = kit => {
  const at = [[52, 9, -16], [40, 13, -14], [27, 14, -11], [13, 16, -8], [1, 24, -5], [-4, 39, -2], [-6, 55, 1], [-10, 70, 4]] as const;
  for (const [k, [x, y, z]] of at.entries()) {
    const joint = kit.joint(kit.body, x, y, z), big = .55 + k * .07;
    door(joint, DOORS[k % DOORS.length]!, 0, 19 * big, 32 * big);
    joint.rotation.set(0, .5 - k * .05, k < 4 ? 1.35 : .5 - k * .06);
    kit.move((time, attack, hit) => { joint.position.x = x + 1.8 * sin(time * 2 - k * .8) - 14 * attack * (k / 7) + 5 * hit * (k / 7); joint.position.y = y * (1 - .7 * kit.mood.down); });
  }
  const head = kit.joint(kit.body, -17, 86, 8);
  head.box(DARK, 0, 0, -3, 25, 29, 2);
  for (const side of sides) {
    const leaf = kit.joint(head, side * 13, 0, 0);
    door(leaf, DOORS[0], side * -6.5, 13, 29);
    kit.move((time, attack) => { leaf.rotation.y = side * (.35 + .12 * sin(time * 1.6) + 1.2 * attack); });
  }
  kit.face(head);
  kit.move((time, attack, hit) => { head.position.x = -17 + 2 * sin(time * 2 - 6) - 17 * attack + 6 * hit; head.position.y = 86 * (1 - .7 * kit.mood.down); });
};
