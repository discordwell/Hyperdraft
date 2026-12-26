// A Pilot from Viviston: she lies among wrecks that are near to us and black, and holds up all her arms to somebody far off, a very small boat at the edge of the page. One hand of hers stirs, and he starts back. When every arm is folded he comes nearer; or a wreck is pushed aside, and there is the way (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { clamp, comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { bowed, type Call, type Doing, dyed, hung } from './call.ts';

/** In dots of his boat, that is seen the other way round: its size, its round window; and how large it is. */
const BOAT = { mid: [200, 105], window: [170, 105], k: 0.28 } as const;
/** The wrecks: in dots of the broken ship, that is one of them, and of the torn pieces; how near each is to us, from the middle of the one that is pushed aside. */
const NEAR = inked ? ({ w: 1185, h: 470, k: 0.56, turn: -0.42 } as const) : ({ w: 1185, h: 242, k: 0.86, turn: -0.62 } as const);
/** How high each arm is stretched, from the one by her tail on, and how far to his side. */
const UP = [[46, 268], [30, 322], [58, 286], [34, 338], [84, 296]] as const;
export const pilot: Call = {
  pictures: () => ['pod-wilf', 'corvette-broken', 'torn'],
  desk: { mid: [1452, 166], side: [1500, 640], unit: 1, her: (box) => ({ ...lies(box), y: lies(box).y + 26 }), words: 500, answers: { fold: { at: [96, 222, 372], thing: [1386, 120, 132, 92, 0] }, shout: { at: [96, 416, 372], thing: [1330, 560, 240, 170, 0] } } },
  phone: { mid: [748, 88], side: [736, 294], unit: 0.44, words: 350, answers: { fold: { at: [16, 114, 200], thing: [716, 66, 66, 44, 0] }, shout: { at: [16, 220, 200], thing: [664, 258, 110, 76, 0] } } },
  at({ mid, side, unit, now, of }, t, moved) {
    const folds = moved?.id === 'fold' ? moved : null, all = folds === null ? 0 : Math.max(folds.came, folds.done > 0 ? 1 : 0), pushed = moved?.id === 'shout' ? moved : null, trusts = folds !== null && folds.done > 0 ? soft(60, 900, folds.done) : 0;
    const stirs = soft(AT.stirs, AT.stirs + 130, t) * (1 - soft(AT.keeps, AT.keeps + 300, t)), shies = soft(AT.shies, AT.shies + 170, t) - 0.35 * soft(AT.keeps, AT.keeps + 500, t), far = mix(1, 1.55, trusts);
    const boat = { x: mid.x + (-190 * (1 - soft(0, 560, t)) - 60 * (1 - shies) - 190 * trusts + 4 * Math.sin(now * 0.8)) * unit, y: mid.y + (22 * (1 - shies) + 62 * trusts + 5 * Math.sin(now * 1.1)) * unit }, tilt = 0.16 * rings(AT.shies, 700, t, 1.5) + 0.04 * Math.sin(now * 0.9);
    const wreck = pushed?.at ?? side;
    const hands = UP.map(([over, high], i): Doing => ({ near: of(`arm:${i}/5`)?.x ?? side.x - (1000 - 175 * i) * unit, does: (own, rest) => {
      const go = soft(40 * i, 460 + 40 * i, t), back = clamp(1.7 * all - 0.17 * (UP.length - 1 - i)), last = i === UP.length - 1 ? stirs : 0, up = { x: rest.root.x + (over + 5 * Math.sin(now * 0.8 + i * 1.9) + 46 * last) * unit, y: rest.root.y - (high + 4 * Math.sin(now * 0.9 + i) + 20 * last) * unit };
      // All of them are up, so the one nearest to the wreck lets go of the sky and does it.
      if (pushed !== null && i === UP.length - 1) { const has = pushed.came > 0.96, on = { x: pushed.at.x - 60 * unit, y: pushed.at.y - 40 * unit }; return { ...own, palm: bowed(up, on, pushed.came, 40 * unit), spread: has ? 0.2 : 0.7, on: has ? { ...on, r: 60 * unit, is: 'thing', hull: 'over' } : null, lit: 1 }; }
      return { ...own, palm: bowed(rest.palm, up, go * (1 - back * back * (3 - 2 * back)), 0), spread: 0.7 * go * (1 - back), lit: go > 0.02 && back < 0.9 ? 1 : 0 };
    } }));
    return {
      hands,
      deeds: {
        fold: { takes: 'hand', by: 0, to: { x: side.x - 900 * unit, y: side.y - 200 * unit }, ms: 900, rests: 1000 },
        shout: { takes: 'thing', by: UP.length - 1, from: side, r: 0.5 * NEAR.h * NEAR.k * unit * 0.8, to: { x: side.x + 150 * unit, y: side.y + 120 * unit }, ms: 900, rests: 500, heavy: 260, heard: 'iron' },
      },
      behind(g, art, near) {
        const seen = soft(0, 700, t), torn = inked ? art('torn') : dyed(art('torn'), 'brightness(.34)'); g.globalAlpha = seen;
        // Wrecks far off, no more than their outline against the dark.
        ([[1020, 96, 0.5, 0.5, 0, 0], [1196, 250, -0.4, 0.34, 300, 0], [700, 118, 1.9, 0.4, 0, 170]] as const).forEach(([x, y, turn, k, sx, sy], i) => hung(g, { x: side.x + (x - 1500 + 6 * Math.sin(now * 0.13 + i)) * unit, y: mid.y + (y - 166) * unit }, turn + 0.02 * Math.sin(now * 0.11 + i), k * unit, [130, 80], () => g.drawImage(torn, sx, sy, 270, 160, 0, 0, 270, 160)));
        const his = inked ? art('pod-wilf') : dyed(art('pod-wilf'), 'sepia(1) hue-rotate(292deg) saturate(1.5) brightness(.94)'), k = BOAT.k * unit * far; hung(g, boat, tilt, k, BOAT.mid as P, () => {
          g.save(); g.translate(2 * BOAT.mid[0], 0); g.scale(-1, 1); g.drawImage(his, 0, 0, 400, his.width > 0 ? (400 * his.height) / his.width : 210); g.restore();
          if (inked) return;
          const [x, y] = BOAT.window, light = g.createRadialGradient(x, y, 0, x, y, 210); light.addColorStop(0, `rgba(255,236,196,${((0.7 + 0.3 * near('fold')) * seen).toFixed(2)})`); light.addColorStop(0.24, `rgba(255,206,150,${(0.4 + 0.3 * near('fold')).toFixed(2)})`); light.addColorStop(1, 'rgba(255,170,150,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = light; g.beginPath(); g.arc(x, y, 210, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
        });
        g.globalAlpha = 1;
      },
      draw(g, art, _web, near) {
        const seen = soft(0, 500, t), ship = art('corvette-broken'), [edge, side_] = inked ? [ship, ship] : [dyed(ship, 'brightness(.72)'), dyed(ship, 'brightness(.16)')], slides = 60 * (1 - comes(0, 900, t)); g.globalAlpha = seen;
        // These are before her, so near that no light falls on the side we see: only their upper edge has some.
        for (const [at, turn, k, more] of [[{ x: wreck.x + slides * unit, y: wreck.y }, NEAR.turn + 0.3 * (pushed?.go ?? 0), NEAR.k, near('shout')], [{ x: side.x - (1310 + slides) * unit, y: side.y + 176 * unit }, 0.36, inked ? 0.44 : 0.7, 0]] as const) {
          if (!inked) hung(g, { x: at.x, y: at.y - 3 * unit }, turn, k * unit, [NEAR.w / 2, NEAR.h / 2], () => g.drawImage(edge, 0, 0)); hung(g, at, turn, k * unit, [NEAR.w / 2, NEAR.h / 2], () => { g.drawImage(side_, 0, 0); if (!inked && more > 0.01) { g.globalAlpha = seen * 0.2 * more; g.drawImage(ship, 0, 0); g.globalAlpha = seen; } });
        }
        g.globalAlpha = 1;
      },
    };
  },
};
