// Two Gangs: a Slick and a Boarder that have run into one another over her. The Boarder's cutters have shut round the Slick's hull, and neither lets go. Her hand holds one of the two still for the other.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, hung, placed } from './call.ts';

/** In the dots of each: how large one is, its middle or its mouth, how it is turned, where a hand of hers has it, half as thick as it is there. `bitten`: here the cutters are round the Slick. */
const SLICK = { k: 0.8, mid: [501, 36], turn: 0.16, hold: [180, 40], thick: 30, bitten: [330, 36] } as const, BOARDER = { k: 0.62, mouth: [104, 106], turn: -0.42, hold: [470, 118], thick: 104 } as const;
/** A number between 0 and 1 that is always the same for these. */
const some = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
export const gangs: Call = {
  pictures: () => ['slick', 'boarder-strikes'],
  desk: { mid: [1160, 312], unit: 1, her: lies, answers: { slick: { at: [96, 238, 380], thing: [752, 226, 250, 74, 9.2] }, boarder: { at: [1402, 78, 240], thing: [1070, 128, 330, 142, -24] }, wait: { at: [96, 356, 380] } } },
  phone: { mid: [590, 136], unit: 0.44, answers: { slick: { at: [16, 116, 196], thing: [410, 96, 112, 34, 9.2] }, boarder: { at: [700, 44, 138], thing: [550, 56, 146, 62, -24] }, wait: { at: [16, 184, 196] } } },
  at({ mid, unit, now }, t, moved) {
    // They come from two sides, meet over her, and go on tearing at one another.
    const met = AT.there, q = comes(0, met, t), hit = rings(met, 900, t, 1.6), held = moved === null ? 0 : moved.go, tears = soft(met, met + 200, t) * (1 - 0.8 * held), shakes = 0.012 * tears * Math.sin(now * 17) + 0.05 * hit, slip = 3 * tears * Math.sin(now * 11) * unit;
    const slick = { x: mid.x - 420 * (1 - q) * unit + slip, y: mid.y - 60 * (1 - q) * unit + 8 * hit * unit }, onSlick = placed(slick, SLICK.turn + shakes, SLICK.k * unit, SLICK.mid as P), bite = onSlick(...SLICK.bitten), mouth = { x: bite.x + 520 * (1 - q) * unit, y: bite.y - 260 * (1 - q) * unit }, onBoarder = placed(mouth, BOARDER.turn - 0.7 * shakes, BOARDER.k * unit, BOARDER.mouth as P);
    const holds = (at: { readonly x: number; readonly y: number }, r: number) => ({ takes: 'hand', to: { x: at.x - 6 * unit, y: at.y + r + 28 * unit }, on: { ...at, r, is: 'ship', hull: 'over' }, ms: 620, rests: 520 }) as const;
    return {
      hands: [],
      deeds: { slick: holds(onSlick(...SLICK.hold), SLICK.thick * SLICK.k * unit), boarder: holds(onBoarder(...BOARDER.hold), BOARDER.thick * BOARDER.k * unit) },
      draw(g, art, _web, near) {
        const dark = mix(0.14, 1, soft(0, met * 0.8, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`;
        g.filter = shines(0.25 * near('slick')); hung(g, slick, SLICK.turn + shakes, SLICK.k * unit, SLICK.mid as P, () => g.drawImage(art('slick'), 0, 0));
        g.filter = shines(0.25 * near('boarder')); hung(g, mouth, BOARDER.turn - 0.7 * shakes, BOARDER.k * unit, BOARDER.mouth as P, () => g.drawImage(art('boarder-strikes'), 0, 0)); g.filter = 'none';
        if (tears <= 0) return;
        // What flies off where they grind on one another, the only light there is.
        const beat = Math.floor(now * 14), part = now * 14 - beat;
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        const glow = g.createRadialGradient(bite.x, bite.y, 0, bite.x, bite.y, 90 * unit); glow.addColorStop(0, `rgba(255,226,180,${(0.5 * tears * (0.7 + 0.3 * some(beat, 9))).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = glow; g.fillRect(bite.x - 90 * unit, bite.y - 90 * unit, 180 * unit, 180 * unit);
        for (let i = 0; i < 12; i++) { const way = Math.PI * (0.15 + 1.3 * some(beat, i)), far = (26 + 100 * some(i, beat + 3) * (0.4 + part)) * unit, long = (8 + 20 * some(beat + 5, i)) * unit, [c, s] = [Math.cos(way), Math.sin(way)]; g.strokeStyle = `rgba(255,${200 + Math.round(50 * some(i, beat))},170,${(0.9 * tears * (1 - 0.6 * part)).toFixed(3)})`; g.lineWidth = Math.max(1, 1.9 * unit); g.beginPath(); g.moveTo(bite.x + c * far, bite.y + s * far); g.lineTo(bite.x + c * (far + long), bite.y + s * (far + long)); g.stroke(); }
        g.restore();
      },
    };
  },
};
