import type { Build } from '../kit.ts';
import { drill, like } from '../drill.ts';
import { cloth, hard, man } from '../man.ts';
import { EASY, THROWN, fist, legs, shirt, type Look } from '../mtf.ts';
import { sides } from '../kit.ts';

// The Celebrant (2026-12-26, after SCP-2317's page: https://scp-wiki.wikidot.com/scp-2317): STAND-IN, a man in grey until his
// figure is built.
const GREY: Look = { cloth: cloth(0x8d9296), dark: cloth(0x6c7175), gear: hard(0x565b60, .1), web: cloth(0x44494e), glove: cloth(0xd8d4c8), boot: hard(0x23262b, .1), hood: cloth(0x565b60) };

export const celebrant: Build = kit => {
  const him = man(kit, .6), look = GREY;
  legs(him, look, { pads: false }); shirt(him, look, { pads: false });
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, null, 1));
  him.head.ball(look.gear, 0, 8, 0, 9);
  kit.face(him.head);
  drill(kit, him, { easy: EASY, ready: EASY, blow: like(EASY, { chest: [.3, 0, 0] }), hit: THROWN, runs: EASY, caged: () => EASY, before: 'braced' });
};
