// A Bet: a Raider pulls with all it has, and one hand of hers has it by the bow. The hand that is chosen stays there; or she sets down a container for them, and they have won.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, hung, placed } from './call.ts';

/** In dots of the ship: its middle, where a hand has its bow, half as thick as it is there, where a container is set down on it, and its two engines. */
const RAIDER = { k: 0.7, mid: [594, 112], hold: [236, 120], thick: 46, deck: [640, 52], fires: [[1168, 80], [1168, 125]], high: 60, turn: 0.07 } as const;
export const bet: Call = {
  pictures: () => ['ship-1', 'beak-1', 'jaw-1', 'fire'],
  desk: { mid: [1080, 262], unit: 1, her: lies, answers: { hold: { at: [96, 250, 400], thing: [668, 176, 230, 96, 4] }, lose: { at: [96, 396, 400], thing: [960, 176, 380, 120, 4] } } },
  phone: { mid: [560, 118], unit: 0.44, answers: { hold: { at: [16, 126, 210], thing: [376, 82, 104, 44, 4] }, lose: { at: [16, 200, 210], thing: [500, 80, 170, 54, 4] } } },
  at({ mid, unit, now }, t, moved) {
    // It comes past her, is caught, and pulls: her hand gives a little, and has it again. When the bet is lost it goes off with what it has won.
    const q = comes(0, AT.there, t), caught = soft(AT.there - 120, AT.there + 160, t), strains = caught * (1 - (moved?.id === 'lose' ? moved.go : 0)), k = RAIDER.k * unit;
    const x = -9 * strains * (0.5 + 0.5 * Math.sin(now * 1.7)) - 14 * rings(AT.there, 700, t, 1.4) + 520 * (1 - q), at = { x: mid.x + (x + 1.6 * strains * Math.sin(now * 31)) * unit, y: mid.y + (1.6 * strains * Math.sin(now * 27 + 1) - 40 * (1 - q)) * unit }, turn = RAIDER.turn + 0.008 * strains * Math.sin(now * 2.3), middle: P = [...RAIDER.mid];
    const on = placed(at, turn, k, middle), hold = on(...RAIDER.hold), thick = RAIDER.thick * k;
    return {
      hands: [{ near: hold.x - 120 * unit, does: (own, rest) => {
        const go = soft(AT.there - 420, AT.there, t), size = own.size * mix(1, 1.4, go), there = { x: hold.x - 6 * unit, y: hold.y + thick + 0.5 * size };
        return { ...own, size, palm: bowed(rest.palm, there, go, 30 * unit), on: go > 0.94 ? { ...hold, r: thick, is: 'ship', hull: 'over' } : null, lit: go > 0.02 ? 1 : 0, tremble: 0.35 * strains };
      } }],
      deeds: { hold: { takes: 'hand', to: { x: hold.x - 6 * unit, y: hold.y + thick + 28 * unit }, on: { ...hold, r: thick, is: 'ship', hull: 'over' }, by: 0, ms: 260, rests: 420 }, lose: { takes: 'box', to: on(...RAIDER.deck), turn, wide: 116 * unit, bare: true, ms: 520, rests: 480 } },
      draw(g, art, _web, near) {
        const dark = mix(0.14, 1, soft(0, AT.there * 0.8, t)), more = 0.2 * Math.max(near('hold'), near('lose'));
        hung(g, at, turn, k, middle, () => {
          // All its engines burn, and get it nowhere.
          const fire = art('fire');
          RAIDER.fires.forEach(([fx, fy], i) => {
            const burns = q * (1 + 0.12 * Math.sin(now * 23 + 2 * i) + 0.08 * Math.sin(now * 41 + i)), long = 250 * burns, high = RAIDER.high * (0.9 + 0.12 * burns);
            const way = g.createLinearGradient(fx, 0, fx + 1.7 * long, 0); way.addColorStop(0, `rgba(255,150,86,${(0.5 * q).toFixed(3)})`); way.addColorStop(1, 'rgba(140,60,130,0)'); g.fillStyle = way; g.beginPath(); g.moveTo(fx, fy - high * 0.42); g.lineTo(fx + 1.7 * long, fy); g.lineTo(fx, fy + high * 0.42); g.closePath(); g.fill();
            g.drawImage(fire, fx - 6, fy - high / 2, long, high);
          });
          g.filter = `brightness(${(dark * (1 + more)).toFixed(2)})`; for (const name of ['ship-1', 'beak-1', 'jaw-1']) g.drawImage(art(name), 0, 0); g.filter = 'none';
        });
      },
    };
  },
};
