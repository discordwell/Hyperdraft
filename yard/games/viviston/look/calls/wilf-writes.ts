// A Letter from Home: a strip of three photographs has come, turning over and over, and stands before her. His lines are on the back of it. She turns it round and writes under them; or she sets a container down beside it, and it goes back with that.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import { lies } from '../stand.ts';
import { type Art, type Call, type G, scrap } from './call.ts';

/** The strip: how many dots it has, how large one is, and how it hangs. */
const STRIP = { w: 534, h: 1160, k: 0.655, turn: 0.075 } as const;
/** How long she writes, ms, and how many lines; the first is so far down, and the next so far under it. */
const WRITES = { ms: 1150, lines: 3, from: 660, next: 96 } as const;
/** A number between 0 and 1 that is always the same for these. */
const some = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** A line of somebody's hand that nobody can read from here: words of strokes, up and down. `much`: how much of it is written. */
function line(g: G, n: number, y: number, much: number, tall: number, wide: number): void {
  const from = 58, to = STRIP.w - 58 - 150 * some(n, 9) * (n % 3 === 2 ? 1 : 0), end = from + (to - from) * much; g.lineWidth = wide; g.beginPath(); let x = from, up = false, begun = false;
  for (let i = 0; x < end; i++) {
    const gap = some(n, i) > 0.84; if (gap) { x += 0.7 * tall + 8; begun = false; continue; }
    const high = (some(n + 3, i) > 0.8 ? 1.5 : 0.62) * tall * (up ? -1 : 0.16), at: readonly [number, number] = [x, y + high]; if (begun) g.quadraticCurveTo(x - 0.16 * tall, y + high * 0.2, ...at); else g.moveTo(...at); begun = true; up = !up; x += (0.24 + 0.2 * some(n + 7, i)) * tall;
  }
  g.stroke();
}
/** The back of it, with all that is on it. */
function back(art: Art, writes: number): HTMLCanvasElement {
  const [c, s] = scrap(STRIP.w, STRIP.h), paper = s.createLinearGradient(0, 0, STRIP.w, STRIP.h); s.save(); s.translate(STRIP.w, 0); s.scale(-1, 1); s.drawImage(art('strip-wilf'), 0, 0); s.restore();
  paper.addColorStop(0, '#d9d0bf'); paper.addColorStop(0.55, '#e6dfd0'); paper.addColorStop(1, '#c6bca9'); s.globalCompositeOperation = 'source-atop'; s.fillStyle = paper; s.fillRect(0, 0, STRIP.w, STRIP.h); s.lineCap = 'round'; s.lineJoin = 'round';
  s.strokeStyle = '#2d3550'; for (let i = 0; i < 9; i++) line(s, i, 84 + 56 * i, 1, 23, 3.4);
  s.strokeStyle = '#a3293c'; for (let i = 0; i < WRITES.lines; i++) line(s, 20 + i, WRITES.from + WRITES.next * i, Math.min(1, Math.max(0, writes * WRITES.lines - i)), 42, 7);
  s.globalCompositeOperation = 'source-over'; return c;
}
export const wilfWrites: Call = {
  pictures: () => ['strip-wilf'],
  hears: [{ at: 1000, say: () => sound.lay({ gain: -4 }) }],
  desk: { mid: [1418, 476], side: [1090, 500], unit: 1, her: (box) => ({ ...lies(box), x: 545, y: box.size.h * 0.698, w: 1000 }), words: 600, answers: { write: { at: [880, 100, 330], thing: [1243, 96, 350, 760, 4.3] }, send: { at: [880, 280, 330], thing: [1020, 440, 140, 66, 0] } } },
  phone: { mid: [738, 214], side: [588, 226], unit: 0.42, her: (box) => ({ ...lies(box), x: 236, y: box.size.h * 0.718, w: 420 }), words: 400, answers: { write: { at: [450, 54, 200], thing: [664, 54, 148, 320, 4.3] }, send: { at: [450, 126, 200], thing: [558, 200, 60, 28, 0] } } },
  at({ mid, side, unit, now }, t, moved) {
    const q = comes(0, 1050, t), writes = moved?.id === 'write' ? moved : null, k = STRIP.k * unit * mix(0.22, 1, q), pen = writes === null ? 0 : Math.min(1, writes.done / WRITES.ms), at: Spot = { x: mid.x + (120 * (1 - q) + 3 * Math.sin(now * 0.41)) * unit, y: mid.y + (-360 * (1 - q) + 5 * Math.sin(now * 0.53)) * unit }, turn = STRIP.turn + 0.012 * Math.sin(now * 0.37) - 0.9 * (1 - q);
    // How far it is turned round: three times and a half on its way here, and once more for her pen.
    const round = Math.PI * (5 * (1 - q) + (writes?.go ?? 0)) + 0.1 * Math.sin(now * 0.6) * (1 - (writes?.go ?? 0)), face = Math.cos(round);
    // Her finger is on the line that she writes, and the palm of that hand under it.
    const row = Math.min(WRITES.lines - 1, Math.floor(pen * WRITES.lines)), along = pen * WRITES.lines - row, x = (58 + (STRIP.w - 116) * along - STRIP.w / 2) * STRIP.k, y = (WRITES.from + WRITES.next * row - STRIP.h / 2) * STRIP.k, to = { x: mid.x + (x * Math.cos(turn) - y * Math.sin(turn) + 14) * unit, y: mid.y + (x * Math.sin(turn) + y * Math.cos(turn) + 46 - 5 * Math.abs(Math.sin(pen * 40))) * unit };
    return {
      hands: [],
      deeds: { write: { takes: 'hand', to, ms: 760, rests: WRITES.ms + 260 }, send: { takes: 'box', to: { x: side.x, y: side.y }, turn: 0.05, wide: 128 * unit, ms: 560, rests: 420 } },
      draw(g, art, _web, near) {
        g.save(); g.translate(at.x, at.y); g.rotate(turn); g.scale(Math.max(0.02, Math.abs(face)) * k, k); g.translate(-STRIP.w / 2, -STRIP.h / 2);
        const shines = mix(0.55, 1, Math.abs(face)) * (1 + 0.1 * near('write')); if (face >= 0) { g.filter = `brightness(${shines.toFixed(2)})`; g.drawImage(art('strip-wilf'), 0, 0); } else g.drawImage(back(art, pen), 0, 0, STRIP.w, STRIP.h, 0, 0, STRIP.w, STRIP.h);
        g.filter = 'none'; g.restore();
      },
    };
  },
};
