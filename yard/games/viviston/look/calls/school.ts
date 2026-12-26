// The School Ship: a long low ship of the Court lies across the page, near to us, and she looks over it from behind. Its six blinds go up one after another; in each window two or three children of the Court stand dark against the gold light, and all of them look up to where her hand is (asked for so, 2026-12-24).
import { inked } from '../dress.ts';
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, dyed, type G, hung, placed, standing } from './call.ts';

/** In dots of the row of six blocks its side is made of: its size, how far it is from one to the next, and in each the window, with its upper corners off; and how large it is drawn. */
const SIDE = { w: 2358, h: 363, each: 393, window: [40, 38, 314, 268], corner: 46, k: 0.465 } as const;
/** In dots of their picture: the three children, each from where to where across, and the raised hand, with where its wrist is; all of them stand on its lower edge. */
const PAINTED = { h: 370, who: [[4, 258], [266, 267], [537, 295]], hand: [836, 108], wrist: [44, 330] } as const;
/** Who stands in each window, the ones behind first: which of the three, how far from its middle, how large, and how each moves. */
const THEM = [[[1, -76, 0.7, 0.3], [0, 78, 0.62, 1.7]], [[2, -78, 0.66, 2.2], [0, 82, 0.7, 0.9], [1, 2, 0.5, 3.3]], [[0, -88, 0.6, 1.1], [2, 84, 0.54, 3.1], [1, -4, 0.7, 0.5]], [[2, -72, 0.7, 2.6], [1, 80, 0.6, 1.3]], [[0, -84, 0.68, 0.7], [1, 82, 0.58, 1.9], [2, 0, 0.5, 2.5]], [[1, -80, 0.56, 3.4], [0, 72, 0.72, 0.1]]] as const;
/** The hands they wave with, on the glass, each where it covers no face: how far from the middle, how high, and how it moves. Two are up before she has waved. */
const HANDS = [[[18, 0, 0.3], [134, 34, 1.7]], [[74, 0, 3.3], [-130, 52, 2.2]], [[92, 0, 0.5, true], [-134, 44, 1.1]], [[16, 0, 2.6], [136, 60, 1.3]], [[-72, 0, 2.5], [134, 56, 1.9]], [[-128, 14, 3.4, true], [-8, 0, 0.1]]] as const;
/** How dark they are, who stand before a light, and in dots of the row: over which of it her hand is, to where they all look. */
const DARK = /* drawn in ink they are pale already, and stand before the window as they are */ inked ? 'brightness(1)' : 'brightness(.78) contrast(1.12)', UNDER = 1308;
const higher = (by: number, on: number) => (box: DesignBox) => { const at = lies(box); return { ...at, x: at.x + on, y: at.y - by }; };
const opening = (g: G): void => { const [x, y, w, h] = SIDE.window, c = SIDE.corner; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + c); g.lineTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h); g.closePath(); };
export const school: Call = {
  pictures: () => ['sentence-blocks', 'court-child'],
  desk: { mid: [1102, 708], unit: 1, her: higher(104, 44), words: 660, answers: { wave: { at: [96, 226, 360], thing: [840, 640, 500, 140, 0] }, all: { at: [96, 560, 360], thing: [560, 640, 130, 150, 0] } } },
  phone: { mid: [566, 300], unit: 0.44, her: (box) => { const at = standing(box); return { ...at, x: at.x + 34, y: at.y - 92 }; }, words: 380, answers: { wave: { at: [16, 114, 200], thing: [450, 268, 230, 62, 0] }, all: { at: [16, 222, 200], thing: [326, 266, 60, 66, 0] } } },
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
        const plain = art('sentence-blocks'), side = inked ? plain : dyed(plain, 'brightness(.8)'), them = inked ? art('court-child') : dyed(art('court-child'), DARK), [x, y, w, h] = SIDE.window, foot = y + h;
        g.globalAlpha = soft(0, 500, t); hung(g, at, turn, k, [SIDE.w / 2, SIDE.h / 2], () => {
          if (side.width === 0 || them.width === 0) return;
          for (let i = 0; i < THEM.length; i++) {
            const left = i * SIDE.each, lit = soft(AT.wakes[i]!, AT.wakes[i]! + 180, t), rises = soft(AT.wakes[i]! + 60, AT.wakes[i]! + 420, t), more = near('wave'); g.save(); g.translate(left, 0);
            g.drawImage(near('all') > 0.5 ? plain : side, left, 0, SIDE.each, SIDE.h, 0, 0, SIDE.each, SIDE.h);
            g.save(); opening(g); g.clip(); const room = g.createLinearGradient(0, y, 0, foot); room.addColorStop(0, '#8a6428'); room.addColorStop(0.5, '#e0b25a'); room.addColorStop(1, '#fbe0a0'); g.fillStyle = inked ? '#66758c' : '#0c0912'; g.fillRect(x, y, w, h); g.save(); g.globalAlpha *= lit; g.fillStyle = inked ? '#f3d488' : room; g.fillRect(x, y, w, h); g.restore();
            for (const [who, dx, large, own] of THEM[i]!) {
              const [from, wide] = PAINTED.who[who], stands = x + w / 2 + dx;
              g.save(); g.translate(stands + 3 * Math.sin(now * 0.9 + own), foot + 12 + (1 - rises) * PAINTED.h * large + 3 * Math.sin(now * 1.3 + 2 * own) - 7 * more * Math.abs(Math.sin(now * 4 + own))); g.scale(left + stands < UNDER ? -large : large, large); g.drawImage(them, from, 0, wide, PAINTED.h, -wide / 2, -PAINTED.h, wide, PAINTED.h); g.restore();
            }
            for (const [dx, high, own, always] of HANDS[i]!) {
              const [from, wide] = PAINTED.hand, [wx, wy] = PAINTED.wrist, back = waves > 0 ? soft(0, 200, waves - 60 * own) : 0, up = always === true ? rises : back; if (up < 0.01) continue;
              g.save(); g.translate(x + w / 2 + dx, foot - high + (1 - up) * (130 + high)); g.scale(dx > 0 ? -0.64 : 0.64, 0.64); g.translate(0, wy - PAINTED.h); g.rotate(0.3 * back * Math.sin(waves / 95 + own)); g.drawImage(them, from, 0, wide, PAINTED.h, -wx, -wy, wide, PAINTED.h);
              // Its sleeve goes on down to below the sill.
              g.drawImage(them, from, PAINTED.h - 8, wide, 4, -wx, PAINTED.h - 8 - wy, wide, 130); g.restore();
            }
            g.restore();
            g.strokeStyle = inked ? '#2b2630' : `rgba(255,220,150,${(0.12 + 0.75 * lit).toFixed(2)})`; g.lineWidth = 4; opening(g); g.stroke();
            if (!inked && lit > 0.01) { g.globalCompositeOperation = 'lighter'; const glow = g.createLinearGradient(0, y, 0, y - 150); glow.addColorStop(0, `rgba(255,206,120,${(0.2 * lit).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = glow; g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + w - 20, y); g.lineTo(x + w + 26, y - 150); g.lineTo(x - 26, y - 150); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'; }
            g.restore();
          }
          // One hairline goes round all of it (WORLD.md).
          g.strokeStyle = 'rgba(14,10,18,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 26); g.lineTo(SIDE.w, 26); g.stroke();
        });
      },
    };
  },
};
