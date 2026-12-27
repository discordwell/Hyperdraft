// The Teacher: a blackboard, and on it she and all her children wave. One hand of hers waves back; far off the children have the searchlights of Viviston, and flash them one after another. Food for them is set down by the board; or she puts up her hand, as one does in school.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import { lies } from '../stand.ts';
import { bowed, type Call } from './call.ts';
import { SEARCHLIGHT, searchlight } from './searchlight.ts';

/** Six searchlights, as many as the container for the children lights: from the middle of them, and half as wide as each is. */
const LIGHTS = [[-86, -38, 25], [-8, -62, 21], [74, -46, 27], [-52, 40, 22], [24, 22, 29], [98, 34, 20]] as const;
export const register: Call = {
  pictures: () => [...SEARCHLIGHT],
  hears: AT.wakes.filter((_, i) => i % 2 === 0).map((at, i) => ({ at: at + 120, say: () => sound.trinket({ gain: -9, rate: 1.3 + 0.12 * i }) })),
  desk: { mid: [896, 520], side: [1510, 162], unit: 1, who: { id: 'teacher', to: 795 }, her: (box) => ({ ...lies(box), x: 1250, y: box.size.h * 0.712, w: 760 }), words: 530, answers: { ashore: { at: [835, 292, 360], thing: [818, 574, 140, 66, 0] }, tea: { at: [1250, 292, 370] } } },
  phone: { mid: [378, 236], side: [762, 92], unit: 0.42, who: { id: 'teacher', to: 329 }, her: (box) => ({ ...lies(box), x: 600, y: box.size.h * 0.66, w: 360 }), words: 320, answers: { ashore: { at: [343, 128, 200], thing: [346, 258, 60, 28, 0] }, tea: { at: [570, 128, 200] } } },
  at({ mid, side, unit, now }, t, moved) {
    const asks = moved?.id === 'tea' ? moved : null, /* between the two answers, over the words of neither */ up = { x: mid.x + (unit < 0.6 ? 374 : 268) * unit, y: mid.y - 170 * unit };
    return {
      deeds: { ashore: { takes: 'box', to: { x: mid.x - 8 * unit, y: mid.y + 116 * unit }, turn: 0.05, wide: 126 * unit, ms: 540, rests: 420 }, tea: { takes: 'hand', by: 0, to: { x: up.x, y: up.y - 10 * rings(1, 600, asks?.done ?? 0, 1.5) * unit }, ms: 520, rests: 620 } },
      hands: [{ near: mid.x + 60 * unit, does: (own, rest) => {
        const go = comes(140, 760, t), waves = go * (1 - 0.72 * soft(2600, 4200, t)), at = { x: mid.x + 26 * Math.sin(now * 5.2) * waves * unit, y: mid.y - 6 * Math.abs(Math.cos(now * 5.2)) * waves * unit };
        return { ...own, size: own.size * mix(1, 1.35, go), palm: asks?.at ?? bowed(rest.palm, at, go, 30 * unit), spread: 0.8 * go, lit: go > 0.02 ? 1 : 0 };
      } }],
      draw(g, art, _web, near) {
        // First one after the other, then now and then one; all of them for the food that opens them.
        const all = Math.max(near('ashore'), moved?.id === 'ashore' ? 1 : 0);
        LIGHTS.forEach(([x, y, r], i) => {
          const at = AT.wakes[i]!, since = t - at, first = since < 0 ? 0 : soft(0, 90, since) * (1 - soft(160, 620, since)), later = t > 2400 ? Math.max(0, Math.sin(now * 0.9 + i * 2.1)) ** 24 : 0, turned = soft(at - 260, at, t);
          searchlight(g, art, { x: side.x + x * unit, y: side.y + y * unit }, 3.4 * r * unit, (i % 2 === 0 ? -0.12 : 0.15) + 0.03 * Math.sin(now * 0.4 + i), 0.9 * turned, Math.max(first, 0.8 * later, all * (0.72 + 0.1 * Math.sin(now * 2 + i))));
        });
      },
    };
  },
};
