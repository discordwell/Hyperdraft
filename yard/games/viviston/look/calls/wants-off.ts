// A Seat in a Pod: whoever came aboard first stands before us, large, as they are painted, and over her hangs a pod of the city with five in it and one seat empty. They get in, and it is off to a district far away, whose searchlight comes on; or one of the five gets out instead.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, hung, placed, shines } from './call.ts';
import { SEARCHLIGHT, searchlight } from './searchlight.ts';

/** In dots of the picture: how large one is, its middle, where the face of whoever takes the empty seat is and how large, the hatch that stands open beside it, the face of the one who gets out, and its engine. */
const POD = { k: 0.54, mid: [430, 330], seat: [668, 432, 66], hatch: [885, 330], other: [440, 372], jet: [415, 672] } as const;
/** The searchlight they are off to, far away: where it hangs, and how wide it is. */
const FAR = { at: [-262, 206], wide: 150 } as const;
export const wantsOff: Call = {
  pictures: ({ first }) => ['pod', 'fire', ...SEARCHLIGHT, ...(first === null ? [] : [first.picture])],
  desk: { mid: [1350, 240], unit: 1, who: { aboard: true, to: 500 }, her: (box) => ({ ...lies(box), x: 1110, y: box.size.h * 0.75, w: 960 }), words: 500, answers: { mirror: { at: [560, 232, 380], thing: [1416, 236, 140, 146, 0] }, swap: { at: [560, 366, 380], thing: [1150, 84, 262, 300, 0] } } },
  phone: { mid: [712, 122], unit: 0.44, who: { aboard: true, to: 210 }, her: (box) => ({ ...lies(box), x: 606, y: box.size.h * 0.755, w: 400 }), words: 330, answers: { mirror: { at: [230, 112, 200], thing: [741, 120, 61, 64, 0] }, swap: { at: [230, 178, 200], thing: [624, 52, 114, 132, 0] } } },
  at({ mid, unit, now, first }, t, moved) {
    const q = comes(0, AT.there, t), k = POD.k * unit, sent = moved?.id === 'mirror' ? moved.done : 0, sits = moved?.id === 'mirror' ? soft(60, 300, sent) : 0, off = Math.min(1, Math.max(0, sent - 420) / 760) ** 1.6, up = moved?.id === 'swap' ? soft(60, 420, moved.done) : 0;
    const at: Spot = { x: mid.x + (240 * (1 - q) + FAR.at[0] * off) * unit, y: mid.y + (5 * Math.sin(now * 0.5) - 160 * (1 - q) + FAR.at[1] * off) * unit }, turn = 0.03 * Math.sin(now * 0.31) + 0.1 * (1 - q) - 0.3 * off, size = mix(1, 0.06, off), on = placed(at, turn, k * size, POD.mid as P), hatch = on(...POD.hatch), other = on(...POD.other);
    return {
      hands: [],
      deeds: { mirror: { takes: 'hand', to: { x: hatch.x, y: hatch.y + 16 * unit }, ms: 680, rests: 1650 }, swap: { takes: 'hand', to: { x: other.x, y: other.y + 60 * unit }, ms: 680, rests: 620 } },
      draw(g, art, _web, near) {
        const dark = mix(0.16, 1, soft(0, AT.there, t)), opens = Math.max(0.5 * near('mirror'), soft(1080, 1320, sent)), [sx, sy, sr] = POD.seat;
        searchlight(g, art, { x: mid.x + FAR.at[0] * unit, y: mid.y + FAR.at[1] * unit }, FAR.wide * unit, -0.12 + 0.03 * Math.sin(now * 0.4), opens, 0.9 * opens, dark);
        g.globalAlpha = 1 - soft(0.86, 1, off);
        hung(g, at, turn, k * size, POD.mid as P, () => {
          if (off > 0) { g.save(); g.translate(...POD.jet); g.rotate(Math.PI / 2); g.drawImage(art('fire'), 0, -46, 300 * Math.min(1, 4 * off), 92); g.restore(); }
          shines(g, dark * (1 + 0.1 * Math.max(near('mirror'), near('swap')))); g.drawImage(art('pod'), 0, 0); g.filter = 'none';
          // Whoever goes sits in the seat that was empty; pointed at, one sees them there already.
          const there = Math.max(sits, 0.55 * near('mirror') * (sent > 0 ? 0 : 1)); if (first !== null && there > 0.02) { const im = art(first.picture), wide = im.width, [hx, hy, hw] = first.head, s = (2 * sr) / (hw * wide); g.save(); g.globalAlpha *= there; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.clip(); g.drawImage(im, sx - hx * wide * s, sy - hy * wide * s, wide * s, im.height * s); g.restore(); }
          for (const [x, y, much] of [[sx, sy, 0.3 * near('mirror') * (1 - sits)], [...POD.other, 0.3 * near('swap') + 0.5 * up]] as const) { if (inked || much < 0.02) continue; g.save(); g.globalCompositeOperation = 'lighter'; const glow = g.createRadialGradient(x, y, 0, x, y, 190); glow.addColorStop(0, `rgba(255,226,170,${much.toFixed(3)})`); glow.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = glow; g.fillRect(x - 190, y - 190, 380, 380); g.restore(); }
        });
        g.globalAlpha = 1;
      },
    };
  },
};
