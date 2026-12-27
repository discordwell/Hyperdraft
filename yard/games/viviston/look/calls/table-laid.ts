// A Deserted Ship: one long slab of the Court adrift over her, askew, and nobody aboard. Its door slides open by itself, and the light from inside falls down over her back; in there all they had is still on the tables (asked for so, 2026-12-24).
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, hung, placed } from './call.ts';

type Four = readonly [number, number, number, number];
/** In dots of the painted slab: how wide it is, its middle; its door, as an opening in it with the corners off; the block that keeps its orders, let into the wall beside the door. */
const SLAB: { readonly w: number; readonly k: number; readonly mid: P; readonly turn: number; readonly door: Four; readonly corner: number; readonly block: Four } = { w: 900, k: 0.98, mid: [450, 133], turn: 0.085, door: inked ? [150, 34, 420, 196] : [214, 34, 330, 196], corner: 40, block: [668, 88, 92, 92] };
/** In ink the mess hall is seen through the door, with every tray still full: shelves of white blocks told nobody that a crew had left (2026-12-27). In its own dots: how large the picture is, the tray that is taken, and a piece of bare table beside it. */
const HALL = { w: 1000, h: 466, tray: [428, 302, 60, 53], bare: 424 } as const;
/** When the door begins to slide, and when it is open; and on each of so many shelves in there stand so many stores. */
const DOOR = { from: 520, to: 1500 } as const, SHELVES = { rows: 3, each: 6, wide: 40, high: 34 } as const, TAKEN = [1, 3] as const;
const opening = (g: CanvasRenderingContext2D, more = 0): void => { const [x, y, w, h] = SLAB.door, c = SLAB.corner; g.beginPath(); g.moveTo(x - more, y + h + more); g.lineTo(x - more, y + c); g.lineTo(x + c, y - more); g.lineTo(x + w - c, y - more); g.lineTo(x + w + more, y + c); g.lineTo(x + w + more, y + h + more); g.closePath(); };
/** They are of three sizes, and always the same ones there. */
const sized = (n: number): P => ([[40, 34], [30, 40], [44, 24]] as const)[(n * 7 + (n >> 1)) % 3]!;
/** Where the store in this place stands: the middle of its upper edge. */
const seat = (row: number, i: number): P => { const [x, y, w, h] = SLAB.door, step = w / (SHELVES.each + 0.6); return [x + step * (i + 0.8), y + ((row + 1) * h) / SHELVES.rows - 8 - SHELVES.high]; };
/** One tray of theirs, 80 dots wide: a bowl of soup, a glass and a spoon. */
function tray(g: CanvasRenderingContext2D): void {
  const shape = (fill: string, path: () => void): void => { g.beginPath(); path(); g.fillStyle = fill; g.fill(); g.stroke(); }; g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#2b2630'; g.lineWidth = 2;
  shape('#fbf4e6', () => { g.moveTo(8, 26); g.lineTo(76, 26); g.lineTo(80, 46); g.lineTo(0, 46); g.closePath(); }); shape('#cbbcd8', () => g.rect(0, 46, 80, 4));
  shape('#fffdf6', () => { g.moveTo(12, 29); g.quadraticCurveTo(14, 43, 26, 43); g.lineTo(34, 43); g.quadraticCurveTo(46, 43, 48, 29); g.closePath(); }); shape('#e08a3c', () => g.ellipse(30, 29, 18, 5, 0, 0, 7));
  shape('#f8e7a4', () => { g.moveTo(57, 12); g.lineTo(71, 12); g.lineTo(69, 37); g.lineTo(59, 37); g.closePath(); }); g.beginPath(); g.moveTo(50, 42); g.lineTo(55, 34); g.stroke();
}
export const tableLaid: Call = {
  pictures: () => ['sentence-page', inked ? 'mess-hall' : 'sentence-block', 'appeal-shut', 'loose-command'],
  hears: [{ at: DOOR.from, say: () => sound.ajar({ gain: 2, rate: 0.7 }) }],
  desk: { mid: [1080, 216], unit: 1, her: lies, words: 560, answers: { eat: { at: [96, 212, 400], thing: inked ? [788, 104, 424, 200, 4.9] : [840, 108, 340, 200, 4.9] }, chair: { at: [96, 372, 340], thing: [1284, 192, 110, 110, 4.9] } } },
  phone: { mid: [560, 104], unit: 0.42, words: 330, answers: { eat: { at: [16, 111, 210], thing: inked ? [436, 56, 180, 88, 4.9] : [458, 58, 144, 88, 4.9] }, chair: { at: [16, 198, 210], thing: [646, 94, 48, 48, 4.9] } } },
  at({ mid, unit, now, of }, t, moved) {
    const q = comes(0, 900, t), k = SLAB.k * unit, at = { x: mid.x + 90 * (1 - q) * unit, y: mid.y + (6 * Math.sin(now * 0.21) - 24 * (1 - q)) * unit }, turn = SLAB.turn + 0.014 * Math.sin(now * 0.16), on = placed(at, turn, k, SLAB.mid as P);
    const open = soft(DOOR.from, DOOR.to, t), out = moved?.id === 'eat' ? moved : null, torn = moved?.id === 'chair' ? moved : null, store = inked ? on(SLAB.door[0] + ((HALL.tray[0] + HALL.tray[2] / 2) * SLAB.door[2]) / HALL.w, SLAB.door[1] + ((HALL.tray[1] + 24) * SLAB.door[3]) / HALL.h) : on(...seat(...TAKEN)), [bx, by, bw, bh] = SLAB.block, block = on(bx + bw / 2, by + bh / 2), back = of('rib:2') ?? mid;
    return {
      hands: [],
      deeds: {
        eat: { takes: 'thing', from: store, r: 0.4 * SHELVES.high * k, hangs: true, to: { x: store.x - 60 * unit, y: store.y + 190 * unit }, ms: 820, rests: 420, heavy: 90, heard: 'skin' },
        chair: { takes: 'thing', from: block, r: 0.46 * bw * k, to: { x: block.x + 26 * unit, y: block.y + 120 * unit }, ms: 820, rests: 420, heavy: 160, heard: 'iron' },
      },
      draw(g, art, _web, near) {
        const dark = inked ? 1 : mix(0.12, 0.62, soft(0, 900, t)), glows = open * (0.92 + 0.05 * Math.sin(now * 0.9)), [x, y, w, h] = SLAB.door, middle = SLAB.mid as P;
        hung(g, at, turn, k, middle, () => {
          g.filter = `brightness(${dark.toFixed(2)})`; g.drawImage(art('sentence-page'), 0, 0); g.filter = 'none';
          // One line round it, as thin as a hair (WORLD.md).
          g.strokeStyle = 'rgba(14,10,18,0.7)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(1, 210); g.lineTo(11, 200); g.lineTo(SLAB.w - 1, 200); g.stroke();
          g.save(); opening(g); g.clip();
          const room = g.createLinearGradient(0, y, 0, y + h); room.addColorStop(0, '#7a5a26'); room.addColorStop(0.45, '#d9ad58'); room.addColorStop(1, '#f4d48a'); g.fillStyle = inked ? '#f3d488' : room; g.fillRect(x, y, w, h);
          if (inked) { g.save(); g.translate(x, y); g.scale(w / HALL.w, h / HALL.h); const hall = art('mess-hall'), [tx, ty, tw, th] = HALL.tray; g.drawImage(hall, 0, 0); if (out !== null) g.drawImage(hall, HALL.bare, ty, 2, th, tx, ty, tw, th); g.restore(); }
          else for (let row = 0; row < SHELVES.rows; row++) {
            const floor = y + ((row + 1) * h) / SHELVES.rows - 8; g.fillStyle = '#4a3418'; g.fillRect(x, floor, w, 5); g.fillStyle = 'rgba(255,236,190,.7)'; g.fillRect(x, floor, w, 1.4);
            for (let i = 0; i < SHELVES.each; i++) { if (row === TAKEN[0] && i === TAKEN[1] && out !== null) continue; const [sx, sy] = seat(row, i); const [wide, high] = sized(row * SHELVES.each + i); g.filter = `sepia(.55) brightness(${(1.02 + 0.2 * near('eat')).toFixed(2)})`; g.drawImage(art('sentence-block'), sx - wide / 2, sy + SHELVES.high - high, wide, high); g.filter = 'none'; }
          }
          // The two leaves of its door go into the wall to both sides.
          const leaf = art('appeal-shut'), goes = open * (w / 2 + 6); g.filter = inked ? 'none' : `brightness(${(dark * 0.94).toFixed(2)})`;
          for (const side of [0, 1] as const) g.drawImage(leaf, (side * leaf.width) / 2, 0, leaf.width / 2, leaf.height, x + (side * w) / 2 + (side === 0 ? -goes : goes), y, w / 2, h);
          g.filter = 'none'; g.restore();
          g.strokeStyle = inked ? '#2b2630' : `rgba(255,214,140,${(0.25 + 0.6 * glows).toFixed(2)})`; g.lineWidth = inked ? 3.4 : 2.4; opening(g); g.stroke();
          // The place of the block, and what still holds it there.
          g.fillStyle = inked ? '#4a5468' : '#0d0a12'; g.fillRect(bx, by, bw, bh);
        });
        const has = torn?.at ?? block; if (torn !== null) { g.strokeStyle = '#141019'; g.lineCap = 'round'; for (const [dx, dy, wide] of [[-22, 6, 5], [4, 14, 7], [24, -4, 4]] as const) { const a = { x: block.x + dx * k, y: block.y + dy * k }, holds = torn.go < 0.86; g.lineWidth = Math.max(1, wide * k); g.beginPath(); g.moveTo(a.x, a.y); if (holds) g.quadraticCurveTo(a.x + 0.2 * dx * k, (a.y + has.y) / 2 + 26 * k, has.x + 0.6 * dx * k, has.y - 20 * k); else g.lineTo(a.x + 0.4 * dx * k, a.y + 34 * k); g.stroke(); } }
        hung(g, has, turn + 0.3 * (torn?.go ?? 0), k, [bw / 2, bh / 2], () => { g.filter = `brightness(${(1.1 + 0.5 * near('chair')).toFixed(2)})`; const im = art('loose-command'); g.drawImage(im, 0.205 * im.width, 0.205 * im.height, 0.59 * im.width, 0.56 * im.height, 0, 0, bw, bh); g.filter = 'none'; });
        if (out !== null && inked) hung(g, out.at, turn * (1 - out.go), k * mix(0.42, 1.2, out.go), [40, 26], () => tray(g));
        else if (out !== null) hung(g, out.at, turn * (1 - out.go), k * mix(1, 1.7, out.go), [SHELVES.wide / 2, 0], () => { g.filter = 'sepia(.55) brightness(.95)'; g.drawImage(art('sentence-block'), 0, 0, SHELVES.wide, SHELVES.high); g.filter = 'none'; });
        if (inked) return;
        // Its light comes out in one broad beam, down over her back.
        const a = on(x + 14, y + h), b = on(x + w - 14, y + h), foot = back.y + 60 * unit, beam = g.createLinearGradient(0, a.y, 0, foot); beam.addColorStop(0, `rgba(255,214,140,${(0.42 * glows).toFixed(3)})`); beam.addColorStop(0.55, `rgba(255,200,120,${(0.17 * glows).toFixed(3)})`); beam.addColorStop(1, 'rgba(255,190,110,0)');
        const wide = w * k * 0.5 * open, mx = (a.x + b.x) / 2; g.globalCompositeOperation = 'lighter'; g.fillStyle = beam; g.beginPath(); g.moveTo(mx - wide * 0.94, a.y); g.lineTo(mx + wide * 0.94, b.y); g.lineTo(mx + wide * 1.7 - 40 * unit, foot); g.lineTo(mx - wide * 1.7 - 40 * unit, foot); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
      },
    };
  },
};
