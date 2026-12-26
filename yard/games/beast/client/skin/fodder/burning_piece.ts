import type { Build } from '../kit.ts';
import { drill, like } from '../drill.ts';
import { cloth, hard, lit, man } from '../man.ts';
import { EASY, THROWN, fist, legs, shirt, type Look } from '../mtf.ts';
import { sides } from '../kit.ts';

// A piece of SCP-457 (2026-12-26, after its page: https://scp-wiki.wikidot.com/scp-457): STAND-IN, a man in orange until his
// figure is built.
const EMBER: Look = { cloth: lit(0xc8641e, .6), dark: cloth(0x1b1512), gear: hard(0x2a1c14, .1), web: cloth(0x2a1c14), glove: lit(0xf0b060, .6), boot: hard(0x1b1512, .1), hood: lit(0xf0b060, .6) };

export const burningPiece: Build = kit => {
  const him = man(kit, .6), look = EMBER;
  legs(him, look, { pads: false }); shirt(him, look, { pads: false });
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, null, 1));
  him.head.ball(look.hood, 0, 8, 0, 7);
  kit.face(him.head);
  drill(kit, him, { easy: EASY, ready: EASY, blow: like(EASY, { chest: [.3, 0, 0] }), hit: THROWN, runs: EASY, caged: () => EASY, before: 'braced' });
};
