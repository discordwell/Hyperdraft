// Two Hands into One: an army surgeon floats between two of her hands, a palm of his flat against each of them, and measures the one against the other. He gets out from between them, and they are one; or he takes one along.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, type Doing, hung, placed, shines } from './call.ts';

/** In dots of him: how large one is, the middle of his back, and the palm of each hand he holds out. */
const HE: { readonly k: number; readonly mid: P; readonly palms: readonly [P, P] } = { k: 0.48, mid: [500, 300], palms: [[8, 158], [992, 160]] };
export const twoIntoOne: Call = {
  pictures: () => ['army-surgeon'],
  desk: { mid: [1080, 206], unit: 1, her: lies, words: 470, answers: { fuse: { at: [96, 242, 400], thing: [860, 70, 440, 300, 0] }, give: { at: [96, 394, 400], thing: [1330, 90, 130, 190, 0] } } },
  phone: { mid: [548, 112], unit: 0.44, words: 306, answers: { fuse: { at: [16, 126, 236], thing: [452, 50, 194, 140, 0] }, give: { at: [16, 196, 236], thing: [658, 54, 58, 84, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const fuses = moved?.id === 'fuse' ? moved.done : 0, gives = moved?.id === 'give' ? moved.done : 0, q = comes(0, AT.there, t), meets = soft(120, 460, fuses), goes = soft(60, 620, gives);
    // He weighs the one against the other: what the left gives way the right comes on.
    const sways = Math.sin(now * 1.1) * soft(AT.there, AT.there + 500, t) * (moved === null ? 1 : 0), k = HE.k * unit, at: Spot = { x: mid.x + (14 * sways + 300 * goes) * unit, y: mid.y + (-260 * (1 - q) + 4 * Math.sin(now * 0.7) - 210 * meets - 330 * goes) * unit }, turn = 0.03 * sways, on = placed(at, turn, k, HE.mid);
    const hand = (side: 0 | 1): Doing => ({ near: mid.x + (side === 0 ? -340 : 300) * unit, does: (own, rest) => {
      const go = soft(AT.there - 460, AT.there + 40, t), size = own.size * mix(1, 1.45 + 0.35 * meets, go), his = on(...HE.palms[side]!), out = side === 0 ? -1 : 1, stays: Spot = { x: his.x + 0.35 * out * size, y: his.y + 0.25 * size }, one: Spot = { x: mid.x + 10 * unit, y: mid.y + 60 * unit };
      const palm = { x: mix(stays.x, one.x, meets), y: mix(stays.y, one.y, meets) }; if (side === 1 && gives > 0) return { ...own, size, palm: { x: his.x + 0.35 * size, y: his.y + 0.25 * size }, lit: 1, limp: 0.5 * goes, seen: 1 - soft(0.7, 1, goes) };
      return { ...own, size, palm: bowed(rest.palm, palm, go, 30 * unit), spread: 0.7 * go * (1 - meets), lit: go > 0.02 ? 1 : 0, ...(side === 1 ? { seen: 1 - soft(0.86, 1, meets) } : {}) };
    } });
    return {
      hands: [hand(0), hand(1)],
      deeds: { fuse: { takes: 'hand', to: { x: mid.x - 90 * unit, y: mid.y + 60 * unit }, by: 0, ms: 60, rests: 1300 }, give: { takes: 'hand', to: { x: mid.x + 330 * unit, y: mid.y }, by: 1, ms: 60, rests: 760 } },
      behind(g, art, near) {
        g.globalAlpha = Math.max(0, 1 - Math.max(soft(0.5, 1, goes), soft(0.6, 1, meets))); shines(g, mix(0.2, 1, q) * (1 + 0.08 * Math.max(near('fuse'), near('give')))); hung(g, at, turn, k, HE.mid, () => g.drawImage(art('army-surgeon'), 0, 0)); g.filter = 'none'; g.globalAlpha = 1;
        // Where the two have become one it is warm.
        const warm = soft(300, 520, fuses) * (1 - 0.6 * soft(700, 1300, fuses)); if (warm > 0) { const wide = 330 * unit, x = mid.x + 10 * unit, y = mid.y + 40 * unit; g.globalCompositeOperation = 'lighter'; const glow = g.createRadialGradient(x, y, 0, x, y, wide); glow.addColorStop(0, `rgba(255,150,140,${(0.75 * warm).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,90,120,0)'); g.fillStyle = glow; g.fillRect(x - wide, y - wide, 2 * wide, 2 * wide); g.globalCompositeOperation = 'source-over'; }
      },
    };
  },
};
