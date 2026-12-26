// The Owner of the Arm: Maud at the window of her ship, as she is painted, and the arm that was paid for has gone through the glass. That fist is taken; or a container is set down before it.
import type { Spot } from '../../client/fight/arms-types.ts';
import { mix, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import { lies } from '../stand.ts';
import { type Call, LAID, type Lay } from './call.ts';

/** Where her painting begins, a square in the lower right corner; and in widths of it the front of the fist. */
const FROM = { desk: 819, phone: 494 } as const, FIST = [0.115, 0.62] as const;
const onHer = (form: 'desk' | 'phone', x: number, y: number): readonly [number, number] => { const { w, h } = LAID[form], wide = w - FROM[form]; return [FROM[form] + x * wide, h - wide + y * wide]; };
/** The splinters that come out over the edge of her painting: the way each takes, how far it goes, how large it is, and its corners. */
const SPLINTERS = [
  { way: 3.02, far: 150, size: 34, is: [[-1, -0.3], [0.7, -0.6], [0.2, 0.7]] }, { way: 3.5, far: 215, size: 24, is: [[-0.8, 0.1], [0.4, -0.9], [0.9, 0.3], [0, 0.6]] }, { way: 2.7, far: 190, size: 20, is: [[-1, 0], [0.5, -0.5], [0.8, 0.4]] },
  { way: 3.85, far: 170, size: 28, is: [[-0.5, -0.9], [0.8, 0], [-0.2, 0.8]] }, { way: 3.22, far: 300, size: 15, is: [[-1, -0.2], [0.8, -0.4], [0.3, 0.6]] }, { way: 4.15, far: 235, size: 17, is: [[-0.7, -0.5], [0.9, -0.1], [-0.1, 0.8]] },
  { way: 2.45, far: 120, size: 16, is: [[-0.9, 0.2], [0.2, -0.8], [0.8, 0.6]] }, { way: 3.62, far: 330, size: 11, is: [[-1, 0], [0.6, -0.5], [0.6, 0.5]] },
] as const;
const lay = (form: 'desk' | 'phone', rest: Omit<Lay, 'mid' | 'who'>): Lay => ({ mid: onHer(form, ...FIST), who: { id: 'maud', from: FROM[form] }, ...rest });
export const maudBack: Call = {
  pictures: () => [],
  hears: [{ at: 90, say: () => sound.goes(3) }],
  desk: lay('desk', { side: [742, 566], unit: 1, her: (box) => ({ ...lies(box), x: 402, y: box.size.h * 0.722, w: 720 }), words: 720, answers: { room: { at: [430, 252, 350], thing: [870, 505, 360, 230, 0] }, city: { at: [62, 252, 340], thing: [676, 510, 132, 60, 0] } } }),
  phone: lay('phone', { side: [446, 256], unit: 0.42, her: (box) => ({ ...lies(box), x: 236, y: box.size.h * 0.676, w: 330 }), words: 450, answers: { room: { at: [250, 116, 228], thing: [510, 226, 150, 96, 0] }, city: { at: [14, 116, 220], thing: [418, 230, 58, 28, 0] } } }),
  at({ mid, side, unit, now }, t, moved) {
    const shakes = moved?.id === 'room' ? moved.done : 0, shaken = shakes === 0 ? 0 : 8 * Math.sin((shakes / 420) * 2 * Math.PI) * (1 - soft(420, 700, shakes)) * unit, open = 1 - (1 - Math.min(1, Math.max(0, t - 60) / 1100)) ** 3;
    return {
      hands: [],
      deeds: { room: { takes: 'hand', to: { x: mid.x - 6 * unit, y: mid.y + shaken }, ms: 620, rests: 720 }, city: { takes: 'box', to: side, turn: -0.06, wide: 118 * unit, ms: 520, rests: 420 } },
      draw(g) {
        if (open <= 0) return;
        SPLINTERS.forEach(({ way, far, size, is }, i) => {
          const at: Spot = { x: mid.x + (30 + Math.cos(way) * far * open + 3 * Math.sin(now * 0.4 + i)) * unit, y: mid.y + (-40 + Math.sin(way) * far * 0.8 * open + 4 * Math.sin(now * 0.33 + 2 * i)) * unit }, turns = way + 2.4 * open * (i % 2 === 0 ? 1 : -1) + 0.05 * Math.sin(now * 0.5 + i);
          g.save(); g.translate(at.x, at.y); g.rotate(turns); g.scale(size * unit, size * unit); g.beginPath(); is.forEach(([x, y], n) => (n === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath();
          const glass = g.createLinearGradient(-1, -0.6, 0.9, 0.7), much = mix(0, 1, soft(0.05, 0.3, open)); glass.addColorStop(0, `rgba(255,253,255,${(0.9 * much).toFixed(3)})`); glass.addColorStop(0.22, `rgba(226,222,240,${(0.34 * much).toFixed(3)})`); glass.addColorStop(0.7, `rgba(214,206,234,${(0.16 * much).toFixed(3)})`); glass.addColorStop(1, `rgba(250,248,255,${(0.7 * much).toFixed(3)})`);
          g.fillStyle = glass; g.fill(); g.strokeStyle = `rgba(255,252,255,${(0.9 * much).toFixed(3)})`; g.lineWidth = 1.3 / size; g.stroke(); g.restore();
        });
      },
    };
  },
};
