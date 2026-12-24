import type { Build } from '../kit.ts';
import { sides, steel } from '../kit.ts';

// SCP-7566, a stand-in: a door that stands by itself, and a pale squid behind it whose arms come round the edges. Three are three doors.
const DOORS = [0x767f86, 0x3d6290, 0xe6e2d6] as const, SKIN = 0xd8cfd6, SUCKER = 0xb79fb0, INK = 0x0b0a10, FRAME = 0x4a4d52;
const { sin } = Math;
export const squid: Build = kit => {
  const it = kit.joint(kit.body, 0, 0, 0), color = DOORS[kit.who % 3]!;
  it.box(color, 0, 50, 8, 40, 84, 4); it.box(INK, 0, 50, 4, 43, 87, 3); it.box(FRAME, 0, 72, 10.4, kit.who % 3 === 2 ? 26 : 15, kit.who % 3 === 2 ? 5 : 19, 1.4);
  it.ball(steel, -14, 47, 11.4, 2.4);
  it.ball(SKIN, 9, 54, -12, 19, 34, 15); it.ball(SKIN, 17, 84, -15, 13, 17, 12);
  for (const side of sides) { it.cord(SKIN, 6, [side * 10, 20, -4], [side * 15, 9, 4], [side * 14, 2, 7]); it.ball(SUCKER, side * 14, 2.4, 9, 7, 2.6, 7); }
  for (const [k, side, y] of [[0, -1, 84], [1, 1, 78], [2, -1, 58], [3, 1, 44], [4, -1, 30]] as const) {
    const arm = kit.joint(it, side * 19, y, 2);
    arm.cord(SKIN, 3.4, [0, 0, -4], [side * 6, 2, 4], [side * 1, -6, 11], [side * -5, -4, 11]);
    kit.move((time, attack, hit) => { arm.rotation.z = side * (.12 * sin(time * 1.5 + k) - .5 * hit) - .7 * attack * (k % 2); });
  }
  kit.move((time, attack, hit) => { it.rotation.z = .015 * sin(time * 1.1) + .14 * attack - .12 * hit; });
};
