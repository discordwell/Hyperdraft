// The Dock Master Again: he and his surgeon stand before her, near to us, one at each side, and she lies between them. One hand of hers comes forward, and draws back; it is given to him, or laid into the case.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, onThem } from './call.ts';

const WITH = { desk: { he: { cut: 'whole-dock-master', at: [10, 290, 609] }, she: { cut: 'whole-surgeon', at: [1112, 290, 609], turned: 889 } }, phone: { he: { cut: 'whole-dock-master', at: [0, 126, 264] }, she: { cut: 'whole-surgeon', at: [608, 126, 264], turned: 889 } } } as const;
/** In dots of each: the hand he holds out, and where in her case an arm lies. */
const HIS = [280, 660] as const, IN = [560, 716] as const;
export const armBack: Call = {
  pictures: () => [],
  desk: { mid: onThem(WITH.desk.he, HIS), side: onThem(WITH.desk.she, IN), unit: 1, who: WITH.desk.he, too: WITH.desk.she, her: (box) => ({ ...lies(box), x: 772, y: box.size.h * 0.43, w: 720 }), words: 640, answers: { sell: { at: [500, 640, 280], thing: [90, 610, 190, 190, 0] }, work: { at: [812, 640, 290], thing: [1126, 560, 330, 230, 0] } } },
  phone: { mid: onThem(WITH.phone.he, HIS), side: onThem(WITH.phone.she, IN), unit: 0.44, who: WITH.phone.he, too: WITH.phone.she, her: (box) => ({ ...lies(box), x: 408, y: box.size.h * 0.455, w: 326 }), words: 420, answers: { sell: { at: [206, 272, 186], thing: [34, 266, 84, 84, 0] }, work: { at: [402, 272, 200], thing: [614, 244, 144, 100, 0] } } },
  at({ mid, side, unit, now }, t, moved) {
    const shakes = moved?.id === 'sell' ? moved.done : 0, shaken = shakes === 0 ? 0 : 7 * Math.sin((shakes / 460) * 2 * Math.PI) * (1 - soft(420, 620, shakes)) * unit, lain = moved?.id === 'work' ? soft(0, 380, moved.done) : 0;
    return {
      deeds: { sell: { takes: 'hand', to: { x: mid.x, y: mid.y + shaken }, ms: 640, rests: 620 }, work: { takes: 'hand', to: { x: side.x, y: side.y + 10 * lain * unit }, ms: 680, rests: 560 } },
      // It knows them: it comes forward, and thinks better of it.
      hands: [{ near: (mid.x + side.x) / 2, does: (own, rest) => {
        const go = comes(AT.gives, AT.hung + 260, t) * (1 - 0.8 * soft(AT.half + 380, AT.half + 760, t)) * (moved === null ? 1 : 0), shy = soft(AT.half + 300, AT.half + 460, t) * (1 - soft(AT.half + 900, AT.half + 1500, t));
        return { ...own, size: own.size * mix(1, 1.3, go), palm: bowed(rest.palm, { x: rest.palm.x + 70 * unit, y: rest.palm.y - 74 * unit + 3 * Math.sin(now * 1.1) * unit }, go, 16 * unit), shut: shy, lit: go > 0.02 ? 1 : 0, tremble: 0.35 * shy };
      } }],
    };
  },
};
