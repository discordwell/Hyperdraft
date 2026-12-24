// The School Ship: a long low ship of the Court lies across the page, near to us, and she looks over it from behind. Its six blinds go up one after another; in each window three children of the Court stand dark against the gold light, and all of them look up to where her hand is (asked for so, 2026-12-24).
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, dyed, type G, hung, placed, standing } from './call.ts';

/** In dots of the row of six blocks its side is made of: its size, how far it is from one to the next, and in each the window, with its upper corners off; and how large it is drawn. */
const SIDE = { w: 2358, h: 363, each: 393, window: [40, 38, 314, 268], corner: 46, k: 0.465 } as const;
/** The three children in each window: how far each stands from its middle, how high the top of the head is of that, and how each moves. */
const THEM = [[[-92, 0.8, 0.3], [4, 0.6, 1.7], [94, 0.9, 2.8]], [[-94, 0.62, 2.2], [-2, 0.88, 0.9], [92, 0.72, 3.3]], [[-90, 0.9, 1.1], [6, 0.7, 3.1], [96, 0.58, 0.5]], [[-94, 0.7, 2.6], [2, 0.92, 0.2], [92, 0.66, 1.3]], [[-92, 0.86, 0.7], [0, 0.58, 1.9], [94, 0.8, 2.5]], [[-94, 0.64, 3.4], [-2, 0.78, 2.4], [90, 0.9, 0.1]]] as const;
/** Half as high as a head is, and the dark of whoever stands before a light. */
const HEAD = 33, DARK = '#2b2130', EDGE = 'rgba(255,238,190,.85)';
/** A child of the Court against the light: head and shoulders, plain and dark, in half profile. `looks`: how far round to that side its face is, and `waves`: how far up its arm is, 0 to 1, and where that swings. (Asked for so, 2026-12-24, until they are painted.) */
function child(g: G, x: number, y: number, foot: number, looks: number, [up, swings]: readonly [number, number]): void {
  const side = looks < 0 ? -1 : 1, on = Math.abs(looks), neck = y + 2 * HEAD - 6, wide = 1.36 * HEAD, low = neck + 0.62 * HEAD;
  g.save(); g.translate(x, 0); g.scale(side, 1); const body = new Path2D(), face = new Path2D();
  // Its shoulders, down to below the sill.
  body.moveTo(-wide, foot + 30); body.lineTo(-wide, low + 14); body.quadraticCurveTo(-wide + 2, low - 4, -0.36 * HEAD, neck); body.lineTo(-0.3 * HEAD, neck - 14); body.lineTo(0.34 * HEAD, neck - 14); body.lineTo(0.4 * HEAD, neck); body.quadraticCurveTo(wide - 2, low - 4, wide, low + 14); body.lineTo(wide, foot + 30); body.closePath();
  // Its head is put back, and the face, a brow, a small nose and a chin, is up and to the side.
  face.moveTo(0.1 * HEAD, HEAD); face.bezierCurveTo(-1.02 * HEAD, 0.94 * HEAD, -1.12 * HEAD, -HEAD, 0, -HEAD); face.bezierCurveTo(0.6 * HEAD, -HEAD, 0.84 * HEAD, -0.56 * HEAD, 0.82 * HEAD, -0.18 * HEAD); face.lineTo((0.82 + 0.2 * on) * HEAD, 0.16 * HEAD); face.lineTo(0.8 * HEAD, 0.26 * HEAD); face.quadraticCurveTo(0.84 * HEAD, 0.8 * HEAD, 0.46 * HEAD, 0.94 * HEAD); face.closePath();
  const both = (does: (what: Path2D) => void): void => { does(body); g.save(); g.translate(0.1 * HEAD * on, y + HEAD); g.rotate(-0.42 * on); does(face); g.restore(); };
  // Its arm and all of it have one outline round them, so the light is laid first and the dark over that.
  const hand = { x: wide + (6 + 18 * swings) * up, y: low + 20 - 104 * up }, arm = (thick: number, colour: string): void => { if (up < 0.02) return; g.lineCap = 'round'; g.strokeStyle = colour; g.lineWidth = thick; g.stroke(limb); g.fillStyle = colour; g.beginPath(); g.arc(hand.x, hand.y - 4, 0.62 * thick, 0, 7); g.fill(); };
  const limb = new Path2D(); limb.moveTo(wide - 16, low + 34); limb.quadraticCurveTo(wide + 10, low + 16 - 30 * up, hand.x, hand.y);
  g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = EDGE; both((it) => g.stroke(it)); arm(22, EDGE); g.fillStyle = DARK; both((it) => g.fill(it)); arm(17, DARK);
  g.restore();
}
const higher = (by: number, on: number) => (box: DesignBox) => { const at = lies(box); return { ...at, x: at.x + on, y: at.y - by }; };
const opening = (g: G): void => { const [x, y, w, h] = SIDE.window, c = SIDE.corner; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + c); g.lineTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h); g.closePath(); };
export const school: Call = {
  pictures: () => ['sentence-blocks'],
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
        const plain = art('sentence-blocks'), side = dyed(plain, 'brightness(.8)'), [x, y, w, h] = SIDE.window, foot = y + h;
        g.globalAlpha = soft(0, 500, t); hung(g, at, turn, k, [SIDE.w / 2, SIDE.h / 2], () => {
          if (side.width === 0) return;
          for (let i = 0; i < THEM.length; i++) {
            const left = i * SIDE.each, lit = soft(AT.wakes[i]!, AT.wakes[i]! + 180, t), up = soft(AT.wakes[i]! + 60, AT.wakes[i]! + 420, t), more = near('wave'); g.save(); g.translate(left, 0);
            g.drawImage(near('all') > 0.5 ? plain : side, left, 0, SIDE.each, SIDE.h, 0, 0, SIDE.each, SIDE.h);
            g.save(); opening(g); g.clip(); const room = g.createLinearGradient(0, y, 0, foot); room.addColorStop(0, '#8a6428'); room.addColorStop(0.5, '#e0b25a'); room.addColorStop(1, '#fbe0a0'); g.fillStyle = '#0c0912'; g.fillRect(x, y, w, h); g.save(); g.globalAlpha *= lit; g.fillStyle = room; g.fillRect(x, y, w, h); g.restore();
            for (const [dx, high, own] of THEM[i]!) {
              const tall = high * h, stands = x + w / 2 + dx, hand = (over.x - on(left + stands, 0).x) / unit, back = waves > 0 ? soft(0, 200, waves - 60 * own) : 0;
              child(g, stands + 3 * Math.sin(now * 0.9 + own), foot - tall + (1 - up) * tall + (3 * Math.sin(now * 1.3 + 2 * own) - 7 * more * Math.abs(Math.sin(now * 4 + own))), foot, Math.max(-1, Math.min(1, hand / 260)), [back, Math.sin(waves / 95 + own)]);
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
