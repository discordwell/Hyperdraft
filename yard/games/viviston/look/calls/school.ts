// The School Ship: a long low ship of the Court lies across the page, near to us, and she looks over it from behind. Its six blinds go up one after another; in each window two or three children of the Court stand in the gold light, and all of them lean to where her hand is (asked for so, 2026-12-24).
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, dyed, type G, hung, placed, standing } from './call.ts';

/** In dots of the row of six blocks its side is made of: its size, how far it is from one to the next, and in each the window, with its upper corners off; and how large it is drawn. */
const SIDE = { w: 2358, h: 363, each: 393, window: [40, 38, 314, 268], corner: 46, k: 0.465 } as const;
/** The children in each window, two or three: how far each stands from its middle, how tall it is of that, and how it moves. */
const THEM = [[[-66, 0.98, 0.3], [62, 0.78, 1.7]], [[-54, 0.74, 2.2], [52, 1, 0.9]], [[-90, 0.86, 1.1], [0, 0.7, 3.1], [88, 0.96, 0.5]], [[-60, 1, 2.6], [56, 0.8, 0.2]], [[-70, 0.72, 0.7], [44, 0.96, 1.9]], [[-88, 0.9, 3.4], [2, 1, 2.4], [86, 0.76, 0.1]]] as const;
/** In dots of the picture of one of the Court. */
const CHILD = { w: 253, h: 620 } as const;
const higher = (by: number, on: number) => (box: DesignBox) => { const at = lies(box); return { ...at, x: at.x + on, y: at.y - by }; };
const opening = (g: G): void => { const [x, y, w, h] = SIDE.window, c = SIDE.corner; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + c); g.lineTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h); g.closePath(); };
export const school: Call = {
  pictures: () => ['sentence-blocks', 'court-ribbon'],
  desk: { mid: [1102, 708], unit: 1, her: higher(104, 44), words: 660, answers: { wave: { at: [96, 226, 360], thing: [840, 640, 500, 140, 0] }, all: { at: [96, 560, 360], thing: [560, 640, 130, 150, 0] } } },
  phone: { mid: [566, 312], unit: 0.44, her: (box) => { const at = standing(box); return { ...at, x: at.x + 34, y: at.y - 82 }; }, words: 380, answers: { wave: { at: [16, 104, 190], thing: [450, 280, 230, 62, 0] }, all: { at: [16, 214, 200], thing: [326, 278, 60, 66, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const q = comes(0, AT.wakes[0], t), k = SIDE.k * unit, pushed = moved?.id === 'all' ? soft(0, 700, moved.done) : 0, at = { x: mid.x + (-160 * (1 - q) + 130 * pushed) * unit, y: mid.y + (50 * (1 - q) + 4 * Math.sin(now * 0.24)) * unit }, turn = -0.012 + 0.006 * Math.sin(now * 0.17), on = placed(at, turn, k, [SIDE.w / 2, SIDE.h / 2]);
    const waves = moved?.id === 'wave' && moved.done > 0 ? moved.done : 0, end = on(14, SIDE.h * 0.46), over = { x: mid.x + 60 * unit, y: mid.y - 176 * unit }, sways = waves > 0 ? Math.sin(waves / 105) : 0;
    return {
      hands: [{ near: mid.x - 60 * unit, does: (own, rest) => { const go = soft(160, 760, t), wave = moved?.id === 'wave' ? 1 : 0; return { ...own, size: own.size * mix(1, 1.15, go), palm: bowed(rest.palm, { x: over.x + (5 * Math.sin(now * 0.7) * (1 - wave) + 54 * sways) * unit, y: over.y - 34 * wave * unit }, go, 20 * unit), spread: 0.9 * go, lit: go > 0.02 ? 1 : 0 }; } }],
      deeds: {
        wave: { takes: 'hand', by: 0, to: { x: over.x + 54 * sways * unit, y: over.y - 34 * unit }, ms: 300, rests: 1300 },
        all: { takes: 'hand', to: { x: end.x - 14 * unit, y: end.y }, ms: 760, rests: 860 },
      },
      draw(g, art, _web, near) {
        const plain = art('sentence-blocks'), /* the light is behind them */ child = dyed(art('court-ribbon'), 'grayscale(.35) brightness(.7)'), side = dyed(plain, 'brightness(.8)'), [x, y, w, h] = SIDE.window, foot = y + h;
        g.globalAlpha = soft(0, 500, t); hung(g, at, turn, k, [SIDE.w / 2, SIDE.h / 2], () => {
          if (side.width === 0) return;
          for (let i = 0; i < THEM.length; i++) {
            const left = i * SIDE.each, lit = soft(AT.wakes[i]!, AT.wakes[i]! + 180, t), up = soft(AT.wakes[i]! + 60, AT.wakes[i]! + 420, t), more = near('wave'); g.save(); g.translate(left, 0);
            g.drawImage(near('all') > 0.5 ? plain : side, left, 0, SIDE.each, SIDE.h, 0, 0, SIDE.each, SIDE.h);
            g.save(); opening(g); g.clip(); const room = g.createLinearGradient(0, y, 0, foot); room.addColorStop(0, '#8a6428'); room.addColorStop(0.5, '#e0b25a'); room.addColorStop(1, '#fbe0a0'); g.fillStyle = '#0c0912'; g.fillRect(x, y, w, h); g.save(); g.globalAlpha *= lit; g.fillStyle = room; g.fillRect(x, y, w, h); g.restore();
            // Whoever is small stands on something, and still sees less.
            for (const [dx, tall, own] of THEM[i]!) {
              const long = tall * h, stands = x + w / 2 + dx, hand = (over.x - on(left + stands, 0).x) / unit, leans = Math.max(-0.22, Math.min(0.22, hand / 1500)) * up + 0.03 * Math.sin(now * 0.9 + own) + (waves > 0 ? 0.24 * Math.sin(waves / 105 + own * 0.35) : 0) + 0.05 * more * Math.sin(now * 5 + own);
              const wide = (1.1 * long * CHILD.w) / CHILD.h; g.save(); g.translate(stands, foot + 2 + (1 - up) * long); g.rotate(leans); g.drawImage(child, -wide / 2, -long, wide, long); g.restore();
            }
            g.restore();
            g.strokeStyle = `rgba(255,220,150,${(0.12 + 0.75 * lit).toFixed(2)})`; g.lineWidth = 4; opening(g); g.stroke();
            if (lit > 0.01) { g.globalCompositeOperation = 'lighter'; const glow = g.createLinearGradient(0, y, 0, y - 150); glow.addColorStop(0, `rgba(255,206,120,${(0.2 * lit).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = glow; g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + w - 20, y); g.lineTo(x + w + 26, y - 150); g.lineTo(x - 26, y - 150); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'; }
            g.restore();
          }
          // One hairline goes round all of it (WORLD.md).
          g.strokeStyle = 'rgba(14,10,18,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 26); g.lineTo(SIDE.w, 26); g.stroke();
        });
      },
    };
  },
};
