// Listed as Sunk: the list of the Court is a wall of stones, a ship cut into each and struck out with one gold line. She sees hers being struck out. The stone under it is left out: there stands the reward, and into that hole goes one of her own cubicles, frame and all, as the proof (asked for so, 2026-12-24).
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, hung, type Lay, placed } from './call.ts';

/** In dots of the list (`draw/court-list.py`): the stone with her on it, the line through her, and the hole under that; how large one is. */
const LIST = { picture: 'court-list', k: 0.8, w: 1179, h: 363, hers: [604, 4, 177, 145], line: [613, 771, 77], hole: [608, 189, 170, 165] } as const;
/** The five of the reward, in the hole: each the middle of its lower edge. */
const PAID = { wide: 74, high: 32, at: [[656, 349, 0], [735, 349, 4], [662, 316, 2], [731, 316, 5], [694, 283, 1]] } as const;
/** The frame of a cubicle of hers, cut out of the sheet with those that are still shut: left, top, width, height there. */
const FRAME = { picture: inked ? 'ship-doors-0' : 'bays-sperm-closed', cut: (inked ? [458, 136, 202, 178] : [5, 27, 225, 216]) as readonly [number, number, number, number], wide: 158 } as const;
/** What drifts about her when she lies as a wreck does: where in the picture, from the middle of the page over her back, how large, how fast it turns. */
const ADRIFT = [[[0, 30, 130, 100], -312, 268, 0.9, 0.2], [[134, 20, 120, 90], -142, 322, 0.8, -0.16], [[262, 16, 120, 100], 330, 300, 0.95, 0.13], [[400, 18, 125, 90], 520, 230, 0.85, -0.22], [[250, 140, 110, 80], 88, 316, 0.7, 0.1]] as const;
const seat = ({ mid: [x, y], unit }: Pick<Lay, 'mid' | 'unit'>): readonly [number, number, number, number, number] => { const k = LIST.k * unit, [l, t, w, h] = LIST.hole; return [x + (l - LIST.w / 2) * k, y + (t - LIST.h / 2) * k, w * k, h * k, 0]; };
const DESK = { mid: [1112, 206], unit: 1 } as const, PHONE = { mid: [584, 96], unit: 0.44 } as const;
export const sunk: Call = {
  pictures: () => [LIST.picture, FRAME.picture, 'splinters', ...PAID.at.map(([, , n]) => `box-${n}`)],
  desk: { ...DESK, her: lies, words: 500, answers: { claim: { at: [96, 230, 420], thing: seat(DESK) }, drift: { at: [96, 372, 350] } } },
  phone: { ...PHONE, words: 330, answers: { claim: { at: [16, 110, 214], thing: seat(PHONE) }, drift: { at: [16, 180, 214] } } },
  at({ mid, unit, now, of, rack }, t, moved) {
    const q = comes(0, AT.there, t), k = LIST.k * unit, on = placed({ x: mid.x, y: mid.y - 90 * (1 - q) * unit }, 0, k, [LIST.w / 2, LIST.h / 2]), [hx, hy, hw, hh] = LIST.hole, wide = FRAME.wide * k, high = (wide * FRAME.cut[3]) / FRAME.cut[2];
    // It comes out of her where that cubicle is, and as large as that is; in the hole it is as large as the stone was.
    const at = of(rack), from: Spot = at === null ? { x: mid.x, y: mid.y + 420 * unit } : { x: at.x, y: at.y - at.r }, into = on(hx + hw / 2, hy + hh / 2), to = { x: into.x, y: into.y - high / 2 }, has = moved?.id === 'claim' ? moved : null, paid = has === null ? 0 : soft(0, 260, has.done);
    return {
      hands: [], deeds: { claim: { takes: 'thing', from, r: 7 * unit, hangs: true, to, ms: 760, rests: 460, heavy: 110, heard: 'iron' } },
      behind(g, art, near) {
        const from0 = on(0, 0), dark = inked ? 0.93 : mix(0.1, 0.62, soft(0, AT.there, t)), list = art(LIST.picture), stone = (x: number, y: number, w: number, h: number, lit: number): void => { g.filter = `brightness(${lit.toFixed(2)})`; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(list, 0, 0, LIST.w, LIST.h); g.restore(); };
        g.save(); g.translate(from0.x, from0.y); g.scale(k, k);
        stone(0, 0, LIST.w, LIST.h, dark); const [x, y, w, h] = LIST.hers; stone(x - 14, y, w + 14, h + 28, mix(dark, inked ? 1 : 0.96, soft(AT.stands, AT.there, t)));
        // The line goes through her, and is hot where it is being cut.
        const [l, r, high_] = LIST.line, cut = soft(AT.there, 1130, t), tip = mix(l, r, cut);
        if (cut > 0) {
          g.filter = 'none'; g.lineCap = 'butt'; for (const [wide_, colour, down] of [[6, '#1a1414', 0], [3, inked ? '#b8402f' : '#e2b962', 0.6]] as const) { g.strokeStyle = colour; g.lineWidth = wide_; g.beginPath(); g.moveTo(l, high_ + down); g.lineTo(tip, high_ + down); g.stroke(); }
          if (!inked) { const hot = 1 - soft(1130, 1700, t), tail = g.createLinearGradient(tip - 90, 0, tip, 0); tail.addColorStop(0, 'rgba(255,190,90,0)'); tail.addColorStop(1, `rgba(255,232,180,${hot.toFixed(3)})`); g.globalCompositeOperation = 'lighter'; g.strokeStyle = tail; g.lineWidth = 3; g.beginPath(); g.moveTo(Math.max(l, tip - 90), high_); g.lineTo(tip, high_); g.stroke();
          const glow = g.createRadialGradient(tip, high_, 0, tip, high_, 26); glow.addColorStop(0, `rgba(255,236,190,${(0.95 * hot).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = glow; g.fillRect(tip - 26, high_ - 26, 52, 52); g.globalCompositeOperation = 'source-over'; }
        }
        g.filter = `brightness(${(mix(dark, inked ? 1 : 0.86, soft(AT.stands, AT.there, t)) * (1 + 0.3 * near('claim') + 0.25 * paid)).toFixed(2)})`; for (const [bx, by, n] of PAID.at) g.drawImage(art(`box-${n}`), bx - PAID.wide / 2, by - PAID.high, PAID.wide, PAID.high);
        g.restore();
        // As she would drift there: with what could have been hers about her.
        const wreck = Math.max(near('drift'), moved?.id === 'drift' ? 1 : 0); if (wreck > 0.01) for (const [[sx, sy, sw, sh], x_, y_, size, turns] of ADRIFT) { g.save(); g.globalAlpha = wreck; g.translate(mid.x + (x_ - 200) * unit, mid.y + (y_ + 6 * Math.sin(now * 0.6 + x_)) * unit); g.rotate(now * turns + x_); g.scale(size * unit, size * unit); const it = art('splinters'), f = Math.max(1, it.width / 532); g.drawImage(it, sx * f, sy * f, sw * f, sh * f, -sw / 2, -sh / 2, sw, sh); g.restore(); }
      },
      draw(g, art, _web, near) {
        const [sx, sy, sw, sh] = FRAME.cut, frame = (at_: Spot, w: number, lit: number, seen: number): void => { g.globalAlpha = seen; g.filter = `brightness(${lit.toFixed(2)})`; hung(g, at_, 0, w / sw, [sw / 2, 0], () => g.drawImage(art(FRAME.picture), sx, sy, sw, sh, 0, 0, sw, sh)); g.globalAlpha = 1; g.filter = 'none'; };
        const own = at === null ? wide : 2 * at.r; if (has !== null) frame(has.at, mix(own, wide, has.go), 1, 1); else if (near('claim') > 0.02) frame(from, own, 1.35, near('claim'));
      },
    };
  },
};
