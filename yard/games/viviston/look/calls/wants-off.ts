// A Seat in a Pod: whoever came aboard first stands before us, large, as they are painted, and over her hangs a pod of the city with five in it and one seat empty. They get in, and it is off to open a mirror; or one of the five gets out instead.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, hung, placed } from './call.ts';
import { MIRROR, mirror } from './mirror.ts';

/** In dots of the picture: how large one is, its middle, where the head of whoever takes the empty seat is and how large, the hatch beside that, and the head of one of the five. */
const POD = { k: 0.52, mid: [480, 420], seat: [690, 520, 62], hatch: [900, 560], other: [300, 540] } as const;
/** The mirror they are off to, far away: where it hangs, and how wide it is. */
const FAR = { at: [226, -132], wide: 112 } as const;
export const wantsOff: Call = {
  pictures: ({ first }) => ['pod', 'fire', ...MIRROR, ...(first === null ? [] : [first.picture])],
  desk: { mid: [1366, 240], unit: 1, who: { aboard: true, to: 500 }, her: (box) => ({ ...lies(box), x: 1110, y: box.size.h * 0.75, w: 960 }), words: 500, answers: { mirror: { at: [560, 232, 380], thing: [1420, 230, 200, 150, 0] }, swap: { at: [560, 366, 380], thing: [1180, 230, 190, 150, 0] } } },
  phone: { mid: [712, 122], unit: 0.44, who: { aboard: true, to: 210 }, her: (box) => ({ ...lies(box), x: 606, y: box.size.h * 0.755, w: 400 }), words: 330, answers: { mirror: { at: [230, 112, 200], thing: [736, 108, 88, 66, 0] }, swap: { at: [230, 178, 200], thing: [630, 108, 84, 66, 0] } } },
  at({ mid, unit, now, first }, t, moved) {
    const q = comes(0, AT.there, t), k = POD.k * unit, sent = moved?.id === 'mirror' ? moved.done : 0, sits = moved?.id === 'mirror' ? soft(60, 300, sent) : 0, off = (Math.max(0, sent - 520) / 700) ** 2, up = moved?.id === 'swap' ? soft(60, 420, moved.done) : 0;
    const at: Spot = { x: mid.x + (240 * (1 - q) + 380 * off) * unit, y: mid.y + (5 * Math.sin(now * 0.5) - 160 * (1 - q) - 260 * off) * unit }, turn = 0.03 * Math.sin(now * 0.31) + 0.1 * (1 - q) + 0.12 * Math.min(1, off), size = mix(1, 0.7, Math.min(1, off)), on = placed(at, turn, k * size, POD.mid as P), hatch = on(...POD.hatch), other = on(...POD.other);
    return {
      hands: [],
      deeds: { mirror: { takes: 'hand', to: { x: hatch.x, y: hatch.y + 16 * unit }, ms: 680, rests: 1300 }, swap: { takes: 'hand', to: { x: other.x, y: other.y + 60 * unit }, ms: 680, rests: 620 } },
      draw(g, art, _web, near) {
        const dark = mix(0.16, 1, soft(0, AT.there, t)), opens = Math.max(0.5 * near('mirror'), soft(700, 1100, sent)), [sx, sy, sr] = POD.seat;
        mirror(g, art, { x: mid.x + FAR.at[0] * unit, y: mid.y + FAR.at[1] * unit }, FAR.wide * unit, -0.12 + 0.03 * Math.sin(now * 0.4), opens, 0.9 * opens, dark);
        g.globalAlpha = 1 - soft(0.7, 1.2, off);
        hung(g, at, turn, k * size, POD.mid as P, () => {
          if (off > 0) { g.save(); g.translate(POD.mid[0], 2 * POD.mid[1] - 40); g.rotate(Math.PI / 2); g.drawImage(art('fire'), 0, -46, 300 * Math.min(1, 4 * off), 92); g.restore(); }
          g.filter = `brightness(${(dark * (1 + 0.1 * Math.max(near('mirror'), near('swap')))).toFixed(2)})`; g.drawImage(art('pod'), 0, 0); g.filter = 'none';
          // Whoever goes sits in the seat that was empty; pointed at, one sees them there already.
          const there = Math.max(sits, 0.55 * near('mirror') * (sent > 0 ? 0 : 1)); if (first !== null && there > 0.02) { const im = art(first.picture), wide = im.width, [hx, hy, hw] = first.head, s = (2 * sr) / (hw * wide); g.save(); g.globalAlpha *= there; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.clip(); g.drawImage(im, sx - hx * wide * s, sy - hy * wide * s, wide * s, im.height * s); g.restore(); }
          for (const [x, y, much] of [[sx, sy, 0.3 * near('mirror') * (1 - sits)], [...POD.other, 0.3 * near('swap') + 0.5 * up]] as const) { if (much < 0.02) continue; g.save(); g.globalCompositeOperation = 'lighter'; const glow = g.createRadialGradient(x, y, 0, x, y, 190); glow.addColorStop(0, `rgba(255,226,170,${much.toFixed(3)})`); glow.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = glow; g.fillRect(x - 190, y - 190, 380, 380); g.restore(); }
        });
        g.globalAlpha = 1;
      },
    };
  },
};
