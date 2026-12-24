import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-7416, a stand-in: the front half of a pink grub as wide as the corridor, with a book in its feelers.
const PINK = 0xd59a94, FOLD = 0xb9756f, EYE = 0x101014, FEELER = 0xe5b6a4, COVER = 0x5a1f24, PAGE = 0xf1e9d2;
const { sin } = Math;
export const grub: Build = kit => {
  for (const [k, x] of [[0, -8], [1, 13], [2, 34], [3, 55], [4, 75]] as const) {
    const ring = kit.joint(kit.body, x, 32 - k, -5 * k);
    ring.ball(k % 2 === 0 ? PINK : FOLD, 0, 0, 0, 19, 33 - k, 28 - k * 2);
    kit.move((time, _, hit) => { ring.scale.y = 1 + .03 * sin(time * 2 - k * .9) - .1 * hit * sin(k + time * 30); ring.position.y = 32 - k; });
  }
  const head = kit.joint(kit.body, -24, 33, 6);
  head.ball(PINK, 0, 0, 0, 20, 25, 22); head.ball(FOLD, -14, -7, 9, 9, 8, 9);
  for (const side of sides) for (const k of [0, 1, 2]) head.ball(EYE, side * 9 - 6 - k, 5 + k * 5, 17 - k * 2, 1.9);
  kit.face(head);
  for (const [k, y] of [[0, 2], [1, -5], [2, -13], [3, 9]] as const) {
    const feeler = kit.joint(head, -16, y, 10);
    feeler.cord(FEELER, 2, [0, 0, 0], [-9, k === 3 ? 13 : 3, 6], [-19, k === 3 ? 24 : -2, 5 + k * 2]);
    kit.move((time, attack) => { feeler.rotation.z = .1 * sin(time * 2.4 + k * 1.7) + .8 * attack * (k % 2 === 0 ? 1 : -.6); });
  }
  const book = kit.joint(head, -36, -9, 12);
  book.box(COVER, 0, 0, 0, 19, 2.4, 15, -.2); book.box(PAGE, -.4, 2, 0, 17, 2.4, 13, -.2);
};
