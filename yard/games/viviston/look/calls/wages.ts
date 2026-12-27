// Nobody Fetches the Pay: a wall of the Court, cell over cell as far as one sees, and in each the same grey container that nobody has come for. One shutter is up, and before it waits the paymaster, as tall as a cell and all alone. Five containers are drawn out of it one after another; or a weapon that hangs in one of the cells (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { clamp, comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Art, type Call, dyed, type G, hung, shines } from './call.ts';

/** On the page: how far it is from one cell to the next, how large its opening is, and how many there are to each side of the one that is open. */
const CELL = { wide: 162, high: 114, open: [136, 90], left: 1, right: 5, up: 2, down: 2 } as const;
/** In dots of the block that a cell is cut into. */
const BLOCK = { w: 393, h: 363 } as const;
/** How wide a container is in there, and from which cells the next four come, seen from the open one. */
const BOX = { wide: 122, high: 0.4365 } as const, NEXT = [[1, 0], [1, 1], [0, 1], [2, 0]] as const;
const ARMS_ = [3, 0] as const, WEAPON = { w: 587, h: 620, k: 0.155 } as const;
/** The paymaster in ink stands on a ledge before the open cell. He was a twisted ribbon in the air, and nobody saw a person in it (2026-12-27). */
function stands(g: G, him: ReturnType<Art>, { x, foot, from, to, unit, seen }: { readonly x: number; readonly foot: number; readonly from: number; readonly to: number; readonly unit: number; readonly seen: number }): void {
  const thick = 13 * unit, out = 9 * unit, tall = 206 * unit, wide = (tall * him.width) / Math.max(1, him.height); g.save(); g.lineJoin = 'round'; g.strokeStyle = '#2b2630'; g.lineWidth = Math.max(1.4, 2 * unit);
  g.fillStyle = '#fdf7ea'; g.beginPath(); g.moveTo(from, foot); g.lineTo(to, foot); g.lineTo(to - out, foot + out); g.lineTo(from, foot + out); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#cbbcd8'; g.fillRect(from, foot + out, to - out - from, thick); g.strokeRect(from, foot + out, to - out - from, thick);
  g.globalAlpha = seen; if (him.width > 0) g.drawImage(him, x - wide / 2 - 24 * (1 - seen) * unit, foot + 0.6 * out - tall, wide, tall); g.restore();
}
export const wages: Call = {
  pictures: () => ['sentence-blocks', 'box-4', 'court-ribbon', 'loose-keeper'],
  desk: { mid: [962, 236], unit: 1, her: lies, words: 620, answers: { all: { at: [96, 226, 450], thing: [894, 190, 136, 92, 0] }, table: { at: [1310, 312, 330], thing: [1380, 190, 136, 92, 0] } } },
  phone: { mid: [506, 106], unit: 0.44, words: 372, answers: { all: { at: [16, 116, 240], thing: [474, 84, 64, 44, 0] }, table: { at: [690, 138, 146], thing: [688, 84, 64, 44, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const open = soft(AT.opening, AT.open, t), out = moved?.id === 'all' ? moved : null, taken = moved?.id === 'table' ? moved : null, seat = (col: number, row: number) => ({ x: mid.x + col * CELL.wide * unit, y: mid.y + (row * CELL.high + CELL.open[1] / 2 - 6) * unit }), high = BOX.wide * BOX.high * unit, box = { x: seat(0, 0).x, y: seat(0, 0).y - high };
    const arms = { x: seat(...ARMS_).x, y: mid.y - 4 * unit }, he = { x: mid.x - 142 * unit, y: mid.y + (12 + 5 * Math.sin(now * 0.7)) * unit }, comes_ = comes(200, 1100, t);
    return {
      hands: [],
      deeds: {
        all: { takes: 'thing', from: box, r: 0.5 * high, hangs: true, to: { x: box.x + 20 * unit, y: box.y + 116 * unit }, ms: 720, rests: 1100, heavy: 110, heard: 'iron' },
        table: { takes: 'thing', from: arms, r: 38 * unit, to: { x: arms.x - 40 * unit, y: arms.y + 150 * unit }, ms: 820, rests: 420, heavy: 130, heard: 'iron' },
      },
      behind(g, art, near) {
        const side = art('sentence-blocks'), pay = art('box-4'), seen = soft(0, 800, t);
        for (let row = -CELL.up; row <= CELL.down; row++) for (let col = -CELL.left; col <= CELL.right; col++) {
          const x = mid.x + col * CELL.wide * unit, y = mid.y + row * CELL.high * unit, w = CELL.wide * unit, h = CELL.high * unit, [ow, oh] = [CELL.open[0] * unit, CELL.open[1] * unit], n = Math.abs(col * 3 + row * 5 + 30) % 12, far = Math.hypot(col * 0.62, row * 1.1), is = col === 0 && row === 0, weapon = col === ARMS_[0] && row === ARMS_[1];
          // Behind him the wall is bare, so that he is seen.
          if (inked && col === -1 && row <= 0) { g.fillStyle = '#fdf7ea'; g.fillRect(x - w / 2, y - h / 2, w + 0.7, h + 0.7); g.strokeStyle = '#2b2630'; g.lineWidth = 1.6 * unit; g.strokeRect(x - w / 2, y - h / 2, w, h); continue; }
          if (side.width > 0) g.drawImage(side, (n % 6) * BLOCK.w, n < 6 ? 0 : BLOCK.h, BLOCK.w, BLOCK.h, x - w / 2, y - h / 2, w + 0.7, h + 0.7);
          g.fillStyle = inked ? '#66758c' : '#120d18'; g.fillRect(x - ow / 2, y - oh / 2, ow, oh);
          if (is) { const room = g.createLinearGradient(0, y - oh / 2, 0, y + oh / 2); room.addColorStop(0, '#8a6428'); room.addColorStop(1, '#fbe0a0'); g.globalAlpha = open; g.fillStyle = inked ? '#f3d488' : room; g.fillRect(x - ow / 2, y - oh / 2, ow, oh); g.globalAlpha = 1; }
          const at = seat(col, row), gone = (is && out !== null) || (out !== null && NEXT.some(([c, r], i) => c === col && r === row && out.done > 110 * i));
          if (!gone && !weapon) g.drawImage(pay, at.x - (BOX.wide / 2) * unit, at.y - high, BOX.wide * unit, high);
          // The light of the open one falls on its neighbours, and farther off all is dark.
          if (inked) { g.strokeStyle = '#2b2630'; g.lineWidth = 1.6 * unit; g.strokeRect(x - ow / 2, y - oh / 2, ow, oh); }
          const dark = inked ? 0 : is ? 0.5 * (1 - open) : clamp(1 - 0.72 * Math.exp(-far * mix(1.1, 0.62, open)) - (weapon ? 0.3 : 0) + /* under the weapon stand words */ (row > 0 && col > 1 ? 1 : 0) - 0.14 * near('all') * (NEXT.some(([c, r]) => c === col && r === row) ? 1 : 0)); g.fillStyle = `rgba(11,2,18,${(inked ? 0 : mix(1, dark, seen)).toFixed(3)})`; g.fillRect(x - w / 2, y - h / 2, w + 0.7, h + 0.7);
          if (is) { /* its shutter goes up */ if (open < 1) { g.save(); g.beginPath(); g.rect(x - ow / 2, y - oh / 2, ow, oh); g.clip(); g.fillStyle = inked ? '#e9e6dc' : '#4b4753'; g.fillRect(x - ow / 2, y - oh / 2 - oh * open, ow, oh); g.fillStyle = '#322e3a'; for (let i = 1; i < 6; i++) g.fillRect(x - ow / 2, y - oh / 2 - oh * open + (i * oh) / 6, ow, 1.5 * unit); g.restore(); } g.strokeStyle = inked ? '#2b2630' : `rgba(255,220,150,${(0.85 * open).toFixed(2)})`; g.lineWidth = 2 * unit; g.strokeRect(x - ow / 2, y - oh / 2, ow, oh); }
        }
      },
      draw(g, art, _web, near) {
        const pay = art('box-4'), wide = BOX.wide * unit;
        // The light out of the cell, and he stands in it.
        if (!inked) { g.globalCompositeOperation = 'lighter'; const glow = g.createRadialGradient(mid.x, mid.y, 30 * unit, mid.x, mid.y, 250 * unit); glow.addColorStop(0, `rgba(255,206,120,${(0.26 * open).toFixed(3)})`); glow.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = glow; g.fillRect(mid.x - 250 * unit, mid.y - 250 * unit, 500 * unit, 500 * unit); g.globalCompositeOperation = 'source-over'; }
        if (inked) { stands(g, art('court-ribbon'), { x: he.x - 26 * unit, foot: mid.y + (CELL.open[1] / 2 + 6) * unit, from: mid.x - (CELL.wide * 1.5) * unit, to: mid.x + (CELL.wide / 2) * unit, unit, seen: comes_ }); }
        const tall = 196 * unit; if (!inked) hung(g, { x: he.x - 60 * (1 - comes_) * unit, y: he.y }, 0.05 * Math.sin(now * 0.6) + 0.07, 1, [0, 0] as P, () => { g.globalAlpha = comes_ * (0.7 + 0.3 * open); g.drawImage(dyed(art('court-ribbon'), 'grayscale(.15) brightness(1.05)'), (-tall * 253) / 1240, -tall / 2, (tall * 253) / 620, tall); g.globalAlpha = 1; });
        shines(g, 1 + 0.4 * near('table')); hung(g, taken?.at ?? arms, 0.12 * Math.sin(now * 0.5) * (taken === null ? 0.3 : 1) - 0.2 * (taken?.go ?? 0), WEAPON.k * unit, [WEAPON.w / 2, WEAPON.h / 2], () => g.drawImage(art('loose-keeper'), 0, 0)); g.filter = 'none';
        if (out !== null) {
          // The four others come after it, one under the other.
          NEXT.forEach(([col, row], i) => { const go = soft(110 * i, 110 * i + 420, out.done); if (go <= 0) return; const from = seat(col, row), to = { x: out.at.x, y: out.at.y + (i + 1) * high }; g.drawImage(pay, mix(from.x, to.x, go) - wide / 2, mix(from.y - high, to.y, go), wide, high); });
          g.drawImage(pay, out.at.x - wide / 2, out.at.y, wide, high);
        }
      },
    };
  },
};
