// Back from Home: one small pod has come after her, from behind, and brakes at her tail; in its round window is the man who went home. She draws it to her; or she sets a container on its back, and it goes on ahead with that, past her.
import type { Spot } from '../../client/fight/arms-types.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { inked } from '../dress.ts';
import { lies } from '../stand.ts';
import { type Call, hung, placed } from './call.ts';

/** In dots of the pod: how large one is, its middle, its round window, half as thick as it is, its three engines, and the rail on its back. */
const POD = { k: 0.52, mid: [450, 220], window: [443, 239, 109], thick: 200, fires: [[6, 157], [6, 234], [6, 311]], back: [373, 31] } as const;
/** His photograph lies in the window: where his face is on the strip, and how wide a piece of it is seen. */
const FACE = { at: [160, 172], wide: 330 } as const;
export const wilfBack: Call = {
  pictures: () => ['pod-wilf', inked ? 'window-wilf' : 'strip-wilf', 'fire'],
  hears: [{ at: 0, say: () => sound.comes({ whose: 'melk', gain: -14, rate: 1.7 }) }, { at: 940, say: () => sound.winds({ gain: -4 }) }],
  desk: { mid: [312, 556], unit: 1, her: (box) => ({ ...lies(box), x: 1098, y: box.size.h * 0.7, w: 940 }), words: 640, answers: { place: { at: [640, 268, 350], thing: [78, 442, 468, 228, 0] }, coat: { at: [1080, 268, 390], thing: [202, 394, 140, 64, 0] } } },
  phone: { mid: [128, 252], unit: 0.44, her: (box) => ({ ...lies(box), x: 560, y: box.size.h * 0.74, w: 380 }), words: 500, answers: { place: { at: [250, 108, 230], thing: [25, 202, 206, 100, 0] }, coat: { at: [520, 108, 250], thing: [79, 180, 62, 29, 0] } } },
  at({ mid, unit, now, of }, t, moved) {
    const takes = moved?.id === 'place' ? moved : null, sent = moved?.id === 'coat' ? moved.done : 0, q = comes(0, 1050, t), stern = of('rib:4') ?? mid;
    // It is there with a last jerk of its engine; sent ahead it is off again, over all of her.
    const off = sent === 0 ? 0 : (Math.max(0, sent - 90) / 820) ** 2, in_ = takes?.go ?? 0, k = POD.k * unit * mix(1, 0.5, in_), way: Spot = { x: mid.x + (-640 * (1 - q) + 9 * rings(1000, 800, t, 1.4) + 1750 * off) * unit, y: mid.y + (70 * (1 - q) + 4 * Math.sin(now * 0.6) - 210 * Math.min(1, 1.6 * off)) * unit }, at = takes?.at ?? way, turn = -0.05 * (1 - q) + 0.014 * Math.sin(now * 0.45) - 0.05 * Math.min(1, 6 * off);
    const middle: P = [...POD.mid], on = placed(at, turn, k, middle), push = Math.max(0.16 + 0.03 * Math.sin(now * 21), 1 - soft(700, 1080, t), sent > 0 ? soft(0, 160, sent) * 1.2 : 0) * (1 - in_);
    return {
      hands: [],
      deeds: {
        place: { takes: 'thing', from: way, r: 0.92 * POD.thick * POD.k * unit * mix(1, 0.5, in_), to: { x: stern.x - 30 * unit, y: stern.y - 176 * unit }, ms: 900, rests: 420, heavy: 140, heard: 'line' },
        coat: { takes: 'box', to: on(...POD.back), turn, wide: 126 * unit, ms: 540, rests: 920 },
      },
      draw(g, art, _web, near) {
        const lit = `brightness(${(mix(0.3, 1, soft(0, 500, t)) * (1 + 0.14 * Math.max(near('place'), near('coat')))).toFixed(2)})`, [wx, wy, wr] = POD.window;
        hung(g, at, turn, k, middle, () => {
          // Its flame, that burns back from it.
          POD.fires.forEach(([x, y], i) => { const long = 330 * push * (1 + 0.12 * Math.sin(now * 23 + 2 * i) + 0.08 * Math.sin(now * 41 + i)); g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(art('fire'), 0, -30, long, 60); g.restore(); });
          g.filter = lit; g.drawImage(art('pod-wilf'), 0, 0); g.filter = 'none';
          // In ink he is drawn like all there: a photograph in a drawn ship was of another world (2026-12-27).
          if (inked) { g.save(); g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.clip(); g.drawImage(art('window-wilf'), wx - wr, wy - wr, 2 * wr, 2 * wr); g.restore(); g.strokeStyle = '#26212c'; g.lineWidth = 4; g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.stroke(); return; }
          g.save(); g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.clip(); g.fillStyle = '#1b0f12'; g.fillRect(wx - wr, wy - wr, 2 * wr, 2 * wr); const { at: [fx, fy], wide } = FACE, s = (2 * wr) / wide; g.drawImage(art('strip-wilf'), wx - fx * s, wy - fy * s, 534 * s, 1160 * s);
          // The rim throws a little shade on it.
          const shade = g.createRadialGradient(wx, wy + 4, wr * 0.72, wx, wy + 4, wr * 1.02); shade.addColorStop(0, 'rgba(20,8,14,0)'); shade.addColorStop(1, 'rgba(20,8,14,.62)'); g.fillStyle = shade; g.fillRect(wx - wr, wy - wr, 2 * wr, 2 * wr); g.restore();
        });
      },
    };
  },
};
