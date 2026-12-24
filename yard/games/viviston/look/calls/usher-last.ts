// The Officer Deserts: his little boat alone in the wide dark, and the heat of him goes up from it as steam. Far off lies Viviston under six mirrors that have gone slack. The boat is drawn home; or an arm takes it by its ring and goes with it, and the mirrors open.
import type { Spot } from '../../client/fight/arms-types.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, hung, placed } from './call.ts';
import { mirror } from './mirror.ts';

/** In dots of his boat: how large one is, its middle, its ring, its hatch, and half as thick as it is. */
const BOAT = { k: 0.74, mid: [130, 113], ring: [278, 112], hatch: [92, 6], thick: 108 } as const;
/** The city far off, so wide; and six mirrors over it, from its middle, half as wide as each is. */
const CITY = { wide: 560, high: 1024 / 1536, down: 150 } as const, MIRRORS = [[-206, -22, 17], [-134, -78, 21], [-44, -112, 18], [52, -104, 22], [138, -66, 18], [204, -10, 20]] as const;
/** A number between 0 and 1 that is always the same for this one. */
const some = (n: number): number => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
export const usherLast: Call = {
  pictures: () => ['usher-boat', 'city-far'],
  hears: [{ at: 420, say: () => sound.winds({ gain: -9 }) }],
  desk: { mid: [790, 372], side: [1390, 470], unit: 1, her: (box) => ({ ...lies(box), x: 470, y: box.size.h * 0.732, w: 780 }), words: 560, answers: { door: { at: [62, 252, 380], thing: [690, 286, 210, 172, 0] }, row: { at: [1130, 128, 400], thing: [904, 330, 46, 76, 0] } } },
  phone: { mid: [398, 184], side: [716, 236], unit: 0.44, her: (box) => ({ ...lies(box), x: 236, y: box.size.h * 0.75, w: 370 }), words: 440, answers: { door: { at: [14, 112, 220], thing: [354, 146, 92, 76, 0] }, row: { at: [590, 52, 236], thing: [448, 166, 22, 34, 0] } } },
  at({ mid, side, unit, now }, t, moved) {
    const home = moved?.id === 'door' ? moved : null, goes = moved?.id === 'row' ? moved.done : 0, q = comes(0, 1300, t), k = BOAT.k * unit, middle: P = [...BOAT.mid], pulled = goes === 0 ? 0 : 46 * soft(60, 760, goes);
    const way: Spot = { x: mid.x + (-190 * (1 - q) + pulled) * unit, y: mid.y + (30 * (1 - q) + 5 * Math.sin(now * 0.4) + 0.3 * pulled) * unit }, at = home?.at ?? way, turn = 0.05 * Math.sin(now * 0.27) - 0.06, on = placed(at, turn, k, middle), ring = placed(way, turn, k, middle)(...BOAT.ring);
    return {
      hands: [],
      deeds: {
        door: { takes: 'thing', from: way, r: 0.86 * BOAT.thick * k, to: { x: way.x - 150 * unit, y: way.y + 128 * unit }, ms: 820, rests: 360, heavy: 140, heard: 'line' },
        row: { takes: 'hand', to: { x: ring.x + 4 * unit, y: ring.y + 34 * unit }, on: { x: ring.x, y: ring.y, r: 11 * unit, is: 'thing', hull: 'over' }, ms: 640, rests: 980 },
      },
      draw(g, art, _web, near) {
        const dark = mix(0.1, 1, soft(0, 700, t)), open = Math.max(near('row') * 0.55, 0), wide = CITY.wide * unit;
        g.globalAlpha = dark; g.filter = `brightness(${(0.62 + 0.3 * open + 0.2 * soft(300, 900, goes)).toFixed(2)})`; g.drawImage(art('city-far'), side.x - wide / 2, side.y + (CITY.down - 0.56 * CITY.wide * CITY.high) * unit, wide, wide * CITY.high); g.filter = 'none'; g.globalAlpha = 1;
        MIRRORS.forEach(([x, y, r], i) => { const lit = Math.max(open * (0.55 + 0.12 * Math.sin(now * 1.7 + i)), goes === 0 ? 0 : soft(160 + 110 * i, 300 + 110 * i, goes)); mirror(g, { x: side.x + x * unit, y: side.y + y * unit }, r * unit, (0.2 + 0.7 * lit) * dark, lit); });
        // The steam goes up out of his hatch and is left behind.
        const from = on(...BOAT.hatch); g.save();
        for (let i = 0; i < 16; i++) {
          const age = (now * 0.13 + i / 16) % 1, n = Math.floor(now * 0.13 + i / 16) * 16 + i, r = (14 + 74 * age) * unit * (0.8 + 0.4 * some(n)), px = from.x - (110 * age ** 1.2 + 26 * age * Math.sin(now * 0.5 + 6 * some(n + 3))) * unit, py = from.y - (170 * age ** 0.8 - 20 * some(n + 5) * age) * unit, much = 0.24 * soft(0, 0.12, age) * (1 - age) ** 1.3 * dark;
          const puff = g.createRadialGradient(px, py, 0, px, py, r); puff.addColorStop(0, `rgba(236,226,240,${much.toFixed(3)})`); puff.addColorStop(0.55, `rgba(204,186,216,${(0.45 * much).toFixed(3)})`); puff.addColorStop(1, 'rgba(180,160,200,0)'); g.fillStyle = puff; g.fillRect(px - r, py - r, 2 * r, 2 * r);
        }
        g.restore();
        hung(g, at, turn, k, middle, () => {
          g.filter = `brightness(${(dark * (1.12 + 0.2 * Math.max(near('door'), 0.4 * near('row')))).toFixed(2)})`; g.drawImage(art('usher-boat'), 0, 0); g.filter = 'none';
          // His one window is the only warm light there is.
          g.globalCompositeOperation = 'lighter'; const glow = g.createRadialGradient(180, 80, 0, 180, 80, 120); glow.addColorStop(0, `rgba(255,170,60,${(0.42 * dark * (0.9 + 0.1 * Math.sin(now * 1.3))).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = glow; g.fillRect(60, -40, 240, 240); g.globalCompositeOperation = 'source-over';
        });
      },
    };
  },
};
