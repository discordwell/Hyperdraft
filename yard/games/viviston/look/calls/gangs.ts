// Two Gangs: a Slick and a Boarder that have run into one another over her. The Boarder has gone into the back of the Slick, small people climb over from the one to the other in both directions, and nobody looks at her. Painted as one picture (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, hung, type Lay, placed, shines } from './call.ts';

/** In the dots of the picture: how large one is, its middle, and where it is torn; of each ship its middle, how long and how thick it is and which way it lies, for the pointer; and where a hand of hers has it, half as thick as it is there. */
const TWO = inked ? ({ k: 0.56, mid: [620, 420], torn: [600, 548] } as const) : ({ k: 0.66, mid: [560, 366], torn: [424, 552] } as const);
const SHIPS = inked
  ? ({ slick: { mid: [640, 538], long: 880, thick: 300, turn: -8, hold: [900, 488], half: 100 }, boarder: { mid: [716, 330], long: 560, thick: 300, turn: -60, hold: [640, 410], half: 140 } } as const)
  : ({ slick: { mid: [558, 533], long: 1180, thick: 104, turn: -19.4, hold: [186, 604], half: 44 }, boarder: { mid: [546, 226], long: 600, thick: 226, turn: -52.8, hold: [360, 404], half: 70 } } as const);
/** A number between 0 and 1 that is always the same for these. */
const some = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Where a ship is pressed on a page that is laid so. */
const seat = ({ mid: [x, y], unit }: Pick<Lay, 'mid' | 'unit'>, { mid, long, thick, turn }: (typeof SHIPS)[keyof typeof SHIPS]): readonly [number, number, number, number, number] => { const k = TWO.k * unit; return [x + (mid[0] - TWO.mid[0] - long / 2) * k, y + (mid[1] - TWO.mid[1] - thick / 2) * k, long * k, thick * k, turn]; };
const DESK = { mid: [1090, 312], unit: 1 } as const, PHONE = { mid: [566, 152], unit: 0.48 } as const;
export const gangs: Call = {
  pictures: () => ['two-gangs'],
  desk: { ...DESK, her: lies, answers: { slick: { at: [96, 238, 380], thing: seat(DESK, SHIPS.slick) }, boarder: { at: [1402, 78, 240], thing: seat(DESK, SHIPS.boarder) }, wait: { at: [96, 356, 380] } } },
  phone: { ...PHONE, answers: { slick: { at: [16, 116, 196], thing: seat(PHONE, SHIPS.slick) }, boarder: { at: [700, 44, 138], thing: seat(PHONE, SHIPS.boarder) }, wait: { at: [16, 194, 196] } } },
  at({ mid, unit, now }, t, moved) {
    // They come over her locked together, and go on tearing at one another; a ship that she holds still shakes less.
    const met = AT.there, q = comes(0, met, t), hit = rings(met, 900, t, 1.6), tears = soft(met, met + 200, t) * (1 - 0.8 * (moved?.go ?? 0)), k = TWO.k * unit, turn = 0.004 * tears * Math.sin(now * 17) + 0.03 * hit - 0.16 * (1 - q);
    const at = { x: mid.x + (300 * (1 - q) + 2 * tears * Math.sin(now * 11)) * unit, y: mid.y + (6 * hit - 90 * (1 - q)) * unit }, on = placed(at, turn, k, TWO.mid), torn = on(...(TWO.torn as P));
    const holds = ({ hold, half }: { readonly hold: P; readonly half: number }) => { const spot = on(...hold), r = half * k; return { takes: 'hand', to: { x: spot.x - 14 * unit, y: spot.y + r + 26 * unit }, on: { ...spot, r, is: 'ship', hull: 'over' }, ms: 620, rests: 520 } as const; };
    return {
      hands: [],
      deeds: { slick: holds(SHIPS.slick), boarder: holds(SHIPS.boarder) },
      draw(g, art, _web, near) {
        const dark = mix(0.14, 1, soft(0, met * 0.8, t));
        shines(g, dark * (1 + 0.18 * Math.max(near('slick'), near('boarder')))); hung(g, at, turn, k, TWO.mid, () => g.drawImage(art('two-gangs'), 0, 0)); g.filter = 'none';
        if (tears <= 0) return;
        // What flies off where they grind on one another.
        const beat = Math.floor(now * 14), part = now * 14 - beat, wide = 70 * unit;
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        const glow = g.createRadialGradient(torn.x, torn.y, 0, torn.x, torn.y, wide); glow.addColorStop(0, `rgba(255,226,180,${(0.4 * tears * (0.7 + 0.3 * some(beat, 9))).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = glow; g.fillRect(torn.x - wide, torn.y - wide, 2 * wide, 2 * wide);
        for (let i = 0; i < 9; i++) { const way = Math.PI * (0.15 + 1.1 * some(beat, i)), far = (18 + 80 * some(i, beat + 3) * (0.4 + part)) * unit, long = (6 + 14 * some(beat + 5, i)) * unit, [c, s] = [Math.cos(way), Math.sin(way)]; g.strokeStyle = `rgba(255,${200 + Math.round(50 * some(i, beat))},170,${(0.9 * tears * (1 - 0.6 * part)).toFixed(3)})`; g.lineWidth = Math.max(1, 1.7 * unit); g.beginPath(); g.moveTo(torn.x + c * far, torn.y + s * far); g.lineTo(torn.x + c * (far + long), torn.y + s * (far + long)); g.stroke(); }
        g.restore();
      },
    };
  },
};
