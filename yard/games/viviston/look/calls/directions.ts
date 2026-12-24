// Ten Deserters: ten Rooks, a young Bitaxi in each, close together under her belly, and no two of them point the same way. She lies high here and they are in her lee. As her hand comes down over them they draw up to her and all turn to where she goes (asked for so, 2026-12-24).
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, hung } from './call.ts';

/** In dots of the ship, that is seen the other way round, for they go her way: its size, its middle, where a hand has it by its keel, its engine, and how large it is drawn. */
const ROOK = { w: 482, mid: [262, 78], keel: [250, 122], fire: [478, 93], glass: [300, 86], k: 0.4 } as const;
/** Where each of them is, from their middle, in the pixels of the widest page, how far it is turned, and how near it is to us. */
const TEN: readonly (readonly [x: number, y: number, turn: number, near: number])[] = [
  [-318, -36, 0.3, 0.86], [-128, -78, -0.34, 0.8], [72, -66, 0.16, 0.84], [262, -88, -0.12, 0.8], [-226, 58, -0.2, 0.98], [-20, 26, 0.42, 1], [186, 20, -0.4, 0.98], [370, 6, 0.24, 0.92], [-92, 122, 0.08, 1.1], [120, 116, -0.24, 1.12],
];
/** The one that is taken aboard; and round where they are they make room for a container. */
const ONE = 7, AMONG = [-330, 150] as const;
const high = (x: number, y: number, w: number) => (box: DesignBox) => ({ ...lies(box), x: box.size.w * x, y: box.size.h * y, w: box.size.w * w });
export const directions: Call = {
  pictures: () => ['rook', 'fire-blue'],
  desk: { mid: [1030, 646], unit: 1, her: high(0.63, 0.29, 0.62), words: 500, answers: { tow: { at: [96, 268, 380], thing: [680, 520, 620, 80, 0] }, swap: { at: [96, 398, 380], thing: [610, 740, 160, 90, 0] }, one: { at: [1404, 700, 250], thing: [1330, 600, 170, 90, 0] } } },
  phone: { mid: [500, 268], unit: 0.36, her: high(0.63, 0.29, 0.56), words: 292, answers: { tow: { at: [16, 127, 200], thing: [380, 216, 230, 40, 0] }, swap: { at: [16, 190, 200], thing: [340, 298, 66, 40, 0] }, one: { at: [704, 252, 136], thing: [608, 246, 58, 46, 0] } } },
  at({ mid, unit, now, of }, t, moved) {
    const covers = moved?.id === 'tow' ? soft(0, 520, moved.done) : 0, taken = moved?.id === 'one' ? moved : null, ahead = Math.max(covers, moved?.id === 'tow' ? 0.6 * moved.came : 0);
    // They come after her one by one, and stop short of one another.
    const seats = TEN.map(([x, y, turn, near], i) => {
      const q = comes(40 * i, AT.there + 40 * i, t), sway = { x: 5 * Math.sin(now * 0.7 + i * 2.3), y: 4 * Math.sin(now * 0.9 + i * 1.7) };
      return { near, q, turn: mix(turn + 0.05 * Math.sin(now * 0.5 + i), -0.02, ahead) * q, at: { x: mid.x + (x * (1 - 0.14 * covers) - 620 * (1 - q) + sway.x) * unit, y: mid.y + (y * (1 - 0.3 * covers) - 62 * covers + 90 * (1 - q) + sway.y) * unit } };
    });
    const one = seats[ONE]!, k = ROOK.k * unit, belly = of('rib:1') ?? mid, keel = { x: one.at.x, y: one.at.y - 34 * k * one.near };
    return {
      hands: [],
      deeds: {
        tow: { takes: 'hand', to: { x: mid.x + 30 * unit, y: mid.y - 124 * unit }, ms: 640, rests: 760 },
        swap: { takes: 'box', to: { x: mid.x + AMONG[0] * unit, y: mid.y + (AMONG[1] + 24) * unit }, turn: -0.05, wide: 128 * unit, ms: 560, rests: 420 },
        one: { takes: 'thing', from: keel, r: 40 * k * one.near, to: { x: belly.x, y: belly.y + 20 * unit }, ms: 760, rests: 320, heavy: 90, heard: 'iron' },
      },
      draw(g, art, _web, near) {
        const all = near('tow'), rook = art('rook'), fire = art('fire-blue');
        // Whoever is farther from us is drawn first.
        [...seats.keys()].toSorted((a, b) => seats[a]!.near - seats[b]!.near).forEach((i) => {
          const s = seats[i]!, is = i === ONE && taken !== null ? { x: taken.at.x, y: taken.at.y + 34 * k * s.near } : s.at, turn = i === ONE && taken !== null ? s.turn * (1 - taken.go) : mix(s.turn, -0.02, 0.45 * all), burns = (0.7 + 0.2 * Math.sin(now * 21 + i * 3) + 0.5 * (1 - s.q)) * (1 - (i === ONE ? (taken?.go ?? 0) : 0));
          hung(g, is, turn, k * s.near, ROOK.mid as P, () => {
            g.translate(2 * ROOK.mid[0], 0); g.scale(-1, 1); const [fx, fy] = ROOK.fire, long = 92 * burns; g.globalAlpha = Math.min(1, 1.2 * s.q); if (burns > 0.02) g.drawImage(fire, fx - 4, fy - 24, long, 48);
            g.filter = `brightness(${(mix(0.2, mix(0.72, 1, (s.near - 0.8) / 0.32), s.q) * (1 + 0.22 * Math.max(all, i === ONE ? near('one') : 0))).toFixed(2)})`; g.drawImage(rook, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
          });
        });
      },
    };
  },
};
