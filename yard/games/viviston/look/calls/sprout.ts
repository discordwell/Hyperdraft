// An Arm in the Cargo: one of her containers, out of its cubicle and held out before us, frost still on the one end of it; out of the other has grown a young arm, and that holds on to the edge (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, hung } from './call.ts';

/** In the dots of the picture: how large it is and how large one of them is; where her hand has it, the middle of its upper edge; and of the new arm its hand and where that arm comes out. */
const BOX = { w: 960, h: 444, k: 0.6, top: [470, 47], hand: [566, 404], arm: [784, 212] } as const;
export const sprout: Call = {
  pictures: () => ['sprout'], box: true,
  desk: { mid: [990, 262], unit: 1, her: lies, words: 480, answers: { grow: { at: [96, 250, 460], thing: [986, 270, 130, 136, 0] }, eat: { at: [1318, 176, 300], thing: [1116, 150, 164, 210, 0] } } },
  phone: { mid: [456, 122], unit: 0.44, words: 306, answers: { grow: { at: [16, 126, 200], thing: [454, 126, 58, 60, 0] }, eat: { at: [608, 72, 200], thing: [512, 72, 72, 94, 0] } } },
  at({ mid, unit, now, of, box }, t) {
    const from = of(box.id), rack = from === null ? mid : { x: from.x, y: from.y - 0.8 * from.r }, small = from === null ? 130 * unit : (from.r / 0.6) * 2.33, large = BOX.w * BOX.k * unit, go = soft(AT.out, 520, t), w = mix(small, large, go), k = w / BOX.w;
    // It pulls at the container it came out of, twice, and then again now and then.
    const pulls = rings(AT.falls, 260, t, 1.5) + 0.7 * rings(AT.glints, 260, t, 1.5) + 0.35 * Math.max(0, Math.sin(now * 0.9)) ** 24 * Math.sin(now * 23), out = { x: mid.x + (BOX.top[0] - BOX.w / 2) * BOX.k * unit, y: mid.y + (BOX.top[1] - BOX.h / 2) * BOX.k * unit }, hangs = bowed(rack, out, go, 50 * unit), on = ([x, y]: P) => ({ x: out.x + (x - BOX.top[0]) * BOX.k * unit, y: out.y + (y - BOX.top[1]) * BOX.k * unit }), hand = on(BOX.hand), arm = on(BOX.arm);
    return {
      deeds: { grow: { takes: 'hand', to: { x: hand.x - 6 * unit, y: hand.y + 34 * unit }, ms: 620, rests: 520 }, eat: { takes: 'hand', to: { x: arm.x + 44 * unit, y: arm.y + 20 * unit }, ms: 620, rests: 420 } },
      hands: [{ near: out.x - 200 * unit, does: (own) => {
        const size = own.size * mix(1.1, 1.5, go), at = { x: hangs.x, y: hangs.y - 4 * pulls * unit };
        return { ...own, size, palm: { x: at.x - 0.67 * size, y: at.y - 0.86 * size }, on: { ...at, r: size, is: 'thing', hull: 'box' }, lit: 1 };
      } }],
      draw(g, art, web, near) {
        const at = web(0); if (at === null) return;
        g.filter = `brightness(${(mix(0.6, 1, go) * (1 + 0.16 * Math.max(near('grow'), near('eat')))).toFixed(2)})`; hung(g, at, at.turn + 0.01 * Math.sin(now * 0.8) + 0.02 * pulls, k, BOX.top, () => g.drawImage(art('sprout'), 0, 0)); g.filter = 'none';
      },
    };
  },
};
