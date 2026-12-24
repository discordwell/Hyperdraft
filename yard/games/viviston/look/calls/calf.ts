// The Whale Calf: it has come down to her out of the dark with its keeper at its tail, and looks along her side for milk. She opens a wound for it, and it drinks; or a hand is laid on it, and it holds still.
import type { Reach } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, hung, placed, shines } from './call.ts';

/** In dots of the picture: how large one is, the tip of its lower jaw, the middle of its back, and which way it lies there. */
const CALF = { k: 0.78, snout: [792, 506], back: [500, 232], way: 0.5 } as const;
/** Which of her ribs it comes to, and how far beside it, so that the wound is seen before its snout. */
const RIB = 0, BESIDE = [-20, -30] as const;
export const calf: Call = {
  pictures: () => ['calf'], wound: [RIB, 0],
  hears: [{ at: AT.there, say: () => sound.skin() }],
  desk: { mid: [1010, 612], unit: 1, her: (box) => ({ ...lies(box), x: 900 }), words: 470, answers: { feed: { at: [96, 270, 400], thing: [1090, 540, 210, 130, 0] }, hand: { at: [96, 398, 400], thing: [770, 350, 300, 200, 28] } } },
  phone: { mid: [520, 290], unit: 0.44, words: 306, answers: { feed: { at: [16, 126, 200], thing: [528, 250, 92, 58, 0] }, hand: { at: [16, 190, 200], thing: [376, 160, 132, 88, 28] } } },
  at({ mid, unit, now, of }, t, moved) {
    const rib = of(`bleeds:${RIB}`) ?? mid, k = CALF.k * unit, q = comes(0, AT.there, t), feeds = moved?.id === 'feed' ? moved.done : 0, held = moved?.id === 'hand' ? soft(0, 300, moved.done) : 0;
    // It pushes at her side, goes back a little and pushes again; once there is something to drink it stays, and one sees it swallow; under a hand it is still.
    const looks = (1 - soft(0, 160, feeds)) * (1 - held), nudge = looks * (0.5 - 0.5 * Math.cos(now * 2.1)) ** 3, gulp = soft(120, 420, feeds) * Math.sin((feeds / 260) * Math.PI) ** 2, way: P = [Math.cos(CALF.way), Math.sin(CALF.way)], back = -520 * (1 - q) - 26 * (1 - nudge) * looks * soft(AT.there, AT.there + 400, t) - 10 * rings(AT.there, 600, t, 1.4) + 7 * gulp;
    const at = { x: rib.x + (BESIDE[0] + way[0] * back) * unit, y: rib.y + (BESIDE[1] + way[1] * back) * unit }, turn = 0.035 * Math.sin(now * 1.05 + 1) * (1 - 0.7 * held) + 0.1 * (1 - q), on = placed(at, turn, k, CALF.snout as P), its = on(...CALF.back);
    // Each hand comes from where the calf does not lie before its arm: from her bow for the wound, and from her stern for its back.
    const goes = (id: string) => (own: Reach): Reach => (moved?.id === id ? { ...own, size: own.size * mix(1, 1.4, moved.came), palm: moved.at, lit: 1, whole: true } : own);
    return {
      hands: [{ near: rib.x + 60 * unit, does: goes('feed') }, { near: rib.x - 560 * unit, does: goes('hand') }], wound: feeds > 0 ? (feeds > 170 ? 1 : 0.5) : 0,
      deeds: { feed: { takes: 'hand', to: { x: rib.x + 74 * unit, y: rib.y - 62 * unit }, by: 0, ms: 640, rests: 1250 }, hand: { takes: 'hand', to: { x: its.x + 10 * unit, y: its.y + 4 * unit }, by: 1, ms: 680, rests: 760 } },
      draw(g, art, _web, near) {
        shines(g, mix(0.16, 1, soft(0, AT.there * 0.8, t)) * (1 + 0.14 * Math.max(near('feed'), near('hand')))); hung(g, at, turn, k * (1 + 0.006 * gulp), CALF.snout as P, () => g.drawImage(art('calf'), 0, 0)); g.filter = 'none';
      },
    };
  },
};
