import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-3097, a stand-in: a Welsh corgi as big as a van. Three are told apart by the coat: red, sable, black and tan.
const COATS = [0xc9793a, 0x7a4d2c, 0x26221f] as const, WHITE = 0xf5ecdb, NOSE = 0x17130f, EAR = 0xdfa58c, STRAP = 0x4c4f3a, TONGUE = 0xd9626b;
const { sin } = Math;
export const corgi: Build = kit => {
  const coat = COATS[kit.who % 3]!, it = kit.joint(kit.body, 8, 34, 0);
  it.ball(coat, 0, 0, 0, 34, 19, 18); it.ball(WHITE, -22, -4, 3, 15, 16, 16); it.ball(coat, 26, 2, 0, 15, 17, 16);
  for (const x of [-13, 4]) it.ring(STRAP, x, 0, 0, 19, 1.5, 0);
  for (const side of sides) for (const x of [-20, 24]) { it.cord(x < 0 ? WHITE : coat, 7, [x, -9, side * 9], [x, -27, side * 9]); it.ball(WHITE, x - 3, -30, side * 9, 8.4, 4.4, 7); }
  const tail = kit.joint(it, 40, 8, 0);
  tail.ball(coat, 3, 2, 0, 5, 5, 5);
  const head = kit.joint(it, -31, 21, 5);
  head.ball(coat, 0, 0, 0, 14.5, 13.5, 13.5); head.ball(WHITE, -5, -3, 7, 8, 9, 9); head.ball(WHITE, -13, -5, 7, 9.4, 6, 7); head.ball(NOSE, -21, -2.4, 9, 3, 2.6, 2.6);
  head.box(TONGUE, -15, -12, 9, 5, 8, 2, .1);
  for (const side of sides) { head.ball(NOSE, side * 5 - 5, 3, 12.4, 1.9); head.tuft(coat, side * 9.5 + 1, 17, -1, 6, 21, -side * .22); head.tuft(EAR, side * 9.3 + 1, 16, 1.8, 3.6, 15, -side * .22); }
  kit.face(head);
  kit.move((time, attack, hit) => { it.rotation.z = -.22 * attack + .1 * hit; it.position.y = 34 + 9 * attack + .7 * sin(time * 5) - 12 * kit.mood.down; head.rotation.z = .05 * sin(time * 1.4); tail.rotation.y = .7 * sin(time * 9); });
};
