// The Whale Calf: it has come down to her out of the dark with its keeper at its tail, and looks along her side for milk. She opens a wound for it, and it drinks; or a hand is laid on it, and it holds still.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, hung, placed } from './call.ts';

/** In dots of the picture: how large one is, its snout, the middle of its back, and which way it lies there. */
const CALF = { k: 0.62, snout: [900, 830], back: [600, 420], way: 0.72 } as const;
/** Which of her ribs it comes to, and how far beside it, so that the wound is seen before its snout. */
const RIB = 0, BESIDE = [-34, -20] as const;
export const calf: Call = {
  pictures: () => ['calf'], wound: [RIB, 0],
  hears: [{ at: AT.there, say: () => sound.skin() }],
  desk: { mid: [1010, 612], unit: 1, her: (box) => ({ ...lies(box), x: 900 }), words: 470, answers: { feed: { at: [96, 270, 400], thing: [1176, 560, 170, 130, 0] }, hand: { at: [96, 398, 400], thing: [886, 170, 330, 170, 41] } } },
  phone: { mid: [520, 290], unit: 0.44, words: 306, answers: { feed: { at: [16, 126, 200], thing: [610, 266, 76, 58, 0] }, hand: { at: [16, 190, 200], thing: [476, 96, 146, 76, 41] } } },
  at({ mid, unit, now, of }, t, moved) {
    const rib = of(`bleeds:${RIB}`) ?? mid, k = CALF.k * unit, q = comes(0, AT.there, t), feeds = moved?.id === 'feed' ? moved.done : 0, held = moved?.id === 'hand' ? soft(0, 300, moved.done) : 0;
    // It pushes at her side, goes back a little and pushes again; once there is something to drink it stays, and one sees it swallow; under a hand it is still.
    const looks = (1 - soft(0, 160, feeds)) * (1 - held), nudge = looks * (0.5 - 0.5 * Math.cos(now * 2.1)) ** 3, gulp = soft(120, 420, feeds) * Math.sin((feeds / 260) * Math.PI) ** 2, way: P = [Math.cos(CALF.way), Math.sin(CALF.way)], back = -520 * (1 - q) - 26 * (1 - nudge) * looks * soft(AT.there, AT.there + 400, t) - 10 * rings(AT.there, 600, t, 1.4) + 7 * gulp;
    const at = { x: rib.x + (BESIDE[0] + way[0] * back) * unit, y: rib.y + (BESIDE[1] + way[1] * back) * unit }, turn = 0.035 * Math.sin(now * 1.05 + 1) * (1 - 0.7 * held) + 0.1 * (1 - q), on = placed(at, turn, k, CALF.snout as P), its = on(...CALF.back);
    return {
      hands: [], wound: feeds > 0 ? (feeds > 170 ? 0.9 : 0.45) : 0,
      deeds: { feed: { takes: 'hand', to: { x: rib.x + 26 * unit, y: rib.y - 16 * unit }, ms: 640, rests: 1250 }, hand: { takes: 'hand', to: { x: its.x + 10 * unit, y: its.y + 4 * unit }, ms: 680, rests: 760 } },
      draw(g, art, _web, near) {
        g.filter = `brightness(${(mix(0.16, 1, soft(0, AT.there * 0.8, t)) * (1 + 0.14 * Math.max(near('feed'), near('hand')))).toFixed(2)})`; hung(g, at, turn, k * (1 + 0.006 * gulp), CALF.snout as P, () => g.drawImage(art('calf'), 0, 0)); g.filter = 'none';
      },
    };
  },
};
