// A Nest: a nest ship of the Bitaxi comes over her with its engine out and ice behind its glass, and what warmth there is in it goes out while she looks. One hand shuts round it, and the ice draws back from under her fingers; or she pushes it back where it came from.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, hung, placed, shines } from './call.ts';

/** In dots of the picture: how large one is, its middle, where a hand has it from below, half as thick as it is there, its bow, and the pane behind which it is still a little warm. */
const NEST = { k: 0.68, mid: [640, 250], hold: [570, 262], thick: 152, bow: [60, 392], warm: [764, 232], wide: 420 } as const;
export const nest: Call = {
  pictures: () => ['nest-ship'],
  desk: { mid: [1120, 236], unit: 1, her: lies, words: 480, answers: { hold: { at: [96, 242, 400], thing: [830, 90, 700, 290, 0] }, push: { at: [96, 376, 400], thing: [676, 290, 146, 120, 0] } } },
  phone: { mid: [574, 120], unit: 0.44, words: 306, answers: { hold: { at: [16, 126, 200], thing: [446, 56, 308, 128, 0] }, push: { at: [16, 212, 200], thing: [378, 144, 64, 53, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const q = comes(0, 1050, t), holds = moved?.id === 'hold' ? soft(0, 620, moved.done) : 0, off = moved?.id === 'push' ? (Math.max(0, moved.done - 60) / 760) ** 1.4 : 0, far = mix(1, 0.62, Math.min(1, off));
    const k = NEST.k * unit * far, at = { x: mid.x + (330 * (1 - q) + 620 * off) * unit, y: mid.y + (5 * Math.sin(now * 0.4) * (1 - holds) - 130 * (1 - q) - 230 * off) * unit }, turn = 0.02 * Math.sin(now * 0.31) - 0.05 * (1 - q), on = placed(at, turn, k, NEST.mid as P), hold = on(...NEST.hold), bow = on(...NEST.bow), r = NEST.thick * k;
    return {
      hands: [],
      deeds: { hold: { takes: 'hand', to: { x: hold.x, y: hold.y + 0.5 * r }, on: { ...hold, r, is: 'ship', hull: 'up' }, ms: 760, rests: 980 }, push: { takes: 'hand', to: { x: bow.x - 10 * unit, y: bow.y + 18 * unit }, ms: 640, rests: 820 } },
      draw(g, art, _web, near) {
        const dark = mix(0.14, 1, soft(0, 700, t)); g.globalAlpha = 1 - soft(0.6, 1.1, off); shines(g, dark * (1 + 0.14 * Math.max(near('hold'), near('push')))); hung(g, at, turn, k, NEST.mid as P, () => g.drawImage(art('nest-ship'), 0, 0)); g.filter = 'none';
        if (inked) return void (g.globalAlpha = 1);
        // What is left of its warmth comes and goes, a little less each time; her hand brings it back, and it runs through all of it.
        hung(g, at, turn, k, NEST.mid as P, () => {
          const [x, y] = NEST.warm, ember = 0.3 * q * (0.55 + 0.45 * Math.sin(now * 0.9) * Math.sin(now * 2.3 + 1)) * (1 - 0.5 * soft(1000, 6000, t)), much = Math.max(ember, 0.16 * near('hold'), 0.62 * holds), wide = NEST.wide * mix(0.6, 1.5, holds); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, 0.5);
          const glow = g.createRadialGradient(0, 0, 0, 0, 0, wide); glow.addColorStop(0, `rgba(255,176,120,${much.toFixed(3)})`); glow.addColorStop(1, 'rgba(255,120,110,0)'); g.fillStyle = glow; g.beginPath(); g.arc(0, 0, wide, 0, 7); g.fill();
        });
        g.globalAlpha = 1;
      },
    };
  },
};
